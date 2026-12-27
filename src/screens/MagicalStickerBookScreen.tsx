import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import stickerUnicornLiveHero from '../assets/images/studio_sticker_unicorn_live_1798357823177.jpg';
import {
  Sparkles,
  Trash2,
  Download,
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  Layers,
  Copy,
  ChevronLeft,
  ChevronRight,
  Wand2,
  ZoomIn,
  ZoomOut,
  Volume2,
  BookOpen,
  Grid3x3,
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { getCustomStickers, recordMissionProgress } from '../services/storage';
import { CustomStickerDef } from '../types';

import ui8dStoriesMagic from '../assets/images/ui_8d_stories_magic_1797424019757.jpg';
import ui8dSplashHero from '../assets/images/ui_8d_splash_hero_1797424018653.jpg';
import rocketRainbowStarsImg from '../assets/images/story_rocket_rainbow_stars_1797426226181.jpg';
import tortoiseSteadyWalkImg from '../assets/images/story_tortoise_steady_walk_1797426226924.jpg';
import woodcutterRiverDropImg from '../assets/images/story_woodcutter_river_drop_1797426225451.jpg';
import twinkleCozyBedImg from '../assets/images/story_twinkle_cozy_bed_1797426226564.jpg';

interface MagicalStickerBookScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
  onOpenStickerDesigner?: () => void;
}

export type StickerAnimStyle = 'bounce' | 'float' | 'wiggle' | 'twinkle' | 'spin' | 'still';

interface MagicPlacedSticker {
  uid: string;
  emoji: string;
  name: string;
  xPct: number;
  yPct: number;
  scale: number;
  rotation: number;
  flipped: boolean;
  anim: StickerAnimStyle;
}

interface MagicStickerCatalogItem {
  id: string;
  emoji: string;
  name: string;
  category: 'animals' | 'space' | 'magic' | 'party' | 'custom';
  defaultAnim: StickerAnimStyle;
}

interface BookSceneConfig {
  id: string;
  title: string;
  subtitle: string;
  badgeEmoji: string;
  bgImage: string;
  gradientFallback: string;
  canvasColors: [string, string];
  ambientEffects: { emoji: string; left: string; top: string; anim: StickerAnimStyle }[];
  starterStickers: MagicPlacedSticker[];
}

const STORAGE_KEY = 'kids_magical_sticker_book_v1';

const BOOK_SCENES: BookSceneConfig[] = [
  {
    id: 'enchanted_castle',
    title: 'Enchanted Fairy Castle',
    subtitle: 'Drag fairies, unicorns & castles!',
    badgeEmoji: '🏰',
    bgImage: ui8dStoriesMagic,
    gradientFallback: 'from-fuchsia-200 via-purple-200 to-amber-100',
    canvasColors: ['#F5D0FE', '#FDE68A'],
    ambientEffects: [
      { emoji: '✨', left: '14%', top: '18%', anim: 'twinkle' },
      { emoji: '🦋', left: '84%', top: '20%', anim: 'float' },
      { emoji: '✨', left: '78%', top: '76%', anim: 'twinkle' },
    ],
    starterStickers: [
      { uid: 'st-castle-1', emoji: '🦄', name: 'Sparkle Unicorn', xPct: 26, yPct: 68, scale: 1.25, rotation: -5, flipped: false, anim: 'bounce' },
      { uid: 'st-castle-2', emoji: '🧚', name: 'Fairy Pal', xPct: 74, yPct: 34, scale: 1.15, rotation: 6, flipped: false, anim: 'float' },
    ],
  },
  {
    id: 'dino_jungle',
    title: 'Dino & Jungle World',
    subtitle: 'Place roaring lions & dinosaurs!',
    badgeEmoji: '🦖',
    bgImage: ui8dSplashHero,
    gradientFallback: 'from-emerald-200 via-lime-100 to-sky-200',
    canvasColors: ['#A7F3D0', '#FEF08A'],
    ambientEffects: [
      { emoji: '🌿', left: '12%', top: '20%', anim: 'wiggle' },
      { emoji: '☀️', left: '86%', top: '14%', anim: 'twinkle' },
    ],
    starterStickers: [
      { uid: 'st-dino-1', emoji: '🦖', name: 'Happy T-Rex', xPct: 72, yPct: 70, scale: 1.3, rotation: -4, flipped: false, anim: 'wiggle' },
      { uid: 'st-dino-2', emoji: '🌈', name: 'Magic Rainbow', xPct: 24, yPct: 26, scale: 1.25, rotation: 0, flipped: false, anim: 'float' },
    ],
  },
  {
    id: 'starry_galaxy',
    title: 'Starry Space Galaxy',
    subtitle: 'Fly rockets, moons & planets!',
    badgeEmoji: '🚀',
    bgImage: rocketRainbowStarsImg,
    gradientFallback: 'from-indigo-900 via-purple-800 to-sky-800',
    canvasColors: ['#312E81', '#6D28D9'],
    ambientEffects: [
      { emoji: '⭐', left: '15%', top: '18%', anim: 'twinkle' },
      { emoji: '✨', left: '86%', top: '22%', anim: 'twinkle' },
    ],
    starterStickers: [
      { uid: 'st-space-1', emoji: '🚀', name: 'Super Rocket', xPct: 28, yPct: 40, scale: 1.25, rotation: 12, flipped: false, anim: 'float' },
      { uid: 'st-space-2', emoji: '👾', name: 'Space Alien', xPct: 76, yPct: 68, scale: 1.15, rotation: -6, flipped: false, anim: 'bounce' },
    ],
  },
  {
    id: 'flower_meadow',
    title: 'Sunny Flower Meadow',
    subtitle: 'Add bunnies, birds & butterflies!',
    badgeEmoji: '🦋',
    bgImage: tortoiseSteadyWalkImg,
    gradientFallback: 'from-lime-200 via-emerald-100 to-yellow-100',
    canvasColors: ['#BBF7D0', '#FEF9C3'],
    ambientEffects: [
      { emoji: '🌸', left: '16%', top: '20%', anim: 'spin' },
      { emoji: '🐝', left: '82%', top: '24%', anim: 'float' },
    ],
    starterStickers: [
      { uid: 'st-mead-1', emoji: '🐰', name: 'Hoppy Bunny', xPct: 26, yPct: 70, scale: 1.2, rotation: 0, flipped: false, anim: 'bounce' },
      { uid: 'st-mead-2', emoji: '🦋', name: 'Flutter Butterfly', xPct: 70, yPct: 30, scale: 1.15, rotation: 10, flipped: false, anim: 'float' },
    ],
  },
  {
    id: 'crystal_river',
    title: 'Crystal Forest River',
    subtitle: 'Splash with frogs, fish & ducks!',
    badgeEmoji: '🐬',
    bgImage: woodcutterRiverDropImg,
    gradientFallback: 'from-cyan-200 via-sky-200 to-emerald-200',
    canvasColors: ['#A5F3FC', '#BAE6FD'],
    ambientEffects: [
      { emoji: '💧', left: '22%', top: '78%', anim: 'bounce' },
      { emoji: '✨', left: '80%', top: '22%', anim: 'twinkle' },
    ],
    starterStickers: [
      { uid: 'st-riv-1', emoji: '🐸', name: 'Happy Froggy', xPct: 32, yPct: 74, scale: 1.15, rotation: -5, flipped: false, anim: 'bounce' },
      { uid: 'st-riv-2', emoji: '🐬', name: 'Splash Dolphin', xPct: 68, yPct: 64, scale: 1.2, rotation: 8, flipped: false, anim: 'float' },
    ],
  },
  {
    id: 'starry_dreamland',
    title: 'Moonlight Dreamland',
    subtitle: 'Decorate cozy stars & sleepy pets!',
    badgeEmoji: '🌙',
    bgImage: twinkleCozyBedImg,
    gradientFallback: 'from-indigo-950 via-violet-900 to-purple-800',
    canvasColors: ['#1E1B4B', '#4C1D95'],
    ambientEffects: [
      { emoji: '🌟', left: '18%', top: '20%', anim: 'twinkle' },
      { emoji: '💫', left: '82%', top: '18%', anim: 'spin' },
    ],
    starterStickers: [
      { uid: 'st-drm-1', emoji: '🦉', name: 'Wise Owl', xPct: 24, yPct: 30, scale: 1.15, rotation: 0, flipped: false, anim: 'wiggle' },
      { uid: 'st-drm-2', emoji: '🐱', name: 'Cozy Kitty', xPct: 74, yPct: 70, scale: 1.15, rotation: -6, flipped: false, anim: 'bounce' },
    ],
  },
];

