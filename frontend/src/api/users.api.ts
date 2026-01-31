import { apiClient } from './client';
import { PaginatedData, User, Asset, Review } from '../types';

export interface TrustScoreBreakdown {
  total: number;
  level: number;
  levelName: string;
  dealLimit: number;
  components: {
    walletConnected: number;
    telegramVerified: number;
    identityVerified: number;
    addressVerified: number;
    bankLinked: number;
    dealsBonus: number;
    ratingBonus: number;
  };
}

export const usersApi = {
  async getMe(): Promise<User> {
    return apiClient.get<User>('/users/me');
  },

  async getUserById(id: string): Promise<User> {
    return apiClient.get<User>(`/users/${id}`);
  },

  async getUserAssets(
    id: string,
    params?: { status?: string; page?: number; limit?: number }
  ): Promise<PaginatedData<Asset>> {
    return apiClient.get<PaginatedData<Asset>>(`/users/${id}/assets`, params);
  },

  async getUserReviews(
    id: string,
    params?: { page?: number; limit?: number }
  ): Promise<PaginatedData<Review>> {
    return apiClient.get<PaginatedData<Review>>(`/users/${id}/reviews`, params);
  },

  async updateTrustScore(): Promise<User> {
    return apiClient.post<User>('/users/me/trust-score');
  },

  async getTrustScoreBreakdown(): Promise<TrustScoreBreakdown> {
    return apiClient.get<TrustScoreBreakdown>('/users/me/trust-score');
  },

  async updateWallet(walletAddress: string | null, walletConnected: boolean): Promise<User> {
    return apiClient.put<User>('/users/me/wallet', { walletAddress, walletConnected });
  },
};
