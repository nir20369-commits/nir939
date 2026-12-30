import { AppSettings, SavedArtwork, UserProgress, CanvasSticker, DailyCheckInState, AchievementBadge, DailyMission, ScreenType, CustomStickerDef, CelebrationStyle, PetBuddyState, PetCharacterId } from '../types';
import { auth } from '../firebase';
import {
  syncProgressToCloud,
  syncSettingsToCloud,
  syncArtworkToCloud,
  deleteArtworkFromCloud,
} from './firebaseSync';

import { ALL_STICKERS, StickerItemDef } from '../data/stickersCatalog';

const STORAGE_KEYS = {
  PROGRESS: 'kids_game_progress_v2',
  SETTINGS: 'kids_game_settings_v2',
  ARTWORKS: 'kids_game_artworks_v2',
  LOGIN_CALENDAR: 'kids_login_calendar_dates_v1',
  STREAK_MILESTONES: 'kids_claimed_streak_milestones_v1',
  CUSTOM_STICKERS: 'kids_custom_stickers_v1',
  OPENED_STREAK_CHESTS: 'kids_opened_streak_chests_v1',
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffCalendarDays(fromDateKey: string, toDateKey: string): number {
  const [fy, fm, fd] = fromDateKey.split('-').map(Number);
  const [ty, tm, td] = toDateKey.split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return 0;
  const utcFrom = Date.UTC(fy, fm - 1, fd);
  const utcTo = Date.UTC(ty, tm - 1, td);
  return Math.round((utcTo - utcFrom) / (1000 * 60 * 60 * 24));
}

const TODAY_DATE = getLocalDateKey();

export const MISSION_POOL: Omit<DailyMission, 'currentProgress' | 'isCompleted' | 'isClaimed'>[] = [
  {
    id: 'color_pages',
    title: 'Color 2 Pictures',
    description: 'Color and save 2 pictures in Coloring Book!',
    category: 'coloring',
    targetRequirement: 2,
    rewardStars: 15,
    emoji: '🎨',
  },
  {
    id: 'learn_abc',
    title: 'Practice 5 Letters',
    description: 'Practice 5 letters in A to Z Learning!',
    category: 'abc',
    targetRequirement: 5,
    rewardStars: 20,
    emoji: '🔤',
  },
  {
    id: 'play_memory',
    title: 'Play 1 Memory Game',
    description: 'Win 1 Memory Card matching game!',
    category: 'games',
    targetRequirement: 1,
    rewardStars: 15,
    emoji: '🧠',
  },
  {
    id: 'solve_puzzle',
    title: 'Solve 1 Jigsaw Puzzle',
    description: 'Complete 1 fun jigsaw puzzle!',
    category: 'puzzles',
    targetRequirement: 1,
    rewardStars: 20,
    emoji: '🧩',
  },
  {
    id: 'count_numbers',
    title: 'Count 3 Numbers',
    description: 'Practice counting numbers in Numbers game!',
    category: 'numbers',
    targetRequirement: 3,
    rewardStars: 15,
    emoji: '🔢',
  },
  {
    id: 'play_music',
    title: 'Play 8 Piano Notes',
    description: 'Tap 8 colorful keys in Animal Piano Band!',
    category: 'music',
    targetRequirement: 8,
    rewardStars: 20,
    emoji: '🎹',
  },
  {
    id: 'pop_balloons',
    title: 'Pop 15 Balloons',
    description: 'Pop 15 balloons in Mini Games!',
    category: 'games',
    targetRequirement: 15,
    rewardStars: 15,
    emoji: '🎈',
  },
  {
    id: 'win_matching',
    title: 'Win 1 Animal Match',
    description: 'Match animals in Matching Game!',
    category: 'games',
    targetRequirement: 1,
    rewardStars: 15,
    emoji: '🎯',
  },
  {
    id: 'space_explorer',
    title: 'Solve 3 Explorer Quizzes',
    description: 'Answer 3 quizzes in Space & Dino Explorer!',
    category: 'explorer',
    targetRequirement: 3,
    rewardStars: 20,
    emoji: '🚀',
  },
];

export function generateDailyMissionsForDate(dateStr: string): DailyMission[] {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);

  const pool = [...MISSION_POOL];
  const selected: DailyMission[] = [];

  for (let i = 0; i < 3; i++) {
    const idx = (absHash + i * 3) % pool.length;
    const item = pool.splice(idx, 1)[0];
    selected.push({
      ...item,
      currentProgress: 0,
      isCompleted: false,
      isClaimed: false,
    });
  }

  return selected;
}

export const DEFAULT_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'first_steps',
    title: 'First Steps',
    description: 'Welcome to Kids Coloring & Learning Games!',
    category: 'general',
    emoji: '🌟',
    currentProgress: 1,
    targetRequirement: 1,
    isUnlocked: true,
    unlockedAt: new Date().toISOString(),
    rewardStars: 10,
  },
  {
    id: 'master_painter',
    title: 'Master Painter',
    description: 'Save 10 drawings in Coloring Studio!',
    category: 'coloring',
    emoji: '🎨',
    currentProgress: 0,
    targetRequirement: 10,
    isUnlocked: false,
    rewardStars: 30,
  },
  {
    id: 'abc_explorer',
    title: 'ABC Explorer',
    description: 'Master all 26 letters A to Z!',
    category: 'abc',
    emoji: '🔤',
    currentProgress: 3,
    targetRequirement: 26,
    isUnlocked: false,
    rewardStars: 50,
  },
  {
    id: 'number_wizard',
    title: 'Number & Math Wizard',
    description: 'Count numbers up to 100!',
    category: 'math',
    emoji: '🔢',
    currentProgress: 10,
    targetRequirement: 100,
    isUnlocked: false,
    rewardStars: 50,
  },
  {
    id: 'music_maestro',
    title: 'Music Maestro',
    description: 'Play songs in Animal Piano Band!',
    category: 'music',
    emoji: '🎹',
    currentProgress: 1,
    targetRequirement: 3,
    isUnlocked: false,
    rewardStars: 25,
  },
  {
    id: 'puzzle_genius',
    title: 'Puzzle Genius',
    description: 'Complete 5 Jigsaw Puzzles!',
    category: 'puzzles',
    emoji: '🧩',
    currentProgress: 2,
    targetRequirement: 5,
    isUnlocked: false,
    rewardStars: 25,
  },
  {
    id: 'match_maestro',
    title: 'Match Maestro',
    description: 'Win 5 Matching Games!',
    category: 'games',
    emoji: '🎯',
    currentProgress: 1,
    targetRequirement: 5,
    isUnlocked: false,
    rewardStars: 25,
  },
  {
    id: 'memory_champion',
    title: 'Memory Champion',
    description: 'Win 5 Memory Card Games!',
    category: 'games',
    emoji: '🧠',
    currentProgress: 1,
    targetRequirement: 5,
    isUnlocked: false,
    rewardStars: 25,
  },
  {
    id: 'color_shape_prodigy',
    title: 'Color & Shape Prodigy',
    description: 'Master 5 Shapes & Colors!',
    category: 'learning',
    emoji: '📐',
    currentProgress: 3,
    targetRequirement: 5,
    isUnlocked: false,
    rewardStars: 20,
  },
  {
    id: 'streak_hero',
    title: 'Streak Hero',
    description: 'Reach a 7-day Check-In Streak!',
    category: 'general',
    emoji: '🔥',
    currentProgress: 1,
    targetRequirement: 7,
    isUnlocked: false,
    rewardStars: 60,
  },
  {
    id: 'minigame_superstar',
    title: 'Mini-Game Superstar',
    description: 'Pop 50 Balloons in Mini-Games!',
    category: 'games',
    emoji: '🎈',
    currentProgress: 15,
    targetRequirement: 50,
    isUnlocked: false,
    rewardStars: 30,
  },
  {
    id: 'dino_astronaut',
    title: 'Dino & Space Scout',
    description: 'Complete discoveries in Space & Dino Explorer!',
    category: 'explorer',
    emoji: '🦖',
    currentProgress: 1,
    targetRequirement: 5,
    isUnlocked: false,
    rewardStars: 35,
  },
  {
    id: 'streak_champion_14',
    title: '14-Day Streak Legend',
    description: 'Keep a 14-day daily learning streak!',
    category: 'general',
    emoji: '⚡',
    currentProgress: 1,
    targetRequirement: 14,
    isUnlocked: false,
    rewardStars: 100,
  },
  {
    id: 'stories_poet_hero',
    title: 'Stories & Poems Hero',
    description: 'Read stories with karaoke & character voices!',
    category: 'explorer',
    emoji: '📖',
    currentProgress: 1,
    targetRequirement: 6,
    isUnlocked: false,
    rewardStars: 40,
  },
  {
    id: 'barakhadi_superstar',
    title: 'Hindi Barakhadi Superstar',
    description: 'Learn Hindi vowels and Barakhadi letter sounds!',
    category: 'learning',
    emoji: '🪷',
    currentProgress: 3,
    targetRequirement: 12,
    isUnlocked: false,
    rewardStars: 45,
  },
  {
    id: 'magic_sticker_artist',
    title: 'Magic Sticker Book Artist',
    description: 'Decorate fairy, space and dino scenes!',
    category: 'coloring',
    emoji: '✨',
    currentProgress: 1,
    targetRequirement: 6,
    isUnlocked: false,
    rewardStars: 30,
  },
];

