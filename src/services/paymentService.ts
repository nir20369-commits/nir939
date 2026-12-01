import { UserProgress } from '../types';
import { addPlayerStars, getStoredProgress, saveStoredProgress } from './storage';
import { sounds } from './soundEffects';

export interface PaymentItem {
  id: string;
  title: string;
  description: string;
  priceUsd: number;
  priceInr: number;
  starsAmount: number;
  badgeEmoji: string;
  isPopular?: boolean;
  unlocksMasterPass?: boolean;
}

export interface TransactionReceipt {
  transactionId: string;
  itemId: string;
  itemTitle: string;
  amountUsd: number;
  amountInr: number;
  starsEarned: number;
  timestamp: string;
  paymentMethod: string; // 'Google Pay', 'Credit Card', 'UPI', 'Web Payment API'
  status: 'SUCCESS' | 'FAILED';
}

export const STAR_SHOP_ITEMS: PaymentItem[] = [
  {
    id: 'stars_100',
    title: 'Handful of Stars',
    description: 'Get 100 sparkling learning stars!',
    priceUsd: 0.99,
    priceInr: 80,
    starsAmount: 100,
    badgeEmoji: '⭐',
  },
  {
    id: 'stars_500',
    title: 'Bag of Stars',
    description: 'Get 500 bonus stars + 1 Free Sticker Pack!',
    priceUsd: 3.99,
    priceInr: 320,
    starsAmount: 500,
    badgeEmoji: '🌟',
    isPopular: true,
  },
  {
    id: 'stars_1200',
    title: 'Treasure Chest of Stars',
    description: 'Get 1200 bonus stars + 3 Free Sticker Packs!',
    priceUsd: 7.99,
    priceInr: 650,
    starsAmount: 1200,
    badgeEmoji: '💎',
  },
  {
    id: 'unlimited_pass',
    title: '👑 Unlimited Master Pass',
    description: 'Unlock ALL 6 Sticker Packs + 3000 Stars + Ad-Free Experience!',
    priceUsd: 14.99,
    priceInr: 1190,
    starsAmount: 3000,
    badgeEmoji: '👑',
    unlocksMasterPass: true,
  },
];

class PaymentManagerService {
  private STORAGE_KEY = 'kids_game_payment_history';

  public getReceipts(): TransactionReceipt[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public async processPurchase(
    item: PaymentItem,
    paymentMethod: 'Google Pay' | 'Credit Card' | 'UPI'
  ): Promise<{ success: boolean; receipt: TransactionReceipt; updatedProgress: UserProgress }> {
    const txId = 'TXN_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    const receipt: TransactionReceipt = {
      transactionId: txId,
      itemId: item.id,
      itemTitle: item.title,
      amountUsd: item.priceUsd,
      amountInr: item.priceInr,
      starsEarned: item.starsAmount,
      timestamp: new Date().toISOString(),
      paymentMethod,
      status: 'SUCCESS',
    };

    // Save receipt to storage
    const history = this.getReceipts();
    history.unshift(receipt);
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Storage fallback
    }

    // Award stars & unlock features
    let updatedProgress = addPlayerStars(item.starsAmount);

    if (item.unlocksMasterPass) {
      // Unlock all sticker pack IDs
      const allStickers = ['dino_trex', 'dino_stego', 'dino_egg', 'dino_volcano', 'space_rocket', 'space_alien', 'space_saturn', 'space_ufo', 'fairy_unicorn', 'fairy_wand', 'fairy_castle', 'fairy_dragon', 'ocean_dolphin', 'ocean_turtle', 'ocean_octopus', 'ocean_shell', 'sweet_cupcake', 'sweet_icecream', 'sweet_donut', 'sweet_candy', 'royal_crown', 'royal_trophy', 'royal_shield', 'royal_medal'];
      const combined = Array.from(new Set([...(updatedProgress.unlockedStickers || []), ...allStickers]));
      updatedProgress = {
        ...updatedProgress,
        unlockedStickers: combined,
      };
      saveStoredProgress(updatedProgress);
    }

    sounds.playFanfare();
    return { success: true, receipt, updatedProgress };
  }
}

export const paymentService = new PaymentManagerService();
