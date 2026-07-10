import { IsNotEmpty, IsString } from 'class-validator';

export class BookSlotDto {
  @IsString()
  @IsNotEmpty({ message: 'Student ID is required' })
  studentId: string;

  @IsString()
  @IsNotEmpty({ message: 'Slot ID is required' })
  slotId: string;
}
