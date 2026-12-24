import familyAdBooksBanner from '../assets/images/family_ad_books_banner_1797676302270.jpg';
import adBannerPianoWorld from '../assets/images/ad_banner_piano_world_1797762056436.jpg';
import adBannerDinoPuzzle from '../assets/images/ad_banner_dino_puzzle_1797762056859.jpg';
import adBannerArtStudio from '../assets/images/ad_banner_art_studio_1797762058832.jpg';

export interface AdMobConfig {
  publisherId: string;
  bannerSlotId: string;
  interstitialSlotId: string;
  rewardedSlotId: string;
  nativeSlotId: string;
  appOpenSlotId: string;
  testMode: boolean;
  minIntervalSeconds: number;
  tagForChildDirectedTreatment: boolean;
  tagForUnderAgeOfConsent: boolean;
  maxAdContentRating: 'G';
  nonPersonalizedAdsOnly: boolean;
}

export interface CustomAdUnitIds {
  publisherId: string;
  bannerSlotId: string;
  interstitialSlotId: string;
  rewardedSlotId: string;
  nativeSlotId: string;
  appOpenSlotId: string;
}

export interface FamilyAdCreative {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  accentHex: string;
}

export interface AdStatsSnapshot {
  dateKey: string;
  bannerImpressions: number;
  nativeImpressions: number;
  interstitialViews: number;
  rewardedClipsToday: number;
  appOpenViews: number;
  rewardedStarsEarned: number;
}

export const FAMILY_AD_CREATIVES: FamilyAdCreative[] = [
  {
    id: 'piano_world',
    title: 'Bunny & Owl Music Band',
    subtitle: 'Safe G-rated learning partner · Ages 2–8',
    ctaLabel: 'Info',
    image: adBannerPianoWorld,
    accentHex: '#9274E8',
  },
  {
    id: 'dino_puzzle',
    title: 'Baby Dino Jigsaw Blocks',
    subtitle: 'Family-safe spatial play · Non-personalized',
    ctaLabel: 'Info',
    image: adBannerDinoPuzzle,
    accentHex: '#34A853',
  },
  {
    id: 'art_studio',
    title: 'Puppy Rainbow Art Studio',
    subtitle: 'Creative coloring & drawing · COPPA safe',
    ctaLabel: 'Info',
    image: adBannerArtStudio,
    accentHex: '#4C91E8',
  },
  {
    id: 'storybooks',
    title: 'Storybooks & Learning Tales',
    subtitle: 'Read-aloud kids adventures · Ages 2–8',
    ctaLabel: 'Info',
    image: familyAdBooksBanner,
    accentHex: '#E89B2D',
  },
];

export const DEFAULT_ADMOB_CONFIG: AdMobConfig = {
  publisherId: 'ca-app-pub-3940256099942544~3347511713',
  bannerSlotId: 'ca-app-pub-3940256099942544/6300978111',
  interstitialSlotId: 'ca-app-pub-3940256099942544/1033173712',
  rewardedSlotId: 'ca-app-pub-3940256099942544/5224354917',
  nativeSlotId: 'ca-app-pub-3940256099942544/2247696110',
  appOpenSlotId: 'ca-app-pub-3940256099942544/9257395921',
  testMode: true,
  minIntervalSeconds: 180,
  tagForChildDirectedTreatment: true,
  tagForUnderAgeOfConsent: true,
  maxAdContentRating: 'G',
  nonPersonalizedAdsOnly: true,
};

export interface AdRequestExtras {
  npa: '1';
  tag_for_child_directed_treatment: 1;
  tag_for_under_age_of_consent: 1;
  max_ad_content_rating: 'G';
}

export function getChildSafeAdRequestConfig(): AdRequestExtras {
  return {
    npa: '1',
    tag_for_child_directed_treatment: 1,
    tag_for_under_age_of_consent: 1,
    max_ad_content_rating: 'G',
  };
}

