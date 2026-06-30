import { IsString, IsNotEmpty } from 'class-validator';

export class MatchRequestDto {
  @IsString()
  @IsNotEmpty()
  cvText: string;
}

