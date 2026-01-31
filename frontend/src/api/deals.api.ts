import { apiClient } from './client';
import { PaginatedData, Deal, DealStatus, Message, Review } from '../types';

export interface DealsQuery {
  role?: 'buyer' | 'seller';
  status?: DealStatus;
  page?: number;
  limit?: number;
}

export interface CreateDealInput {
  assetId?: string;
  sellerId?: string;
  counterpartyEmail?: string;
  price: number;
  useEscrow?: boolean;
  deliveryTerms?: string;
  inspectionPeriod?: number;
  role?: 'buyer' | 'seller';
  customAssetName?: string;
  customAssetType?: string;
  customDescription?: string;
  customImages?: string[];
}

export interface CreateMessageInput {
  message: string;
  type?: 'TEXT' | 'PROOF';
  attachments?: string[];
}

export interface CreateReviewInput {
  rating: number;
  comment?: string;
}

export interface FeesResponse {
  assetValue: number;
  platformFee: number;
  platformFeePercent: number;
  escrowFee: number;
  total: number;
  traderLevel: string;
}

export const dealsApi = {
  async getDeals(query?: DealsQuery): Promise<PaginatedData<Deal>> {
    return apiClient.get<PaginatedData<Deal>>('/deals', query);
  },

  async getDealById(id: string): Promise<Deal> {
    return apiClient.get<Deal>(`/deals/${id}`);
  },

  async createDeal(input: CreateDealInput): Promise<Deal> {
    return apiClient.post<Deal>('/deals', input);
  },

  async payDeal(id: string): Promise<Deal> {
    return apiClient.post<Deal>(`/deals/${id}/pay`);
  },

  async confirmTransfer(id: string): Promise<Deal> {
    return apiClient.post<Deal>(`/deals/${id}/transfer`);
  },

  async confirmReceipt(id: string): Promise<Deal> {
    return apiClient.post<Deal>(`/deals/${id}/confirm`);
  },

  async cancelDeal(id: string): Promise<Deal> {
    return apiClient.post<Deal>(`/deals/${id}/cancel`);
  },

  async openDispute(id: string, reason: string): Promise<Deal> {
    return apiClient.post<Deal>(`/deals/${id}/dispute`, { reason });
  },

  async acceptDeal(id: string): Promise<Deal> {
    return apiClient.post<Deal>(`/deals/${id}/accept`);
  },

  async calculateFees(amount: number, useEscrow: boolean = true): Promise<FeesResponse> {
    return apiClient.get<FeesResponse>(
      `/deals/calculate-fees`,
      { amount: amount.toString(), useEscrow: useEscrow.toString() }
    );
  },

  async getMessages(
    dealId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PaginatedData<Message>> {
    return apiClient.get<PaginatedData<Message>>(`/deals/${dealId}/messages`, params);
  },

  async sendMessage(dealId: string, input: CreateMessageInput): Promise<Message> {
    return apiClient.post<Message>(`/deals/${dealId}/messages`, input);
  },

  async createReview(dealId: string, input: CreateReviewInput): Promise<Review> {
    return apiClient.post<Review>(`/deals/${dealId}/review`, input);
  },
};
