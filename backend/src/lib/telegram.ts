import { Telegraf, Context } from 'telegraf';
import { config } from '../config/index.js';

const BOT_TOKEN = config.telegram.botToken;
const WEBAPP_URL = process.env.TELEGRAM_WEBAPP_URL || 'https://corelia.app';

export const bot = new Telegraf(BOT_TOKEN);

// ═══════════════════════════════════════════════════════════════════
// BOT COMMANDS
// ═══════════════════════════════════════════════════════════════════

bot.command('start', async (ctx) => {
  const startPayload = ctx.payload; // Deep link parameter

  await ctx.reply(
    `Welcome to Corelia!\n\nThe premium P2P marketplace for digital assets.\n\n` +
    `Secure escrow protection\n` +
    `Verified sellers\n` +
    `Instant TON payments\n\n` +
    `Tap the button below to start trading:`,
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Open Corelia', web_app: { url: WEBAPP_URL } }],
          [{ text: 'How it works', callback_data: 'how_it_works' }],
          [{ text: 'Support', callback_data: 'support' }],
        ],
      },
    }
  );
});

bot.command('help', async (ctx) => {
  await ctx.reply(
    `*Corelia Help*\n\n` +
    `*Commands:*\n` +
    `/start - Open the app\n` +
    `/deals - View your active deals\n` +
    `/auctions - Browse live auctions\n` +
    `/wallet - Manage your wallet\n` +
    `/support - Contact support\n\n` +
    `Need help? Contact @CoreliaSupport`,
    { parse_mode: 'Markdown' }
  );
});

bot.command('deals', async (ctx) => {
  await ctx.reply(
    `*Your Deals*\n\nTap below to manage your deals:`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: 'View Deals', web_app: { url: `${WEBAPP_URL}/deals` } }],
          [{ text: 'New Deal', web_app: { url: `${WEBAPP_URL}/deal/create` } }],
        ],
      },
    }
  );
});

bot.command('auctions', async (ctx) => {
  await ctx.reply(
    `*Live Auctions*\n\nBid on exclusive digital assets:`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Browse Auctions', web_app: { url: `${WEBAPP_URL}/auctions` } }],
          [{ text: 'Create Auction', web_app: { url: `${WEBAPP_URL}/auctions/create` } }],
        ],
      },
    }
  );
});

bot.command('wallet', async (ctx) => {
  await ctx.reply(
    `*Wallet*\n\nManage your TON wallet:`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Open Wallet', web_app: { url: `${WEBAPP_URL}/wallet/connect` } }],
        ],
      },
    }
  );
});

bot.command('support', async (ctx) => {
  await ctx.reply(
    `*Support*\n\n` +
    `Need help? Contact us:\n\n` +
    `Email: support@corelia.app\n` +
    `Telegram: @CoreliaSupport`,
    { parse_mode: 'Markdown' }
  );
});

// ═══════════════════════════════════════════════════════════════════
// CALLBACK HANDLERS
// ═══════════════════════════════════════════════════════════════════

bot.action('how_it_works', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply(
    `*How Corelia Works*\n\n` +
    `*1. List or Browse*\n` +
    `Sellers list digital assets. Buyers browse the marketplace.\n\n` +
    `*2. Secure Deal*\n` +
    `When you find what you want, initiate a deal with escrow protection.\n\n` +
    `*3. Payment*\n` +
    `Pay via TON wallet. Funds are held in escrow.\n\n` +
    `*4. Transfer*\n` +
    `Seller transfers the asset. Buyer confirms receipt.\n\n` +
    `*5. Complete*\n` +
    `Funds released to seller. Both parties can leave reviews.\n\n` +
    `All transactions are protected by smart contract escrow.`,
    { parse_mode: 'Markdown' }
  );
});

bot.action('support', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply(
    `*Support*\n\n` +
    `Need help? Contact us:\n\n` +
    `Email: support@corelia.app\n` +
    `Telegram: @CoreliaSupport`,
    { parse_mode: 'Markdown' }
  );
});

// ═══════════════════════════════════════════════════════════════════
// NOTIFICATION FUNCTIONS
// ═══════════════════════════════════════════════════════════════════

export async function sendNotification(
  chatId: string | number,
  message: string,
  options?: {
    parseMode?: 'Markdown' | 'HTML';
    buttons?: { text: string; url: string }[][];
  }
): Promise<boolean> {
  try {
    await bot.telegram.sendMessage(chatId, message, {
      parse_mode: options?.parseMode || 'Markdown',
      reply_markup: options?.buttons ? {
        inline_keyboard: options.buttons,
      } : undefined,
    });
    return true;
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
    return false;
  }
}

