import { Controller, Post, Body } from '@nestjs/common';
import { MatchService } from './match.service';
import { MatchRequestDto } from './dto/match-request.dto';

@Controller('match')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @Post()
  async match(@Body() matchRequestDto: MatchRequestDto) {
    return await this.matchService.findMatches(matchRequestDto);
  }
}

