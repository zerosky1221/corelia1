// Auction fee constants
export const AUCTION_FEES = {
  SELLER_FEE_PERCENT: 0.025, // 2.5%
  BUYER_FEE_PERCENT: 0.01,   // 1%
  MIN_SELLER_FEE: 1,         // $1 minimum
  MIN_BUYER_FEE: 0.50,       // $0.50 minimum
};

export interface AuctionFeesResult {
  salePrice: number;
  sellerFee: number;
  sellerFeePercent: number;
  buyerFee: number;
  buyerFeePercent: number;
  sellerReceives: number;
  buyerPays: number;
}

export function calculateAuctionFees(salePrice: number): AuctionFeesResult {
  // Seller fee: 2.5% with $1 minimum
  let sellerFee = salePrice * AUCTION_FEES.SELLER_FEE_PERCENT;
  if (sellerFee < AUCTION_FEES.MIN_SELLER_FEE) {
    sellerFee = AUCTION_FEES.MIN_SELLER_FEE;
  }

  // Buyer fee: 1% with $0.50 minimum
  let buyerFee = salePrice * AUCTION_FEES.BUYER_FEE_PERCENT;
  if (buyerFee < AUCTION_FEES.MIN_BUYER_FEE) {
    buyerFee = AUCTION_FEES.MIN_BUYER_FEE;
  }

  return {
    salePrice: Math.round(salePrice * 100) / 100,
    sellerFee: Math.round(sellerFee * 100) / 100,
    sellerFeePercent: AUCTION_FEES.SELLER_FEE_PERCENT * 100,
    buyerFee: Math.round(buyerFee * 100) / 100,
    buyerFeePercent: AUCTION_FEES.BUYER_FEE_PERCENT * 100,
    sellerReceives: Math.round((salePrice - sellerFee) * 100) / 100,
    buyerPays: Math.round((salePrice + buyerFee) * 100) / 100,
  };
}

// Calculate minimum bid increment based on current price
export function getMinBidIncrement(currentPrice: number): number {
  if (currentPrice < 10) return 0.50;
  if (currentPrice < 50) return 1;
  if (currentPrice < 100) return 2;
  if (currentPrice < 500) return 5;
  if (currentPrice < 1000) return 10;
  if (currentPrice < 5000) return 25;
  return 50;
}

// Calculate next minimum bid
export function getNextMinBid(currentBid: number): number {
  const increment = getMinBidIncrement(currentBid);
  return Math.round((currentBid + increment) * 100) / 100;
}

// Parse duration string to milliseconds
export function parseDuration(duration: string): number {
  const match = duration.match(/^(\d+)([hdw])$/);
  if (!match) return 24 * 60 * 60 * 1000; // Default 24 hours

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case 'h': return value * 60 * 60 * 1000;       // hours
    case 'd': return value * 24 * 60 * 60 * 1000;  // days
    case 'w': return value * 7 * 24 * 60 * 60 * 1000; // weeks
    default: return 24 * 60 * 60 * 1000;
  }
}

// Check if auction should auto-extend
export function shouldAutoExtend(endTime: Date, autoExtend: boolean, extendMinutes: number = 5): boolean {
  if (!autoExtend) return false;

  const now = new Date();
  const timeLeft = endTime.getTime() - now.getTime();
  const extendThreshold = extendMinutes * 60 * 1000; // Convert to milliseconds

  return timeLeft > 0 && timeLeft < extendThreshold;
}

// Get new end time after auto-extend
export function getExtendedEndTime(endTime: Date, extendMinutes: number = 5): Date {
  const extended = new Date(endTime);
  extended.setMinutes(extended.getMinutes() + extendMinutes);
  return extended;
}