const AD_STATS_KEY = 'kids_studio_ad_stats_v1';
const AD_UNITS_KEY = 'kids_studio_ad_units_v1';
const STAR_BOOST_UNTIL_KEY = 'kids_studio_star_boost_until_v1';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadAdStats(): AdStatsSnapshot {
  const key = todayKey();
  try {
    const raw = localStorage.getItem(AD_STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdStatsSnapshot>;
      if (parsed.dateKey === key) {
        return {
          dateKey: key,
          bannerImpressions: Number(parsed.bannerImpressions) || 0,
          nativeImpressions: Number(parsed.nativeImpressions) || 0,
          interstitialViews: Number(parsed.interstitialViews) || 0,
          rewardedClipsToday: Number(parsed.rewardedClipsToday) || 0,
          appOpenViews: Number(parsed.appOpenViews) || 0,
          rewardedStarsEarned: Number(parsed.rewardedStarsEarned) || 0,
        };
      }
    }
  } catch {
    // Fallback
  }
  return {
    dateKey: key,
    bannerImpressions: 0,
    nativeImpressions: 0,
    interstitialViews: 0,
    rewardedClipsToday: 0,
    appOpenViews: 0,
    rewardedStarsEarned: 0,
  };
}

function saveAdStats(stats: AdStatsSnapshot) {
  try {
    localStorage.setItem(AD_STATS_KEY, JSON.stringify(stats));
  } catch {
    // Storage quota fallback
  }
}

function loadAdUnits(): CustomAdUnitIds {
  try {
    const raw = localStorage.getItem(AD_UNITS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CustomAdUnitIds>;
      return {
        publisherId: parsed.publisherId || DEFAULT_ADMOB_CONFIG.publisherId,
        bannerSlotId: parsed.bannerSlotId || DEFAULT_ADMOB_CONFIG.bannerSlotId,
        interstitialSlotId: parsed.interstitialSlotId || DEFAULT_ADMOB_CONFIG.interstitialSlotId,
        rewardedSlotId: parsed.rewardedSlotId || DEFAULT_ADMOB_CONFIG.rewardedSlotId,
        nativeSlotId: parsed.nativeSlotId || DEFAULT_ADMOB_CONFIG.nativeSlotId,
        appOpenSlotId: parsed.appOpenSlotId || DEFAULT_ADMOB_CONFIG.appOpenSlotId,
      };
    }
  } catch {
    // Fallback
  }
  return {
    publisherId: DEFAULT_ADMOB_CONFIG.publisherId,
    bannerSlotId: DEFAULT_ADMOB_CONFIG.bannerSlotId,
    interstitialSlotId: DEFAULT_ADMOB_CONFIG.interstitialSlotId,
    rewardedSlotId: DEFAULT_ADMOB_CONFIG.rewardedSlotId,
    nativeSlotId: DEFAULT_ADMOB_CONFIG.nativeSlotId,
    appOpenSlotId: DEFAULT_ADMOB_CONFIG.appOpenSlotId,
  };
}