const ANIMATED_STICKER_CATALOG: MagicStickerCatalogItem[] = [
  // Animals & Dinos
  { id: 'ms_lion', emoji: '🦁', name: 'Roaring Lion', category: 'animals', defaultAnim: 'wiggle' },
  { id: 'ms_trex', emoji: '🦖', name: 'Happy T-Rex', category: 'animals', defaultAnim: 'bounce' },
  { id: 'ms_dino', emoji: '🦕', name: 'Longneck Dino', category: 'animals', defaultAnim: 'wiggle' },
  { id: 'ms_bunny', emoji: '🐰', name: 'Hoppy Bunny', category: 'animals', defaultAnim: 'bounce' },
  { id: 'ms_puppy', emoji: '🐶', name: 'Playful Puppy', category: 'animals', defaultAnim: 'bounce' },
  { id: 'ms_kitty', emoji: '🐱', name: 'Cute Kitty', category: 'animals', defaultAnim: 'wiggle' },
  { id: 'ms_owl', emoji: '🦉', name: 'Wise Owl', category: 'animals', defaultAnim: 'wiggle' },
  { id: 'ms_butterfly', emoji: '🦋', name: 'Flutter Butterfly', category: 'animals', defaultAnim: 'float' },
  { id: 'ms_dolphin', emoji: '🐬', name: 'Splash Dolphin', category: 'animals', defaultAnim: 'float' },
  { id: 'ms_frog', emoji: '🐸', name: 'Jump Froggy', category: 'animals', defaultAnim: 'bounce' },

  // Space & Sky
  { id: 'ms_rocket', emoji: '🚀', name: 'Super Rocket', category: 'space', defaultAnim: 'float' },
  { id: 'ms_ufo', emoji: '🛸', name: 'Flying Saucer', category: 'space', defaultAnim: 'wiggle' },
  { id: 'ms_alien', emoji: '👾', name: 'Space Alien', category: 'space', defaultAnim: 'bounce' },
  { id: 'ms_saturn', emoji: '🪐', name: 'Ringed Saturn', category: 'space', defaultAnim: 'spin' },
  { id: 'ms_star', emoji: '⭐', name: 'Twinkle Star', category: 'space', defaultAnim: 'twinkle' },
  { id: 'ms_moon', emoji: '🌙', name: 'Smiling Moon', category: 'space', defaultAnim: 'float' },
  { id: 'ms_rainbow', emoji: '🌈', name: 'Magic Rainbow', category: 'space', defaultAnim: 'float' },
  { id: 'ms_sun', emoji: '🌞', name: 'Happy Sun', category: 'space', defaultAnim: 'spin' },

  // Magic & Fairytale
  { id: 'ms_unicorn', emoji: '🦄', name: 'Sparkle Unicorn', category: 'magic', defaultAnim: 'bounce' },
  { id: 'ms_fairy', emoji: '🧚', name: 'Fairy Pal', category: 'magic', defaultAnim: 'float' },
  { id: 'ms_dragon', emoji: '🐉', name: 'Baby Dragon', category: 'magic', defaultAnim: 'wiggle' },
  { id: 'ms_wand', emoji: '🪄', name: 'Magic Wand', category: 'magic', defaultAnim: 'twinkle' },
  { id: 'ms_crown', emoji: '👑', name: 'Royal Crown', category: 'magic', defaultAnim: 'twinkle' },
  { id: 'ms_castle', emoji: '🏰', name: 'Magic Castle', category: 'magic', defaultAnim: 'bounce' },
  { id: 'ms_heart', emoji: '💖', name: 'Sparkle Heart', category: 'magic', defaultAnim: 'twinkle' },
  { id: 'ms_sparkles', emoji: '✨', name: 'Pixie Dust', category: 'magic', defaultAnim: 'twinkle' },

  // Party & Fun
  { id: 'ms_balloon', emoji: '🎈', name: 'Party Balloon', category: 'party', defaultAnim: 'float' },
  { id: 'ms_cupcake', emoji: '🧁', name: 'Berry Cupcake', category: 'party', defaultAnim: 'bounce' },
  { id: 'ms_lollipop', emoji: '🍭', name: 'Swirl Candy', category: 'party', defaultAnim: 'wiggle' },
  { id: 'ms_trophy', emoji: '🏆', name: 'Gold Trophy', category: 'party', defaultAnim: 'twinkle' },
  { id: 'ms_music', emoji: '🎵', name: 'Dance Note', category: 'party', defaultAnim: 'bounce' },
  { id: 'ms_flower', emoji: '🌸', name: 'Spin Flower', category: 'party', defaultAnim: 'spin' },
];

