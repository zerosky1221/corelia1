export const TRUST_SCORE = {
  // Score components (max 100)
  COMPONENTS: {
    WALLET_CONNECTED: 20,      // TON wallet connected
    TELEGRAM_VERIFIED: 10,     // Telegram verified
    IDENTITY_DOC: 20,          // Identity document (passport/ID)
    ADDRESS_PROOF: 20,         // Address proof
    BANK_LINKED: 10,           // Bank account linked
    DEALS_BONUS: 2,            // +2 per completed deal
    DEALS_MAX_BONUS: 20,       // Max 10 deals × 2 = 20
    RATING_MULTIPLIER: 5,      // (rating - 3) × 5 for rating above 3
  },

  // Verification levels
  LEVELS: {
    0: { min: 0, max: 29, name: 'Unverified', limit: 100, badge: null },
    1: { min: 30, max: 59, name: 'Basic', limit: 1000, badge: 'bronze' },
    2: { min: 60, max: 89, name: 'Verified', limit: 10000, badge: 'silver' },
    3: { min: 90, max: 100, name: 'Premium', limit: Infinity, badge: 'gold' },
  },
};

export interface TrustUser {
  walletConnected: boolean;
  telegramVerified: boolean;
  identityVerified: boolean;
  addressVerified: boolean;
  bankLinked: boolean;
  dealsCompleted: number;
  rating: number;
}

export function calculateTrustScore(user: Partial<TrustUser>): number {
  let score = 0;
  const C = TRUST_SCORE.COMPONENTS;

  // Base components
  if (user.walletConnected) score += C.WALLET_CONNECTED;
  if (user.telegramVerified) score += C.TELEGRAM_VERIFIED;
  if (user.identityVerified) score += C.IDENTITY_DOC;
  if (user.addressVerified) score += C.ADDRESS_PROOF;
  if (user.bankLinked) score += C.BANK_LINKED;

  // Deals bonus (max 20)
  const dealsBonus = Math.min((user.dealsCompleted || 0) * C.DEALS_BONUS, C.DEALS_MAX_BONUS);
  score += dealsBonus;

  // Rating bonus (if > 3)
  const rating = user.rating || 5;
  if (rating > 3) {
    score += Math.round((rating - 3) * C.RATING_MULTIPLIER);
  }

  return Math.min(score, 100);
}

export function getVerificationLevel(score: number): number {
  if (score >= 90) return 3;
  if (score >= 60) return 2;
  if (score >= 30) return 1;
  return 0;
}

export function getDealLimit(level: number): number {
  return TRUST_SCORE.LEVELS[level as keyof typeof TRUST_SCORE.LEVELS]?.limit || 100;
}

export function getLevelInfo(level: number) {
  return TRUST_SCORE.LEVELS[level as keyof typeof TRUST_SCORE.LEVELS];
}
