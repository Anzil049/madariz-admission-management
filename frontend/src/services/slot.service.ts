import { apiClient } from './api.client';
import { Student } from './student.service';

export interface ExamSlot {
  _id: string;
  date: string;
  time: string;
  capacity: number;
  bookedCount: number;
  createdAt: string;
  updatedAt: string;
}

export const slotService = {
  async getAll(): Promise<ExamSlot[]> {
    const response = await apiClient.get('/exam-slots');
    return response.data;
  },

  async book(studentId: string, slotId: string): Promise<Student> {
    const response = await apiClient.post('/exam-slots/book', { studentId, slotId });
    return response.data;
  },

  async create(data: { date: string; time: string; capacity?: number }): Promise<ExamSlot> {
    const response = await apiClient.post('/exam-slots', data);
    return response.data;
  },
};
