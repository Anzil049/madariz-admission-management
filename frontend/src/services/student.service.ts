import { apiClient } from './api.client';
import { StudentInput } from '../validators/student.validator';

export interface Student {
  _id: string;
  name: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  previousSchool: string;
  applyingGrade: 'Grade 1' | 'Grade 2' | 'Grade 3' | 'Grade 4';
  parentId: string;
  status: 'created' | 'fee_paid' | 'slot_booked' | 'exam_completed' | 'admission_completed';
  examSlotId?: string;
  examScore?: number;
  isAbsent?: boolean;
  assignedCourse?: string;
  createdAt: string;
  updatedAt: string;
}

export const studentService = {
  async create(input: StudentInput): Promise<Student> {
    const response = await apiClient.post('/students', input);
    return response.data;
  },

  async update(id: string, input: Partial<StudentInput>): Promise<Student> {
    const response = await apiClient.put(`/students/${id}`, input);
    return response.data;
  },

  async getById(id: string): Promise<Student> {
    const response = await apiClient.get(`/students/${id}`);
    return response.data;
  },

  async getAll(): Promise<Student[]> {
    const response = await apiClient.get('/students');
    return response.data;
  },

  async payFee(id: string): Promise<Student> {
    const response = await apiClient.post(`/students/${id}/pay`);
    return response.data;
  },
};
