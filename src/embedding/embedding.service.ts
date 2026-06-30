import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HfInference } from '@huggingface/inference';
import OpenAI from 'openai';

type EmbeddingProvider = 'huggingface' | 'openai';

@Injectable()
export class EmbeddingService {
  private hf: HfInference;
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.hf = new HfInference(
      this.configService.get<string>('HUGGINGFACE_API_KEY'),
    );
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async getEmbedding(
    text: string,
    provider: EmbeddingProvider = 'huggingface',
  ): Promise<number[]> {
    try {
      if (provider === 'huggingface') {
        const response = await this.hf.featureExtraction({
          model: 'BAAI/bge-large-en-v1.5',
          inputs: text,
        });
        return Array.from(response) as number[];
      } else if (provider === 'openai') {
        const response = await this.openai.embeddings.create({
          model: 'text-embedding-3-small',
          input: text,
          dimensions: 1536,
        });
        return response.data[0].embedding;
      } else {
        throw new InternalServerErrorException(
          `Unsupported provider: ${provider}`,
        );
      }
    } catch (error) {
      console.error('Error generating embedding', error);
      throw new InternalServerErrorException('Failed to generate embedding');
    }
  }
}
