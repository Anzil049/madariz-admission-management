import { IsNotEmpty, IsString, IsDateString, IsEnum } from 'class-validator';

export class CreateStudentDto {
  @IsString()
  @IsNotEmpty({ message: 'Student name is required' })
  name: string;

  @IsDateString({}, { message: 'Date of birth must be a valid ISO date string' })
  @IsNotEmpty({ message: 'Date of birth is required' })
  dob: string;

  @IsEnum(['male', 'female', 'other'], { message: 'Gender must be male, female, or other' })
  @IsNotEmpty({ message: 'Gender is required' })
  gender: string;

  @IsString()
  @IsNotEmpty({ message: 'Previous school name is required' })
  previousSchool: string;

  @IsEnum(['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'], { message: 'Applying grade must be Grade 1-4' })
  @IsNotEmpty({ message: 'Applying grade is required' })
  applyingGrade: string;
}