export function getStarBoosterUntil(): number {
  try {
    return Number(localStorage.getItem(STAR_BOOST_UNTIL_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

export function isStarBoosterActive(): boolean {
  return getStarBoosterUntil() > Date.now();
}

export function getStarBoosterRemainingSeconds(): number {
  const remainingMs = getStarBoosterUntil() - Date.now();
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}

class AdMobManagerService {
  private lastInterstitialTime = 0;
  private transitionCount = 0;
  private isAdShowing = false;
  private isAppOpenShowing = false;
  private hasShownAppOpenSession = false;
  private adsEnabled = true;
  private minIntervalSeconds = DEFAULT_ADMOB_CONFIG.minIntervalSeconds;
  private pendingOnClose: (() => void) | null = null;
  private creativeCursor = 0;
  private stats: AdStatsSnapshot = loadAdStats();
  private unitIds: CustomAdUnitIds = loadAdUnits();
  private listeners: ((isShowing: boolean) => void)[] = [];
  private appOpenListeners: ((isShowing: boolean) => void)[] = [];
  private settingsListeners: ((enabled: boolean) => void)[] = [];
  private statsListeners: ((stats: AdStatsSnapshot) => void)[] = [];
  private boostListeners: ((remainingSec: number) => void)[] = [];

  public getUnitIds(): CustomAdUnitIds {
    return { ...this.unitIds };
  }

  public updateUnitIds(next: Partial<CustomAdUnitIds>): CustomAdUnitIds {
    this.unitIds = {
      ...this.unitIds,
      ...next,
    };
    try {
      localStorage.setItem(AD_UNITS_KEY, JSON.stringify(this.unitIds));
    } catch {
      // Storage fallback
    }
    return { ...this.unitIds };
  }

  public resetUnitIdsToTestDefaults(): CustomAdUnitIds {
    this.unitIds = {
      publisherId: DEFAULT_ADMOB_CONFIG.publisherId,
      bannerSlotId: DEFAULT_ADMOB_CONFIG.bannerSlotId,
      interstitialSlotId: DEFAULT_ADMOB_CONFIG.interstitialSlotId,
      rewardedSlotId: DEFAULT_ADMOB_CONFIG.rewardedSlotId,
      nativeSlotId: DEFAULT_ADMOB_CONFIG.nativeSlotId,
      appOpenSlotId: DEFAULT_ADMOB_CONFIG.appOpenSlotId,
    };
    try {
      localStorage.setItem(AD_UNITS_KEY, JSON.stringify(this.unitIds));
    } catch {
      // Storage fallback
    }
    return { ...this.unitIds };
  }

  public isUsingLiveIds(): boolean {
    return !this.unitIds.publisherId.includes('3940256099942544');
  }

  public getNextCreative(): FamilyAdCreative {
    const item = FAMILY_AD_CREATIVES[this.creativeCursor % FAMILY_AD_CREATIVES.length];
    this.creativeCursor += 1;
    return item;
  }

  public getAdStats(): AdStatsSnapshot {
    const key = todayKey();
    if (this.stats.dateKey !== key) {
      this.stats = {
        dateKey: key,
        bannerImpressions: 0,
        nativeImpressions: 0,
        interstitialViews: 0,
        rewardedClipsToday: 0,
        appOpenViews: 0,
        rewardedStarsEarned: 0,
      };
      saveAdStats(this.stats);
    }
    return { ...this.stats };
  }

  public estimateDailyRevenueUsd(dauCount = 10000): {
    bannerUsd: number;
    nativeUsd: number;
    interstitialUsd: number;
    rewardedUsd: number;
    appOpenUsd: number;
    totalDailyUsd: number;
    monthlyUsd: number;
  } {
    // Conservative COPPA/non-personalized eCPM assumptions (USD per 1,000 impressions)
    const scale = Math.max(100, dauCount) / 1000;
    const bannerUsd = scale * 4 * 0.45;
    const nativeUsd = scale * 2.5 * 1.35;
    const interstitialUsd = scale * 1.8 * 2.8;
    const rewardedUsd = scale * 1.4 * 5.2;
    const appOpenUsd = scale * 0.9 * 2.4;
    const totalDailyUsd = bannerUsd + nativeUsd + interstitialUsd + rewardedUsd + appOpenUsd;
    return {
      bannerUsd,
      nativeUsd,
      interstitialUsd,
      rewardedUsd,
      appOpenUsd,
      totalDailyUsd,
      monthlyUsd: totalDailyUsd * 30,
    };
  }

  public subscribeAdStats(callback: (stats: AdStatsSnapshot) => void) {
    this.statsListeners.push(callback);
    callback(this.getAdStats());
    return () => {
      this.statsListeners = this.statsListeners.filter((l) => l !== callback);
    };
  }

  private emitStats() {
    saveAdStats(this.stats);
    const snapshot = { ...this.stats };
    this.statsListeners.forEach((cb) => cb(snapshot));
  }

  public recordBannerImpression() {
    this.getAdStats();
    this.stats.bannerImpressions += 1;
    this.emitStats();
  }

  public recordNativeImpression() {
    this.getAdStats();
    this.stats.nativeImpressions += 1;
    this.emitStats();
  }

  public recordRewardedClipCompleted(starsEarned: number) {
    this.getAdStats();
    this.stats.rewardedClipsToday += 1;
    this.stats.rewardedStarsEarned += Math.max(0, starsEarned);
    this.emitStats();
  }

  public activateStarBooster(minutes = 10) {
    const currentUntil = Math.max(Date.now(), getStarBoosterUntil());
    const nextUntil = currentUntil + Math.max(1, minutes) * 60 * 1000;
    try {
      localStorage.setItem(STAR_BOOST_UNTIL_KEY, String(nextUntil));
    } catch {
      // Storage fallback
    }
    const remaining = Math.ceil((nextUntil - Date.now()) / 1000);
    this.boostListeners.forEach((cb) => cb(remaining));
    try {
      window.dispatchEvent(new CustomEvent('kids-star-boost-updated', { detail: { until: nextUntil } }));
    } catch {
      // Event fallback
    }
    return remaining;
  }

  public subscribeStarBooster(callback: (remainingSec: number) => void) {
    this.boostListeners.push(callback);
    callback(getStarBoosterRemainingSeconds());
    const interval = window.setInterval(() => {
      callback(getStarBoosterRemainingSeconds());
    }, 1000);
    const handleEvent = () => callback(getStarBoosterRemainingSeconds());
    window.addEventListener('kids-star-boost-updated', handleEvent);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('kids-star-boost-updated', handleEvent);
      this.boostListeners = this.boostListeners.filter((l) => l !== callback);
    };
  }

  public subscribeAdState(callback: (isShowing: boolean) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  public subscribeAppOpenState(callback: (isShowing: boolean) => void) {
    this.appOpenListeners.push(callback);
    callback(this.isAppOpenShowing);
    return () => {
      this.appOpenListeners = this.appOpenListeners.filter((l) => l !== callback);
    };
  }

  public triggerAppOpenIfReady(): boolean {
    if (!this.adsEnabled || this.hasShownAppOpenSession || this.isAppOpenShowing || this.isAdShowing) {
      return false;
    }
    this.hasShownAppOpenSession = true;
    this.showAppOpenPreview();
    return true;
  }

  public showAppOpenPreview() {
    this.getAdStats();
    this.stats.appOpenViews += 1;
    this.emitStats();
    this.isAppOpenShowing = true;
    this.appOpenListeners.forEach((cb) => cb(true));
  }

  public closeAppOpen() {
    this.isAppOpenShowing = false;
    this.appOpenListeners.forEach((cb) => cb(false));
  }

  public subscribeAdsEnabled(callback: (enabled: boolean) => void) {
    this.settingsListeners.push(callback);
    callback(this.adsEnabled);
    return () => {
      this.settingsListeners = this.settingsListeners.filter((l) => l !== callback);
    };
  }

  public setAdsEnabled(enabled: boolean) {
    this.adsEnabled = enabled;
    this.settingsListeners.forEach((cb) => cb(enabled));
  }

  public getAdsEnabled(): boolean {
    return this.adsEnabled;
  }

  public setMinIntervalMinutes(minutes: number) {
    this.minIntervalSeconds = Math.max(60, Math.round(minutes * 60));
  }

  public getTransitionCount(): number {
    return this.transitionCount;
  }

  private notifyListeners(isShowing: boolean) {
    this.isAdShowing = isShowing;
    this.listeners.forEach((cb) => cb(isShowing));
  }

  public isShowing(): boolean {
    return this.isAdShowing;
  }

  public shouldShowInterstitial(): boolean {
    if (!this.adsEnabled || this.isAdShowing) return false;
    if (this.transitionCount < 5) return false;
    const elapsedSeconds = (Date.now() - this.lastInterstitialTime) / 1000;
    return elapsedSeconds >= this.minIntervalSeconds;
  }

  public triggerInterstitialIfReady(onAdClosed: () => void): boolean {
    this.transitionCount += 1;
    if (this.shouldShowInterstitial()) {
      this.lastInterstitialTime = Date.now();
      this.transitionCount = 0;
      this.stats.interstitialViews += 1;
      this.emitStats();
      this.pendingOnClose = onAdClosed;
      this.notifyListeners(true);
      return true;
    }
    onAdClosed();
    return false;
  }

  public showInterstitialPreview(onAdClosed?: () => void) {
    this.lastInterstitialTime = Date.now();
    this.stats.interstitialViews += 1;
    this.emitStats();
    this.pendingOnClose = onAdClosed || null;
    this.notifyListeners(true);
  }

  public closeInterstitial() {
    this.notifyListeners(false);
    const cb = this.pendingOnClose;
    this.pendingOnClose = null;
    if (cb) cb();
  }
}

export const adMobService = new AdMobManagerService();
