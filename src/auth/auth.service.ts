import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { Recruiter } from '../entities/recruiter.entity';
import { AuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Recruiter)
    private readonly recruiterRepository: Repository<Recruiter>,
    private readonly jwtService: JwtService,
  ) {}

  async register(authDto: AuthDto): Promise<{ accessToken: string }> {
    const existingRecruiter = await this.recruiterRepository.findOne({
      where: { email: authDto.email, isDeleted: false },
    });

    if (existingRecruiter) {
      throw new BadRequestException('Recruiter already exists');
    }

    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(authDto.password, salt);

    const id = randomUUID();
    const recruiter = this.recruiterRepository.create({
      id,
      name: authDto.name || 'Anonymous Recruiter',
      email: authDto.email,
      passwordHash,
      isDeleted: false,
      createdBy: id,
    });

    await this.recruiterRepository.save(recruiter);

    const payload = { sub: recruiter.id, email: recruiter.email };
    return {
      accessToken: await this.jwtService.signAsync(payload),
    };
  }

  async login(authDto: AuthDto): Promise<{ accessToken: string }> {
    const recruiter = await this.recruiterRepository.findOne({
      where: { email: authDto.email, isDeleted: false },
    });

    if (!recruiter) {
      throw new BadRequestException('Recruiter does not exist');
    }

    const isMatch = await bcrypt.compare(authDto.password, recruiter.passwordHash);
    if (!isMatch) {
      throw new BadRequestException('Invalid credentials');
    }

    const payload = { sub: recruiter.id, email: recruiter.email };
    return {
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}
