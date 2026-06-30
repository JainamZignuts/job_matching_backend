import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Job } from '../entities/job.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { EmbeddingService } from '../embedding/embedding.service';

@Injectable()
export class JobService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async onApplicationBootstrap() {
    try {
      await this.seedJobs();
    } catch (error) {
      console.error('Error seeding jobs on application bootstrap:', error);
    }
  }

  async create(createJobDto: CreateJobDto, recruiterId?: string): Promise<Job> {
    const textToEmbed = `Title: ${createJobDto.title}. Company: ${createJobDto.company}. Description: ${createJobDto.description}. Requirements: ${createJobDto.requirements}`;
    const embeddingArray = await this.embeddingService.getEmbedding(textToEmbed);

    const id = randomUUID();
    const job = this.jobRepository.create({
      ...createJobDto,
      id,
      embedding: '[' + embeddingArray.join(',') + ']',
      recruiterId: recruiterId,
      createdBy: recruiterId || null,
      isDeleted: false,
    });

    return await this.jobRepository.save(job);
  }

  async seedJobs(): Promise<Job[]> {
    const jobsToCreate = [
      {
        id: '54dcda10-0e3d-4cde-b759-6717f40dc1da',
        title: 'Senior Python Developer',
        company: 'TechCorp',
        description: 'Building backend services in Python.',
        requirements: '5+ years Python, FastAPI, PostgreSQL, Docker, AWS',
      },
      {
        id: '41d13b64-c06b-434b-bce8-5c3cbfa4f396',
        title: 'React Frontend Lead',
        company: 'WebSolutions',
        description: 'Lead the frontend team to build modern React applications.',
        requirements: 'React, TypeScript, Redux, TailwindCSS, 4+ years experience',
      },
      {
        id: '24135b1c-9581-44ea-86af-091843532e0e',
        title: 'DevOps/Kubernetes Specialist',
        company: 'CloudNet',
        description: 'Manage infrastructure and CI/CD pipelines.',
        requirements: 'Kubernetes, AWS EKS, Terraform, CI/CD, Linux',
      },
      {
        id: '26546eab-aa02-4c01-94d3-0dc248796e56',
        title: 'Full-Stack Node.js Engineer',
        company: 'StartUpInc',
        description: 'Full-stack development using Node.js and React.',
        requirements: 'Node.js, Express, NestJS, TypeScript, React, MongoDB',
      },
      {
        id: 'eb319e32-bad1-4222-af93-11f2615bfaa2',
        title: 'Data Scientist',
        company: 'DataMetrics',
        description: 'Analyze data and build predictive models.',
        requirements: 'Python, Pandas, Scikit-Learn, SQL, Machine Learning',
      }
    ];

    const results = [];
    for (const jobData of jobsToCreate) {
      const existing = await this.jobRepository.findOne({ where: { id: jobData.id } });
      if (!existing) {
        results.push(await this.create(jobData));
      } else {
        results.push(existing);
      }
    }
    return results;
  }

  async findAll(): Promise<Job[]> {
    return await this.jobRepository.find({
      where: { isDeleted: false },
      select: ['id', 'title', 'company', 'createdAt', 'createdBy', 'isDeleted'],
    });
  }

  async findOne(id: string): Promise<Job> {
    return await this.jobRepository.findOne({ where: { id, isDeleted: false } });
  }

  async remove(id: string): Promise<void> {
    await this.jobRepository.update(id, { isDeleted: true });
  }
}
