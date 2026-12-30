/**
 * Core type definitions for Kids Coloring & Learning Games
 */

export type ScreenType =
  | 'splash'
  | 'home'
  | 'coloring'
  | 'abc'
  | 'numbers'
  | 'shapes'
  | 'jigsaw'
  | 'matching'
  | 'memory'
  | 'minigames'
  | 'my_artwork'
  | 'rewards'
  | 'daily_rewards'
  | 'sticker_album'
  | 'sticker_store'
  | 'parent_dashboard'
  | 'music_piano'
  | 'space_dino'
  | 'progress'
  | 'daily_missions'
  | 'soundboard'
  | 'quiz_mode'
  | 'word_builder'
  | 'pattern_train'
  | 'clock_game'
  | 'science_lab'
  | 'sticker_designer'
  | 'balloon_counting'
  | 'voice_animal_guess'
  | 'barakhadi'
  | 'stories_poems'
  | 'voice_studio'
  | 'trophy_room'
  | 'magical_sticker_book'
  | 'kid_story_maker'
  | 'animal_sound_quiz'
  | 'pet_buddy'
  | 'party_decor';

export type AgeGroup = 'toddler' | 'preschool' | 'grade';

export type LanguageCode = 'en' | 'hi' | 'gu' | 'bn' | 'mr' | 'ta' | 'te' | 'kn' | 'ml' | 'pa' | 'ur' | 'es' | 'fr' | 'de' | 'zh' | 'ja' | 'pt';

export interface CanvasSticker {
  id: string;
  emoji: string;
  name: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  size: number; // px
  rotation: number; // degrees
}

