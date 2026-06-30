import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Candidate } from '../entities/candidate.entity';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { EmbeddingService } from '../embedding/embedding.service';

@Injectable()
export class CandidateService {
  constructor(
    @InjectRepository(Candidate)
    private readonly candidateRepository: Repository<Candidate>,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async create(createCandidateDto: CreateCandidateDto, createdBy?: string): Promise<Candidate> {
    const embeddingArray = await this.embeddingService.getEmbedding(createCandidateDto.cvText);

    const id = randomUUID();
    const candidate = this.candidateRepository.create({
      ...createCandidateDto,
      id,
      embedding: '[' + embeddingArray.join(',') + ']',
      isDeleted: false,
      createdBy: createdBy || id,
    });

    await this.candidateRepository.save(candidate);
    return {
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,
      cvText: candidate.cvText,
      createdAt: candidate.createdAt,
    } as any;
  }

  async findAll(): Promise<Candidate[]> {
    return await this.candidateRepository.find({
      where: { isDeleted: false },
      select: ['id', 'name', 'email', 'createdAt'],
    });
  }

  async findOne(id: string): Promise<Candidate> {
    return await this.candidateRepository.findOne({
      where: { id, isDeleted: false },
      select: ['id', 'name', 'email', 'cvText', 'createdAt'],
    });
  }

  async remove(id: string): Promise<void> {
    await this.candidateRepository.update(id, { isDeleted: true });
  }

  async parseResume(file: any): Promise<{ text: string }> {
    if (!file || !file.buffer) {
      throw new Error('No file buffer found');
    }

    const originalName = file.originalname || '';
    const mimeType = file.mimetype || '';

    if (originalName.endsWith('.pdf') || mimeType === 'application/pdf') {
      const pdfParse = require('pdf-parse');
      const data = await pdfParse(file.buffer);
      return { text: data.text || '' };
    } else if (
      originalName.endsWith('.docx') ||
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return { text: result.value || '' };
    } else {
      // Default fallback for .txt, .md, .json, etc.
      return { text: file.buffer.toString('utf-8') };
    }
  }
}
