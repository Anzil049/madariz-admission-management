import { IsOptional, IsString, IsDateString, IsEnum } from 'class-validator';

export class UpdateStudentDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsDateString({}, { message: 'Date of birth must be a valid ISO date string' })
  @IsOptional()
  dob?: string;

  @IsEnum(['male', 'female', 'other'], { message: 'Gender must be male, female, or other' })
  @IsOptional()
  gender?: string;

  @IsString()
  @IsOptional()
  previousSchool?: string;

  @IsEnum(['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'], { message: 'Applying grade must be Grade 1-4' })
  @IsOptional()
  applyingGrade?: string;
}
