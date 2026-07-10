import { apiClient } from './api.client';
import { LoginInput, RegisterInput } from '../validators/auth.validator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'parent' | 'admission_team';
}

export const authService = {
  async register(input: Omit<RegisterInput, 'confirmPassword'>): Promise<{ message: string; userId: string }> {
    const response = await apiClient.post('/auth/register', input);
    return response.data;
  },

  async login(input: LoginInput): Promise<{ user: User }> {
    const response = await apiClient.post('/auth/login', input);
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async me(): Promise<{ user: User }> {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};