export async function notifyDealUpdate(
  chatId: string | number,
  dealId: string,
  status: string,
  message: string
): Promise<void> {
  await sendNotification(
    chatId,
    `*Deal Update*\n\n${message}`,
    {
      buttons: [
        [{ text: 'View Deal', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

export async function notifyDealCreated(
  chatId: string | number,
  dealId: string,
  assetTitle: string,
  amount: number
): Promise<void> {
  await sendNotification(
    chatId,
    `*New Deal Created*\n\n` +
    `Asset: ${assetTitle}\n` +
    `Amount: $${amount.toLocaleString()}\n\n` +
    `The deal is waiting for confirmation.`,
    {
      buttons: [
        [{ text: 'View Deal', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

export async function notifyPaymentReceived(
  chatId: string | number,
  dealId: string,
  amount: number
): Promise<void> {
  await sendNotification(
    chatId,
    `*Payment Received*\n\n` +
    `$${amount.toLocaleString()} has been received and is held in escrow.\n\n` +
    `Please transfer the asset to the buyer.`,
    {
      buttons: [
        [{ text: 'View Deal', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

export async function notifyAssetTransferred(
  chatId: string | number,
  dealId: string,
  assetTitle: string
): Promise<void> {
  await sendNotification(
    chatId,
    `*Asset Transferred*\n\n` +
    `The seller has transferred: ${assetTitle}\n\n` +
    `Please confirm receipt to release the funds.`,
    {
      buttons: [
        [{ text: 'Confirm Receipt', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

export async function notifyDealCompleted(
  chatId: string | number,
  dealId: string,
  amount: number
): Promise<void> {
  await sendNotification(
    chatId,
    `*Deal Completed*\n\n` +
    `Your deal for $${amount.toLocaleString()} has been completed successfully!\n\n` +
    `Please leave a review for your trading partner.`,
    {
      buttons: [
        [{ text: 'Leave Review', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

export async function notifyDealCancelled(
  chatId: string | number,
  dealId: string,
  reason?: string
): Promise<void> {
  await sendNotification(
    chatId,
    `*Deal Cancelled*\n\n` +
    (reason ? `Reason: ${reason}\n\n` : '') +
    `The deal has been cancelled.`,
    {
      buttons: [
        [{ text: 'View Details', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

export async function notifyDisputeOpened(
  chatId: string | number,
  dealId: string,
  reason: string
): Promise<void> {
  await sendNotification(
    chatId,
    `*Dispute Opened*\n\n` +
    `A dispute has been opened on your deal.\n\n` +
    `Reason: ${reason}\n\n` +
    `Our support team will review the case.`,
    {
      buttons: [
        [{ text: 'View Dispute', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

export async function notifyNewMessage(
  chatId: string | number,
  dealId: string,
  senderName: string
): Promise<void> {
  await sendNotification(
    chatId,
    `*New Message*\n\n` +
    `${senderName} sent you a message about your deal.`,
    {
      buttons: [
        [{ text: 'View Message', url: `${WEBAPP_URL}/deal/${dealId}` }],
      ],
    }
  );
}

// ═══════════════════════════════════════════════════════════════════
// AUCTION NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════

export async function notifyAuctionOutbid(
  chatId: string | number,
  auctionId: string,
  auctionTitle: string,
  newBid: number
): Promise<void> {
  await sendNotification(
    chatId,
    `*Outbid!*\n\n` +
    `Someone placed a higher bid on:\n*${auctionTitle}*\n\n` +
    `New highest bid: $${newBid.toLocaleString()}\n\n` +
    `Place a higher bid to stay in the lead!`,
    {
      buttons: [
        [{ text: 'Place Bid', url: `${WEBAPP_URL}/auctions/${auctionId}` }],
      ],
    }
  );
}

export async function notifyAuctionWon(
  chatId: string | number,
  auctionId: string,
  auctionTitle: string,
  winningBid: number
): Promise<void> {
  await sendNotification(
    chatId,
    `*Congratulations!*\n\n` +
    `You won the auction:\n*${auctionTitle}*\n\n` +
    `Winning bid: $${winningBid.toLocaleString()}\n\n` +
    `Complete the payment to claim your item.`,
    {
      buttons: [
        [{ text: 'Pay Now', url: `${WEBAPP_URL}/auctions/${auctionId}` }],
      ],
    }
  );
}

export async function notifyAuctionEnding(
  chatId: string | number,
  auctionId: string,
  auctionTitle: string,
  minutesLeft: number
): Promise<void> {
  await sendNotification(
    chatId,
    `*Auction Ending Soon!*\n\n` +
    `*${auctionTitle}*\n\n` +
    `Only ${minutesLeft} minutes left!\n\n` +
    `Don't miss your chance to bid.`,
    {
      buttons: [
        [{ text: 'View Auction', url: `${WEBAPP_URL}/auctions/${auctionId}` }],
      ],
    }
  );
}

export async function notifyAuctionSold(
  chatId: string | number,
  auctionId: string,
  auctionTitle: string,
  finalPrice: number
): Promise<void> {
  await sendNotification(
    chatId,
    `*Auction Sold!*\n\n` +
    `Your auction has ended:\n*${auctionTitle}*\n\n` +
    `Final price: $${finalPrice.toLocaleString()}\n\n` +
    `A deal has been created for the transaction.`,
    {
      buttons: [
        [{ text: 'View Details', url: `${WEBAPP_URL}/auctions/${auctionId}` }],
      ],
    }
  );
}

export async function notifyNewReview(
  chatId: string | number,
  rating: number,
  reviewerName: string
): Promise<void> {
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  await sendNotification(
    chatId,
    `*New Review*\n\n` +
    `${reviewerName} left you a ${rating}-star review!\n\n` +
    `${stars}`,
    {
      buttons: [
        [{ text: 'View Profile', url: `${WEBAPP_URL}/profile` }],
      ],
    }
  );
}

// ═══════════════════════════════════════════════════════════════════
// BOT LIFECYCLE
// ═══════════════════════════════════════════════════════════════════

export async function startBot(): Promise<void> {
  if (!BOT_TOKEN) {
    console.warn('Telegram bot token not configured, skipping bot startup');
    return;
  }

  try {
    await bot.launch();
    console.log('Telegram bot started successfully');
  } catch (error) {
    console.error('Failed to start Telegram bot:', error);
  }
}

export async function stopBot(): Promise<void> {
  bot.stop('SIGTERM');
}

// Graceful shutdown
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
