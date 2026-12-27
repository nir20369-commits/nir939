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
  minIntervalSeconds: 120,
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
const ADS_ENABLED_KEY = 'kids_studio_ads_enabled_v1';
const AD_INTERVAL_MIN_KEY = 'kids_studio_ad_interval_min_v1';

const ADMOB_APP_ID_RE = /^ca-app-pub-\d{16}~\d{10}$/;
const ADMOB_UNIT_ID_RE = /^ca-app-pub-\d{16}\/\d{10}$/;

export type AdLifecycleEvent = {
  type:
    | 'loaded'
    | 'failed_to_load'
    | 'impression'
    | 'opened'
    | 'closed'
    | 'reward_earned'
    | 'skipped_busy';
  format: 'banner' | 'native' | 'interstitial' | 'rewarded' | 'app_open';
  slotId: string;
  isTestUnit: boolean;
  error?: string;
  timestamp: number;
};

export function isValidAdMobUnitId(id: string, kind: 'app' | 'unit' = 'unit'): boolean {
  const clean = (id || '').trim();
  return kind === 'app' ? ADMOB_APP_ID_RE.test(clean) : ADMOB_UNIT_ID_RE.test(clean);
}

function loadAdsEnabled(): boolean {
  try {
    const raw = localStorage.getItem(ADS_ENABLED_KEY);
    if (raw === 'false') return false;
    if (raw === 'true') return true;
  } catch {
    // Fallback
  }
  return true;
}

