import { IsNumber, Min, Max, IsOptional, IsBoolean } from 'class-validator';

export class UpdateScoreDto {
  @IsNumber()
  @Min(0, { message: 'Score must be at least 0' })
  @Max(100, { message: 'Score cannot exceed 100' })
  @IsOptional()
  score?: number;

  @IsBoolean()
  @IsOptional()
  isAbsent?: boolean;
}
