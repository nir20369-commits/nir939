import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScreenType } from '../types';
import { sounds } from '../services/soundEffects';
import { getStoredProgress } from '../services/storage';
import { getActiveWandTheme, MagicianWandTheme } from '../data/magicianWands';

export type MagicBurstVariant = 'spark' | 'card' | 'spell';

export interface MagicBurstEvent {
  id: number;
  x: number; // viewport % (0–100) for MagicSpellBurst
  y: number; // viewport % (0–100) for MagicSpellBurst
}

interface GlobalMagicBurstItem {
  id: number;
  x: number; // viewport px
  y: number; // viewport px
  variant: MagicBurstVariant;
  accent?: string;
}

const MAGIC_BURST_EVENT = 'kids-magic-burst';
const MAX_CONCURRENT_BURSTS = 3;

let burstCounter = 1;

export function triggerMagicBurst(options: {
  x: number;
  y: number;
  variant?: MagicBurstVariant;
  accent?: string;
}) {
  if (typeof window === 'undefined') return;
  const detail: GlobalMagicBurstItem = {
    id: burstCounter++,
    x: options.x,
    y: options.y,
    variant: options.variant || 'spark',
    accent: options.accent,
  };
  window.dispatchEvent(new CustomEvent<GlobalMagicBurstItem>(MAGIC_BURST_EVENT, { detail }));
}

export function triggerMagicBurstFromElement(
  el: HTMLElement | null | undefined,
  variant: MagicBurstVariant = 'card',
  accent?: string,
  fallbackPoint?: { x: number; y: number }
) {
  if (fallbackPoint && fallbackPoint.x > 0 && fallbackPoint.y > 0) {
    triggerMagicBurst({ x: fallbackPoint.x, y: fallbackPoint.y, variant, accent });
    return;
  }
  if (!el) return;
  const rect = el.getBoundingClientRect();
  triggerMagicBurst({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    variant,
    accent,
  });
}

const DEFAULT_PALETTE = ['#FFD84D', '#FFFFFF', '#7AC7FF', '#C4A1FF', '#FF99CE', '#8CE9B8'];

function getParticles(
  variant: MagicBurstVariant,
  accent?: string,
  wandPalette?: string[]
) {
  const basePalette = wandPalette && wandPalette.length > 0 ? wandPalette : DEFAULT_PALETTE;
  const palette = accent ? [accent, '#FFFFFF', ...basePalette.slice(0, 3)] : basePalette;

  if (variant === 'spark') {
    return Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2 + 0.2;
      const dist = 30 + (i % 2) * 18;
      const size = i % 2 === 0 ? 12 : 8;
      return {
        id: i,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 6,
        rotate: (i % 2 === 0 ? 1 : -1) * 120,
        size,
        color: palette[i % palette.length],
        delay: (i % 3) * 0.015,
        isDot: i % 3 === 2,
      };
    });
  }

  if (variant === 'card') {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2 + (i % 2 === 0 ? 0.07 : -0.05);
      const dist = 54 + (i % 3) * 28;
      const size = i % 3 === 0 ? 18 : i % 2 === 0 ? 13 : 9;
      return {
        id: i,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 14,
        rotate: (i % 2 === 0 ? 1 : -1) * (135 + (i % 3) * 30),
        size,
        color: palette[i % palette.length],
        delay: (i % 4) * 0.018,
        isDot: i % 4 === 3,
      };
    });
  }

  // Grand 'spell' burst
  return Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
    const dist = 86 + (i % 3) * 48;
    const size = i % 3 === 0 ? 24 : i % 2 === 0 ? 17 : 12;
    return {
      id: i,
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist - 18,
      rotate: (i % 2 === 0 ? 1 : -1) * (140 + (i % 4) * 35),
      size,
      color: palette[i % palette.length],
      delay: (i % 4) * 0.022,
      isDot: false,
    };
  });
}

