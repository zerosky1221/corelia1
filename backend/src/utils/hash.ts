import crypto from 'crypto';

export function generateAssetHash(asset: {
  id: string;
  sellerId: string;
  createdAt: Date;
}): string {
  const data = `${asset.id}:${asset.sellerId}:${asset.createdAt.toISOString()}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function generateDealHash(deal: {
  id: string;
  assetId: string;
  buyerId: string;
  sellerId: string;
  amount: string | number;
  createdAt: Date;
}): string {
  const data = `${deal.id}:${deal.assetId}:${deal.buyerId}:${deal.sellerId}:${deal.amount}:${deal.createdAt.toISOString()}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function generateRandomId(length = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}
