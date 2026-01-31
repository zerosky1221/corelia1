// Fee constants from Corelia business model
export const FEES = {
  BASE_COMMISSION: 0.02, // 2%
  MIN_COMMISSION: 3, // $3 minimum
  ESCROW_FEE: 450, // $450 flat fee

  // Trader levels (commission reduction based on volume)
  TRADER_LEVELS: {
    NEWBIE: { minVolume: 0, maxVolume: 500, commission: 0.02 },
    TRADER: { minVolume: 500, maxVolume: 2000, commission: 0.015 },
    PRO: { minVolume: 2000, maxVolume: Infinity, commission: 0.01 },
  },

  // Referral program
  REFERRAL_COMMISSION: 0.20, // 20% of referral's fees
};

export type TraderLevel = 'NEWBIE' | 'TRADER' | 'PRO';

export function getUserLevel(monthlyVolume: number): TraderLevel {
  if (monthlyVolume >= 2000) return 'PRO';
  if (monthlyVolume >= 500) return 'TRADER';
  return 'NEWBIE';
}

export function getCommissionRate(monthlyVolume: number): number {
  const level = getUserLevel(monthlyVolume);
  return FEES.TRADER_LEVELS[level].commission;
}

export interface FeesResult {
  assetValue: number;
  platformFee: number;
  platformFeePercent: number;
  escrowFee: number;
  total: number;
  traderLevel: TraderLevel;
}

export function calculateFees(
  amount: number,
  monthlyVolume: number = 0,
  useEscrow: boolean = true
): FeesResult {
  const traderLevel = getUserLevel(monthlyVolume);
  const commissionRate = getCommissionRate(monthlyVolume);

  let platformFee = amount * commissionRate;
  if (platformFee < FEES.MIN_COMMISSION) {
    platformFee = FEES.MIN_COMMISSION;
  }

  const escrowFee = useEscrow ? FEES.ESCROW_FEE : 0;
  const total = amount + platformFee + escrowFee;

  return {
    assetValue: amount,
    platformFee: Math.round(platformFee * 100) / 100,
    platformFeePercent: commissionRate * 100,
    escrowFee,
    total: Math.round(total * 100) / 100,
    traderLevel,
  };
}

export function calculateReferralBonus(referralFees: number): number {
  return Math.round(referralFees * FEES.REFERRAL_COMMISSION * 100) / 100;
}
