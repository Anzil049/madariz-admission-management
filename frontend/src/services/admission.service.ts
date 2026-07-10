import { apiClient } from './api.client';
import { Student } from './student.service';

export const admissionService = {
  async getApplications(): Promise<Student[]> {
    const response = await apiClient.get('/admissions');
    return response.data;
  },

  async updateScore(studentId: string, payload: { score?: number; isAbsent?: boolean }): Promise<Student> {
    const response = await apiClient.post(`/admissions/${studentId}/score`, payload);
    return response.data;
  },

  async assignCourse(studentId: string, course: string): Promise<Student> {
    const response = await apiClient.post(`/admissions/${studentId}/course`, { course });
    return response.data;
  },
};
