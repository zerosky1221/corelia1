// Corelia Fee Structure

export const FEES = {
  // Base platform commission
  BASE_COMMISSION: 0.02, // 2%
  MIN_COMMISSION: 3, // $3 minimum

  // Trader levels (commission reduction with volume)
  TRADER_LEVELS: {
    NEWBIE: { minVolume: 0, maxVolume: 500, commission: 0.02, name: 'Newbie' },
    TRADER: { minVolume: 500, maxVolume: 2000, commission: 0.015, name: 'Trader' },
    PRO: { minVolume: 2000, maxVolume: Infinity, commission: 0.012, name: 'Pro' },
  },

  // Escrow service
  ESCROW_FEE: 450, // $450 fixed fee

  // Auctions (Phase 2)
  AUCTION_SELLER_FEE: 0.025, // 2.5%
  AUCTION_BUYER_FEE: 0.01,   // 1%

  // Referral program
  REFERRAL_COMMISSION: 0.20, // 20% of referral commissions (lifetime)
};

export function getUserLevel(monthlyVolume: number): string {
  if (monthlyVolume >= 2000) return 'PRO';
  if (monthlyVolume >= 500) return 'TRADER';
  return 'NEWBIE';
}

export function calculateFees(amount: number, userLevel: string = 'NEWBIE') {
  const level = FEES.TRADER_LEVELS[userLevel as keyof typeof FEES.TRADER_LEVELS]
    || FEES.TRADER_LEVELS.NEWBIE;

  let platformFee = amount * level.commission;
  if (platformFee < FEES.MIN_COMMISSION) {
    platformFee = FEES.MIN_COMMISSION;
  }

  const escrowFee = FEES.ESCROW_FEE;
  const total = amount + platformFee + escrowFee;

  return {
    assetValue: amount,
    platformFee: Math.round(platformFee * 100) / 100,
    platformFeePercent: level.commission * 100,
    escrowFee,
    total: Math.round(total * 100) / 100,
    levelName: level.name,
  };
}
