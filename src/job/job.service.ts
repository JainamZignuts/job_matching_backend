import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { randomUUID } from 'crypto';
import { Job } from '../entities/job.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { EmbeddingService } from '../embedding/embedding.service';

@Injectable()
export class JobService {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async create(createJobDto: CreateJobDto, recruiterId?: string): Promise<Job> {
    const textToEmbed = `Title: ${createJobDto.title}. Company: ${createJobDto.company}. Description: ${createJobDto.description}. Requirements: ${createJobDto.requirements}`;
    const embeddingArray = await this.embeddingService.getEmbedding(textToEmbed);

    const id = (createJobDto as any).id || randomUUID();
    const job = this.jobRepository.create({
      ...createJobDto,
      id,
      embedding: '[' + embeddingArray.join(',') + ']',
      recruiterId: recruiterId,
      createdBy: recruiterId || null,
      isDeleted: false,
      isActive: true,
    });

    await this.jobRepository.save(job);
    return {
      id: job.id,
      title: job.title,
      company: job.company,
      description: job.description,
      requirements: job.requirements,
      isActive: job.isActive,
      createdAt: job.createdAt,
    } as any;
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
      const existing = await this.jobRepository.findOne({
        where: { id: jobData.id },
      });
      if (!existing) {
        results.push(await this.create(jobData));
      }
    }
    return results;
  }

  async findAll(): Promise<Job[]> {
    return await this.jobRepository.find({
      where: { isDeleted: false },
      select: ['id', 'title', 'company', 'createdAt', 'isActive'],
    });
  }

  async findRecruiterJobs(recruiterId?: string): Promise<Job[]> {
      return await this.jobRepository.find({
        where: [
          { recruiterId, isDeleted: false },
        ],
        select: ['id', 'title', 'company', 'createdAt', 'isActive'],
        order: { createdAt: 'DESC' },
      });
  }

  async toggleActive(id: string, recruiterId: string): Promise<Job> {
    const job = await this.jobRepository.findOne({ where: { id, recruiterId, isDeleted: false } });
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    job.isActive = !job.isActive;
    await this.jobRepository.save(job);
    return {
      id: job.id,
      title: job.title,
      company: job.company,
      isActive: job.isActive,
    } as any;
  }

  async findOne(id: string, recruiterId?: string): Promise<Job> {
    const job = await this.jobRepository.findOne({
      where: { id, recruiterId, isDeleted: false },
      select: ['id', 'title', 'company', 'description', 'requirements', 'isActive', 'createdAt'],
    });
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  async remove(id: string, recruiterId: string): Promise<void> {
    const job = await this.jobRepository.findOne({ where: { id, recruiterId, isDeleted: false } });
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    await this.jobRepository.update(id, { isDeleted: true });
  }
}
