import { apiClient } from './client';

export const uploadApi = {
  async uploadImage(file: File): Promise<string> {
    const result = await apiClient.upload(file);
    return result.url;
  },

  async uploadMultiple(files: File[]): Promise<string[]> {
    const results = await Promise.all(files.map((file) => apiClient.upload(file)));
    return results.map((r) => r.url);
  },
};
