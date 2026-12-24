import { UserProgress } from '../types';

export interface MagicianWandTheme {
  id: string;
  name: string;
  wandEmoji: string;
  rankTitle: string;
  rankEmoji: string;
  requiredStars: number;
  palette: string[];
  ringColor: string;
  cardBg: string;
  badgeBg: string;
  accentText: string;
  description: string;
  cheerHindi: string;
}

export const MAGICIAN_WAND_THEMES: MagicianWandTheme[] = [
  {
    id: 'starlight',
    name: 'Starlight Gold Wand',
    wandEmoji: '🪄',
    rankTitle: 'Little Sprout',
    rankEmoji: '🐣',
    requiredStars: 0,
    palette: ['#FFD84D', '#FFFFFF', '#7AC7FF', '#FFE894', '#C4A1FF'],
    ringColor: '#FFD84D',
    cardBg: 'from-[#FFF9E4] via-[#FFFFFF] to-[#EFF7FF]',
    badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
    accentText: 'text-amber-800',
    description: 'Warm golden fairy sparkles for every tap!',
    cheerHindi: 'Starlight Wand se golden jaadu chamka!',
  },
  {
    id: 'rainbow_prism',
    name: 'Rainbow Prism Wand',
    wandEmoji: '🌈',
    rankEmoji: '🎨',
    rankTitle: 'Creative Cub',
    requiredStars: 50,
    palette: ['#FF7AA8', '#FFD65C', '#5CE0A8', '#6BC1FF', '#B58EFF'],
    ringColor: '#FF7AA8',
    cardBg: 'from-[#FFF0F6] via-[#FFFFFF] to-[#EEFDF6]',
    badgeBg: 'bg-rose-100 text-rose-900 border-rose-300',
    accentText: 'text-rose-700',
    description: 'Seven cheerful rainbow sparkles burst on tap!',
    cheerHindi: 'Rainbow Prism Wand! Saaton rangon ka jaadu!',
  },
  {
    id: 'comet_sapphire',
    name: 'Comet Sapphire Wand',
    wandEmoji: '💫',
    rankEmoji: '🌟',
    rankTitle: 'Star Cadet',
    requiredStars: 150,
    palette: ['#4CC9FF', '#7B61FF', '#A0F4FF', '#FFFFFF', '#6EF3D6'],
    ringColor: '#4CC9FF',
    cardBg: 'from-[#E9F6FF] via-[#FFFFFF] to-[#EFF2FF]',
    badgeBg: 'bg-sky-100 text-sky-900 border-sky-300',
    accentText: 'text-sky-700',
    description: 'Speedy sky-blue comet dust & shooting stars!',
    cheerHindi: 'Comet Sapphire Wand! Asman ke taare chamak uthe!',
  },
  {
    id: 'cosmic_nebula',
    name: 'Galaxy Nebula Wand',
    wandEmoji: '🔮',
    rankEmoji: '🚀',
    rankTitle: 'Galaxy Genius',
    requiredStars: 300,
    palette: ['#B37CFF', '#FF8CE3', '#7AE8FF', '#FFE680', '#FFFFFF'],
    ringColor: '#B37CFF',
    cardBg: 'from-[#F4ECFF] via-[#FFFFFF] to-[#FFEFF9]',
    badgeBg: 'bg-violet-100 text-violet-900 border-violet-300',
    accentText: 'text-violet-700',
    description: 'Cosmic purple stardust from outer space!',
    cheerHindi: 'Galaxy Nebula Wand! Space ka sabse cool jaadu!',
  },
  {
    id: 'royal_aurora',
    name: 'Royal Crown Wand',
    wandEmoji: '👑',
    rankEmoji: '👑',
    rankTitle: 'Super Legend',
    requiredStars: 600,
    palette: ['#FFCA3A', '#FF6B9D', '#52E5B7', '#6BB6FF', '#FFFFFF'],
    ringColor: '#FFCA3A',
    cardBg: 'from-[#FFF4D6] via-[#FFFFFF] to-[#FFF0F6]',
    badgeBg: 'bg-yellow-100 text-amber-950 border-amber-400',
    accentText: 'text-amber-900',
    description: 'Grand crown aura with dazzling royal aurora!',
    cheerHindi: 'Royal Crown Wand! Aap ho Super Legend Magician!',
  },
];

