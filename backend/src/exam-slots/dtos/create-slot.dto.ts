import { IsNotEmpty, IsString, IsDateString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateSlotDto {
  @IsDateString({}, { message: 'Date must be a valid ISO date string' })
  @IsNotEmpty({ message: 'Date is required' })
  date: string;

  @IsString()
  @IsNotEmpty({ message: 'Time is required' })
  time: string;

  @IsNumber()
  @Min(1, { message: 'Capacity must be at least 1' })
  @IsOptional()
  capacity?: number;
}