const DEFAULT_CHECK_IN: DailyCheckInState = {
  lastClaimDate: '',
  streakDays: 0,
  claimedToday: false,
  history: [],
};

const DEFAULT_SETTINGS: AppSettings = {
  sfxVolume: 0.8,
  musicVolume: 0.3,
  speechVolume: 0.9,
  isMuted: false,
  speechEnabled: true,
  speechPitch: 1.04,
  speechRate: 0.94,
  language: 'en',
  ageGroup: 'preschool',
  childAvatarId: 'leo',
  childName: 'Little Star',
  activeProfileId: 'profile_1',
  screenTimeLimitMinutes: 0,
  bedtimeLockEnabled: false,
  bedtimeStartHour: 20,
  bedtimeEndHour: 7,
  bedtimeForceLocked: false,
  deviceFrameMode: false,
  streakAnimationEnabled: true,
  showDailyStreak: true,
  parentPinEnabled: false,
  parentPin: '1234',
  celebrationStyle: 'confetti',
  celebrationParticlesEnabled: true,
  adsEnabled: true,
  adFrequencyMinutes: 2,
};

const DEFAULT_PROGRESS: UserProgress = {
  totalStars: 30,
  dailyStreak: 1,
  lastActiveDate: TODAY_DATE,
  dailyMissions: generateDailyMissionsForDate(TODAY_DATE),
  dailyMissionsDate: TODAY_DATE,
  dailyHistory: [
    { date: TODAY_DATE, missionsCompletedCount: 0, starsEarned: 0 }
  ],
  screenVisits: {
    home: 1,
    coloring: 2,
    abc: 1,
  },
  coloringSavedCount: 0,
  abcLettersMastered: ['A', 'B', 'C'],
  abcVisitedLetters: ['A', 'B', 'C'],
  abcLearnedLetters: ['A'],
  abcColoringStarted: ['A'],
  abcColoringCompleted: [],
  highestNumberCounted: 10,
  shapesMastered: ['circle', 'square', 'star'],
  colorsLearned: ['red', 'blue', 'yellow', 'green'],
  puzzlesCompleted: 2,
  matchingCompleted: 1,
  memoryWins: 1,
  balloonsPopped: 15,
  miniGamesPlayedCount: 3,
  minutesPlayedToday: 5,
  lastPlayedDate: TODAY_DATE,
  dailyCheckIn: DEFAULT_CHECK_IN,
  unlockedStickers: ['star_gold', 'crown', 'balloon_red', 'happy_sun', 'baby_lion', 'rainbow', 'trophy'],
  favoriteCardIds: ['abc', 'numbers'],
  equippedWandId: 'starlight',
  petBuddy: {
    petId: 'lion',
    hunger: 75,
    happiness: 80,
    energy: 85,
    hatId: null,
    outfitId: 'bowtie_red',
    glassesId: null,
    unlockedItems: ['bowtie_red', 'party_cap'],
    treatsFedCount: 0,
  },
  earnedBadges: [
    {
      id: 'first_steps',
      title: 'First Steps',
      description: 'Welcome to Kids Coloring & Learning Games!',
      icon: '🌟',
      unlockedAt: new Date().toISOString()
    },
    {
      id: 'junior_artist',
      title: 'Junior Artist',
      description: 'Opened the 250+ Coloring Studio!',
      icon: '🎨',
      unlockedAt: new Date().toISOString()
    }
  ],
  achievements: DEFAULT_ACHIEVEMENTS,
};

export function evaluateAchievements(progress: UserProgress): UserProgress {
  const currentAchievements = progress.achievements && progress.achievements.length > 0
    ? [...progress.achievements]
    : DEFAULT_ACHIEVEMENTS.map(a => ({ ...a }));

  let bonusStars = 0;

  const updated = currentAchievements.map(item => {
    let cur = item.currentProgress;

    switch (item.id) {
      case 'master_painter':
        cur = progress.coloringSavedCount || 0;
        break;
      case 'abc_explorer':
        cur = progress.abcLettersMastered ? progress.abcLettersMastered.length : 0;
        break;
      case 'number_wizard':
        cur = progress.highestNumberCounted || 0;
        break;
      case 'puzzle_genius':
        cur = progress.puzzlesCompleted || 0;
        break;
      case 'match_maestro':
        cur = progress.matchingCompleted || 0;
        break;
      case 'memory_champion':
        cur = progress.memoryWins || 0;
        break;
      case 'color_shape_prodigy':
        cur = (progress.shapesMastered ? progress.shapesMastered.length : 0) + (progress.colorsLearned ? progress.colorsLearned.length : 0);
        break;
      case 'streak_hero':
        cur = progress.dailyCheckIn?.streakDays || 0;
        break;
      case 'minigame_superstar':
        cur = progress.balloonsPopped || 0;
        break;
      case 'dino_astronaut':
        cur = (progress.miniGamesPlayedCount || 0) + (progress.coloringSavedCount || 0);
        break;
      default:
        break;
    }

    const isNowUnlocked = cur >= item.targetRequirement;
    const newlyUnlocked = !item.isUnlocked && isNowUnlocked;

    if (newlyUnlocked) {
      bonusStars += item.rewardStars;
    }

    return {
      ...item,
      currentProgress: Math.min(cur, item.targetRequirement),
      isUnlocked: item.isUnlocked || isNowUnlocked,
      unlockedAt: item.unlockedAt || (newlyUnlocked ? new Date().toISOString() : undefined),
    };
  });

  return {
    ...progress,
    totalStars: progress.totalStars + bonusStars,
    achievements: updated,
  };
}

// Rich Canvas Stickers for drag-and-drop onto the coloring canvas
export const CANVAS_STICKERS = [
  { id: 'star_gold', name: 'Golden Star', emoji: '⭐', category: 'celestial' },
  { id: 'crown', name: 'Royal Crown', emoji: '👑', category: 'royal' },
  { id: 'heart', name: 'Sweet Heart', emoji: '💖', category: 'cute' },
  { id: 'balloon_red', name: 'Party Balloon', emoji: '🎈', category: 'party' },
  { id: 'happy_sun', name: 'Smiling Sun', emoji: '☀️', category: 'nature' },
  { id: 'baby_lion', name: 'Cute Lion', emoji: '🦁', category: 'animals' },
  { id: 'puppy', name: 'Puppy Dog', emoji: '🐶', category: 'animals' },
  { id: 'kitten', name: 'Kitty Cat', emoji: '🐱', category: 'animals' },
  { id: 'panda', name: 'Little Panda', emoji: '🐼', category: 'animals' },
  { id: 'rainbow', name: 'Rainbow Arc', emoji: '🌈', category: 'nature' },
  { id: 'butterfly', name: 'Magic Butterfly', emoji: '🦋', category: 'nature' },
  { id: 'flower', name: 'Daisy Flower', emoji: '🌸', category: 'nature' },
  { id: 'sparkles', name: 'Sparkles', emoji: '✨', category: 'magic' },
  { id: 'wand', name: 'Magic Wand', emoji: '🪄', category: 'magic' },
  { id: 'glasses', name: 'Cool Sunglasses', emoji: '🕶️', category: 'costume' },
  { id: 'trophy', name: 'Champion Cup', emoji: '🏆', category: 'awards' },
  { id: 'music', name: 'Music Note', emoji: '🎵', category: 'fun' },
  { id: 'candy', name: 'Sweet Candy', emoji: '🍬', category: 'food' },
];