export function getWandThemeById(wandId?: string): MagicianWandTheme {
  return (
    MAGICIAN_WAND_THEMES.find((w) => w.id === wandId) || MAGICIAN_WAND_THEMES[0]
  );
}

export interface WandChimeOption {
  id: string;
  label: string;
  emoji: string;
  shortDesc: string;
}

export const WAND_CHIME_OPTIONS: WandChimeOption[] = [
  { id: 'starlight', label: 'Golden Harp', emoji: '✨', shortDesc: 'Warm fairy bell glissando' },
  { id: 'rainbow_prism', label: 'Rainbow Marimba', emoji: '🌈', shortDesc: 'Bright 7-note bounce chime' },
  { id: 'comet_sapphire', label: 'Sapphire Crystal', emoji: '💫', shortDesc: 'Icy sky glide & twin bells' },
  { id: 'cosmic_nebula', label: 'Cosmic Synth', emoji: '🔮', shortDesc: 'Dreamy outer-space shimmer' },
  { id: 'royal_aurora', label: 'Royal Fanfare', emoji: '👑', shortDesc: 'Grand brass & crown chime' },
];

export function getActiveWandTheme(
  progress?: Pick<UserProgress, 'totalStars' | 'equippedWandId' | 'parentUnlockedWands'>
): MagicianWandTheme {
  const totalStars = progress?.totalStars || 0;
  const candidate = getWandThemeById(progress?.equippedWandId);
  if (progress?.parentUnlockedWands || totalStars >= candidate.requiredStars) {
    return candidate;
  }
  return MAGICIAN_WAND_THEMES[0];
}

export function getActiveWandChimeId(
  progress?: Pick<UserProgress, 'totalStars' | 'equippedWandId' | 'equippedWandChimeId' | 'parentUnlockedWands'>
): string {
  if (progress?.equippedWandChimeId) {
    const match = MAGICIAN_WAND_THEMES.find((w) => w.id === progress.equippedWandChimeId);
    if (match) return match.id;
  }
  return getActiveWandTheme(progress).id;
}

export function getMagicianRankInfo(totalStars: number) {
  let currentIdx = 0;
  for (let i = 0; i < MAGICIAN_WAND_THEMES.length; i++) {
    if (totalStars >= MAGICIAN_WAND_THEMES[i].requiredStars) {
      currentIdx = i;
    }
  }
  const current = MAGICIAN_WAND_THEMES[currentIdx];
  const next = MAGICIAN_WAND_THEMES[currentIdx + 1] || null;
  const min = current.requiredStars;
  const nextTarget = next ? next.requiredStars : current.requiredStars;
  const span = Math.max(1, nextTarget - min);
  const pct = next
    ? Math.min(100, Math.max(8, Math.round(((totalStars - min) / span) * 100)))
    : 100;
  const starsLeft = next ? Math.max(0, next.requiredStars - totalStars) : 0;

  return {
    emoji: current.rankEmoji,
    title: current.rankTitle,
    wandEmoji: current.wandEmoji,
    nextTitle: next ? next.rankTitle : 'Max Rank',
    nextTarget,
    min,
    pct,
    starsLeft,
    isMaxRank: !next,
  };
}

export function getWandConfettiColors(
  progress?: Pick<UserProgress, 'totalStars' | 'equippedWandId'>
): string[] {
  const wand = getActiveWandTheme(progress);
  const bright = wand.palette.filter((c) => c.toUpperCase() !== '#FFFFFF');
  return [...bright, '#FACC15', '#FFFFFF'];
}

