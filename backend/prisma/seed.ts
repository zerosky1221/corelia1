import { PrismaClient, AssetCategory } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create test users
  const user1 = await prisma.user.upsert({
    where: { telegramId: BigInt(123456789) },
    update: {},
    create: {
      telegramId: BigInt(123456789),
      username: 'alice_trader',
      firstName: 'Alice',
      lastName: 'Smith',
      balance: 1000,
      rating: 4.8,
      dealsCompleted: 15,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { telegramId: BigInt(987654321) },
    update: {},
    create: {
      telegramId: BigInt(987654321),
      username: 'bob_seller',
      firstName: 'Bob',
      lastName: 'Johnson',
      balance: 500,
      rating: 4.5,
      dealsCompleted: 8,
    },
  });

  console.log('Created users:', user1.id, user2.id);

  // Create sample assets
  const assets = await Promise.all([
    prisma.asset.create({
      data: {
        title: 'Premium Telegram Username @coolname',
        description: 'Rare 8-letter username available for immediate transfer. Perfect for personal or business use.',
        category: 'ACCOUNT' as AssetCategory,
        price: 250,
        images: ['/uploads/sample1.jpg'],
        metadata: { length: 8, type: 'username' },
        sellerId: user1.id,
        blockchainHash: 'abc123def456',
      },
    }),
    prisma.asset.create({
      data: {
        title: 'Rare NFT Collection #1234',
        description: 'Exclusive digital artwork from the CryptoArt collection. Verified authenticity.',
        category: 'NFT' as AssetCategory,
        price: 500,
        images: ['/uploads/sample2.jpg'],
        metadata: { collection: 'CryptoArt', tokenId: '1234' },
        sellerId: user2.id,
        blockchainHash: 'def789ghi012',
      },
    }),
    prisma.asset.create({
      data: {
        title: 'Premium Domain cryptoexchange.io',
        description: 'High-value domain perfect for cryptocurrency exchange or trading platform.',
        category: 'DOMAIN' as AssetCategory,
        price: 1500,
        images: ['/uploads/sample3.jpg'],
        metadata: { registrar: 'Namecheap', expiresAt: '2025-12-31' },
        sellerId: user1.id,
        blockchainHash: 'ghi345jkl678',
      },
    }),
    prisma.asset.create({
      data: {
        title: 'Software License - Pro Edition',
        description: 'Lifetime license for professional development software. Transferable.',
        category: 'LICENSE' as AssetCategory,
        price: 99,
        images: ['/uploads/sample4.jpg'],
        metadata: { software: 'DevTools Pro', seats: 1 },
        sellerId: user2.id,
        blockchainHash: 'jkl901mno234',
      },
    }),
  ]);

  console.log('Created', assets.length, 'assets');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
