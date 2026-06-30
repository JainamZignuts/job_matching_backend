import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';
import OpenAI from 'openai';

type LlmProvider = 'groq' | 'openai';

@Injectable()
export class LlmService {
  private groq: Groq;
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.groq = new Groq({
      apiKey: this.configService.get<string>('GROQ_API_KEY'),
    });
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async generateMatchExplanation(
    jobDescription: string,
    cvText: string,
    provider: LlmProvider = 'groq',
  ): Promise<{
    matchScore: number;
    matchedSkills: string[];
    missingSkills: string[];
    explanation: string;
  }> {
    try {
      const prompt = `You are an experienced technical recruiter doing a nuanced skill-match analysis. Use professional judgment — the same way a senior recruiter would.

Job Description:
${jobDescription}

Candidate CV:
${cvText}

MATCHING RULES — apply ALL of these:

RULE A — ECOSYSTEM INFERENCE (infer related skills from core platform experience):
These technologies are so tightly coupled that experience with the core IMPLIES experience with the ecosystem:
- "Node.js" experience → count Express.js as MATCHED (Express is the default Node.js web framework; 5 years of Node.js implies Express)
- "Node.js" experience → give partial credit for NestJS (NestJS is built on Node/Express; deep Node experience suggests familiarity)
- "Python" experience → give partial credit for common Python frameworks (Flask, FastAPI) if they are closely related to the role described
- "Java" experience → give partial credit for Spring Boot in backend Java roles
- Apply this same professional judgment for other tight platform/framework pairings

RULE B — STRICT SEPARATION (these are genuinely DIFFERENT ecosystems — do NOT conflate them):
- "React Native" ≠ "React" → React Native is a mobile framework; React is a web library. They are NOT the same. Do NOT count React Native as satisfying a React requirement.
- "JavaScript" ≠ "TypeScript" → TypeScript is a different language (superset), not interchangeable
- "MySQL" ≠ "PostgreSQL" → Different databases
- "Docker" ≠ "Kubernetes" → Different tools
- "Vue.js" ≠ "React" → Different frameworks
- Apply this same strictness to other clearly separate technologies

RULE C — SCORING:
- matchScore = (number of matched/inferred required skills / total required skills) * 100
- Round to nearest integer
- matchScore must be 0 only if there is truly zero overlap and no reasonable ecosystem inference applies

Return ONLY a valid JSON object (no markdown, no extra text):
{
  "matchScore": <integer 0-100>,
  "matchedSkills": [<skill names from the JD that the candidate has, including reasonably inferred ecosystem skills — label inferred ones with "(inferred from Node.js)" or similar>],
  "missingSkills": [<skill names from the JD that the candidate genuinely lacks>],
  "explanation": "<2-3 sentences. Be specific about what was inferred from ecosystem knowledge and what is genuinely missing.>"
}`;


      let content = '';

      if (provider === 'groq') {
        const response = await this.groq.chat.completions.create({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 400,
          temperature: 0.1,
        });
        content = response.choices[0].message.content || '';
      } else if (provider === 'openai') {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 400,
          temperature: 0.1,
        });
        content = response.choices[0].message.content || '';
      } else {
        throw new InternalServerErrorException(`Unsupported provider: ${provider}`);
      }

      const cleaned = content.replace(/```json\n?|\n?```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      return {
        matchScore: Math.min(100, Math.max(0, Math.round(parsed.matchScore))),
        matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
        missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
        explanation: parsed.explanation || '',
      };
    } catch (error) {
      console.error('Error generating explanation', error);
      return {
        matchScore: 0,
        matchedSkills: [],
        missingSkills: [],
        explanation: 'Unable to generate match explanation at this time.',
      };
    }
  }
}