const ANIM_OPTIONS: { id: StickerAnimStyle; label: string; emoji: string }[] = [
  { id: 'bounce', label: 'Bounce', emoji: '🦘' },
  { id: 'float', label: 'Float', emoji: '🎈' },
  { id: 'wiggle', label: 'Dance', emoji: '💃' },
  { id: 'twinkle', label: 'Glow', emoji: '✨' },
  { id: 'spin', label: 'Spin', emoji: '🌀' },
  { id: 'still', label: 'Still', emoji: '⏸️' },
];

function animClassFor(anim: StickerAnimStyle): string {
  switch (anim) {
    case 'bounce':
      return 'sticker-anim-bounce';
    case 'float':
      return 'sticker-anim-float';
    case 'wiggle':
      return 'sticker-anim-wiggle';
    case 'twinkle':
      return 'sticker-anim-twinkle';
    case 'spin':
      return 'sticker-anim-spin';
    default:
      return '';
  }
}

function loadSavedBookPages(): Record<string, MagicPlacedSticker[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  const initial: Record<string, MagicPlacedSticker[]> = {};
  BOOK_SCENES.forEach((sc) => {
    initial[sc.id] = sc.starterStickers;
  });
  return initial;
}

export const MagicalStickerBookScreen: React.FC<MagicalStickerBookScreenProps> = ({
  onStarEarned,
  onOpenStickerDesigner,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [bookPages, setBookPages] = useState<Record<string, MagicPlacedSticker[]>>(() =>
    loadSavedBookPages()
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<'all' | 'animals' | 'space' | 'magic' | 'party' | 'custom'>('all');
  const [customStickers, setCustomStickers] = useState<CustomStickerDef[]>(() => getCustomStickers());
  const [bouncingUid, setBouncingUid] = useState<string | null>(null);
  const [partyModeActive, setPartyModeActive] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [isDraggingSticker, setIsDraggingSticker] = useState(false);
  const [snapTarget, setSnapTarget] = useState<{ xPct: number; yPct: number } | null>(null);
  const [bursts, setBursts] = useState<
    { id: number; xPct: number; yPct: number; snapped: boolean }[]
  >([]);
  const [failedSceneBg, setFailedSceneBg] = useState<Record<string, boolean>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Ghost state for smooth mouse + touch drag-and-drop from the sticker tray
  const [trayDragGhost, setTrayDragGhost] = useState<{
    item: MagicStickerCatalogItem;
    clientX: number;
    clientY: number;
    active: boolean;
  } | null>(null);
  const trayStartRef = useRef<{ x: number; y: number; item: MagicStickerCatalogItem } | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const moveDragRef = useRef<{
    uid: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    curX: number;
    curY: number;
  } | null>(null);

  const currentScene = BOOK_SCENES[sceneIdx] || BOOK_SCENES[0];
  const currentStickers = bookPages[currentScene.id] ?? currentScene.starterStickers;
  const selectedSticker = currentStickers.find((s) => s.uid === selectedUid) || null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookPages));
    } catch {
      // ignore storage quota errors
    }
  }, [bookPages]);

  useEffect(() => {
    const syncCustom = () => setCustomStickers(getCustomStickers());
    window.addEventListener('kids-custom-stickers-updated', syncCustom);
    return () => window.removeEventListener('kids-custom-stickers-updated', syncCustom);
  }, []);

  const setCurrentSceneStickers = (
    updater: (prev: MagicPlacedSticker[]) => MagicPlacedSticker[]
  ) => {
    setBookPages((prev) => {
      const existing = prev[currentScene.id] ?? currentScene.starterStickers;
      return {
        ...prev,
        [currentScene.id]: updater(existing),
      };
    });
  };

  const snapPct = (val: number, min: number, max: number) => {
    const clamped = Math.max(min, Math.min(max, val));
    if (!snapToGrid) return clamped;
    const step = 10;
    return Math.max(min, Math.min(max, Math.round(clamped / step) * step));
  };

  const fireDropConfetti = (xPct: number, yPct: number) => {
    try {
      const rect = canvasRef.current?.getBoundingClientRect();
      const originX = rect
        ? (rect.left + (xPct / 100) * rect.width) / window.innerWidth
        : 0.5;
      const originY = rect
        ? (rect.top + (yPct / 100) * rect.height) / window.innerHeight
        : 0.5;
      confetti({
        particleCount: 28,
        spread: 72,
        startVelocity: 24,
        gravity: 0.9,
        ticks: 65,
        scalar: 0.9,
        origin: {
          x: Math.max(0.08, Math.min(0.92, originX)),
          y: Math.max(0.08, Math.min(0.92, originY)),
        },
        colors: ['#FACC15', '#EC4899', '#38BDF8', '#10B981', '#A855F7', '#FB7185'],
      });
    } catch {
      // ignore confetti failures
    }
  };

  const spawnMagicBurst = (xPct: number, yPct: number, uid?: string, snapped = false) => {
    const burstId = Date.now() + Math.floor(Math.random() * 1000);
    setBursts((prev) => [...prev, { id: burstId, xPct, yPct, snapped }]);
    fireDropConfetti(xPct, yPct);
    if (uid) {
      setBouncingUid(uid);
      window.setTimeout(() => {
        setBouncingUid((cur) => (cur === uid ? null : cur));
      }, 650);
    }
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 820);
  };

  const placeCatalogSticker = (
    item: MagicStickerCatalogItem,
    xPct?: number,
    yPct?: number
  ) => {
    const uid = `msb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const rawX = xPct ?? 25 + Math.random() * 50;
    const rawY = yPct ?? 28 + Math.random() * 44;
    const fx = snapPct(rawX, 10, 90);
    const fy = snapPct(rawY, 12, 88);

    const chimePitches = [0.95, 1.0, 1.06, 1.12, 1.18, 1.25];
    const pitch = chimePitches[Math.floor(Math.random() * chimePitches.length)];
    if (snapToGrid) {
      sounds.playSnapToGrid(0.55);
      window.setTimeout(() => sounds.playBouncyStickerChime(pitch, 0.5), 35);
    } else {
      sounds.playBouncyStickerChime(pitch, 0.58);
    }

    const newSticker: MagicPlacedSticker = {
      uid,
      emoji: item.emoji,
      name: item.name,
      xPct: fx,
      yPct: fy,
      scale: 1.2,
      rotation: snapToGrid ? 0 : Math.round((Math.random() - 0.5) * 16),
      flipped: false,
      anim: item.defaultAnim,
    };

    setCurrentSceneStickers((prev) => [...prev, newSticker]);
    setSelectedUid(uid);
    spawnMagicBurst(fx, fy, uid, snapToGrid);
    recordMissionProgress('coloring', 1);
    speakText(item.name);
  };

  // Global window pointer listeners for smooth Tray -> Canvas drag & drop on mouse AND touch
  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      if (!trayStartRef.current) return;
      const dx = e.clientX - trayStartRef.current.x;
      const dy = e.clientY - trayStartRef.current.y;
      if (Math.hypot(dx, dy) > 8) {
        setTrayDragGhost({
          item: trayStartRef.current.item,
          clientX: e.clientX,
          clientY: e.clientY,
          active: true,
        });
        if (canvasRef.current && snapToGrid) {
          const rect = canvasRef.current.getBoundingClientRect();
          if (
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom
          ) {
            setIsDraggingSticker(true);
            const rawX = ((e.clientX - rect.left) / rect.width) * 100;
            const rawY = ((e.clientY - rect.top) / rect.height) * 100;
            setSnapTarget({ xPct: snapPct(rawX, 10, 90), yPct: snapPct(rawY, 12, 88) });
          } else {
            setSnapTarget(null);
          }
        }
      }
    };

    const onWindowPointerUp = (e: PointerEvent) => {
      const started = trayStartRef.current;
      if (!started) return;
      trayStartRef.current = null;
      setIsDraggingSticker(false);
      setSnapTarget(null);

      setTrayDragGhost((ghost) => {
        if (ghost && ghost.active && canvasRef.current) {
          const rect = canvasRef.current.getBoundingClientRect();
          if (
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom
          ) {
            const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
            const yPct = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));
            placeCatalogSticker(started.item, xPct, yPct);
          }
        } else if (!ghost?.active) {
          // Simple tap places sticker directly onto canvas!
          placeCatalogSticker(started.item);
        }
        return null;
      });
    };

    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentScene.id, snapToGrid]);

  // HTML5 Drag & Drop support as well
  const handleHtmlDragStart = (e: React.DragEvent, item: MagicStickerCatalogItem) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleCanvasDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/json');
    if (!raw || !canvasRef.current) return;
    try {
      const item = JSON.parse(raw) as MagicStickerCatalogItem;
      const rect = canvasRef.current.getBoundingClientRect();
      const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));
      placeCatalogSticker(item, xPct, yPct);
    } catch {
      // ignore
    }
  };

  // Dragging placed stickers inside canvas
  const handlePlacedStickerPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    st: MagicPlacedSticker
  ) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedUid(st.uid);
    setIsDraggingSticker(true);
    if (snapToGrid) {
      setSnapTarget({ xPct: snapPct(st.xPct, 10, 90), yPct: snapPct(st.yPct, 12, 88) });
    }
    moveDragRef.current = {
      uid: st.uid,
      startX: e.clientX,
      startY: e.clientY,
      origX: st.xPct,
      origY: st.yPct,
      curX: st.xPct,
      curY: st.yPct,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = moveDragRef.current;
    if (!drag || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - drag.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startY) / rect.height) * 100;
    const rawX = Math.max(6, Math.min(94, drag.origX + dxPct));
    const rawY = Math.max(8, Math.min(92, drag.origY + dyPct));
    drag.curX = rawX;
    drag.curY = rawY;

    if (snapToGrid) {
      setSnapTarget({ xPct: snapPct(rawX, 10, 90), yPct: snapPct(rawY, 12, 88) });
    } else {
      setSnapTarget(null);
    }

    setCurrentSceneStickers((prev) =>
      prev.map((s) => (s.uid === drag.uid ? { ...s, xPct: rawX, yPct: rawY } : s))
    );
  };

  const handleCanvasPointerUp = () => {
    const drag = moveDragRef.current;
    if (drag) {
      const uid = drag.uid;
      const finalX = snapPct(drag.curX, 10, 90);
      const finalY = snapPct(drag.curY, 12, 88);
      setCurrentSceneStickers((prev) =>
        prev.map((s) => (s.uid === uid ? { ...s, xPct: finalX, yPct: finalY } : s))
      );
      const chimePitches = [0.95, 1.0, 1.06, 1.12, 1.18, 1.25];
      const pitch = chimePitches[Math.floor(Math.random() * chimePitches.length)];
      if (snapToGrid) {
        sounds.playSnapToGrid(0.55);
        window.setTimeout(() => sounds.playBouncyStickerChime(pitch, 0.5), 35);
      } else {
        sounds.playBouncyStickerChime(pitch, 0.55);
      }
      spawnMagicBurst(finalX, finalY, uid, snapToGrid);
      moveDragRef.current = null;
      setIsDraggingSticker(false);
      setSnapTarget(null);
    }
  };

  const updateSelected = (patch: Partial<MagicPlacedSticker>) => {
    if (!selectedUid) return;
    setCurrentSceneStickers((prev) =>
      prev.map((s) => (s.uid === selectedUid ? { ...s, ...patch } : s))
    );
  };

  const handleDuplicateSelected = () => {
    if (!selectedSticker) return;
    sounds.playPop();
    const uid = `msb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const copy: MagicPlacedSticker = {
      ...selectedSticker,
      uid,
      xPct: Math.min(90, selectedSticker.xPct + 7),
      yPct: Math.min(88, selectedSticker.yPct + 7),
    };
    setCurrentSceneStickers((prev) => [...prev, copy]);
    setSelectedUid(uid);
    spawnMagicBurst(copy.xPct, copy.yPct, uid);
  };

  const handleEarnStarsWithCelebration = (amount: number, reason: string) => {
    sounds.playFanfare();
    sounds.playChime();
    onStarEarned(amount);
    try {
      confetti({ particleCount: 65, spread: 80, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    speakText(`Shabash! ${reason}! Plus ${amount} sparkling stars!`, { pitch: 1.08, rate: 0.94 });
    setSavedNotice(`Wah! ${reason}! +${amount} ⭐ mile!`);
    window.setTimeout(() => setSavedNotice(null), 2800);
  };

  const handleBringToFront = () => {
    if (!selectedUid) return;
    sounds.playPop();
    setCurrentSceneStickers((prev) => {
      const target = prev.find((s) => s.uid === selectedUid);
      if (!target) return prev;
      return [...prev.filter((s) => s.uid !== selectedUid), target];
    });
  };

  const handleMagicPartyAnimate = () => {
    setPartyModeActive(true);
    window.setTimeout(() => setPartyModeActive(false), 1800);
    handleEarnStarsWithCelebration(3, 'Magic Party Dance');
  };

  const handleDownloadScene = () => {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = 960;
    outCanvas.height = 540;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    const finalizeAndDownload = () => {
      currentStickers.forEach((st) => {
        ctx.save();
        const px = (st.xPct / 100) * outCanvas.width;
        const py = (st.yPct / 100) * outCanvas.height;
        ctx.translate(px, py);
        ctx.rotate((st.rotation * Math.PI) / 180);
        ctx.scale(st.flipped ? -st.scale : st.scale, st.scale);

        if (st.emoji.startsWith('data:image/')) {
          const img = new Image();
          img.src = st.emoji;
          if (img.complete) {
            ctx.drawImage(img, -54, -54, 108, 108);
          }
        } else {
          ctx.font = '88px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(st.emoji, 0, 0);
        }
        ctx.restore();
      });

      const link = document.createElement('a');
      link.download = `Magic_Sticker_Book_${currentScene.id}_${Date.now()}.png`;
      link.href = outCanvas.toDataURL('image/png');
      link.click();

      handleEarnStarsWithCelebration(5, 'Magical Sticker Page Saved');
    };

    const grad = ctx.createLinearGradient(0, 0, 0, outCanvas.height);
    grad.addColorStop(0, currentScene.canvasColors[0]);
    grad.addColorStop(1, currentScene.canvasColors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

    const bgImg = new Image();
    bgImg.crossOrigin = 'anonymous';
    bgImg.onload = () => {
      ctx.drawImage(bgImg, 0, 0, outCanvas.width, outCanvas.height);
      finalizeAndDownload();
    };
    bgImg.onerror = () => {
      finalizeAndDownload();
    };
    bgImg.src = currentScene.bgImage;
  };

  const combinedCatalog: MagicStickerCatalogItem[] = [
    ...customStickers.map((c) => ({
      id: c.id,
      emoji: c.dataUrl,
      name: c.name,
      category: 'custom' as const,
      defaultAnim: 'bounce' as StickerAnimStyle,
    })),
    ...ANIMATED_STICKER_CATALOG,
  ];

  const visibleTrayItems =
    activeCategory === 'all'
      ? combinedCatalog
      : combinedCatalog.filter((item) => item.category === activeCategory);

  return (
    <div className="flex-1 w-full ui-8d-canvas text-[#29354A] p-3 sm:p-4 flex flex-col gap-3 overflow-y-auto select-none">
      {/* Floating Pointer Drag Ghost */}
      {trayDragGhost && trayDragGhost.active && (
        <div
          style={{
            left: trayDragGhost.clientX,
            top: trayDragGhost.clientY,
          }}
          className="fixed -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.28)] scale-125"
        >
          {trayDragGhost.item.emoji.startsWith('data:image/') ? (
            <img
              src={trayDragGhost.item.emoji}
              alt={trayDragGhost.item.name}
              className="w-16 h-16 object-contain"
            />
          ) : (
            <span className="text-6xl leading-none block animate-bounce">
              {trayDragGhost.item.emoji}
            </span>
          )}
        </div>
      )}

      {/* 3D Cartoon Hero Banner */}
      <div className="max-w-2xl w-full mx-auto">
        <GameHeroBanner
          compact
          imageSrc={stickerUnicornLiveHero}
          imageAlt="Glowing 3D pastel unicorn waving a magic star wand with sparkling stickers"
          kicker="LIVE 8D STICKER BOOK"
          title="Magical Sticker Book"
          subtitle={`Page ${sceneIdx + 1}/${BOOK_SCENES.length} · ${currentScene.title} — Stickers lagao aur Animate All dabao!`}
          voiceGuide={`Magical Sticker Book mein swagat hai! Page ${sceneIdx + 1}: ${currentScene.title}. Pyare stickers drag karo aur sajjao!`}
          borderClassName="border-fuchsia-200"
          bgClassName="bg-gradient-to-br from-fuchsia-100 to-indigo-100"
        />
      </div>

      {/* Top 8D Magical Storybook Toolbar */}
      <div className="max-w-2xl w-full mx-auto ui-8d-surface rounded-3xl p-3 border-2 border-fuchsia-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-indigo-600 text-white flex items-center justify-center text-2xl border-2 border-white shadow-sm shrink-0">
            {currentScene.badgeEmoji}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-black text-fuchsia-700 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Page {sceneIdx + 1} of {BOOK_SCENES.length} · Magical Sticker Book</span>
            </div>
            <h1 className="text-sm sm:text-base font-black text-slate-900 truncate">
              {currentScene.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playSnapToGrid(0.45);
              setSnapToGrid((prev) => !prev);
            }}
            aria-pressed={snapToGrid}
            className={`cartoon-btn-3d min-h-[40px] px-3 py-1.5 rounded-2xl font-black text-xs border-b-3 flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
              snapToGrid
                ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white border-blue-800'
                : 'bg-white text-slate-700 border border-slate-300 border-b-slate-400'
            }`}
            title="Toggle magnetic Snap-to-Grid placement"
          >
            <Grid3x3 className="w-3.5 h-3.5 shrink-0" />
            <span>{snapToGrid ? 'Grid Snap: ON' : 'Grid Snap: OFF'}</span>
          </button>

          <button
            type="button"
            onClick={handleMagicPartyAnimate}
            className="cartoon-btn-3d min-h-[40px] px-3 py-1.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-black text-xs border-b-3 border-amber-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Animate All</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadScene}
            className="cartoon-btn-3d min-h-[40px] px-3 py-1.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-xs border-b-3 border-emerald-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save (+5 ⭐)</span>
          </button>
        </div>
      </div>

      {/* All Scene Background Options Visible Together */}
      <div className="max-w-2xl w-full mx-auto flex flex-wrap items-center justify-center gap-1.5 pb-1">
        {BOOK_SCENES.map((sc, idx) => {
          const active = idx === sceneIdx;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                sounds.playTap();
                setSelectedUid(null);
                setSceneIdx(idx);
              }}
              className={`ui-option-tile min-h-[42px] px-3 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer border-2 border-b-4 whitespace-nowrap ${
                active
                  ? 'ui-option-tile-active bg-gradient-to-b from-fuchsia-500 to-purple-700 text-white border-purple-900'
                  : 'bg-white text-slate-700 border-fuchsia-200 hover:bg-fuchsia-50'
              }`}
            >
              <span className="ui-option-icon">{sc.badgeEmoji}</span>
              <span>{sc.title}</span>
            </button>
          );
        })}
      </div>

      {savedNotice && (
        <div className="max-w-2xl w-full mx-auto bg-emerald-100 border-2 border-emerald-400 text-emerald-950 text-xs font-black px-3.5 py-2 rounded-2xl text-center shadow-xs">
          ✨ {savedNotice}
        </div>
      )}

      {/* Interactive Animated Storybook Scene Canvas */}
      <div className="max-w-2xl w-full mx-auto">
        <motion.div
          key={currentScene.id}
          initial={{ opacity: 0.78, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          ref={canvasRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleCanvasDrop}
          onPointerDown={() => setSelectedUid(null)}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          style={{ touchAction: 'none' }}
          className={`relative w-full h-[280px] sm:h-[340px] rounded-[28px] overflow-hidden border-4 border-white shadow-[0_14px_30px_-8px_rgba(124,58,237,0.35)] ring-2 ring-fuchsia-300 bg-gradient-to-br ${currentScene.gradientFallback}`}
        >
          {/* Scene Background Artwork */}
          {!failedSceneBg[currentScene.id] && currentScene.bgImage && (
            <img
              src={currentScene.bgImage}
              alt={currentScene.title}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedSceneBg((prev) => ({ ...prev, [currentScene.id]: true }))
              }
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
            />
          )}

          {/* Subtle Storybook Gloss & Vignette */}
          <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/35 to-transparent pointer-events-none" />

          {/* Ambient Animated Scene Elements */}
          {currentScene.ambientEffects.map((amb, i) => (
            <span
              key={i}
              style={{ left: amb.left, top: amb.top }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 text-2xl sm:text-3xl opacity-85 pointer-events-none ${animClassFor(
                amb.anim
              )}`}
            >
              {amb.emoji}
            </span>
          ))}

          {/* Top Left Helper Hint inside Canvas */}
          <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span className="bg-white/90 text-slate-800 px-2.5 py-1 rounded-xl text-[11px] font-black shadow-xs">
              {currentScene.subtitle}
            </span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                sounds.playPop();
                setCurrentSceneStickers(() => []);
                setSelectedUid(null);
              }}
              className="pointer-events-auto bg-white/90 hover:bg-rose-100 text-rose-700 px-2.5 py-1 rounded-xl text-[11px] font-black shadow-xs flex items-center gap-1 cursor-pointer border border-rose-200"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear Page</span>
            </button>
          </div>

          {/* Empty Canvas Prompt */}
          {currentStickers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
              <div className="bg-white/90 px-4 py-2.5 rounded-2xl border-2 border-fuchsia-300 shadow-md text-center">
                <span className="text-2xl block mb-0.5 animate-bounce">🪄</span>
                <p className="text-xs font-black text-slate-800">
                  Drag or tap any animated sticker below to decorate this scene!
                </p>
              </div>
            </div>
          )}

          {/* Magnetic Snap-to-Grid Guide Overlay (illuminates when dragging) */}
          {snapToGrid && (
            <div
              className={`absolute inset-0 pointer-events-none transition-opacity duration-150 ${
                isDraggingSticker ? 'opacity-80' : 'opacity-20'
              }`}
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
                backgroundSize: '10% 10%',
              }}
            />
          )}

          {/* Live Magnetic Snap Target Ring */}
          {snapToGrid && snapTarget && (
            <motion.div
              key={`${snapTarget.xPct}-${snapTarget.yPct}`}
              initial={{ scale: 0.6, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              style={{ left: `${snapTarget.xPct}%`, top: `${snapTarget.yPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-300/20 shadow-[0_0_16px_rgba(251,191,36,0.6)] pointer-events-none z-20"
            />
          )}

          {/* Placed Draggable & Animated Cartoon Stickers */}
          {currentStickers.map((st) => {
            const isSelected = st.uid === selectedUid;
            const isBouncing = st.uid === bouncingUid;
            const effectiveAnim: StickerAnimStyle = partyModeActive ? 'wiggle' : st.anim;

            return (
              <div
                key={st.uid}
                onPointerDown={(e) => handlePlacedStickerPointerDown(e, st)}
                style={{
                  left: `${st.xPct}%`,
                  top: `${st.yPct}%`,
                  transform: `translate(-50%, -50%) rotate(${st.rotation}deg) scale(${
                    st.flipped ? -st.scale : st.scale
                  }, ${st.scale})`,
                  touchAction: 'none',
                }}
                className={`absolute cursor-grab active:cursor-grabbing select-none p-2 rounded-2xl transition-shadow ${
                  isSelected
                    ? 'ring-3 ring-amber-400 bg-white/30 shadow-xl z-20'
                    : 'z-10 hover:bg-white/15'
                }`}
              >
                <motion.div
                  animate={
                    isBouncing
                      ? { scale: [0.68, 1.24, 0.94, 1.05, 1] }
                      : { scale: 1 }
                  }
                  transition={
                    isBouncing
                      ? { type: 'tween', duration: 0.52, times: [0, 0.3, 0.58, 0.8, 1], ease: 'easeOut' }
                      : { duration: 0.15 }
                  }
                >
                  <div className={isBouncing ? 'sticker-spring-in' : animClassFor(effectiveAnim)}>
                    {st.emoji.startsWith('data:image/') ? (
                      <img
                        src={st.emoji}
                        alt={st.name}
                        className="w-14 h-14 object-contain pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]"
                      />
                    ) : (
                      <span className="text-5xl leading-none block drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]">
                        {st.emoji}
                      </span>
                    )}
                  </div>
                </motion.div>
              </div>
            );
          })}

          {/* Springy Particle Confetti, Magical Sparkles & Magnetic Snap Ring on Drop */}
          {bursts.map((burst) => {
            const cols = ['#FACC15', '#EC4899', '#38BDF8', '#10B981', '#A855F7', '#FB7185'];
            const sparkleGlyphs = ['✨', '⭐', '💫', '🌟', '✨', '⭐'];
            return (
              <div
                key={burst.id}
                style={{ left: `${burst.xPct}%`, top: `${burst.yPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30"
              >
                {/* Expanding Magical Glow Ring */}
                <motion.span
                  initial={{ scale: 0.35, opacity: 0.95 }}
                  animate={{ scale: burst.snapped ? 2.25 : 1.9, opacity: 0 }}
                  transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                  className={`block w-14 h-14 -ml-7 -mt-7 rounded-full border-2 ${
                    burst.snapped
                      ? 'border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.85)]'
                      : 'border-fuchsia-300 shadow-[0_0_18px_rgba(232,121,249,0.75)]'
                  }`}
                />

                {/* Magical Sparkle Star Particles */}
                {sparkleGlyphs.map((glyph, sIdx) => {
                  const sRad = (sIdx / sparkleGlyphs.length) * Math.PI * 2 - Math.PI / 6;
                  const sDist = 44 + (sIdx % 2) * 16;
                  return (
                    <motion.span
                      key={`sp-${sIdx}`}
                      initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: -20 }}
                      animate={{
                        x: Math.cos(sRad) * sDist,
                        y: Math.sin(sRad) * sDist - 16,
                        scale: [0.25, 1.35, 0.1],
                        opacity: [0, 1, 0],
                        rotate: sIdx % 2 === 0 ? 110 : -110,
                      }}
                      transition={{
                        duration: 0.78,
                        delay: sIdx * 0.02,
                        ease: 'easeOut',
                      }}
                      className="absolute -ml-2.5 -mt-2.5 text-lg leading-none drop-shadow-[0_0_8px_rgba(250,204,21,0.9)]"
                    >
                      {glyph}
                    </motion.span>
                  );
                })}

                {/* Springy Colored Confetti Particles */}
                {Array.from({ length: 14 }, (_, idx) => {
                  const rad = (idx / 14) * Math.PI * 2;
                  const dist = 38 + (idx % 3) * 16;
                  const tx = Math.cos(rad) * dist;
                  const ty = Math.sin(rad) * dist - 10;
                  const isSquare = idx % 2 === 0;
                  return (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                      animate={{
                        x: tx,
                        y: ty + 18,
                        scale: [0.4, 1.25, 0.15],
                        opacity: [1, 1, 0],
                        rotate: idx % 2 === 0 ? 180 : -180,
                      }}
                      transition={{
                        x: { type: 'spring', stiffness: 190, damping: 14 },
                        y: { type: 'spring', stiffness: 170, damping: 14 },
                        rotate: { duration: 0.72, ease: 'easeOut' },
                        scale: { duration: 0.72, times: [0, 0.28, 1], ease: 'easeOut' },
                        opacity: { duration: 0.72, times: [0, 0.65, 1], ease: 'easeIn' },
                      }}
                      style={{ backgroundColor: cols[idx % cols.length] }}
                      className={`absolute -ml-1.5 -mt-1.5 border border-white/90 shadow-xs ${
                        isSquare ? 'w-3 h-2 rounded-[2px]' : 'w-2.5 h-2.5 rounded-full'
                      }`}
                    />
                  );
                })}
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Selected Sticker Animation, Resize & Rotate Controls */}
      {selectedSticker ? (
        <div className="max-w-2xl w-full mx-auto ui-8d-surface rounded-3xl p-3 border-2 border-fuchsia-200 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {selectedSticker.emoji.startsWith('data:image/') ? (
                <img
                  src={selectedSticker.emoji}
                  alt={selectedSticker.name}
                  className="w-8 h-8 object-contain rounded-lg"
                />
              ) : (
                <span className="text-2xl">{selectedSticker.emoji}</span>
              )}
              <div>
                <p className="text-xs font-black text-slate-900">{selectedSticker.name}</p>
                <p className="text-[10px] font-bold text-slate-500">
                  Size {Math.round(selectedSticker.scale * 100)}% · Angle {selectedSticker.rotation}°
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  speakText(selectedSticker.name);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-xs flex items-center gap-1 cursor-pointer"
                title="Say sticker name"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  updateSelected({ flipped: !selectedSticker.flipped });
                }}
                className="px-2.5 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span>Flip</span>
              </button>
              <button
                type="button"
                onClick={handleDuplicateSelected}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Clone</span>
              </button>
              <button
                type="button"
                onClick={handleBringToFront}
                className="px-2.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Front</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playFunnySqueak();
                  setCurrentSceneStickers((prev) =>
                    prev.filter((s) => s.uid !== selectedSticker.uid)
                  );
                  setSelectedUid(null);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-black text-xs flex items-center gap-1 cursor-pointer"
                aria-label="Delete sticker"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Animation Style Picker */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="text-[10px] font-black text-fuchsia-900 shrink-0">Animation:</span>
            {ANIM_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  sounds.playPop();
                  updateSelected({ anim: opt.id });
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1 shrink-0 cursor-pointer border ${
                  selectedSticker.anim === opt.id
                    ? 'bg-fuchsia-600 text-white border-fuchsia-800'
                    : 'bg-fuchsia-50 text-fuchsia-950 border-fuchsia-200'
                }`}
              >
                <span>{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Size & Rotation Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex items-center gap-2 bg-purple-50 px-2.5 py-1.5 rounded-xl border border-purple-200">
              <ZoomOut className="w-3.5 h-3.5 text-purple-700 shrink-0" />
              <span className="text-[10px] font-black text-purple-900 w-8">Size</span>
              <input
                type="range"
                min={0.55}
                max={2.4}
                step={0.05}
                value={selectedSticker.scale}
                onChange={(e) => updateSelected({ scale: parseFloat(e.target.value) })}
                className="flex-1 accent-purple-600 cursor-pointer"
              />
              <ZoomIn className="w-3.5 h-3.5 text-purple-700 shrink-0" />
            </div>

            <div className="flex items-center gap-2 bg-amber-50 px-2.5 py-1.5 rounded-xl border border-amber-200">
              <button
                type="button"
                onClick={() => updateSelected({ rotation: selectedSticker.rotation - 15 })}
                className="p-0.5 text-amber-800 cursor-pointer"
                aria-label="Rotate left"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-black text-amber-900 w-10">Turn</span>
              <input
                type="range"
                min={-180}
                max={180}
                step={5}
                value={selectedSticker.rotation}
                onChange={(e) => updateSelected({ rotation: parseInt(e.target.value, 10) })}
                className="flex-1 accent-amber-500 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => updateSelected({ rotation: selectedSticker.rotation + 15 })}
                className="p-0.5 text-amber-800 cursor-pointer"
                aria-label="Rotate right"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-2xl w-full mx-auto bg-fuchsia-50 border border-fuchsia-200 rounded-2xl px-3 py-2 text-center text-xs font-bold text-fuchsia-900">
          Drag stickers onto the scene, or tap any sticker on the picture to change its dance &amp; size!
        </div>
      )}

      {/* Draggable Animated Stickers Tray */}
      <div className="max-w-2xl w-full mx-auto ui-8d-surface rounded-3xl p-3 border-2 border-fuchsia-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-black text-slate-900">
            🪄 Drag &amp; Drop Animated Stickers
          </span>
          {onOpenStickerDesigner && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onOpenStickerDesigner();
              }}
              className="px-2.5 py-1 rounded-xl bg-fuchsia-100 hover:bg-fuchsia-200 text-fuchsia-900 font-black text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Create Custom</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {[
            { id: 'all', label: '✨ All' },
            { id: 'animals', label: '🦁 Animals & Dinos' },
            { id: 'space', label: '🚀 Space' },
            { id: 'magic', label: '🦄 Fairytale' },
            { id: 'party', label: '🎈 Party' },
            { id: 'custom', label: `🪄 Custom (${customStickers.length})` },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                sounds.playPop();
                setActiveCategory(cat.id as typeof activeCategory);
              }}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black shrink-0 cursor-pointer border whitespace-nowrap ${
                activeCategory === cat.id
                  ? 'bg-fuchsia-600 text-white border-fuchsia-800'
                  : 'bg-white text-slate-700 border-fuchsia-200 hover:bg-fuchsia-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-44 overflow-y-auto pr-0.5">
          {visibleTrayItems.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              draggable
              whileHover={{ y: -3, scale: 1.07 }}
              whileTap={{ scale: 0.86, rotate: -4 }}
              transition={{ type: 'spring', stiffness: 520, damping: 14 }}
              onDragStart={(e) => handleHtmlDragStart(e as unknown as React.DragEvent, item)}
              onPointerDown={(e) => {
                sounds.playPop();
                trayStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  item,
                };
              }}
              className="ui-8d-card p-2 rounded-2xl bg-gradient-to-b from-white to-fuchsia-50 border-2 border-fuchsia-200 hover:border-fuchsia-400 flex flex-col items-center justify-center gap-1 cursor-grab active:cursor-grabbing"
            >
              <div className={animClassFor(item.defaultAnim)}>
                {item.emoji.startsWith('data:image/') ? (
                  <img
                    src={item.emoji}
                    alt={item.name}
                    className="w-9 h-9 object-contain pointer-events-none"
                  />
                ) : (
                  <span className="text-3xl leading-none block">{item.emoji}</span>
                )}
              </div>
              <span className="text-[10px] font-black text-slate-800 truncate max-w-full">
                {item.name}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Stories & Poems & Hindi Barakhadi Completion Badges Section */}
      <div className="max-w-2xl w-full mx-auto ui-8d-surface rounded-3xl p-3.5 border-2 border-amber-300 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏆</span>
            <h2 className="text-xs sm:text-sm font-black text-amber-950">
              Stories &amp; Barakhadi Legendary Badge Collection
            </h2>
          </div>
          <span className="text-[10px] font-bold text-amber-800">
            Complete sections to unlock!
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100 border-2 border-amber-300 flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-3xl shrink-0 animate-bounce">👑</span>
              <div className="min-w-0">
                <h3 className="text-xs font-black text-amber-950 truncate">Storyteller Gold Crown</h3>
                <p className="text-[10px] font-bold text-amber-800">Completed Stories &amp; Poems</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleEarnStarsWithCelebration(10, 'Storyteller Gold Crown Badge Claimed!')}
              className="cartoon-btn-3d px-3 py-1.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 text-amber-950 font-black text-xs border-b-2 border-amber-700 cursor-pointer shrink-0 whitespace-nowrap"
            >
              Claim +10 ⭐
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-gradient-to-br from-fuchsia-50 to-pink-100 border-2 border-fuchsia-300 flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-3xl shrink-0 animate-pulse">🪷</span>
              <div className="min-w-0">
                <h3 className="text-xs font-black text-fuchsia-950 truncate">Hindi Barakhadi Master</h3>
                <p className="text-[10px] font-bold text-fuchsia-800">Completed Hindi Barakhadi</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleEarnStarsWithCelebration(10, 'Hindi Barakhadi Master Badge Claimed!')}
              className="cartoon-btn-3d px-3 py-1.5 rounded-xl bg-gradient-to-b from-fuchsia-500 to-rose-600 text-white font-black text-xs border-b-2 border-rose-800 cursor-pointer shrink-0 whitespace-nowrap"
            >
              Claim +10 ⭐
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Prev / Next Book Page Bar */}
      <div className="max-w-2xl w-full mx-auto flex items-center justify-between gap-2 pt-1 pb-2">
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            setSelectedUid(null);
            setSceneIdx((p) => (p - 1 + BOOK_SCENES.length) % BOOK_SCENES.length);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-white hover:bg-fuchsia-50 text-fuchsia-950 text-xs font-black border-2 border-fuchsia-200 border-b-3 border-b-fuchsia-400 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Page</span>
        </button>

        <span className="text-xs font-black text-fuchsia-950 px-2 tabular-nums whitespace-nowrap">
          Scene {sceneIdx + 1} / {BOOK_SCENES.length}
        </span>

        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            setSelectedUid(null);
            setSceneIdx((p) => (p + 1) % BOOK_SCENES.length);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:from-fuchsia-400 hover:to-purple-500 text-white text-xs font-black border-b-3 border-purple-900 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next Page</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
      <AdMobBanner className="mt-2" />
    </div>
  );
};
