import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from '../entities/job.entity';
import { MatchRequestDto } from './dto/match-request.dto';
import { LlmService } from '../llm/llm.service';
import { EmbeddingService } from '../embedding/embedding.service';

@Injectable()
export class MatchService {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
    private readonly llmService: LlmService,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async findMatches(matchRequestDto: MatchRequestDto) {
    const { cvText } = matchRequestDto;

    // 1. Embed the user's CV on the fly
    const candidateEmbeddingArray = await this.embeddingService.getEmbedding(cvText);
    const candidateEmbeddingStr = '[' + candidateEmbeddingArray.join(',') + ']';

    // 2. Semantic search using pgvector cosine distance — fetch top 10, then filter weak matches
    const rawQuery = `
                      SELECT id, title, company, description, requirements,
                             (embedding <=> $1) as distance
                      FROM jobs
                      WHERE is_deleted = false AND is_active = true
                      ORDER BY embedding <=> $1 ASC
                      LIMIT 10
    `;

    const topJobs = await this.jobRepository.query(rawQuery, [candidateEmbeddingStr]);

    // 3. AI structured analysis for each job
    const resultsToReturn = [];
    for (const job of topJobs) {
      const vectorSimilarity = 1 - parseFloat(job.distance);
      if (vectorSimilarity < 0.3) continue;

      const analysis = await this.llmService.generateMatchExplanation(
        "Title: " + job.title + ". Requirements: " + job.requirements + ". Description: " + job.description,
        cvText,
      );

      resultsToReturn.push({
        job: { id: job.id, title: job.title, company: job.company },
        vectorSimilarity: Math.round(vectorSimilarity * 100),
        matchScore: analysis.matchScore,   
        matchedSkills: analysis.matchedSkills,
        missingSkills: analysis.missingSkills,
        explanation: analysis.explanation,
      });
    }

    resultsToReturn.sort((a, b) => b.matchScore - a.matchScore);
    const filtered = resultsToReturn.filter((r) => r.matchScore > 0);
    return { matches: filtered.slice(0, 5) };
  }
}

