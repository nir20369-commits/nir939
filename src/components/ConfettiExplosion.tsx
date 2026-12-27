import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Zap, CheckCircle2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import {
  addPlayerStars,
  getCelebrationPrefs,
  getStoredProgress,
  unlockPlayfulRewardSticker,
} from '../services/storage';
import { StickerItemDef } from '../data/stickersCatalog';
import {
  getActiveWandTheme,
  getActiveWandChimeId,
  getWandConfettiColors,
  MagicianWandTheme,
} from '../data/magicianWands';
import { CelebrationStyle } from '../types';
import { RewardedAdModal } from './RewardedAdModal';

export interface ConfettiPayload {
  title?: string;
  subtitle?: string;
  icon?: string;
  stars?: number;
  badgeName?: string;
  duration?: number;
  unlockSticker?: boolean;
  sticker?: StickerItemDef;
  streakCount?: number;
}

// Reusable wand-themed confetti burst for in-game micro-wins
export function fireWandConfetti(
  options: confetti.Options = {},
  withWandChime = false
) {
  try {
    const progress = getStoredProgress();
    const wandChimeId = getActiveWandChimeId(progress);
    const wandColors = getWandConfettiColors(progress);
    confetti({
      particleCount: 50,
      spread: 68,
      shapes: ['star', 'circle'],
      origin: { y: 0.62 },
      colors: wandColors,
      ...options,
    });
    if (withWandChime) {
      sounds.playWandWinChime(wandChimeId);
    }
  } catch {
    // ignore canvas-confetti fallback errors
  }
}

// Global dispatcher helper
export function triggerCelebration(payload: ConfettiPayload = {}) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('kids-app-celebration', { detail: payload })
    );
  }
}

interface Particle {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  rotation: number;
  scale: number;
  color: string;
  shape: 'star' | 'circle' | 'ribbon' | 'sparkle';
  duration: number;
  delay: number;
}

interface CelebrationBalloon {
  id: number;
  xPct: number;
  delay: number;
  duration: number;
  sway: number;
  color: string;
  highlight: string;
  emoji: string;
  popped: boolean;
}

interface PopBurst {
  id: number;
  xPct: number;
  yPx: number;
  color: string;
}

const PARTICLE_COLORS = [
  '#FF5964', '#F4D35E', '#35A7FF', '#38B000', '#9D4EDD', '#FF8500', '#FF70A6', '#00F5D4'
];

const BALLOON_THEMES = [
  { color: '#FF5964', highlight: '#FFB3B8', emoji: '⭐' },
  { color: '#35A7FF', highlight: '#9ED8FF', emoji: '🎉' },
  { color: '#F59E0B', highlight: '#FDE68A', emoji: '🌟' },
  { color: '#10B981', highlight: '#6EE7B7', emoji: '🎈' },
  { color: '#A855F7', highlight: '#D8B4FE', emoji: '💖' },
  { color: '#EC4899', highlight: '#F9A8D4', emoji: '✨' },
];

