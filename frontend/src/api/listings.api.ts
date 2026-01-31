import { apiClient } from './client';

export interface Listing {
  listingType: 'asset' | 'deal';
  id: string;
  title: string;
  description: string | null;
  category: string;
  price: string;
  images: string[];
  status: string;
  createdAt: string;
  seller: {
    id: string;
    username: string | null;
    firstName: string;
    avatarUrl: string | null;
    rating: string;
    dealsCompleted: number;
  } | null;
  buyer?: {
    id: string;
    username: string | null;
    firstName: string;
    avatarUrl: string | null;
  } | null;
}

export interface ListingsQuery {
  search?: string;
  category?: string;
  type?: 'all' | 'asset' | 'deal';
  page?: number;
  limit?: number;
}

export interface ListingsResponse {
  items: Listing[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const listingsApi = {
  async getListings(query: ListingsQuery = {}): Promise<ListingsResponse> {
    const params: Record<string, string> = {};
    if (query.search) params.search = query.search;
    if (query.category) params.category = query.category;
    if (query.type) params.type = query.type;
    if (query.page) params.page = query.page.toString();
    if (query.limit) params.limit = query.limit.toString();

    return apiClient.get<ListingsResponse>('/listings', params);
  },
};
