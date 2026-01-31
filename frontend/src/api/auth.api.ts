import { apiClient } from './client';
import { AuthResponse } from '../types';

export const authApi = {
  async loginWithTelegram(initData: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/telegram', { initData });
  },
};
