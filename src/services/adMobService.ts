import { sounds } from './soundEffects';

export interface AdMobConfig {
  publisherId: string;
  bannerSlotId: string;
  interstitialSlotId: string;
  rewardedSlotId: string;
  testMode: boolean;
  minIntervalSeconds: number; // frequency capping in seconds
}

export const DEFAULT_ADMOB_CONFIG: AdMobConfig = {
  publisherId: 'ca-app-pub-3940256099942544~3347511713', // Google Official Test App ID
  bannerSlotId: 'ca-app-pub-3940256099942544/6300978111', // Google Test Banner ID
  interstitialSlotId: 'ca-app-pub-3940256099942544/1033173712', // Google Test Interstitial ID
  rewardedSlotId: 'ca-app-pub-3940256099942544/5224354917', // Google Test Rewarded Video ID
  testMode: true,
  minIntervalSeconds: 60, // At least 60s between interstitial ads to protect children experience
};

class AdMobManagerService {
  private lastInterstitialTime: number = 0;
  private transitionCount: number = 0;
  private isAdShowing: boolean = false;
  private listeners: ((isShowing: boolean) => void)[] = [];

  public subscribeAdState(callback: (isShowing: boolean) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  private notifyListeners(isShowing: boolean) {
    this.isAdShowing = isShowing;
    this.listeners.forEach((cb) => cb(isShowing));
  }

  public shouldShowInterstitial(): boolean {
    const now = Date.now();
    const timeElapsed = (now - this.lastInterstitialTime) / 1000;
    this.transitionCount += 1;

    // Trigger only if 3+ screen transitions occurred and at least 60 seconds passed
    if (this.transitionCount >= 3 && timeElapsed >= DEFAULT_ADMOB_CONFIG.minIntervalSeconds) {
      return true;
    }
    return false;
  }

  public triggerInterstitialIfReady(onAdClosed: () => void): boolean {
    if (this.shouldShowInterstitial()) {
      this.lastInterstitialTime = Date.now();
      this.transitionCount = 0;
      this.notifyListeners(true);

      // Auto close after 4 seconds simulated ad playback
      setTimeout(() => {
        this.notifyListeners(false);
        onAdClosed();
      }, 4000);

      return true;
    } else {
      onAdClosed();
      return false;
    }
  }

  public closeInterstitial() {
    this.notifyListeners(false);
  }
}

export const adMobService = new AdMobManagerService();
