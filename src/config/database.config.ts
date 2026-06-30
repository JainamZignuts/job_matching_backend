import { Job } from '../entities/job.entity';
import { Candidate } from '../entities/candidate.entity';
import { MatchResult } from '../entities/match-result.entity';
import { Recruiter } from '../entities/recruiter.entity';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const getDatabaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  entities: [Job, Candidate, MatchResult, Recruiter],
  synchronize: false,
});

