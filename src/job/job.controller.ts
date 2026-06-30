import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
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

  @UseGuards(JwtAuthGuard)
  @Get('my-jobs')
  async findMyJobs(@Req() req: any): Promise<Job[]> {
    const recruiterId = req.user.sub;
    return await this.jobService.findRecruiterJobs(recruiterId);
  }

  @Get()
  async findAll(): Promise<Partial<Job>[]> {
    return await this.jobService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-active')
  async toggleActive(@Param('id') id: string, @Req() req: any): Promise<Job> {
    const recruiterId = req.user.sub;
    return await this.jobService.toggleActive(id, recruiterId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any): Promise<Job> {
    const recruiterId = req.user.sub;
    return await this.jobService.findOne(id, recruiterId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any): Promise<void> {
    const recruiterId = req.user.sub;
    return await this.jobService.remove(id, recruiterId);
  }
}

