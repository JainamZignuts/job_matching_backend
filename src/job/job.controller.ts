import { Controller, Post, Get, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { JobService } from './job.service';
import { CreateJobDto } from './dto/create-job.dto';
import { Job } from '../entities/job.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('jobs')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createJobDto: CreateJobDto, @Req() req: any): Promise<Job> {
    const recruiterId = req.user.sub;
    return await this.jobService.create(createJobDto, recruiterId);
  }

  @Post('seed')
  async seed(): Promise<Job[]> {
    return await this.jobService.seedJobs();
  }

  @Get()
  async findAll(): Promise<Partial<Job>[]> {
    return await this.jobService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Job> {
    return await this.jobService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.jobService.remove(id);
  }
}