export const AVAILABLE_STICKERS = CANVAS_STICKERS;

export const DAILY_STREAK_REWARDS = [
  { day: 1, stars: 50, bonus: 'Spiky Stego Sticker', emoji: '🦕', stickerId: 'dino_stego' },
  { day: 2, stars: 75, bonus: 'Super Rocket Sticker', emoji: '🚀', stickerId: 'space_rocket' },
  { day: 3, stars: 100, bonus: 'Gold Star Medal Sticker', emoji: '🥇', stickerId: 'royal_medal' },
  { day: 4, stars: 125, bonus: 'Sparkle Unicorn Sticker', emoji: '🦄', stickerId: 'fairy_unicorn' },
  { day: 5, stars: 150, bonus: 'Diamond Crown Sticker', emoji: '👑', stickerId: 'royal_crown' },
  { day: 6, stars: 200, bonus: 'Baby Dragon Sticker', emoji: '🐉', stickerId: 'fairy_dragon' },
  { day: 7, stars: 300, bonus: 'Grand Trophy + Surprise Chest', emoji: '🏆', stickerId: 'royal_trophy' },
];

export type StreakChestTier = 'bronze' | 'silver' | 'gold';

export interface StreakChestConfig {
  tier: StreakChestTier;
  title: string;
  hinglishCue: string;
  requiredStreakDays: number;
  rewardStars: number;
  preferredRarities: StickerItemDef['rarity'][];
}

export const STREAK_BONUS_CHESTS: StreakChestConfig[] = [
  {
    tier: 'bronze',
    title: 'Bronze Star Chest',
    hinglishCue: 'Roz kholo aur sticker pao!',
    requiredStreakDays: 1,
    rewardStars: 25,
    preferredRarities: ['common', 'rare'],
  },
  {
    tier: 'silver',
    title: 'Silver Sapphire Chest',
    hinglishCue: '3 din streak par unlock!',
    requiredStreakDays: 3,
    rewardStars: 50,
    preferredRarities: ['rare', 'epic'],
  },
  {
    tier: 'gold',
    title: 'Golden Royal Chest',
    hinglishCue: '7 din streak par grand khajana!',
    requiredStreakDays: 7,
    rewardStars: 100,
    preferredRarities: ['epic', 'legendary'],
  },
];

export function getOpenedStreakChestsToday(): StreakChestTier[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OPENED_STREAK_CHESTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { date?: string; tiers?: StreakChestTier[] };
    if (parsed.date !== getLocalDateKey() || !Array.isArray(parsed.tiers)) {
      return [];
    }
    return parsed.tiers;
  } catch {
    return [];
  }
}

export function openStreakBonusChest(tier: StreakChestTier): {
  opened: boolean;
  progress: UserProgress;
  rewardStars: number;
  sticker: StickerItemDef | null;
  isNewSticker: boolean;
  openedToday: StreakChestTier[];
} {
  const current = getStoredProgress();
  const config = STREAK_BONUS_CHESTS.find((c) => c.tier === tier);
  const openedToday = getOpenedStreakChestsToday();
  const activeStreak = Math.max(current.dailyStreak || 1, current.dailyCheckIn?.streakDays || 1);

  if (!config || openedToday.includes(tier) || activeStreak < config.requiredStreakDays) {
    return {
      opened: false,
      progress: current,
      rewardStars: 0,
      sticker: null,
      isNewSticker: false,
      openedToday,
    };
  }

  // Pick a real catalog sticker — prefer locked stickers matching the chest rarity tier
  const unlockedSet = new Set(current.unlockedStickers || []);
  const tierLocked = ALL_STICKERS.filter(
    (s) => !unlockedSet.has(s.id) && config.preferredRarities.includes(s.rarity)
  );
  const anyLocked = ALL_STICKERS.filter((s) => !unlockedSet.has(s.id));
  const tierPool = ALL_STICKERS.filter((s) => config.preferredRarities.includes(s.rarity));

  const candidatePool =
    tierLocked.length > 0 ? tierLocked : anyLocked.length > 0 ? anyLocked : tierPool;
  const chosenSticker =
    candidatePool[Math.floor(Math.random() * candidatePool.length)] || ALL_STICKERS[0];
  const isNewSticker = !unlockedSet.has(chosenSticker.id);

  // If the child already collected every sticker, award extra bonus stars as a duplicate gift!
  const finalStars = isNewSticker ? config.rewardStars : config.rewardStars + 20;
  const nextUnlocked = isNewSticker
    ? [...(current.unlockedStickers || []), chosenSticker.id]
    : current.unlockedStickers || [];

  const today = getLocalDateKey();
  const history = current.dailyHistory || [];
  const todayIdx = history.findIndex((h) => h.date === today);
  const updatedHistory = [...history];
  if (todayIdx >= 0) {
    updatedHistory[todayIdx] = {
      ...updatedHistory[todayIdx],
      starsEarned: updatedHistory[todayIdx].starsEarned + finalStars,
    };
  } else {
    updatedHistory.push({ date: today, missionsCompletedCount: 0, starsEarned: finalStars });
  }

  const nextOpened = Array.from(new Set([...openedToday, tier]));
  try {
    localStorage.setItem(
      STORAGE_KEYS.OPENED_STREAK_CHESTS,
      JSON.stringify({ date: today, tiers: nextOpened })
    );
  } catch {
    // Storage fallback
  }

  const updatedProgress: UserProgress = {
    ...current,
    totalStars: current.totalStars + finalStars,
    unlockedStickers: nextUnlocked,
    dailyHistory: updatedHistory.slice(-30),
  };

  saveStoredProgress(updatedProgress);

  return {
    opened: true,
    progress: updatedProgress,
    rewardStars: finalStars,
    sticker: chosenSticker,
    isNewSticker,
    openedToday: nextOpened,
  };
}

export interface StreakBonusMilestone {
  days: number;
  title: string;
  bonusStars: number;
  badgeEmoji: string;
  description: string;
}

export const STREAK_BONUS_MILESTONES: StreakBonusMilestone[] = [
  { days: 3, title: '3-Day Streak Spark', bonusStars: 25, badgeEmoji: '🔥', description: 'Log in 3 days in a row' },
  { days: 5, title: '5-Day Study Hero', bonusStars: 50, badgeEmoji: '🌟', description: 'Log in 5 days in a row' },
  { days: 7, title: 'Weekly Gold Chest', bonusStars: 100, badgeEmoji: '👑', description: 'Complete a full 7-day week' },
  { days: 14, title: 'Two-Week Champion', bonusStars: 200, badgeEmoji: '🏆', description: 'Keep learning for 14 consecutive days' },
  { days: 30, title: 'Monthly Super Legend', bonusStars: 500, badgeEmoji: '💎', description: 'Complete a 30-day login streak' },
];

export function getLoginCalendarDates(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGIN_CALENDAR);
    const parsed: string[] = raw ? JSON.parse(raw) : [];
    const today = getLocalDateKey();
    if (!parsed.includes(today)) {
      const next = [...parsed, today].sort().slice(-90);
      localStorage.setItem(STORAGE_KEYS.LOGIN_CALENDAR, JSON.stringify(next));
      return next;
    }
    return parsed.sort();
  } catch {
    return [getLocalDateKey()];
  }
}

