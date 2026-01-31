import { apiClient } from './client';
import { PaginatedData, Asset, AssetCategory } from '../types';

export interface AssetsQuery {
  search?: string;
  category?: AssetCategory;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'price_asc' | 'price_desc' | 'date_asc' | 'date_desc';
  page?: number;
  limit?: number;
}

export interface CreateAssetInput {
  title: string;
  description: string;
  category: AssetCategory;
  price: number;
  images: string[];
  metadata?: Record<string, unknown>;
}

export interface UpdateAssetInput {
  title?: string;
  description?: string;
  category?: AssetCategory;
  price?: number;
  images?: string[];
  metadata?: Record<string, unknown>;
  status?: 'ACTIVE' | 'CANCELLED';
}

export const assetsApi = {
  async getAssets(query?: AssetsQuery): Promise<PaginatedData<Asset>> {
    return apiClient.get<PaginatedData<Asset>>('/assets', query);
  },

  async getAssetById(id: string): Promise<Asset> {
    return apiClient.get<Asset>(`/assets/${id}`);
  },

  async createAsset(input: CreateAssetInput): Promise<Asset> {
    return apiClient.post<Asset>('/assets', input);
  },

  async updateAsset(id: string, input: UpdateAssetInput): Promise<Asset> {
    return apiClient.put<Asset>(`/assets/${id}`, input);
  },

  async deleteAsset(id: string): Promise<void> {
    await apiClient.delete(`/assets/${id}`);
  },
};
