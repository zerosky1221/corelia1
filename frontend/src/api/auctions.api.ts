import { apiClient } from './client';

export interface Auction {
  id: string;
  sellerId: string;
  seller?: {
    id: string;
    username: string;
    avatarUrl?: string;
    trustScore: number;
    rating: number;
  };
  title: string;
  description: string;
  images: string[];
  category: string;
  condition: string;
  startingPrice: number;
  currentPrice: number;
  reservePrice?: number;
  buyNowPrice?: number;
  minBidIncrement: number;
  startTime: string;
  endTime: string;
  status: 'DRAFT' | 'ACTIVE' | 'ENDED' | 'SOLD' | 'CANCELLED' | 'NO_SALE';
  bidCount: number;
  viewCount: number;
  watcherCount: number;
  winnerId?: string;
  winner?: {
    id: string;
    username: string;
  };
  sellerFee: number;
  buyerFee: number;
  createdAt: string;
  updatedAt: string;
  bids?: Bid[];
  isWatching?: boolean;
}

export interface Bid {
  id: string;
  auctionId: string;
  bidderId: string;
  bidder?: {
    id: string;
    username: string;
    avatarUrl?: string;
  };
  amount: number;
  isWinning: boolean;
  createdAt: string;
}

export interface CreateAuctionInput {
  title: string;
  description: string;
  images: string[];
  category: string;
  condition: string;
  startingPrice: number;
  reservePrice?: number;
  buyNowPrice?: number;
  duration: string; // e.g., "7d", "3d", "24h"
}

export interface PlaceBidInput {
  amount: number;
}

export interface AuctionFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: string;
  search?: string;
  sortBy?: 'endingSoon' | 'newlyListed' | 'priceLow' | 'priceHigh' | 'mostBids';
}

interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const auctionsApi = {
  async getAll(filters?: AuctionFilters): Promise<Auction[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const queryString = params.toString();
    const url = queryString ? `/auctions?${queryString}` : '/auctions';
    const response = await apiClient.get<PaginatedResponse<Auction>>(url);
    return response.items;
  },

  async getById(id: string): Promise<Auction> {
    return apiClient.get<Auction>(`/auctions/${id}`);
  },

  async create(data: CreateAuctionInput): Promise<Auction> {
    return apiClient.post<Auction>('/auctions', data);
  },

  async placeBid(auctionId: string, data: PlaceBidInput): Promise<Bid> {
    return apiClient.post<Bid>(`/auctions/${auctionId}/bid`, data);
  },

  async buyNow(auctionId: string): Promise<Auction> {
    return apiClient.post<Auction>(`/auctions/${auctionId}/buy-now`, {});
  },

  async toggleWatch(auctionId: string): Promise<{ watching: boolean }> {
    return apiClient.post<{ watching: boolean }>(`/auctions/${auctionId}/watch`, {});
  },

  async cancel(auctionId: string): Promise<Auction> {
    return apiClient.post<Auction>(`/auctions/${auctionId}/cancel`, {});
  },

  async getMyAuctions(role: 'selling' | 'bids' | 'watched'): Promise<Auction[]> {
    return apiClient.get<Auction[]>(`/auctions/my/${role}`);
  },

  calculateFees(price: number): { sellerFee: number; buyerFee: number; sellerReceives: number; buyerPays: number } {
    const sellerFeePercent = 0.025; // 2.5%
    const buyerFeePercent = 0.01; // 1%
    const minSellerFee = 1;
    const minBuyerFee = 0.5;

    const sellerFee = Math.max(price * sellerFeePercent, minSellerFee);
    const buyerFee = Math.max(price * buyerFeePercent, minBuyerFee);

    return {
      sellerFee: Math.round(sellerFee * 100) / 100,
      buyerFee: Math.round(buyerFee * 100) / 100,
      sellerReceives: Math.round((price - sellerFee) * 100) / 100,
      buyerPays: Math.round((price + buyerFee) * 100) / 100,
    };
  },

  getNextMinBid(currentPrice: number): number {
    let increment: number;
    if (currentPrice < 100) increment = 1;
    else if (currentPrice < 500) increment = 5;
    else if (currentPrice < 1000) increment = 10;
    else if (currentPrice < 5000) increment = 25;
    else increment = 50;
    return currentPrice + increment;
  },

  getTimeRemaining(endTime: string): { days: number; hours: number; minutes: number; seconds: number; isEnded: boolean } {
    const end = new Date(endTime).getTime();
    const now = Date.now();
    const diff = end - now;

    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isEnded: true };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { days, hours, minutes, seconds, isEnded: false };
  },

  formatTimeRemaining(endTime: string): string {
    const { days, hours, minutes, isEnded } = this.getTimeRemaining(endTime);
    if (isEnded) return 'Ended';
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  },
};