function recordCalendarLoginDate(dateKey: string): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGIN_CALENDAR);
    const parsed: string[] = raw ? JSON.parse(raw) : [];
    if (!parsed.includes(dateKey)) {
      const next = [...parsed, dateKey].sort().slice(-90);
      localStorage.setItem(STORAGE_KEYS.LOGIN_CALENDAR, JSON.stringify(next));
      return next;
    }
    return parsed.sort();
  } catch {
    return [dateKey];
  }
}

export function getClaimedStreakMilestones(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STREAK_MILESTONES);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

export function claimStreakMilestoneBonus(milestoneDays: number): {
  progress: UserProgress;
  bonusStars: number;
  claimedMilestones: number[];
} {
  const milestone = STREAK_BONUS_MILESTONES.find((m) => m.days === milestoneDays);
  const current = getStoredProgress();
  const claimed = getClaimedStreakMilestones();
  const activeStreak = Math.max(current.dailyStreak || 0, current.dailyCheckIn?.streakDays || 0);

  if (!milestone || activeStreak < milestone.days || claimed.includes(milestone.days)) {
    return { progress: current, bonusStars: 0, claimedMilestones: claimed };
  }

  const nextClaimed = [...claimed, milestone.days];
  try {
    localStorage.setItem(STORAGE_KEYS.STREAK_MILESTONES, JSON.stringify(nextClaimed));
  } catch {
    // Storage fallback
  }

  const today = getLocalDateKey();
  const history = current.dailyHistory || [];
  const todayIdx = history.findIndex((h) => h.date === today);
  const updatedHistory = [...history];
  if (todayIdx >= 0) {
    updatedHistory[todayIdx] = {
      ...updatedHistory[todayIdx],
      starsEarned: updatedHistory[todayIdx].starsEarned + milestone.bonusStars,
    };
  } else {
    updatedHistory.push({ date: today, missionsCompletedCount: 0, starsEarned: milestone.bonusStars });
  }

  const badgeId = `streak_milestone_${milestone.days}`;
  const earnedBadges = [...(current.earnedBadges || [])];
  if (!earnedBadges.some((b) => b.id === badgeId)) {
    earnedBadges.push({
      id: badgeId,
      title: milestone.title,
      description: milestone.description,
      icon: milestone.badgeEmoji,
      unlockedAt: new Date().toISOString(),
    });
  }

  const updated: UserProgress = {
    ...current,
    totalStars: current.totalStars + milestone.bonusStars,
    earnedBadges: earnedBadges.slice(0, 50),
    dailyHistory: updatedHistory.slice(-30),
  };

  saveStoredProgress(updated);
  return { progress: updated, bonusStars: milestone.bonusStars, claimedMilestones: nextClaimed };
}

export function getStoredProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    let progress: UserProgress = raw ? { ...DEFAULT_PROGRESS, ...JSON.parse(raw) } : { ...DEFAULT_PROGRESS };
    let didMutate = !raw;

    const today = getLocalDateKey();
    recordCalendarLoginDate(today);

    // 1. Check & update Daily Streak based on consecutive local login dates
    if (!progress.lastActiveDate) {
      progress.lastActiveDate = today;
      progress.dailyStreak = 1;
      didMutate = true;
    } else if (progress.lastActiveDate !== today) {
      const diffDays = diffCalendarDays(progress.lastActiveDate, today);

      if (diffDays === 1) {
        progress.dailyStreak = (progress.dailyStreak || 1) + 1;
      } else if (diffDays > 1) {
        progress.dailyStreak = 1; // reset streak if missed a day
        if (progress.dailyCheckIn) {
          progress.dailyCheckIn = {
            ...progress.dailyCheckIn,
            streakDays: 0,
            claimedToday: false,
          };
        }
      }
      progress.lastActiveDate = today;
      didMutate = true;
    }

    if (!progress.dailyStreak || progress.dailyStreak < 1) {
      progress.dailyStreak = 1;
      didMutate = true;
    }

    // 2. Check & refresh Daily Missions if date changed
    if (progress.dailyMissionsDate !== today || !progress.dailyMissions || progress.dailyMissions.length === 0) {
      progress.dailyMissions = generateDailyMissionsForDate(today);
      progress.dailyMissionsDate = today;
      didMutate = true;
    }

    if (!progress.screenVisits) {
      progress.screenVisits = { home: 1, coloring: 1, abc: 1 };
      didMutate = true;
    }

    if (!progress.dailyHistory) {
      progress.dailyHistory = [{ date: today, missionsCompletedCount: 0, starsEarned: 0 }];
      didMutate = true;
    }

    // Update claimedToday status dynamically based on current date
    if (progress.dailyCheckIn) {
      const nextClaimedToday = progress.dailyCheckIn.lastClaimDate === today;
      if (progress.dailyCheckIn.claimedToday !== nextClaimedToday) {
        progress.dailyCheckIn = {
          ...progress.dailyCheckIn,
          claimedToday: nextClaimedToday,
        };
        didMutate = true;
      }
    } else {
      progress.dailyCheckIn = DEFAULT_CHECK_IN;
      didMutate = true;
    }

    if (!progress.favoriteCardIds) {
      progress.favoriteCardIds = DEFAULT_PROGRESS.favoriteCardIds;
      didMutate = true;
    }

    if (!progress.petBuddy) {
      progress.petBuddy = { ...DEFAULT_PROGRESS.petBuddy! };
      didMutate = true;
    }

    if (didMutate) {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    }
    return evaluateAchievements(progress);
  } catch {
    return evaluateAchievements(DEFAULT_PROGRESS);
  }
}

export function recordMissionProgress(categoryOrId: string, amount: number = 1): UserProgress {
  const current = getStoredProgress();
  if (!current.dailyMissions) return current;

  const isExactMissionId = MISSION_POOL.some((m) => m.id === categoryOrId);
  let changed = false;
  const updatedMissions = current.dailyMissions.map((m) => {
    const matches = isExactMissionId ? m.id === categoryOrId : m.category === categoryOrId;
    if (matches) {
      const nextProgress = Math.min(m.targetRequirement, m.currentProgress + amount);
      if (nextProgress !== m.currentProgress) {
        changed = true;
        const isCompleted = nextProgress >= m.targetRequirement;
        return { ...m, currentProgress: nextProgress, isCompleted };
      }
    }
    return m;
  });

  if (changed) {
    const updated = { ...current, dailyMissions: updatedMissions };
    saveStoredProgress(updated);
    return updated;
  }
  return current;
}

export function claimDailyMissionReward(missionId: string): { progress: UserProgress; rewardStars: number } {
  const current = getStoredProgress();
  if (!current.dailyMissions) return { progress: current, rewardStars: 0 };

  let stars = 0;
  const updatedMissions = current.dailyMissions.map((m) => {
    if (m.id === missionId && m.isCompleted && !m.isClaimed) {
      stars = m.rewardStars;
      return { ...m, isClaimed: true };
    }
    return m;
  });

  if (stars > 0) {
    const today = new Date().toISOString().split('T')[0];
    const history = current.dailyHistory || [];
    const todayHistIdx = history.findIndex((h) => h.date === today);
    let updatedHistory = [...history];

    if (todayHistIdx >= 0) {
      updatedHistory[todayHistIdx] = {
        ...updatedHistory[todayHistIdx],
        missionsCompletedCount: updatedHistory[todayHistIdx].missionsCompletedCount + 1,
        starsEarned: updatedHistory[todayHistIdx].starsEarned + stars,
      };
    } else {
      updatedHistory.push({
        date: today,
        missionsCompletedCount: 1,
        starsEarned: stars,
      });
    }

    const updated = {
      ...current,
      totalStars: current.totalStars + stars,
      dailyMissions: updatedMissions,
      dailyHistory: updatedHistory.slice(-30),
    };

    saveStoredProgress(updated);
    return { progress: updated, rewardStars: stars };
  }

  return { progress: current, rewardStars: 0 };
}

