// ═══════════════════════════════════════════════════════════════════
// CORELIA BUSINESS CONSTANTS
// ═══════════════════════════════════════════════════════════════════

export const APP_CONFIG = {
  name: 'Corelia',
  version: '1.0.0',
  description: 'Premium P2P Digital Asset Marketplace',
  supportEmail: 'support@corelia.app',
  websiteUrl: 'https://corelia.app',
} as const;

// ═══════════════════════════════════════════════════════════════════
// FEE STRUCTURE
// ═══════════════════════════════════════════════════════════════════

export const FEES = {
  // Platform commission on deals
  PLATFORM: {
    BASE_RATE: 0.02,      // 2% base commission
    MIN_FEE: 3,           // $3 minimum
    MAX_FEE: 10000,       // $10,000 maximum cap
  },

  // Trader level discounts
  TRADER_LEVELS: {
    NEWBIE: { minVolume: 0, maxVolume: 500, rate: 0.02, name: 'Newbie' },
    TRADER: { minVolume: 500, maxVolume: 2000, rate: 0.015, name: 'Trader' },
    PRO: { minVolume: 2000, maxVolume: 10000, rate: 0.012, name: 'Pro' },
    VIP: { minVolume: 10000, maxVolume: Infinity, rate: 0.01, name: 'VIP' },
  },

  // Escrow service
  ESCROW: {
    FLAT_FEE: 450,        // $450 flat fee for escrow protection
    MIN_AMOUNT: 100,      // Minimum deal amount for escrow
  },

  // Auction fees
  AUCTION: {
    SELLER_FEE: 0.025,    // 2.5% seller pays
    BUYER_FEE: 0.01,      // 1% buyer pays
    MIN_FEE: 5,           // $5 minimum per party
  },

  // Referral program
  REFERRAL: {
    COMMISSION_RATE: 0.20,  // 20% of platform fees (lifetime)
    MIN_PAYOUT: 10,         // $10 minimum withdrawal
  },
} as const;

// ═══════════════════════════════════════════════════════════════════
// TRUST SCORE SYSTEM
// ═══════════════════════════════════════════════════════════════════

export const TRUST_SCORE = {
  // Score components (max 100 total)
  COMPONENTS: {
    WALLET_CONNECTED: 20,
    TELEGRAM_VERIFIED: 10,
    EMAIL_VERIFIED: 5,
    PHONE_VERIFIED: 5,
    IDENTITY_DOCUMENT: 20,
    ADDRESS_PROOF: 15,
    BANK_LINKED: 10,
    DEAL_COMPLETION: 2,     // Per completed deal
    DEALS_MAX_BONUS: 15,    // Max bonus from deals
  },

  // Verification levels
  LEVELS: {
    0: { min: 0, max: 29, name: 'Unverified', dealLimit: 100, badge: null },
    1: { min: 30, max: 59, name: 'Basic', dealLimit: 1000, badge: 'bronze' },
    2: { min: 60, max: 89, name: 'Verified', dealLimit: 10000, badge: 'silver' },
    3: { min: 90, max: 100, name: 'Premium', dealLimit: Infinity, badge: 'gold' },
  },
} as const;

// ═══════════════════════════════════════════════════════════════════
// AUCTION SETTINGS
// ═══════════════════════════════════════════════════════════════════

export const AUCTION_CONFIG = {
  // Duration limits
  MIN_DURATION_HOURS: 1,
  MAX_DURATION_HOURS: 168,  // 7 days
  DEFAULT_DURATION_HOURS: 72, // 3 days

  // Auto-extension
  EXTENSION_THRESHOLD_MINUTES: 5,
  EXTENSION_DURATION_MINUTES: 5,
  MAX_EXTENSIONS: 10,

  // Bid increments based on current price
  BID_INCREMENTS: [
    { maxBid: 50, increment: 2 },
    { maxBid: 100, increment: 5 },
    { maxBid: 500, increment: 10 },
    { maxBid: 1000, increment: 25 },
    { maxBid: 5000, increment: 50 },
    { maxBid: 10000, increment: 100 },
    { maxBid: 50000, increment: 250 },
    { maxBid: 100000, increment: 500 },
    { maxBid: Infinity, increment: 1000 },
  ],

  // Limits
  MIN_STARTING_PRICE: 1,
  MAX_STARTING_PRICE: 10000000,
} as const;

// ═══════════════════════════════════════════════════════════════════
// DEAL SETTINGS
// ═══════════════════════════════════════════════════════════════════

