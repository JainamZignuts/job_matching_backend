import { Controller, Post, Get, Delete, Body, Param, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CandidateService } from './candidate.service';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { Candidate } from '../entities/candidate.entity';

@Controller('candidates')
export class CandidateController {
  constructor(private readonly candidateService: CandidateService) {}

  @Post('upload-resume')
  @UseInterceptors(FileInterceptor('file'))
  async uploadResume(@UploadedFile() file: any): Promise<{ text: string }> {
    return await this.candidateService.parseResume(file);
  }

  @Post()
  async create(@Body() createCandidateDto: CreateCandidateDto): Promise<Candidate> {
    return await this.candidateService.create(createCandidateDto);
  }

  @Get()
  async findAll(): Promise<Partial<Candidate>[]> {
    return await this.candidateService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Candidate> {
    return await this.candidateService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.candidateService.remove(id);
  }
}