export function claimDailyMissionBonusChest(): { progress: UserProgress; bonusStars: number } {
  const current = getStoredProgress();
  const today = new Date().toISOString().split('T')[0];
  const allCompletedAndClaimed =
    current.dailyMissions &&
    current.dailyMissions.length > 0 &&
    current.dailyMissions.every((m) => m.isCompleted && m.isClaimed);

  if (!allCompletedAndClaimed || current.dailyMissionsBonusClaimedDate === today) {
    return { progress: current, bonusStars: 0 };
  }

  const bonusStars = 25;
  const history = current.dailyHistory || [];
  const todayHistIdx = history.findIndex((h) => h.date === today);
  const updatedHistory = [...history];
  if (todayHistIdx >= 0) {
    updatedHistory[todayHistIdx] = {
      ...updatedHistory[todayHistIdx],
      starsEarned: updatedHistory[todayHistIdx].starsEarned + bonusStars,
    };
  } else {
    updatedHistory.push({
      date: today,
      missionsCompletedCount: current.dailyMissions.length,
      starsEarned: bonusStars,
    });
  }

  const updated: UserProgress = {
    ...current,
    totalStars: current.totalStars + bonusStars,
    dailyMissionsBonusClaimedDate: today,
    dailyHistory: updatedHistory.slice(-30),
  };

  saveStoredProgress(updated);
  return { progress: updated, bonusStars };
}

export function recordScreenVisit(screen: ScreenType): UserProgress {
  const current = getStoredProgress();
  const visits = { ...(current.screenVisits || {}) };
  visits[screen] = (visits[screen] || 0) + 1;
  const updated = { ...current, screenVisits: visits };
  saveStoredProgress(updated);
  return updated;
}

export function saveStoredProgress(progress: UserProgress, skipCloudSync = false): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kids-progress-updated', { detail: progress }));
    }
    if (!skipCloudSync && auth.currentUser) {
      void syncProgressToCloud(auth.currentUser.uid, progress).catch(() => {});
    }
  } catch {
    // Storage fallback
  }
}

export function claimDailyCheckInReward(): {
  progress: UserProgress;
  rewardStars: number;
  streak: number;
  unlockedStickerId?: string;
} {
  const current = getStoredProgress();
  const today = getLocalDateKey();
  recordCalendarLoginDate(today);

  if (current.dailyCheckIn?.lastClaimDate === today) {
    return {
      progress: current,
      rewardStars: 0,
      streak: Math.max(1, current.dailyCheckIn?.streakDays || current.dailyStreak || 1),
    };
  }

  let claimStreak = current.dailyCheckIn?.streakDays || 0;
  const lastDate = current.dailyCheckIn?.lastClaimDate;

  if (lastDate) {
    const diffDays = diffCalendarDays(lastDate, today);
    if (diffDays === 1) {
      claimStreak = Math.max(1, claimStreak) + 1;
    } else if (diffDays === 0) {
      return { progress: current, rewardStars: 0, streak: Math.max(1, claimStreak) };
    } else {
      // Missed one or more days: restart streak at Day 1
      claimStreak = 1;
    }
  } else {
    claimStreak = 1;
  }

  const daySlot = ((claimStreak - 1) % DAILY_STREAK_REWARDS.length) + 1;
  const rewardConfig = DAILY_STREAK_REWARDS[daySlot - 1] || DAILY_STREAK_REWARDS[0];
  const rewardStars = rewardConfig.stars;

  const updatedDaily: DailyCheckInState = {
    lastClaimDate: today,
    streakDays: claimStreak,
    claimedToday: true,
    history: Array.from(new Set([...(current.dailyCheckIn?.history || []), today])).slice(-60),
  };

  const nextStickers = rewardConfig.stickerId && !current.unlockedStickers.includes(rewardConfig.stickerId)
    ? [...current.unlockedStickers, rewardConfig.stickerId]
    : current.unlockedStickers;

  const history = current.dailyHistory || [];
  const todayHistIdx = history.findIndex((h) => h.date === today);
  const updatedHistory = [...history];
  if (todayHistIdx >= 0) {
    updatedHistory[todayHistIdx] = {
      ...updatedHistory[todayHistIdx],
      starsEarned: updatedHistory[todayHistIdx].starsEarned + rewardStars,
    };
  } else {
    updatedHistory.push({ date: today, missionsCompletedCount: 0, starsEarned: rewardStars });
  }

  const updatedProgress: UserProgress = {
    ...current,
    dailyStreak: claimStreak,
    lastActiveDate: today,
    totalStars: current.totalStars + rewardStars,
    unlockedStickers: nextStickers,
    dailyCheckIn: updatedDaily,
    dailyHistory: updatedHistory.slice(-30),
  };

  if (claimStreak >= 7 && !updatedProgress.earnedBadges.some((b) => b.id === 'weekly_champion')) {
    updatedProgress.earnedBadges.push({
      id: 'weekly_champion',
      title: '7-Day Champion',
      description: 'Completed a 7-day learning streak!',
      icon: '👑',
      unlockedAt: new Date().toISOString(),
    });
  }

  saveStoredProgress(updatedProgress);
  return {
    progress: updatedProgress,
    rewardStars,
    streak: claimStreak,
    unlockedStickerId: rewardConfig.stickerId,
  };
}

export function getCurrentDailyStreakSlot(progress: UserProgress): {
  streakCount: number;
  cycleDay: number;
  claimedToday: boolean;
  rewardConfig: (typeof DAILY_STREAK_REWARDS)[number];
} {
  const today = getLocalDateKey();
  const claimedToday = Boolean(progress.dailyCheckIn?.lastClaimDate === today);
  const lastClaimDate = progress.dailyCheckIn?.lastClaimDate;
  let nextStreak = Math.max(1, progress.dailyCheckIn?.streakDays || progress.dailyStreak || 1);

  if (!claimedToday && lastClaimDate) {
    const diff = diffCalendarDays(lastClaimDate, today);
    if (diff === 1) {
      nextStreak = Math.max(1, progress.dailyCheckIn?.streakDays || 0) + 1;
    } else if (diff > 1) {
      nextStreak = 1;
    }
  } else if (!claimedToday && !lastClaimDate) {
    nextStreak = 1;
  } else if (claimedToday) {
    nextStreak = Math.max(1, progress.dailyCheckIn?.streakDays || progress.dailyStreak || 1);
  }

  const cycleDay = ((Math.max(1, nextStreak) - 1) % DAILY_STREAK_REWARDS.length) + 1;
  return {
    streakCount: Math.max(1, nextStreak),
    cycleDay,
    claimedToday,
    rewardConfig: DAILY_STREAK_REWARDS[cycleDay - 1] || DAILY_STREAK_REWARDS[0],
  };
}

export function addPlayerStars(amount: number, options?: { skipMultiplier?: boolean }): UserProgress {
  const current = getStoredProgress();
  let finalAmount = amount;
  if (amount > 0 && !options?.skipMultiplier) {
    try {
      const boostUntil = Number(localStorage.getItem('kids_studio_star_boost_until_v1') || 0) || 0;
      if (boostUntil > Date.now()) {
        finalAmount = amount * 2;
      }
    } catch {
      // Storage fallback
    }
  }
  const updated: UserProgress = {
    ...current,
    totalStars: current.totalStars + finalAmount,
  };

  if (updated.totalStars >= 50 && !updated.earnedBadges.some(b => b.id === 'star_collector')) {
    updated.earnedBadges.push({
      id: 'star_collector',
      title: 'Star Collector',
      description: 'Earned 50 sparkling stars!',
      icon: '✨',
      unlockedAt: new Date().toISOString()
    });
  }

  if (updated.totalStars >= 100 && !updated.earnedBadges.some(b => b.id === 'century_star')) {
    updated.earnedBadges.push({
      id: 'century_star',
      title: 'Grand Explorer',
      description: 'Reached 100 stars milestone!',
      icon: '👑',
      unlockedAt: new Date().toISOString()
    });
  }

  saveStoredProgress(updated);
  return updated;
}

