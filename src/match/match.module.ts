import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MatchService } from './match.service';
import { MatchController } from './match.controller';
import { Job } from '../entities/job.entity';
import { Candidate } from '../entities/candidate.entity';
import { MatchResult } from '../entities/match-result.entity';
import { LlmModule } from '../llm/llm.module';
import { EmbeddingModule } from 'src/embedding/embedding.module';

@Module({
  imports: [TypeOrmModule.forFeature([Job, Candidate, MatchResult]), LlmModule, EmbeddingModule],
  controllers: [MatchController],
  providers: [MatchService],
})
export class MatchModule {}
