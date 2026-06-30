import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JobModule } from './job/job.module';
import { CandidateModule } from './candidate/candidate.module';
import { MatchModule } from './match/match.module';
import { LlmModule } from './llm/llm.module';
import { EmbeddingModule } from './embedding/embedding.module';
import { Job } from './entities/job.entity';
import { Candidate } from './entities/candidate.entity';
import { MatchResult } from './entities/match-result.entity';
import { Recruiter } from './entities/recruiter.entity';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DATABASE_HOST'),
        port: configService.get<number>('DATABASE_PORT'),
        username: configService.get<string>('DATABASE_USER'),
        password: configService.get<string>('DATABASE_PASSWORD'),
        database: configService.get<string>('DATABASE_NAME'),
        entities: [Job, Candidate, MatchResult, Recruiter],
        synchronize: false // Use only in development
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    JobModule,
    CandidateModule,
    MatchModule,
    LlmModule,
    EmbeddingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