export interface StreakGoldMedal {
  id: string;
  requiredDays: number;
  title: string;
  subtitle: string;
  emblem: string;
  rewardStars: number;
  ribbonColor: string;
}

export const STREAK_GOLD_MEDALS: StreakGoldMedal[] = [
  {
    id: 'streak_medal_1',
    requiredDays: 1,
    title: 'First Spark Medal',
    subtitle: '1-Day Learning Streak',
    emblem: '🌟',
    rewardStars: 10,
    ribbonColor: '#0EA5E9',
  },
  {
    id: 'streak_medal_2',
    requiredDays: 2,
    title: 'Double Star Trooper',
    subtitle: '2-Day Learning Streak',
    emblem: '⚡',
    rewardStars: 15,
    ribbonColor: '#3B82F6',
  },
  {
    id: 'streak_medal_3',
    requiredDays: 3,
    title: 'Rising Sun Gold Medal',
    subtitle: '3-Day Learning Streak',
    emblem: '🏅',
    rewardStars: 20,
    ribbonColor: '#F43F5E',
  },
  {
    id: 'streak_medal_5',
    requiredDays: 5,
    title: 'Super Scholar Gold Medal',
    subtitle: '5-Day Learning Streak',
    emblem: '🎖️',
    rewardStars: 35,
    ribbonColor: '#8B5CF6',
  },
  {
    id: 'streak_medal_7',
    requiredDays: 7,
    title: 'Royal Crown Gold Medal',
    subtitle: '7-Day Learning Streak',
    emblem: '👑',
    rewardStars: 50,
    ribbonColor: '#E11D48',
  },
  {
    id: 'streak_medal_10',
    requiredDays: 10,
    title: 'Golden Champion Cup',
    subtitle: '10-Day Learning Streak',
    emblem: '🏆',
    rewardStars: 75,
    ribbonColor: '#F59E0B',
  },
  {
    id: 'streak_medal_14',
    requiredDays: 14,
    title: 'Diamond Star Legend Medal',
    subtitle: '14-Day Learning Streak',
    emblem: '💎',
    rewardStars: 100,
    ribbonColor: '#059669',
  },
  {
    id: 'streak_medal_21',
    requiredDays: 21,
    title: 'Galaxy Master Trophy',
    subtitle: '21-Day Learning Streak',
    emblem: '🌌',
    rewardStars: 150,
    ribbonColor: '#6366F1',
  },
  {
    id: 'streak_medal_30',
    requiredDays: 30,
    title: 'Supreme Legend Grand Crest',
    subtitle: '30-Day Learning Streak',
    emblem: '🪷',
    rewardStars: 250,
    ribbonColor: '#EC4899',
  },
];

export function collectStreakGoldMedal(medalId: string): {
  progress: UserProgress;
  collected: boolean;
  medal?: StreakGoldMedal;
} {
  const medal = STREAK_GOLD_MEDALS.find((m) => m.id === medalId);
  const current = getStoredProgress();
  if (!medal) return { progress: current, collected: false };

  const currentStreak = Math.max(
    current.dailyCheckIn?.streakDays || 0,
    current.dailyStreak || 0
  );
  if (currentStreak < medal.requiredDays) {
    return { progress: current, collected: false, medal };
  }

  const alreadyCollected = (current.earnedBadges || []).some((b) => b.id === medal.id);
  if (alreadyCollected) {
    return { progress: current, collected: false, medal };
  }

  const updated: UserProgress = {
    ...current,
    totalStars: current.totalStars + medal.rewardStars,
    earnedBadges: [
      ...(current.earnedBadges || []),
      {
        id: medal.id,
        title: medal.title,
        description: medal.subtitle,
        icon: medal.emblem,
        unlockedAt: new Date().toISOString(),
      },
    ].slice(0, 50),
  };

  saveStoredProgress(updated);
  return { progress: updated, collected: true, medal };
}

export function getStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: AppSettings, skipCloudSync = false): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kids-settings-updated', { detail: settings }));
    }
    if (!skipCloudSync && auth.currentUser) {
      void syncSettingsToCloud(auth.currentUser.uid, settings).catch(() => {});
    }
  } catch {
    // Storage fallback
  }
}

export function getCelebrationPrefs(): { style: CelebrationStyle; enabled: boolean } {
  const s = getStoredSettings();
  const enabled = s.celebrationParticlesEnabled !== false && s.celebrationStyle !== 'off';
  return {
    style: s.celebrationStyle || 'confetti',
    enabled,
  };
}

export function getCustomStickers(): CustomStickerDef[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_STICKERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomSticker(sticker: CustomStickerDef): CustomStickerDef[] {
  try {
    const existing = getCustomStickers().filter((s) => s.id !== sticker.id);
    const updated = [sticker, ...existing].slice(0, 48);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_STICKERS, JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kids-custom-stickers-updated', { detail: updated }));
    }
    return updated;
  } catch {
    return [];
  }
}

export function deleteCustomSticker(id: string): CustomStickerDef[] {
  try {
    const updated = getCustomStickers().filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_STICKERS, JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kids-custom-stickers-updated', { detail: updated }));
    }
    return updated;
  } catch {
    return [];
  }
}

export interface PetRoomArtwork {
  id: string;
  title: string;
  dataUrl: string;
  hungAt: number;
}

const PET_ROOM_ART_KEY = 'kids_pet_room_wall_art';

export function savePetRoomArtwork(art: { id: string; title: string; dataUrl: string }): void {
  try {
    const payload: PetRoomArtwork = {
      id: art.id,
      title: art.title,
      dataUrl: art.dataUrl,
      hungAt: Date.now(),
    };
    localStorage.setItem(PET_ROOM_ART_KEY, JSON.stringify(payload));
  } catch {
    // storage quota fallback
  }
}

