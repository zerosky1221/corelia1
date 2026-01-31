export interface User {
  id: string;
  telegramId: string;
  username: string | null;
  firstName: string;
  lastName: string | null;
  avatarUrl: string | null;
  walletAddress?: string | null;
  walletConnected?: boolean;
  trustScore?: number;
  verificationLevel?: number;
  telegramVerified?: boolean;
  identityVerified?: boolean;
  addressVerified?: boolean;
  bankLinked?: boolean;
  balance?: string;
  frozenBalance?: string;
  rating: string;
  dealsCompleted: number;
  monthlyVolume?: string;
  totalVolume?: string;
  createdAt?: string;
}

export interface Asset {
  id: string;
  title: string;
  description: string;
  category: AssetCategory;
  price: string;
  status: AssetStatus;
  images: string[];
  metadata?: Record<string, unknown>;
  blockchainHash?: string;
  createdAt: string;
  updatedAt: string;
  seller: UserSummary | null;
}

export interface UserSummary {
  id: string;
  username: string | null;
  firstName: string;
  lastName?: string | null;
  avatarUrl: string | null;
  rating?: string;
  dealsCompleted?: number;
}

export interface Deal {
  id: string;
  status: DealStatus;
  amount: string;
  fee: string;
  platformFee?: string;
  escrowFee?: string;
  totalAmount?: string;
  useEscrow?: boolean;
  deliveryTerms?: string;
  inspectionPeriod?: number;
  buyerConfirmed?: boolean;
  sellerConfirmed?: boolean;
  customAssetName?: string | null;
  customAssetType?: string | null;
  customDescription?: string | null;
  customImages?: string[];
  txHash: string | null;
  escrowAddress?: string | null;
  counterpartyEmail?: string | null;
  createdAt: string;
  updatedAt: string;
  asset: AssetSummary | null;
  buyer: UserSummary | null;
  seller: UserSummary | null;
  messages?: Message[];
  review?: Review | null;
  dispute?: Dispute | null;
}

export interface AssetSummary {
  id: string;
  title: string;
  images: string[];
  category: AssetCategory;
}

export interface Message {
  id: string;
  message: string;
  type: MessageType;
  attachments: string[];
  createdAt: string;
  sender: UserSummary | null;
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  reviewer?: UserSummary;
  deal?: {
    id: string;
    asset: { id: string; title: string };
  };
}

export interface Dispute {
  id: string;
  reason: string;
  status: DisputeStatus;
  resolution: string | null;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  description: string | null;
  createdAt: string;
  deal?: {
    id: string;
    asset: { id: string; title: string } | null;
  } | null;
}

export type AssetCategory = 'ACCOUNT' | 'DOMAIN' | 'LICENSE' | 'NFT' | 'SOFTWARE' | 'OTHER';

export type AssetStatus = 'ACTIVE' | 'RESERVED' | 'SOLD' | 'CANCELLED';

export type DealStatus =
  | 'PENDING'
  | 'PENDING_PAYMENT'
  | 'AWAITING_SELLER'
  | 'AWAITING_PAYMENT'
  | 'IN_ESCROW'
  | 'PAYMENT_HELD'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'ASSET_TRANSFERRED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'CANCELLED'
  | 'REFUNDED';

export type MessageType = 'TEXT' | 'SYSTEM' | 'PROOF';

export type TransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'ESCROW_HOLD'
  | 'ESCROW_RELEASE'
  | 'ESCROW_REFUND'
  | 'FEE';

export type DisputeStatus = 'OPEN' | 'RESOLVED' | 'CLOSED';

export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  ACCOUNT: 'Account',
  DOMAIN: 'Domain',
  LICENSE: 'License',
  NFT: 'NFT',
  SOFTWARE: 'Software',
  OTHER: 'Other',
};

export const DEAL_STATUS_LABELS: Record<DealStatus, string> = {
  PENDING: 'Pending',
  PENDING_PAYMENT: 'Awaiting Payment',
  AWAITING_SELLER: 'Awaiting Seller',
  AWAITING_PAYMENT: 'Awaiting Payment',
  IN_ESCROW: 'In Escrow',
  PAYMENT_HELD: 'Payment Held',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  ASSET_TRANSFERRED: 'Asset Transferred',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  DISPUTED: 'In Dispute',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  DEPOSIT: 'Deposit',
  WITHDRAWAL: 'Withdrawal',
  ESCROW_HOLD: 'Escrow Hold',
  ESCROW_RELEASE: 'Payment Received',
  ESCROW_REFUND: 'Refund',
  FEE: 'Platform Fee',
};