export const DEAL_CONFIG = {
  // Inspection period
  MIN_INSPECTION_DAYS: 1,
  MAX_INSPECTION_DAYS: 14,
  DEFAULT_INSPECTION_DAYS: 3,

  // Payment deadlines
  PAYMENT_DEADLINE_HOURS: 48,

  // Auto-cancellation
  AUTO_CANCEL_UNPAID_HOURS: 72,

  // Dispute
  DISPUTE_WINDOW_DAYS: 7,

  // Invite expiry
  INVITE_EXPIRY_HOURS: 168, // 7 days
} as const;

// ═══════════════════════════════════════════════════════════════════
// ASSET CATEGORIES
// ═══════════════════════════════════════════════════════════════════

export const ASSET_CATEGORIES = [
  { value: 'TELEGRAM_GIFT', label: 'Telegram Gifts', icon: 'gift' },
  { value: 'STICKER', label: 'Sticker Packs', icon: 'sticker' },
  { value: 'USERNAME', label: 'Usernames', icon: 'at-sign' },
  { value: 'NFT', label: 'NFT', icon: 'hexagon' },
  { value: 'DOMAIN', label: 'Domains', icon: 'globe' },
  { value: 'ACCOUNT', label: 'Accounts', icon: 'user' },
  { value: 'LICENSE', label: 'Licenses', icon: 'key' },
  { value: 'SOFTWARE', label: 'Software', icon: 'code' },
  { value: 'OTHER', label: 'Other', icon: 'package' },
] as const;

// ═══════════════════════════════════════════════════════════════════
// DEAL STATUSES
// ═══════════════════════════════════════════════════════════════════

export const DEAL_STATUSES = {
  PENDING: { label: 'Pending', color: 'yellow' },
  PENDING_PAYMENT: { label: 'Pending Payment', color: 'yellow' },
  AWAITING_SELLER: { label: 'Awaiting Seller', color: 'blue' },
  AWAITING_PAYMENT: { label: 'Awaiting Payment', color: 'orange' },
  IN_ESCROW: { label: 'In Escrow', color: 'purple' },
  PAYMENT_HELD: { label: 'Payment Held', color: 'purple' },
  SHIPPED: { label: 'Shipped', color: 'indigo' },
  DELIVERED: { label: 'Delivered', color: 'cyan' },
  ASSET_TRANSFERRED: { label: 'Asset Transferred', color: 'teal' },
  CONFIRMED: { label: 'Confirmed', color: 'green' },
  COMPLETED: { label: 'Completed', color: 'green' },
  CANCELLED: { label: 'Cancelled', color: 'red' },
  DISPUTED: { label: 'Disputed', color: 'red' },
  REFUNDED: { label: 'Refunded', color: 'gray' },
} as const;

// ═══════════════════════════════════════════════════════════════════
// NOTIFICATION TYPES
// ═══════════════════════════════════════════════════════════════════

export const NOTIFICATION_TYPES = {
  // Deals
  DEAL_CREATED: 'deal_created',
  DEAL_ACCEPTED: 'deal_accepted',
  DEAL_PAID: 'deal_paid',
  DEAL_SHIPPED: 'deal_shipped',
  DEAL_DELIVERED: 'deal_delivered',
  DEAL_COMPLETED: 'deal_completed',
  DEAL_CANCELLED: 'deal_cancelled',
  DEAL_DISPUTED: 'deal_disputed',

  // Auctions
  AUCTION_STARTED: 'auction_started',
  AUCTION_ENDING_SOON: 'auction_ending_soon',
  AUCTION_OUTBID: 'auction_outbid',
  AUCTION_WON: 'auction_won',
  AUCTION_LOST: 'auction_lost',
  AUCTION_ENDED: 'auction_ended',

  // Messages
  NEW_MESSAGE: 'new_message',

  // Reviews
  NEW_REVIEW: 'new_review',

  // System
  VERIFICATION_APPROVED: 'verification_approved',
  VERIFICATION_REJECTED: 'verification_rejected',
  TRUST_SCORE_UPDATED: 'trust_score_updated',
  SYSTEM_ANNOUNCEMENT: 'system_announcement',
} as const;

// ═══════════════════════════════════════════════════════════════════
// UTILITY TYPES
// ═══════════════════════════════════════════════════════════════════

export type AssetCategoryValue = typeof ASSET_CATEGORIES[number]['value'];
export type NotificationType = typeof NOTIFICATION_TYPES[keyof typeof NOTIFICATION_TYPES];
export type DealStatusKey = keyof typeof DEAL_STATUSES;