export function getPetRoomArtwork(): PetRoomArtwork | null {
  try {
    const raw = localStorage.getItem(PET_ROOM_ART_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PetRoomArtwork;
      if (parsed && parsed.dataUrl) return parsed;
    }
    const arts = getSavedArtworks();
    if (arts.length > 0 && arts[0].dataUrl) {
      return {
        id: arts[0].id,
        title: arts[0].title,
        dataUrl: arts[0].dataUrl,
        hungAt: arts[0].timestamp,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getSavedArtworks(): SavedArtwork[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ARTWORKS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}


export function saveArtwork(
  titleOrArt: any,
  dataUrl?: string,
  options?: any
): any[] {
  if (typeof titleOrArt === "object") {
    return saveNewArtwork(titleOrArt.title, titleOrArt.thumbnailUrl || titleOrArt.drawingDataUrl || "", {
      drawingDataUrl: titleOrArt.drawingDataUrl,
      templateId: titleOrArt.templateId,
      stickers: titleOrArt.stickers,
      existingId: titleOrArt.id
    });
  }
  return saveNewArtwork(titleOrArt, dataUrl || "", options);
}

export function saveNewArtwork(
  title: string,
  dataUrl: string,
  options?: {
    drawingDataUrl?: string;
    templateId?: string;
    stickers?: CanvasSticker[];
    existingId?: string;
  }
): SavedArtwork[] {
  try {
    const current = getSavedArtworks();
    const id = options?.existingId || 'art_' + Date.now();

    const newArt: SavedArtwork = {
      id,
      title,
      timestamp: Date.now(),
      dataUrl,
      drawingDataUrl: options?.drawingDataUrl,
      templateId: options?.templateId,
      stickers: options?.stickers || [],
    };

    // If existing, replace; otherwise prepend
    const filtered = current.filter(a => a.id !== id);
    const updated = [newArt, ...filtered].slice(0, 36);
    localStorage.setItem(STORAGE_KEYS.ARTWORKS, JSON.stringify(updated));

    // Automatically hang the kid's newest finished painting in the Pet Buddy room frame!
    savePetRoomArtwork({ id: newArt.id, title: newArt.title, dataUrl: newArt.dataUrl });

    const prog = getStoredProgress();
    prog.coloringSavedCount = updated.length;
    if (!prog.earnedBadges.some(b => b.id === 'master_colorist')) {
      prog.earnedBadges.push({
        id: 'master_colorist',
        title: 'Master Colorist',
        description: 'Saved your first custom colored painting!',
        icon: '🎨',
        unlockedAt: new Date().toISOString()
      });
    }
    saveStoredProgress(prog);

    if (auth.currentUser) {
      void syncArtworkToCloud(auth.currentUser.uid, newArt).catch(() => {});
    }

    return updated;
  } catch {
    return [];
  }
}

export function deleteSavedArtwork(id: string): SavedArtwork[] {
  try {
    const current = getSavedArtworks();
    const updated = current.filter(a => a.id !== id);
    localStorage.setItem(STORAGE_KEYS.ARTWORKS, JSON.stringify(updated));
    if (auth.currentUser) {
      void deleteArtworkFromCloud(auth.currentUser.uid, id).catch(() => {});
    }
    return updated;
  } catch {
    return [];
  }
}

export function recordLetterVisited(letter: string): UserProgress {
  const current = getStoredProgress();
  const visited = new Set(current.abcVisitedLetters || []);
  visited.add(letter);
  const updated: UserProgress = {
    ...current,
    abcVisitedLetters: Array.from(visited),
  };
  saveStoredProgress(updated);
  return updated;
}

export function toggleLetterLearned(letter: string): { progress: UserProgress; isLearned: boolean } {
  const current = getStoredProgress();
  const learned = new Set(current.abcLearnedLetters || []);
  let isLearned = false;
  let starBonus = 0;

  if (learned.has(letter)) {
    learned.delete(letter);
    isLearned = false;
  } else {
    learned.add(letter);
    isLearned = true;
    starBonus = 5;
  }

  const updated: UserProgress = {
    ...current,
    totalStars: current.totalStars + starBonus,
    abcLearnedLetters: Array.from(learned),
  };

  if (learned.size === 26 && !updated.earnedBadges.some(b => b.id === 'alphabet_master')) {
    updated.earnedBadges.push({
      id: 'alphabet_master',
      title: 'Alphabet Master',
      description: 'Mastered all 26 letters of the English Alphabet!',
      icon: '🔤',
      unlockedAt: new Date().toISOString()
    });
  }

  saveStoredProgress(updated);
  return { progress: updated, isLearned };
}

export function recordLetterColoringStarted(letter: string): UserProgress {
  const current = getStoredProgress();
  const started = new Set(current.abcColoringStarted || []);
  started.add(letter);
  const updated: UserProgress = {
    ...current,
    abcColoringStarted: Array.from(started),
  };
  saveStoredProgress(updated);
  return updated;
}

export function recordLetterColoringCompleted(letter: string): UserProgress {
  const current = getStoredProgress();
  const completed = new Set(current.abcColoringCompleted || []);
  completed.add(letter);
  const updated: UserProgress = {
    ...current,
    abcColoringCompleted: Array.from(completed),
  };
  saveStoredProgress(updated);
  return updated;
}

export function toggleFavoriteCard(cardId: string): { progress: UserProgress; isFavorite: boolean } {
  const current = getStoredProgress();
  const existing = current.favoriteCardIds || [];
  const exists = existing.includes(cardId);
  const next = exists ? existing.filter((id) => id !== cardId) : [cardId, ...existing].slice(0, 12);
  const updated: UserProgress = {
    ...current,
    favoriteCardIds: next,
  };
  saveStoredProgress(updated);
  return { progress: updated, isFavorite: !exists };
}

export function equipMagicianWand(wandId: string): UserProgress {
  const current = getStoredProgress();
  const updated: UserProgress = {
    ...current,
    equippedWandId: wandId,
  };
  saveStoredProgress(updated);
  return updated;
}

export function updateWandCustomization(patch: {
  wandId?: string;
  chimeId?: string;
  parentUnlockedWands?: boolean;
}): UserProgress {
  const current = getStoredProgress();
  const updated: UserProgress = {
    ...current,
    ...(patch.wandId !== undefined ? { equippedWandId: patch.wandId } : {}),
    ...(patch.chimeId !== undefined ? { equippedWandChimeId: patch.chimeId } : {}),
    ...(patch.parentUnlockedWands !== undefined
      ? { parentUnlockedWands: patch.parentUnlockedWands }
      : {}),
  };
  saveStoredProgress(updated);
  return updated;
}

export interface PetCharacterDef {
  id: PetCharacterId;
  name: string;
  hindiTag: string;
  emoji: string;
  bgGradient: string;
  voiceGreeting: string;
}

export const PET_CHARACTERS: PetCharacterDef[] = [
  { id: 'lion', name: 'Leo Lion', hindiTag: 'Sheru', emoji: '🦁', bgGradient: 'from-amber-100 to-orange-100', voiceGreeting: 'Roar! Main hoon Sheru! Mujhe khana aur kapde chahiye!' },
  { id: 'bunny', name: 'Coco Bunny', hindiTag: 'Khargosh', emoji: '🐰', bgGradient: 'from-pink-100 to-rose-100', voiceGreeting: 'Hop hop! Main hoon Coco! Chalo khelte hain!' },
  { id: 'dino', name: 'Dino Rex', hindiTag: 'Chhota Dino', emoji: '🦕', bgGradient: 'from-emerald-100 to-teal-100', voiceGreeting: 'Stomp stomp! Main hoon Dino! Chalo stars jeetein!' },
  { id: 'unicorn', name: 'Luna Unicorn', hindiTag: 'Jaadui Dost', emoji: '🦄', bgGradient: 'from-purple-100 to-fuchsia-100', voiceGreeting: 'Sparkle! Main hoon Luna! Chalo rainbow sajayein!' },
  { id: 'puppy', name: 'Bruno Puppy', hindiTag: 'Pyaara Pillu', emoji: '🐶', bgGradient: 'from-sky-100 to-blue-100', voiceGreeting: 'Woof woof! Main hoon Bruno! Tumhara best friend!' },
  { id: 'panda', name: 'Momo Panda', hindiTag: 'Cute Panda', emoji: '🐼', bgGradient: 'from-slate-100 to-emerald-100', voiceGreeting: 'Namaste! Main hoon Momo Panda! Mujhe apple pasand hai!' },
];

export interface PetFoodItem {
  id: string;
  name: string;
  emoji: string;
  costStars: number;
  hungerBoost: number;
  happinessBoost: number;
  energyBoost: number;
  reactionLine: string;
}

export const PET_FOOD_ITEMS: PetFoodItem[] = [
  { id: 'apple', name: 'Crisp Apple', emoji: '🍎', costStars: 2, hungerBoost: 18, happinessBoost: 10, energyBoost: 8, reactionLine: 'Crunch crunch! Yummy laal seb bahut tasty hai!' },
  { id: 'banana', name: 'Sweet Banana', emoji: '🍌', costStars: 2, hungerBoost: 16, happinessBoost: 12, energyBoost: 12, reactionLine: 'Mmm! Kela khaake full energy aa gayi!' },
  { id: 'milk', name: 'Warm Milk', emoji: '🥛', costStars: 3, hungerBoost: 20, happinessBoost: 14, energyBoost: 16, reactionLine: 'Slurp! Doodh peeke main strong ban gaya!' },
  { id: 'mango', name: 'Golden Mango', emoji: '🥭', costStars: 4, hungerBoost: 25, happinessBoost: 20, energyBoost: 14, reactionLine: 'Waah! Meetha aam mera favourite hai!' },
  { id: 'cupcake', name: 'Star Cupcake', emoji: '🧁', costStars: 5, hungerBoost: 22, happinessBoost: 30, energyBoost: 20, reactionLine: 'Woohoo! Rainbow cupcake khaake dil khush ho gaya!' },
];

export interface PetWardrobeItem {
  id: string;
  slot: 'hat' | 'outfit' | 'glasses';
  name: string;
  emoji: string;
  costStars: number;
  reactionLine: string;
}

export const PET_WARDROBE_ITEMS: PetWardrobeItem[] = [
  { id: 'party_cap', slot: 'hat', name: 'Party Cap', emoji: '🥳', costStars: 0, reactionLine: 'Yay! Birthday party cap lagake mast lag raha hoon!' },
  { id: 'explorer_cap', slot: 'hat', name: 'Explorer Cap', emoji: '🧢', costStars: 0, reactionLine: 'Cool blue cap! Naye adventures ke liye ready!' },
  { id: 'crown', slot: 'hat', name: 'Royal Crown', emoji: '👑', costStars: 12, reactionLine: 'Waah! Golden crown pehen ke main superstar king ban gaya!' },
  { id: 'wizard_hat', slot: 'hat', name: 'Magic Hat', emoji: '🎩', costStars: 15, reactionLine: 'Abracadabra! Jaadui topi ready hai!' },
  { id: 'astronaut_helmet', slot: 'hat', name: 'Space Helmet', emoji: '👩‍🚀', costStars: 16, reactionLine: 'Blast off! Space mission ke liye helmet ready!' },
  { id: 'bowtie_red', slot: 'outfit', name: 'Red Bowtie', emoji: '🎀', costStars: 0, reactionLine: 'So cute! Lal bowtie kitni sundar hai!' },
  { id: 'star_vest', slot: 'outfit', name: 'Star Vest', emoji: '🦺', costStars: 0, reactionLine: 'Wow! Blue star vest bahut stylish lag raha hai!' },
  { id: 'scarf_warm', slot: 'outfit', name: 'Rainbow Scarf', emoji: '🧣', costStars: 10, reactionLine: 'Cozy aur rang-biranga scarf bahut accha hai!' },
  { id: 'magician_cloak', slot: 'outfit', name: 'Magic Cloak', emoji: '🪄', costStars: 15, reactionLine: 'Chhoo mantar! Jaadui magician cloak chamak raha hai!' },
  { id: 'hero_cape', slot: 'outfit', name: 'Hero Cape', emoji: '🦸', costStars: 18, reactionLine: 'Super Buddy ready! Udne ke liye taiyar!' },
  { id: 'round_specs', slot: 'glasses', name: 'Blue Specs', emoji: '🤓', costStars: 0, reactionLine: 'Smart look! Blue specs lagake padhai mein maza aayega!' },
  { id: 'star_shades', slot: 'glasses', name: 'Cool Shades', emoji: '🕶️', costStars: 8, reactionLine: 'Cool buddy style! Ekdam hero look!' },
  { id: 'flower_glasses', slot: 'glasses', name: 'Blossom Specs', emoji: '👓', costStars: 8, reactionLine: 'Kitne pyare pink blossom specs hain!' },
  { id: 'rainbow_visor', slot: 'glasses', name: 'Rainbow Visor', emoji: '🥽', costStars: 12, reactionLine: 'Future hero visor! Full rainbow chamak!' },
];

export function selectPetCharacter(petId: PetCharacterId): UserProgress {
  const current = getStoredProgress();
  const basePet: PetBuddyState = current.petBuddy || { ...DEFAULT_PROGRESS.petBuddy! };
  const updated: UserProgress = {
    ...current,
    petBuddy: {
      ...basePet,
      petId,
    },
  };
  saveStoredProgress(updated);
  return updated;
}

export function feedPetBuddy(foodId: string): {
  progress: UserProgress;
  ok: boolean;
  reason?: string;
  item?: PetFoodItem;
} {
  const current = getStoredProgress();
  const item = PET_FOOD_ITEMS.find((f) => f.id === foodId);
  if (!item) return { progress: current, ok: false, reason: 'Unknown food' };

  if (current.totalStars < item.costStars) {
    return {
      progress: current,
      ok: false,
      reason: `Need ${item.costStars} ★! Play ABC or Games to win more stars.`,
      item,
    };
  }

  const basePet: PetBuddyState = current.petBuddy || { ...DEFAULT_PROGRESS.petBuddy! };
  const nextPet: PetBuddyState = {
    ...basePet,
    hunger: Math.min(100, (basePet.hunger ?? 70) + item.hungerBoost),
    happiness: Math.min(100, (basePet.happiness ?? 75) + item.happinessBoost),
    energy: Math.min(100, (basePet.energy ?? 80) + item.energyBoost),
    treatsFedCount: (basePet.treatsFedCount || 0) + 1,
  };

  const updated: UserProgress = {
    ...current,
    totalStars: current.totalStars - item.costStars,
    petBuddy: nextPet,
  };
  saveStoredProgress(updated);
  return { progress: updated, ok: true, item };
}

export function buyOrEquipPetItem(itemId: string): {
  progress: UserProgress;
  ok: boolean;
  action: 'unlocked' | 'equipped' | 'unequipped' | 'insufficient';
  item?: PetWardrobeItem;
  reason?: string;
} {
  const current = getStoredProgress();
  const item = PET_WARDROBE_ITEMS.find((w) => w.id === itemId);
  if (!item) return { progress: current, ok: false, action: 'insufficient', reason: 'Unknown item' };

  const basePet: PetBuddyState = current.petBuddy || { ...DEFAULT_PROGRESS.petBuddy! };
  const unlocked = new Set(basePet.unlockedItems || []);
  const isOwned = unlocked.has(item.id) || item.costStars === 0;

  if (!isOwned && current.totalStars < item.costStars) {
    return {
      progress: current,
      ok: false,
      action: 'insufficient',
      item,
      reason: `Need ${item.costStars} ★ to unlock ${item.name}!`,
    };
  }

  const nextStars = isOwned ? current.totalStars : current.totalStars - item.costStars;
  unlocked.add(item.id);

  const slotKey = item.slot === 'hat' ? 'hatId' : item.slot === 'outfit' ? 'outfitId' : 'glassesId';
  const alreadyEquipped = basePet[slotKey] === item.id;
  const nextSlotVal = isOwned && alreadyEquipped ? null : item.id;

  const nextPet: PetBuddyState = {
    ...basePet,
    [slotKey]: nextSlotVal,
    unlockedItems: Array.from(unlocked),
    happiness: Math.min(100, (basePet.happiness ?? 75) + (nextSlotVal ? 8 : 0)),
  };

  const updated: UserProgress = {
    ...current,
    totalStars: nextStars,
    petBuddy: nextPet,
  };
  saveStoredProgress(updated);
  return {
    progress: updated,
    ok: true,
    action: !isOwned ? 'unlocked' : nextSlotVal ? 'equipped' : 'unequipped',
    item,
  };
}

export function unlockPlayfulRewardSticker(
  preferredRarities?: StickerItemDef['rarity'][]
): { sticker: StickerItemDef; isNew: boolean; totalUnlocked: number; totalStickers: number } {
  const current = getStoredProgress();
  const unlockedSet = new Set(current.unlockedStickers || []);
  const allLocked = ALL_STICKERS.filter((s) => !unlockedSet.has(s.id));
  const preferredLocked = preferredRarities?.length
    ? allLocked.filter((s) => preferredRarities.includes(s.rarity))
    : [];

  const pool =
    preferredLocked.length > 0
      ? preferredLocked
      : allLocked.length > 0
      ? allLocked
      : ALL_STICKERS;

  const chosen = pool[Math.floor(Math.random() * pool.length)] || ALL_STICKERS[0];
  const isNew = !unlockedSet.has(chosen.id);

  if (isNew) {
    const updated: UserProgress = {
      ...current,
      unlockedStickers: [...(current.unlockedStickers || []), chosen.id],
    };
    saveStoredProgress(updated);
    return {
      sticker: chosen,
      isNew: true,
      totalUnlocked: updated.unlockedStickers.length,
      totalStickers: ALL_STICKERS.length,
    };
  }

  return {
    sticker: chosen,
    isNew: false,
    totalUnlocked: unlockedSet.size,
    totalStickers: ALL_STICKERS.length,
  };
}


