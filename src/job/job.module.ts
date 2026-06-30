import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobService } from './job.service';
import { JobController } from './job.controller';
import { Job } from '../entities/job.entity';
import { EmbeddingModule } from '../embedding/embedding.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Job]), EmbeddingModule, AuthModule],
  controllers: [JobController],
  providers: [JobService],
})
export class JobModule {}