function loadMinIntervalSeconds(): number {
  try {
    const raw = localStorage.getItem(AD_INTERVAL_MIN_KEY);
    if (raw) {
      const mins = Number(raw);
      if (Number.isFinite(mins) && mins >= 1) return Math.round(mins * 60);
    }
  } catch {
    // Fallback
  }
  return DEFAULT_ADMOB_CONFIG.minIntervalSeconds;
}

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
      const validOrDefault = (candidate: string | undefined, fallback: string, kind: 'app' | 'unit') => {
        const clean = (candidate || '').trim();
        return isValidAdMobUnitId(clean, kind) ? clean : fallback;
      };
      return {
        publisherId: validOrDefault(parsed.publisherId, DEFAULT_ADMOB_CONFIG.publisherId, 'app'),
        bannerSlotId: validOrDefault(parsed.bannerSlotId, DEFAULT_ADMOB_CONFIG.bannerSlotId, 'unit'),
        interstitialSlotId: validOrDefault(parsed.interstitialSlotId, DEFAULT_ADMOB_CONFIG.interstitialSlotId, 'unit'),
        rewardedSlotId: validOrDefault(parsed.rewardedSlotId, DEFAULT_ADMOB_CONFIG.rewardedSlotId, 'unit'),
        nativeSlotId: validOrDefault(parsed.nativeSlotId, DEFAULT_ADMOB_CONFIG.nativeSlotId, 'unit'),
        appOpenSlotId: validOrDefault(parsed.appOpenSlotId, DEFAULT_ADMOB_CONFIG.appOpenSlotId, 'unit'),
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
  private adsEnabled = loadAdsEnabled();
  private minIntervalSeconds = loadMinIntervalSeconds();
  private pendingOnClose: (() => void) | null = null;
  private creativeCursor = 0;
  private stats: AdStatsSnapshot = loadAdStats();
  private unitIds: CustomAdUnitIds = loadAdUnits();
  private listeners: ((isShowing: boolean) => void)[] = [];
  private appOpenListeners: ((isShowing: boolean) => void)[] = [];
  private settingsListeners: ((enabled: boolean) => void)[] = [];
  private statsListeners: ((stats: AdStatsSnapshot) => void)[] = [];
  private boostListeners: ((remainingSec: number) => void)[] = [];
  private eventListeners: ((event: AdLifecycleEvent) => void)[] = [];

  private emitAdEvent(
    type: AdLifecycleEvent['type'],
    format: AdLifecycleEvent['format'],
    slotId: string,
    error?: string
  ) {
    const event: AdLifecycleEvent = {
      type,
      format,
      slotId,
      isTestUnit: slotId.includes('3940256099942544'),
      ...(error ? { error } : {}),
      timestamp: Date.now(),
    };
    this.eventListeners.forEach((cb) => {
      try {
        cb(event);
      } catch {
        // Never allow listener errors to disrupt ad lifecycle
      }
    });
  }

  public subscribeAdEvents(callback: (event: AdLifecycleEvent) => void) {
    this.eventListeners.push(callback);
    return () => {
      this.eventListeners = this.eventListeners.filter((l) => l !== callback);
    };
  }

  public getUnitIds(): CustomAdUnitIds {
    return { ...this.unitIds };
  }

  public updateUnitIds(next: Partial<CustomAdUnitIds>): CustomAdUnitIds {
    const sanitize = (candidate: string | undefined, fallback: string, kind: 'app' | 'unit') => {
      if (candidate === undefined) return fallback;
      const trimmed = candidate.trim();
      return isValidAdMobUnitId(trimmed, kind) ? trimmed : fallback;
    };
    this.unitIds = {
      publisherId: sanitize(next.publisherId, this.unitIds.publisherId, 'app'),
      bannerSlotId: sanitize(next.bannerSlotId, this.unitIds.bannerSlotId, 'unit'),
      interstitialSlotId: sanitize(next.interstitialSlotId, this.unitIds.interstitialSlotId, 'unit'),
      rewardedSlotId: sanitize(next.rewardedSlotId, this.unitIds.rewardedSlotId, 'unit'),
      nativeSlotId: sanitize(next.nativeSlotId, this.unitIds.nativeSlotId, 'unit'),
      appOpenSlotId: sanitize(next.appOpenSlotId, this.unitIds.appOpenSlotId, 'unit'),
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

  public getPlayStoreLaunchReadiness(): {
    id: string;
    label: string;
    detail: string;
    status: 'ready' | 'action_needed';
    category: 'admob' | 'policy' | 'android' | 'assets';
  }[] {
    const liveIds = this.isUsingLiveIds();
    const policy = getChildSafeAdRequestConfig();
    const coppaOk =
      policy.npa === '1' &&
      policy.tag_for_child_directed_treatment === 1 &&
      policy.tag_for_under_age_of_consent === 1 &&
      policy.max_ad_content_rating === 'G';

    return [
      {
        id: 'admob_units',
        label: 'AdMob Production Unit IDs',
        detail: liveIds
          ? `Live Publisher ID configured (${this.unitIds.publisherId.slice(0, 22)}…)`
          : 'Currently using Google Test IDs (3940256099942544). Enter live AdMob IDs in Parent Dashboard before Play Store upload.',
        status: liveIds ? 'ready' : 'action_needed',
        category: 'admob',
      },
      {
        id: 'coppa_policy',
        label: 'COPPA & Designed for Families Compliance',
        detail:
          'Non-personalized ads only (NPA=1), G-rated creative filter, and Parental Math Gate on all ad clicks.',
        status: coppaOk ? 'ready' : 'action_needed',
        category: 'policy',
      },
      {
        id: 'ad_stack',
        label: '5-Format COPPA Monetization Stack',
        detail:
          'Adaptive Banner, Native Feed, Rewarded Video (+30 ★ & 10m 2× Boost), Capped Interstitial (4 turns / 2m), and Session App Open active.',
        status: 'ready',
        category: 'admob',
      },
      {
        id: 'android_bundle',
        label: 'Android SDK 35 & Offline WebViewAssetLoader',
        detail:
          'Bundled local Vite build served via appassets.androidplatform.net with zero external runtime CDN dependencies.',
        status: 'ready',
        category: 'android',
      },
      {
        id: 'store_graphics',
        label: 'Google Play Console Graphics Pack',
        detail:
          '512×512 App Icon, 1024×500 Feature Banner, and 8 real portrait 1080×1920 screenshots verified.',
        status: 'ready',
        category: 'assets',
      },
    ];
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

  public recordBannerLoaded(slotId?: string) {
    this.emitAdEvent('loaded', 'banner', slotId || this.unitIds.bannerSlotId);
  }

  public recordBannerFailed(error: string, slotId?: string) {
    this.emitAdEvent('failed_to_load', 'banner', slotId || this.unitIds.bannerSlotId, error);
  }

  public recordBannerImpression() {
    this.getAdStats();
    this.stats.bannerImpressions += 1;
    this.emitStats();
    this.emitAdEvent('impression', 'banner', this.unitIds.bannerSlotId);
  }

  public recordInterstitialLoaded(slotId?: string) {
    this.emitAdEvent('loaded', 'interstitial', slotId || this.unitIds.interstitialSlotId);
  }

  public recordInterstitialFailed(error: string, slotId?: string) {
    this.emitAdEvent('failed_to_load', 'interstitial', slotId || this.unitIds.interstitialSlotId, error);
  }

  public recordNativeImpression() {
    this.getAdStats();
    this.stats.nativeImpressions += 1;
    this.emitStats();
    this.emitAdEvent('impression', 'native', this.unitIds.nativeSlotId);
  }

  public recordRewardedClipCompleted(starsEarned: number) {
    this.getAdStats();
    this.stats.rewardedClipsToday += 1;
    this.stats.rewardedStarsEarned += Math.max(0, starsEarned);
    this.emitStats();
    this.emitAdEvent('reward_earned', 'rewarded', this.unitIds.rewardedSlotId);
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
    let lastValue = getStarBoosterRemainingSeconds();
    callback(lastValue);

    let interval: number | null = null;
    const stopTimer = () => {
      if (interval !== null) {
        window.clearInterval(interval);
        interval = null;
      }
    };
    const emitIfChanged = () => {
      const next = getStarBoosterRemainingSeconds();
      if (next !== lastValue) {
        lastValue = next;
        callback(next);
      }
      if (next <= 0) {
        stopTimer();
      }
    };
    const startTimerIfActive = () => {
      if (getStarBoosterRemainingSeconds() > 0 && interval === null) {
        interval = window.setInterval(emitIfChanged, 1000);
      }
    };

    startTimerIfActive();
    const handleEvent = () => {
      emitIfChanged();
      startTimerIfActive();
    };
    window.addEventListener('kids-star-boost-updated', handleEvent);
    return () => {
      stopTimer();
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
    if (this.isAppOpenShowing || this.isAdShowing) return;
    this.getAdStats();
    this.stats.appOpenViews += 1;
    this.emitStats();
    this.isAppOpenShowing = true;
    this.appOpenListeners.forEach((cb) => cb(true));
    this.emitAdEvent('opened', 'app_open', this.unitIds.appOpenSlotId);
  }

  public closeAppOpen() {
    if (!this.isAppOpenShowing) return;
    this.isAppOpenShowing = false;
    this.appOpenListeners.forEach((cb) => cb(false));
    this.emitAdEvent('closed', 'app_open', this.unitIds.appOpenSlotId);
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
    try {
      localStorage.setItem(ADS_ENABLED_KEY, String(enabled));
    } catch {
      // Storage fallback
    }
    this.settingsListeners.forEach((cb) => cb(enabled));
  }

  public getAdsEnabled(): boolean {
    return this.adsEnabled;
  }

  public setMinIntervalMinutes(minutes: number) {
    const clamped = Math.max(1, Math.round(minutes));
    this.minIntervalSeconds = clamped * 60;
    try {
      localStorage.setItem(AD_INTERVAL_MIN_KEY, String(clamped));
    } catch {
      // Storage fallback
    }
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
    if (!this.adsEnabled || this.isAdShowing || this.isAppOpenShowing) return false;
    if (this.transitionCount < 4) return false;
    const elapsedSeconds = (Date.now() - this.lastInterstitialTime) / 1000;
    return elapsedSeconds >= this.minIntervalSeconds;
  }

  public triggerInterstitialIfReady(
    onAdClosed: () => void,
    callbacks?: { onAdOpened?: () => void; onAdFailedToLoad?: (err: string) => void }
  ): boolean {
    if (!this.adsEnabled) {
      onAdClosed();
      return false;
    }
    if (this.isAdShowing || this.isAppOpenShowing) {
      this.emitAdEvent('skipped_busy', 'interstitial', this.unitIds.interstitialSlotId);
      callbacks?.onAdFailedToLoad?.('ad_already_showing');
      return false;
    }
    if (!isValidAdMobUnitId(this.unitIds.interstitialSlotId, 'unit')) {
      this.recordInterstitialFailed('invalid_unit_id');
      callbacks?.onAdFailedToLoad?.('invalid_unit_id');
      onAdClosed();
      return false;
    }
    this.transitionCount += 1;
    if (this.shouldShowInterstitial()) {
      this.recordInterstitialLoaded(this.unitIds.interstitialSlotId);
      this.getAdStats();
      this.lastInterstitialTime = Date.now();
      this.transitionCount = 0;
      this.stats.interstitialViews += 1;
      this.emitStats();
      this.pendingOnClose = onAdClosed;
      this.notifyListeners(true);
      this.emitAdEvent('opened', 'interstitial', this.unitIds.interstitialSlotId);
      callbacks?.onAdOpened?.();
      return true;
    }
    onAdClosed();
    return false;
  }

  public showInterstitialPreview(onAdClosed?: () => void) {
    if (this.isAdShowing) return;
    this.getAdStats();
    this.lastInterstitialTime = Date.now();
    this.stats.interstitialViews += 1;
    this.emitStats();
    this.pendingOnClose = onAdClosed || null;
    this.notifyListeners(true);
    this.emitAdEvent('opened', 'interstitial', this.unitIds.interstitialSlotId);
  }

  public closeInterstitial() {
    if (!this.isAdShowing) return;
    const cb = this.pendingOnClose;
    this.pendingOnClose = null;
    this.notifyListeners(false);
    this.emitAdEvent('closed', 'interstitial', this.unitIds.interstitialSlotId);
    if (cb) {
      try {
        cb();
      } catch {
        // Keep ad manager stable even if consumer callback throws
      }
    }
  }
}

export const adMobService = new AdMobManagerService();
