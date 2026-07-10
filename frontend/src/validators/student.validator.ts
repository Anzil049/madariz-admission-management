import { z } from 'zod';

export const studentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  dob: z.string().refine((val) => {
    const parsed = Date.parse(val);
    if (isNaN(parsed)) return false;
    const birthDate = new Date(parsed);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 4;
  }, {
    message: 'Student must be at least 4 years old',
  }),
  gender: z.enum(['male', 'female', 'other'], {
    errorMap: () => ({ message: 'Gender must be male, female, or other' }),
  }),
  previousSchool: z.string().min(2, 'Previous school must be at least 2 characters'),
  applyingGrade: z.enum(['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'], {
    errorMap: () => ({ message: 'Please select a valid grade' }),
  }),
});

export type StudentInput = z.infer<typeof studentSchema>;
