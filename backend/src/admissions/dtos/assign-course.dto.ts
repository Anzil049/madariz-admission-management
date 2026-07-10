import { IsNotEmpty, IsEnum } from 'class-validator';

export class AssignCourseDto {
  @IsEnum(['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'], { message: 'Course must be Grade 1-4' })
  @IsNotEmpty({ message: 'Course name is required' })
  course: string;
}
