import { AppSettings, SavedArtwork, UserProgress, CanvasSticker, DailyCheckInState, AchievementBadge, DailyMission, ScreenType } from '../types';
import { auth } from '../firebase';
import {
  syncProgressToCloud,
  syncSettingsToCloud,
  syncArtworkToCloud,
  deleteArtworkFromCloud,
} from './firebaseSync';

const STORAGE_KEYS = {
  PROGRESS: 'kids_game_progress_v2',
  SETTINGS: 'kids_game_settings_v2',
  ARTWORKS: 'kids_game_artworks_v2',
};

const TODAY_DATE = new Date().toISOString().split('T')[0];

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
    id: 'bake_cake',
    title: 'Bake 1 Birthday Cake',
    description: 'Decorate a sweet cake in Cake Studio!',
    category: 'creative',
    targetRequirement: 1,
    rewardStars: 20,
    emoji: '🎂',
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
    id: 'craft_studio',
    title: 'Explore 1 Craft Studio',
    description: 'Make a craft in Creative Hub!',
    category: 'creative',
    targetRequirement: 1,
    rewardStars: 15,
    emoji: '🧁',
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
    category: 'learning',
    emoji: '🔤',
    currentProgress: 3,
    targetRequirement: 26,
    isUnlocked: false,
    rewardStars: 50,
  },
  {
    id: 'number_wizard',
    title: 'Number Wizard',
    description: 'Count numbers up to 100!',
    category: 'learning',
    emoji: '🔢',
    currentProgress: 10,
    targetRequirement: 100,
    isUnlocked: false,
    rewardStars: 50,
  },
  {
    id: 'cake_artisan',
    title: 'Cake Artisan',
    description: 'Design 3 cakes in Cake Studio!',
    category: 'creative',
    emoji: '🎂',
    currentProgress: 1,
    targetRequirement: 3,
    isUnlocked: false,
    rewardStars: 25,
  },
  {
    id: 'puzzle_genius',
    title: 'Puzzle Genius',
    description: 'Complete 5 Jigsaw Puzzles!',
    category: 'games',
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
    id: 'creative_crafter',
    title: 'Creative Crafter',
    description: 'Craft art in Creative Studios!',
    category: 'creative',
    emoji: '✨',
    currentProgress: 1,
    targetRequirement: 5,
    isUnlocked: false,
    rewardStars: 35,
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
  isMuted: false,
  speechEnabled: true,
  speechPitch: 1.25,
  speechRate: 0.88,
  language: 'en',
  ageGroup: 'preschool',
  screenTimeLimitMinutes: 0,
  deviceFrameMode: true,
  streakAnimationEnabled: true,
  showDailyStreak: true,
  parentPinEnabled: false,
  parentPin: '1234',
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
      case 'creative_crafter':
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
  { day: 1, stars: 10, bonus: '⭐ 10 Stars' },
  { day: 2, stars: 15, bonus: '⭐ 15 Stars' },
  { day: 3, stars: 20, bonus: '⭐ 20 Stars' },
  { day: 4, stars: 25, bonus: '⭐ 25 Stars' },
  { day: 5, stars: 30, bonus: '⭐ 30 Stars' },
  { day: 6, stars: 40, bonus: '⭐ 40 Stars' },
  { day: 7, stars: 60, bonus: '👑 60 Stars + Grand Trophy' },
];

export function getStoredProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    let progress: UserProgress = raw ? { ...DEFAULT_PROGRESS, ...JSON.parse(raw) } : { ...DEFAULT_PROGRESS };

    const today = TODAY_DATE;

    // 1. Check & update Daily Streak based on lastActiveDate
    if (!progress.lastActiveDate) {
      progress.lastActiveDate = today;
      progress.dailyStreak = 1;
    } else if (progress.lastActiveDate !== today) {
      const last = new Date(progress.lastActiveDate);
      const now = new Date(today);
      const diffTime = Math.abs(now.getTime() - last.getTime());
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        progress.dailyStreak = (progress.dailyStreak || 1) + 1;
      } else if (diffDays > 1) {
        progress.dailyStreak = 1; // reset streak if missed a day
      }
      progress.lastActiveDate = today;
    }

    if (!progress.dailyStreak || progress.dailyStreak < 1) {
      progress.dailyStreak = 1;
    }

    // 2. Check & refresh Daily Missions if date changed
    if (progress.dailyMissionsDate !== today || !progress.dailyMissions || progress.dailyMissions.length === 0) {
      progress.dailyMissions = generateDailyMissionsForDate(today);
      progress.dailyMissionsDate = today;
    }

    if (!progress.screenVisits) {
      progress.screenVisits = { home: 1, coloring: 1, abc: 1 };
    }

    if (!progress.dailyHistory) {
      progress.dailyHistory = [{ date: today, missionsCompletedCount: 0, starsEarned: 0 }];
    }

    // Update claimedToday status dynamically based on current date
    if (progress.dailyCheckIn) {
      progress.dailyCheckIn.claimedToday = progress.dailyCheckIn.lastClaimDate === today;
    } else {
      progress.dailyCheckIn = DEFAULT_CHECK_IN;
    }

    saveStoredProgress(progress);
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

export function saveStoredProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kids-progress-updated', { detail: progress }));
    }
    if (auth.currentUser) {
      void syncProgressToCloud(auth.currentUser.uid, progress).catch(() => {});
    }
  } catch {
    // Storage fallback
  }
}

export function claimDailyCheckInReward(): { progress: UserProgress; rewardStars: number; streak: number } {
  const current = getStoredProgress();
  const today = new Date().toISOString().split('T')[0];

  let streak = current.dailyCheckIn?.streakDays || 0;
  const lastDate = current.dailyCheckIn?.lastClaimDate;

  if (lastDate) {
    const last = new Date(lastDate);
    const now = new Date(today);
    const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 3600 * 24));

    if (diffDays === 1) {
      streak = (streak % 7) + 1;
    } else if (diffDays === 0) {
      // Already claimed today
      return { progress: current, rewardStars: 0, streak };
    } else {
      // Missed more than 1 day, reset streak to 1
      streak = 1;
    }
  } else {
    streak = 1;
  }

  const rewardConfig = DAILY_STREAK_REWARDS[streak - 1] || DAILY_STREAK_REWARDS[0];
  const rewardStars = rewardConfig.stars;

  const updatedDaily: DailyCheckInState = {
    lastClaimDate: today,
    streakDays: streak,
    claimedToday: true,
    history: [...(current.dailyCheckIn?.history || []), today].slice(-30),
  };

  const updatedProgress: UserProgress = {
    ...current,
    totalStars: current.totalStars + rewardStars,
    dailyCheckIn: updatedDaily,
  };

  if (streak === 7 && !updatedProgress.earnedBadges.some(b => b.id === 'weekly_champion')) {
    updatedProgress.earnedBadges.push({
      id: 'weekly_champion',
      title: '7-Day Champion',
      description: 'Completed a 7-day learning streak!',
      icon: '👑',
      unlockedAt: new Date().toISOString()
    });
  }

  saveStoredProgress(updatedProgress);
  return { progress: updatedProgress, rewardStars, streak };
}

export function addPlayerStars(amount: number): UserProgress {
  const current = getStoredProgress();
  const updated: UserProgress = {
    ...current,
    totalStars: current.totalStars + amount,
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

export function getStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    if (auth.currentUser) {
      void syncSettingsToCloud(auth.currentUser.uid, settings).catch(() => {});
    }
  } catch {
    // Storage fallback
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

