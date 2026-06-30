import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CandidateService } from './candidate.service';
import { CandidateController } from './candidate.controller';
import { Candidate } from '../entities/candidate.entity';
import { EmbeddingModule } from '../embedding/embedding.module';

@Module({
  imports: [TypeOrmModule.forFeature([Candidate]), EmbeddingModule],
  controllers: [CandidateController],
  providers: [CandidateService],
})
export class CandidateModule {}