const BurstCluster: React.FC<{
  x: number | string;
  y: number | string;
  variant: MagicBurstVariant;
  accent?: string;
  wandPalette?: string[];
  wandRingColor?: string;
}> = ({ x, y, variant, accent, wandPalette, wandRingColor }) => {
  const particles = getParticles(variant, accent, wandPalette);
  const ringSize = variant === 'spell' ? 92 : variant === 'card' ? 68 : 40;
  const ringScale = variant === 'spell' ? 3.1 : variant === 'card' ? 2.45 : 2.15;
  const ringColor = accent || wandRingColor || '#FFE17D';
  const duration = variant === 'spell' ? 0.92 : variant === 'card' ? 0.7 : 0.48;

  return (
    <div style={{ left: x, top: y }} className="absolute w-0 h-0">
      {/* Expanding luminous magic ring */}
      <motion.span
        initial={{ scale: 0.25, opacity: 0.88 }}
        animate={{ scale: ringScale, opacity: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration * 0.78, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: `${ringSize}px`,
          height: `${ringSize}px`,
          borderColor: ringColor,
          boxShadow: `0 0 22px ${ringColor}B3`,
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px]"
      />

      {/* Radiating twinkling 4-point stars & fairy dots */}
      {particles.map((p) =>
        p.isDot ? (
          <motion.span
            key={p.id}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
            animate={{
              x: p.tx,
              y: p.ty,
              scale: [0.6, 1.15, 0],
              opacity: [1, 0.95, 0],
            }}
            transition={{
              duration: duration * 0.9,
              delay: p.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              marginLeft: `-${p.size / 2}px`,
              marginTop: `-${p.size / 2}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 8px ${p.color}`,
            }}
            className="absolute left-0 top-0 rounded-full"
          />
        ) : (
          <motion.svg
            key={p.id}
            viewBox="0 0 24 24"
            fill={p.color}
            initial={{ x: 0, y: 0, scale: 0.25, opacity: 1, rotate: 0 }}
            animate={{
              x: p.tx,
              y: p.ty,
              scale: [0.45, 1.2, 0],
              opacity: [1, 1, 0],
              rotate: p.rotate,
            }}
            transition={{
              duration,
              delay: p.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              marginLeft: `-${p.size / 2}px`,
              marginTop: `-${p.size / 2}px`,
              filter: `drop-shadow(0 0 6px ${p.color})`,
            }}
            className="absolute left-0 top-0"
          >
            <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
          </motion.svg>
        )
      )}
    </div>
  );
};

interface MagicSpellBurstProps {
  burst: MagicBurstEvent | null;
  onComplete: (id: number) => void;
}

/**
 * Magician wand sparkle burst anchored by viewport percentage.
 * Automatically removes itself after 1.1s and honors prefers-reduced-motion.
 */
export const MagicSpellBurst: React.FC<MagicSpellBurstProps> = ({ burst, onComplete }) => {
  const [wandTheme, setWandTheme] = useState<MagicianWandTheme>(() =>
    getActiveWandTheme(getStoredProgress())
  );

  useEffect(() => {
    const syncWand = () => setWandTheme(getActiveWandTheme(getStoredProgress()));
    window.addEventListener('kids-progress-updated', syncWand);
    return () => window.removeEventListener('kids-progress-updated', syncWand);
  }, []);

  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => onComplete(burst.id), 1100);
    return () => window.clearTimeout(timer);
  }, [burst, onComplete]);

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[60] overflow-hidden select-none"
    >
      <AnimatePresence>
        {burst && (
          <BurstCluster
            key={burst.id}
            x={`${burst.x}%`}
            y={`${burst.y}%`}
            variant="spell"
            wandPalette={wandTheme.palette}
            wandRingColor={wandTheme.ringColor}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const SILENT_SPARK_SCREENS = new Set<ScreenType>([
  'music_piano',
  'soundboard',
  'voice_studio',
  'animal_sound_quiz',
  'voice_animal_guess',
]);

/**
 * Global GPU-only magic particle burst + gentle fairy sparkle sound listener.
 * Automatically brings joyful, properly sized tap magic to every card, game, and option across all 36 screens.
 */
export const GlobalMagicTapFX: React.FC<{ currentScreen: ScreenType }> = ({ currentScreen }) => {
  const [bursts, setBursts] = useState<GlobalMagicBurstItem[]>([]);
  const [wandTheme, setWandTheme] = useState<MagicianWandTheme>(() =>
    getActiveWandTheme(getStoredProgress())
  );

  useEffect(() => {
    const syncWand = () => setWandTheme(getActiveWandTheme(getStoredProgress()));
    window.addEventListener('kids-progress-updated', syncWand);
    return () => window.removeEventListener('kids-progress-updated', syncWand);
  }, []);

  const removeBurst = useCallback((id: number) => {
    setBursts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushBurst = useCallback(
    (item: GlobalMagicBurstItem) => {
      setBursts((prev) => {
        const next = [...prev, item];
        return next.length > MAX_CONCURRENT_BURSTS
          ? next.slice(next.length - MAX_CONCURRENT_BURSTS)
          : next;
      });
      const ttl = item.variant === 'spell' ? 1100 : item.variant === 'card' ? 800 : 540;
      window.setTimeout(() => removeBurst(item.id), ttl);
    },
    [removeBurst]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const handleCustomBurst = (e: Event) => {
      if (prefersReduced) return;
      const detail = (e as CustomEvent<GlobalMagicBurstItem>).detail;
      if (detail) pushBurst(detail);
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || typeof target.closest !== 'function') return;

      // Ignore freehand drawing canvases, range sliders, text fields, or opted-out zones
      if (target.closest('canvas, input, textarea, select, [data-no-magic-fx="true"]')) return;

      const interactive = target.closest(
        'button, a, [role="button"], [role="tab"], .ui-8d-card, .ui-8d-card-spring, .cartoon-btn-3d, .ui-option-tile'
      ) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.matches(':disabled') || interactive.getAttribute('aria-disabled') === 'true') {
        return;
      }

      // Cards & custom-FX controls emit their own richer tinted burst + playful sound
      if (interactive.closest('[data-magic-fx="card"], [data-magic-fx="custom"]')) return;

      if (!prefersReduced) {
        pushBurst({
          id: burstCounter++,
          x: e.clientX,
          y: e.clientY,
          variant: 'spark',
        });
      }

      // Keep pure audio/music/voice games clean while still giving visual sparkle particles
      if (!SILENT_SPARK_SCREENS.has(currentScreen) && currentScreen !== 'parent_dashboard') {
        sounds.playMagicSparkTap();
      }
    };

    window.addEventListener(MAGIC_BURST_EVENT, handleCustomBurst);
    window.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });
    return () => {
      window.removeEventListener(MAGIC_BURST_EVENT, handleCustomBurst);
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true });
    };
  }, [currentScreen, pushBurst]);

  if (bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[60] overflow-hidden select-none"
    >
      <AnimatePresence>
        {bursts.map((b) => (
          <BurstCluster
            key={b.id}
            x={b.x}
            y={b.y}
            variant={b.variant}
            accent={b.accent}
            wandPalette={wandTheme.palette}
            wandRingColor={wandTheme.ringColor}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