export const ConfettiExplosion: React.FC = () => {
  const [activeCelebration, setActiveCelebration] = useState<ConfettiPayload | null>(null);
  const [activeWand, setActiveWand] = useState<MagicianWandTheme>(() =>
    getActiveWandTheme(getStoredProgress())
  );
  const [particles, setParticles] = useState<Particle[]>([]);
  const [balloons, setBalloons] = useState<CelebrationBalloon[]>([]);
  const [popBursts, setPopBursts] = useState<PopBurst[]>([]);
  const [poppedCount, setPoppedCount] = useState(0);
  const [isBoostAdOpen, setIsBoostAdOpen] = useState(false);
  const [boostClaimed, setBoostClaimed] = useState(false);
  const [awardedSticker, setAwardedSticker] = useState<{
    sticker: StickerItemDef;
    isNew: boolean;
    totalUnlocked: number;
    totalStickers: number;
  } | null>(null);
  const dismissTimerRef = useRef<number | null>(null);

  const scheduleDismiss = (ms: number) => {
    if (dismissTimerRef.current) {
      window.clearTimeout(dismissTimerRef.current);
    }
    dismissTimerRef.current = window.setTimeout(() => {
      setActiveCelebration(null);
      setParticles([]);
      setBalloons([]);
      setPopBursts([]);
      dismissTimerRef.current = null;
    }, ms);
  };

  useEffect(() => {
    const handleCelebration = (e: Event) => {
      const detail = (e as CustomEvent<ConfettiPayload>).detail || {};
      const prefs = getCelebrationPrefs();
      const progress = getStoredProgress();
      const currentWand = getActiveWandTheme(progress);
      const wandColors = getWandConfettiColors(progress);
      const wandVividColors = currentWand.palette.filter((c) => c.toUpperCase() !== '#FFFFFF');
      const style: CelebrationStyle = prefs.enabled ? prefs.style : 'off';

      setActiveWand(currentWand);
      setActiveCelebration(detail);
      setPoppedCount(0);
      setPopBursts([]);
      setIsBoostAdOpen(false);
      setBoostClaimed(false);

      // Unlock a playful collectible sticker on mini-game rounds & learning streaks!
      const shouldUnlock = detail.unlockSticker !== false;
      if (detail.sticker) {
        setAwardedSticker({
          sticker: detail.sticker,
          isNew: true,
          totalUnlocked: (progress.unlockedStickers || []).length,
          totalStickers: 32,
        });
      } else if (shouldUnlock) {
        const res = unlockPlayfulRewardSticker(
          detail.streakCount && detail.streakCount >= 3
            ? ['rare', 'epic', 'legendary']
            : ['common', 'rare', 'epic']
        );
        setAwardedSticker(res);
      } else {
        setAwardedSticker(null);
      }

      // Play equipped Magician Wand's selected sparkle chime & speak
      sounds.playWandWinChime(getActiveWandChimeId(progress));
      if (detail.title) {
        speakText(
          style === 'off'
            ? `Hooray! ${detail.title}!`
            : `Hooray! ${detail.title}! Pop the balloons!`
        );
      }

      if (style === 'off') {
        setParticles([]);
        setBalloons([]);
        scheduleDismiss(detail.duration || 3600);
        return;
      }

      // Trigger canvas-confetti burst themed with the player's equipped Magician Wand!
      try {
        confetti({
          particleCount: 140,
          spread: 180,
          shapes: ['star', 'circle'],
          origin: { x: 0.5, y: 0.1 },
          colors: wandColors,
          gravity: 0.75,
          scalar: 1.3,
          ticks: 300,
        });
        // Second cascading wave for wand-colored star rain effect
        setTimeout(() => {
          confetti({
            particleCount: 90,
            spread: 160,
            shapes: ['star'],
            origin: { x: 0.3, y: 0.2 },
            colors: wandColors,
            gravity: 0.9,
            scalar: 1.1,
          });
          confetti({
            particleCount: 90,
            spread: 160,
            shapes: ['star'],
            origin: { x: 0.7, y: 0.2 },
            colors: wandColors,
            gravity: 0.9,
            scalar: 1.1,
          });
        }, 350);
      } catch {
        // Fallback
      }

      const shapePool: ('star' | 'circle' | 'ribbon' | 'sparkle')[] =
        style === 'stars'
          ? ['star', 'sparkle', 'star', 'sparkle']
          : style === 'magic'
          ? ['sparkle', 'star', 'circle', 'sparkle']
          : style === 'balloons'
          ? ['circle', 'star', 'sparkle', 'circle']
          : ['star', 'circle', 'ribbon', 'sparkle'];

      const particlePalette = wandVividColors.length > 0 ? wandVividColors : PARTICLE_COLORS;
      const particleCount = style === 'balloons' ? 24 : 48;
      const newParticles: Particle[] = Array.from({ length: particleCount }, (_, i) => {
        const angle = (i / particleCount) * (Math.PI * 2) + (Math.random() * 0.4 - 0.2);
        const distance = 120 + Math.random() * 260;

        return {
          id: i,
          x: 0,
          y: 0,
          targetX: Math.cos(angle) * distance,
          targetY: Math.sin(angle) * distance - 40,
          rotation: Math.random() * 720 - 360,
          scale: 0.6 + Math.random() * 0.9,
          color: particlePalette[i % particlePalette.length],
          shape: shapePool[Math.floor(Math.random() * shapePool.length)],
          duration: 1.2 + Math.random() * 0.8,
          delay: Math.random() * 0.15,
        };
      });
      setParticles(newParticles);

      const balloonCount = style === 'balloons' ? 12 : style === 'stars' ? 5 : 8;
      const newBalloons: CelebrationBalloon[] = Array.from({ length: balloonCount }, (_, i) => {
        const theme = BALLOON_THEMES[i % BALLOON_THEMES.length];
        const wandTint =
          wandVividColors.length > 0
            ? wandVividColors[i % wandVividColors.length]
            : theme.color;
        return {
          id: i,
          xPct: 6 + (i / Math.max(1, balloonCount - 1)) * 86 + (Math.random() * 4 - 2),
          delay: (i % 4) * 0.2,
          duration: 3.8 + Math.random() * 1.4,
          sway: (i % 2 === 0 ? 1 : -1) * (14 + Math.random() * 14),
          color: i % 2 === 0 ? wandTint : theme.color,
          highlight: i % 2 === 0 ? '#FFFFFF' : theme.highlight,
          emoji:
            style === 'magic' || i % 3 === 0
              ? currentWand.wandEmoji
              : style === 'stars'
              ? '⭐'
              : theme.emoji,
          popped: false,
        };
      });
      setBalloons(newBalloons);

      scheduleDismiss(detail.duration || 4800);
    };

    window.addEventListener('kids-app-celebration', handleCelebration);
    return () => {
      window.removeEventListener('kids-app-celebration', handleCelebration);
      if (dismissTimerRef.current) {
        window.clearTimeout(dismissTimerRef.current);
      }
    };
  }, []);

  const handlePopBalloon = (
    balloon: CelebrationBalloon,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (balloon.popped) return;

    const nextPopped = poppedCount + 1;
    setPoppedCount(nextPopped);
    setBalloons((prev) =>
      prev.map((b) => (b.id === balloon.id ? { ...b, popped: true } : b))
    );

    sounds.playStarPopBurst(0.95 + nextPopped * 0.07);
    addPlayerStars(1);

    const xNorm = Math.max(0.1, Math.min(0.9, e.clientX / (window.innerWidth || 400)));
    const yNorm = Math.max(0.1, Math.min(0.9, e.clientY / (window.innerHeight || 700)));
    try {
      confetti({
        particleCount: 24,
        spread: 60,
        origin: { x: xNorm, y: yNorm },
        colors: [balloon.color, ...getWandConfettiColors(getStoredProgress()).slice(0, 3)],
      });
    } catch {
      // ignore confetti errors
    }

    const burstId = Date.now() + balloon.id;
    const xPct = xNorm * 100;
    const yPx = e.clientY;
    setPopBursts((prev) => [...prev, { id: burstId, xPct, yPx, color: balloon.color }]);
    window.setTimeout(() => {
      setPopBursts((prev) => prev.filter((p) => p.id !== burstId));
    }, 850);

    // Give extra breathing room if child is actively popping balloons
    scheduleDismiss(3200);
  };

  const handleClose = () => {
    sounds.playPop();
    if (dismissTimerRef.current) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    setIsBoostAdOpen(false);
    setActiveCelebration(null);
    setParticles([]);
    setBalloons([]);
    setPopBursts([]);
  };

  const baseStars = activeCelebration?.stars || 10;
  const boosterBonusStars = Math.max(15, baseStars);

  const handleOpenBoostAd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    sounds.playPop();
    if (dismissTimerRef.current) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    setIsBoostAdOpen(true);
  };

  const handleBoostAdRewardEarned = (amount: number) => {
    addPlayerStars(amount, { skipMultiplier: true });
    setBoostClaimed(true);
    fireWandConfetti({
      particleCount: 70,
      spread: 95,
      origin: { y: 0.55 },
    });
  };

  return (
    <AnimatePresence>
      {activeCelebration && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
          {/* Crisp blur-free backdrop with animated golden star-burst rays */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/42"
          />

          {/* Spinning 3D Star-Burst Sunburst Halo behind celebration card */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.25, opacity: 0, rotate: 0 }}
            animate={{ scale: 1.15, opacity: 0.85, rotate: 180 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{
              scale: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.35 },
              rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
            }}
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.34) 0deg 14deg, rgba(255,255,255,0) 14deg 30deg)',
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] sm:w-[700px] sm:h-[700px] rounded-full"
          />

          {/* Expanding Star-Burst Shockwave Ring */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.15, opacity: 0.95 }}
            animate={{ scale: 2.35, opacity: 0 }}
            transition={{ duration: 0.95, ease: 'easeOut' }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full border-[6px] border-amber-300"
          />

          {/* Twin Diagonal Shooting Stars */}
          <motion.div
            aria-hidden="true"
            initial={{ x: '-30vw', y: '-15vh', opacity: 0, scale: 0.7 }}
            animate={{ x: '45vw', y: '35vh', opacity: [0, 1, 1, 0], scale: [0.7, 1.25, 0.9] }}
            transition={{ duration: 1.15, delay: 0.12, ease: 'easeOut' }}
            className="pointer-events-none absolute top-10 left-0 flex items-center gap-1"
          >
            <span className="h-1.5 w-24 rounded-full bg-gradient-to-r from-transparent via-amber-200 to-yellow-400" />
            <span className="text-3xl">🌟</span>
          </motion.div>
          <motion.div
            aria-hidden="true"
            initial={{ x: '35vw', y: '-12vh', opacity: 0, scale: 0.7 }}
            animate={{ x: '-45vw', y: '38vh', opacity: [0, 1, 1, 0], scale: [0.7, 1.2, 0.85] }}
            transition={{ duration: 1.15, delay: 0.28, ease: 'easeOut' }}
            className="pointer-events-none absolute top-14 right-0 flex items-center gap-1 flex-row-reverse"
          >
            <span className="h-1.5 w-20 rounded-full bg-gradient-to-l from-transparent via-pink-200 to-amber-300" />
            <span className="text-2xl">✨</span>
          </motion.div>

          {/* Interactive Floating Balloons Layer */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
            {balloons.map((b) =>
              b.popped ? null : (
                <motion.button
                  key={b.id}
                  type="button"
                  onClick={(e) => handlePopBalloon(b, e)}
                  initial={{ y: '105vh', x: 0, scale: 0.75, opacity: 0.95 }}
                  animate={{
                    y: '-25vh',
                    x: [0, b.sway, -b.sway * 0.7, b.sway * 0.4, 0],
                    scale: [0.9, 1.06, 1],
                  }}
                  transition={{
                    y: { duration: b.duration, delay: b.delay, ease: 'easeOut' },
                    x: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                    scale: { duration: 0.4, delay: b.delay },
                  }}
                  style={{ left: `${b.xPct}%` }}
                  aria-label="Pop celebration balloon"
                  className="pointer-events-auto absolute -translate-x-1/2 cursor-pointer active:scale-125 focus:outline-none group"
                >
                  <div className="relative flex flex-col items-center">
                    {/* Glossy SVG-styled Balloon */}
                    <div
                      className="w-14 h-17 sm:w-16 sm:h-20 rounded-[50%_50%_46%_46%] border-2 border-white/80 shadow-xl flex items-center justify-center relative transition-transform group-hover:scale-110"
                      style={{
                        background: `radial-gradient(circle at 30% 28%, ${b.highlight}, ${b.color})`,
                      }}
                    >
                      <div className="w-3 h-5 rounded-full bg-white/45 absolute top-2.5 left-2.5 rotate-[-20deg]" />
                      <span className="text-xl drop-shadow-xs select-none">{b.emoji}</span>
                    </div>
                    {/* Balloon knot & wavy string */}
                    <div
                      className="w-2.5 h-2 -mt-0.5 rotate-180"
                      style={{
                        clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                        backgroundColor: b.color,
                      }}
                    />
                    <svg width="16" height="34" viewBox="0 0 16 34" className="opacity-80">
                      <path
                        d="M8 0 Q14 9 8 17 T8 34"
                        fill="none"
                        stroke="#F8FAFC"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </motion.button>
              )
            )}
          </div>

          {/* Balloon Tap Particle Bursts + +1 Star Popup */}
          <div className="fixed inset-0 pointer-events-none z-30">
            {popBursts.map((burst) => (
              <div
                key={burst.id}
                style={{ left: `${burst.xPct}%`, top: `${burst.yPx}px` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <motion.div
                  initial={{ scale: 0.4, y: 0, opacity: 1 }}
                  animate={{ scale: 1.35, y: -48, opacity: 0 }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                  className="px-2.5 py-0.5 rounded-full bg-amber-300 text-amber-950 font-black text-xs shadow-md border border-white whitespace-nowrap"
                >
                  POP! +1 ⭐
                </motion.div>
                {Array.from({ length: 8 }, (_, idx) => {
                  const rad = (idx / 8) * Math.PI * 2;
                  return (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      animate={{
                        x: Math.cos(rad) * 44,
                        y: Math.sin(rad) * 44,
                        scale: 0,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      style={{ backgroundColor: idx % 2 === 0 ? burst.color : '#FACC15' }}
                      className="absolute top-1/2 left-1/2 w-2.5 h-2.5 rounded-full border border-white/60"
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Framer-Motion Particle Burst from Center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            {particles.map((p) => (
              <motion.div
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
                animate={{
                  x: p.targetX,
                  y: [p.targetY - 50, p.targetY, p.targetY + 120],
                  scale: [p.scale * 1.5, p.scale, 0],
                  rotate: p.rotation,
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: 'easeOut',
                }}
                className="absolute flex items-center justify-center font-bold"
                style={{ color: p.color }}
              >
                {p.shape === 'star' && <span className="text-2xl filter drop-shadow">⭐</span>}
                {p.shape === 'sparkle' && <span className="text-xl filter drop-shadow">✨</span>}
                {p.shape === 'ribbon' && (
                  <div
                    className="w-4 h-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                )}
                {p.shape === 'circle' && (
                  <div
                    className="w-3 h-3 rounded-full border border-white/60"
                    style={{ backgroundColor: p.color }}
                  />
                )}
              </motion.div>
            ))}
          </div>

          {/* Floating Celebratory Achievement Card */}
          <motion.div
            initial={{ scale: 0.3, y: 80, opacity: 0 }}
            animate={{
              scale: 1,
              y: 0,
              opacity: 1,
            }}
            exit={{
              scale: 0.8,
              y: -60,
              opacity: 0,
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 20,
            }}
            className="pointer-events-auto bg-gradient-to-b from-amber-50 to-white rounded-3xl p-6 sm:p-7 border-4 shadow-2xl text-center max-w-xs sm:max-w-sm w-full mx-4 flex flex-col items-center relative z-10"
            style={{ borderColor: activeWand.ringColor }}
          >
            {/* Active Magician Wand Flair Pill */}
            <div className="mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-slate-200 shadow-2xs text-[10.5px] font-black text-slate-700">
              <span>{activeWand.wandEmoji}</span>
              <span>{activeWand.name} Magic!</span>
            </div>

            {/* Crown / Big Icon */}
            <motion.div
              animate={{
                rotate: [-8, 8, -6, 6, 0],
                scale: [1, 1.25, 1],
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                repeatDelay: 0.5,
                ease: 'easeInOut',
              }}
              style={{ borderColor: activeWand.ringColor }}
              className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 border-3 flex items-center justify-center text-4xl shadow-lg mb-3"
            >
              {activeCelebration.icon || '🏆'}
            </motion.div>

            {/* Title */}
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mb-1">
              {activeCelebration.title || 'Super Job!'}
            </h3>

            {/* Subtitle / Description */}
            <p className="text-xs sm:text-sm font-bold text-slate-600 mb-3">
              {activeCelebration.subtitle || 'You completed an amazing activity!'}
            </p>

            {/* Stars Award Ribbon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="bg-amber-100 border-2 border-amber-300 px-4 py-1.5 rounded-full flex items-center gap-2 shadow-xs"
            >
              <span className="text-lg">⭐</span>
              <span className="text-xs font-black text-amber-950">
                +{(activeCelebration.stars || 10) + poppedCount} Golden Stars Earned!
              </span>
            </motion.div>

            {/* Playful Unlockable Sticker Showcase */}
            {awardedSticker && (
              <motion.div
                initial={{ scale: 0.4, y: 14, opacity: 0, rotate: -6 }}
                animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
                transition={{ delay: 0.28, type: 'spring', stiffness: 320, damping: 18 }}
                className="mt-2.5 w-full rounded-2xl px-3 py-2 bg-gradient-to-r from-violet-50 via-pink-50 to-amber-50 border-2 border-violet-300 flex items-center gap-2.5 text-left shadow-xs"
              >
                <motion.span
                  animate={{ rotate: [-6, 8, -4, 4, 0], scale: [1, 1.15, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.6 }}
                  className="w-12 h-12 rounded-2xl bg-white border-2 border-amber-300 flex items-center justify-center text-3xl shrink-0 shadow-sm"
                >
                  {awardedSticker.sticker.emoji}
                </motion.span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wide text-violet-700">
                      {awardedSticker.isNew ? '🎉 New Sticker!' : '✨ Sticker Star!'}
                    </span>
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-200 text-amber-950">
                      {awardedSticker.sticker.rarity}
                    </span>
                  </div>
                  <div className="text-xs font-black text-slate-900 truncate">
                    {awardedSticker.sticker.name}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500">
                    Album: {awardedSticker.totalUnlocked}/{awardedSticker.totalStickers} collected
                  </div>
                </div>
              </motion.div>
            )}

            {/* Interactive Balloon Hint */}
            <div className="mt-2.5 text-[11px] font-black text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200 flex items-center gap-1.5">
              <span>🎈</span>
              <span>
                {poppedCount > 0
                  ? `Popped ${poppedCount}/${balloons.length || 8} Balloons! (+${poppedCount} bonus ⭐)`
                  : 'Tap floating balloons for bonus stars!'}
              </span>
            </div>

            {/* Optional COPPA-Safe Rewarded Ad Star Booster */}
            {!boostClaimed ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleOpenBoostAd}
                className="mt-3 w-full min-h-[44px] px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:brightness-105 text-amber-950 font-black text-xs border-b-[3px] border-orange-600 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-amber-900 shrink-0" />
                <span>Ad: +{boosterBonusStars} ★ &amp; 5m 2× Boost!</span>
              </motion.button>
            ) : (
              <div className="mt-3 w-full min-h-[42px] px-4 py-2 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-800 font-black text-xs flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>+{boosterBonusStars} ★ &amp; 5m 2× Boost Claimed!</span>
              </div>
            )}

            {/* Dismiss Button */}
            <button
              type="button"
              onClick={handleClose}
              className="cartoon-btn-3d mt-2.5 px-6 py-2 min-h-[42px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs border-b-2 border-emerald-700 cursor-pointer shadow-md"
            >
              Awesome! Keep Going!
            </button>
          </motion.div>

          <RewardedAdModal
            isOpen={isBoostAdOpen}
            onClose={() => {
              setIsBoostAdOpen(false);
              scheduleDismiss(4200);
            }}
            onRewardEarned={handleBoostAdRewardEarned}
            rewardTitle={`+${boosterBonusStars} Win Stars + 5m 2× Boost`}
            rewardStars={boosterBonusStars}
            boostMinutes={5}
          />
        </div>
      )}
    </AnimatePresence>
  );
};