export interface ColoringPageItem {
  id: string;
  title: string;
  category: 'animals' | 'vehicles' | 'fantasy' | 'nature' | 'food' | 'ocean' | 'space' | 'birds';
  icon: string;
  difficulty: 'easy' | 'medium' | 'hard';
  drawOutline: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

export interface DailyCheckInState {
  lastClaimDate: string; // YYYY-MM-DD
  streakDays: number; // 1 to 7
  claimedToday: boolean;
  history: string[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: 'general' | 'coloring' | 'learning' | 'abc' | 'math' | 'puzzles' | 'games' | 'music' | 'explorer';
  emoji: string;
  currentProgress: number;
  targetRequirement: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  rewardStars: number;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  category: 'coloring' | 'abc' | 'numbers' | 'puzzles' | 'games' | 'music' | 'explorer';
  targetRequirement: number;
  currentProgress: number;
  rewardStars: number;
  isCompleted: boolean;
  isClaimed: boolean;
  emoji: string;
}

export interface UserProgress {
  totalStars: number;
  dailyStreak: number;
  lastActiveDate: string;
  dailyMissions: DailyMission[];
  dailyMissionsDate: string;
  dailyMissionsBonusClaimedDate?: string;
  dailyHistory: {
    date: string;
    missionsCompletedCount: number;
    starsEarned: number;
  }[];
  screenVisits?: {
    [key in ScreenType]?: number;
  };
  coloringSavedCount: number;
  abcLettersMastered: string[];
  abcVisitedLetters?: string[];
  abcLearnedLetters?: string[];
  abcColoringStarted?: string[];
  abcColoringCompleted?: string[];
  highestNumberCounted: number;
  shapesMastered: string[];
  colorsLearned?: string[];
  puzzlesCompleted: number;
  matchingCompleted: number;
  memoryWins: number;
  balloonsPopped: number;
  miniGamesPlayedCount?: number;
  minutesPlayedToday: number;
  lastPlayedDate: string;
  unlockedStickers: string[];
  unlockedAudioPacks?: string[];
  favoriteCardIds?: string[];
  equippedWandId?: string;
  equippedWandChimeId?: string;
  parentUnlockedWands?: boolean;
  petBuddy?: PetBuddyState;
  dailyCheckIn: DailyCheckInState;
  earnedBadges: {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt: string;
  }[];
  achievements?: AchievementBadge[];
}

export type PetCharacterId = 'lion' | 'bunny' | 'dino' | 'unicorn' | 'puppy' | 'panda';

export interface PetBuddyState {
  petId: PetCharacterId;
  hunger: number;
  happiness: number;
  energy: number;
  hatId: string | null;
  outfitId: string | null;
  glassesId: string | null;
  unlockedItems: string[];
  treatsFedCount: number;
}

export type CelebrationStyle = 'confetti' | 'stars' | 'balloons' | 'magic' | 'off';

export interface CustomStickerDef {
  id: string;
  name: string;
  baseEmoji: string;
  accessoryEmoji: string;
  secondaryEmoji?: string;
  frameShape: 'circle' | 'star' | 'heart' | 'cloud' | 'badge';
  bgColor: string;
  borderColor: string;
  dataUrl: string;
  createdAt: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  avatarId: string;
  ageGroup: AgeGroup;
  createdAt: number;
  progress: UserProgress;
}

export interface AppSettings {
  sfxVolume: number;
  musicVolume: number;
  speechVolume?: number;
  isMuted: boolean;
  speechEnabled: boolean;
  speechPitch: number; // 0.8 - 1.4
  speechRate: number; // 0.7 - 1.2
  language: LanguageCode;
  ageGroup: AgeGroup;
  childAvatarId?: string;
  childName?: string;
  activeProfileId?: string;
  screenTimeLimitMinutes: number; // 0 = unlimited, 15, 30, 45, 60
  bedtimeLockEnabled?: boolean;
  bedtimeStartHour?: number; // 0-23, default 20 (8 PM)
  bedtimeEndHour?: number; // 0-23, default 7 (7 AM)
  bedtimeForceLocked?: boolean;
  deviceFrameMode: boolean; // toggle Android phone/tablet mockup vs full viewport
  streakAnimationEnabled?: boolean; // toggle star pulsing animation for sensitive children
  showDailyStreak?: boolean; // toggle visibility of Daily Streak component on HomeScreen
  parentPinEnabled?: boolean; // require 4-digit PIN for Parent & Educator Zone
  parentPin?: string; // 4-digit security PIN
  celebrationStyle?: CelebrationStyle; // confetti, stars, balloons, magic, off
  celebrationParticlesEnabled?: boolean;
  adsEnabled?: boolean; // family-safe non-personalized ads toggle (Parent Dashboard)
  adFrequencyMinutes?: number; // minimum minutes between interstitial breaks
}

export interface SavedArtwork {
  id: string;
  title: string;
  timestamp: number;
  dataUrl: string; // composite image
  drawingDataUrl?: string; // transparent drawing layer for re-editing
  templateId?: string; // id of template to reload
  stickers?: CanvasSticker[]; // stickers placed on artwork
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

// Cake Decoration Types
export type CakeShape = 'round' | 'square' | 'heart' | 'star';
export type CakeFlavor = 'vanilla' | 'chocolate' | 'strawberry' | 'mint' | 'blueberry' | 'red_velvet' | 'rainbow' | 'lemon';
export type FrostingPattern = 'smooth' | 'drip' | 'rosettes' | 'wavy' | 'sprinkle_crust';

export interface CakeDecorationItem {
  id: string;
  type: 'fruit' | 'candy' | 'candle' | 'topper' | 'flower' | 'sprinkle' | 'swirl';
  emoji: string;
  name: string;
  x: number; // percentage
  y: number; // percentage
  scale: number;
  rotation: number;
  zIndex: number;
  isLit?: boolean; // for candles
}

export interface SavedCake {
  id: string;
  name: string;
  date: string;
  tiers: number;
  shape: CakeShape;
  flavor: CakeFlavor;
  frostingColor: string;
  cakeStand: string;
  background: string;
  message: string;
  decorations: CakeDecorationItem[];
  previewDataUrl?: string;
}

// Party Decor Studio Types
export type PartyThemeId =
  | 'rainbow'
  | 'princess'
  | 'dinosaur'
  | 'space'
  | 'underwater'
  | 'jungle'
  | 'unicorn'
  | 'farm'
  | 'candy'
  | 'garden';

export interface PartyDecorItem {
  id: string;
  category: 'balloon' | 'banner' | 'confetti' | 'prop' | 'character' | 'treat';
  emoji: string;
  name: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
}

export interface SavedPartyScene {
  id: string;
  title: string;
  date: string;
  themeId: PartyThemeId;
  bannerText: string;
  items: PartyDecorItem[];
}

// 15 Creative Studios Types
export type CreativeStudioId =
  | 'cupcake'
  | 'donut'
  | 'cookie'
  | 'birthday_card'
  | 'gift_box'
  | 'room_decor'
  | 'dress_up'
  | 'sticker_maker'
  | 'flower_garden'
  | 'aquarium'
  | 'sand_art'
  | 'mosaic'
  | 'glow_doodle'
  | 'mandala'
  | 'scrapbook';

export interface NumberLesson {
  number: number;
  words: { [key in LanguageCode]?: string };
  itemName: string;
  itemEmoji: string;
  groupType: 'units' | 'teens' | 'twenties' | 'tens' | 'high';
  sentence: string;
  color: string;
}

