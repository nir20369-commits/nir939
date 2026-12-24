import React, { useState, useRef } from 'react';
import { UserProgress } from '../types';
import { STICKER_PACKS, getAllStickersCatalog, StickerItemDef, STICKER_THEME_CATEGORIES } from '../data/stickersCatalog';
import { getCustomStickers } from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { GameHeroBanner } from '../components/GameHeroBanner';
import stickerAlbumHero from '../assets/images/sticker_album_book_1797584553814.jpg';
import {
  Lock,
  ShoppingBag,
  Filter,
  RotateCcw,
  RotateCw,
  Trash2,
  FlipHorizontal2,
  Layers,
  Download,
  Sparkles,
  BookOpen,
  Palette,
  ZoomIn,
  ZoomOut,
  Wand2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AdMobBanner } from '../components/AdMobBanner';
import { SpringModalOverlay, SpringModalPanel } from '../components/SpringMotion';

interface StickerAlbumScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onNavigateToStore: () => void;
  onNavigateToDesigner?: () => void;
  onOpenMagicalBook?: () => void;
}

interface PlacedSticker {
  uid: string;
  emoji: string;
  name: string;
  xPct: number; // 0..100 percentage of canvas width
  yPct: number; // 0..100 percentage of canvas height
  scale: number; // 0.45..2.6
  rotation: number; // -180..180 degrees
  flipped: boolean;
}

interface SceneTheme {
  id: string;
  name: string;
  emoji: string;
  gradient: string;
  canvasColors: [string, string];
  decorEmojis: { emoji: string; left: string; top: string; size: string; opacity: string }[];
}

const SCENE_THEMES: SceneTheme[] = [
  {
    id: 'sunny_park',
    name: 'Sunny Park',
    emoji: '🌳',
    gradient: 'from-sky-200 via-cyan-100 to-emerald-200',
    canvasColors: ['#BAE6FD', '#A7F3D0'],
    decorEmojis: [
      { emoji: '☀️', left: '84%', top: '12%', size: 'text-4xl', opacity: 'opacity-85' },
      { emoji: '☁️', left: '16%', top: '14%', size: 'text-3xl', opacity: 'opacity-75' },
      { emoji: '☁️', left: '54%', top: '10%', size: 'text-2xl', opacity: 'opacity-65' },
      { emoji: '🌳', left: '12%', top: '78%', size: 'text-5xl', opacity: 'opacity-45' },
      { emoji: '🌷', left: '86%', top: '82%', size: 'text-3xl', opacity: 'opacity-55' },
    ],
  },
  {
    id: 'outer_space',
    name: 'Outer Space',
    emoji: '🚀',
    gradient: 'from-indigo-950 via-purple-900 to-slate-900',
    canvasColors: ['#1E1B4B', '#312E81'],
    decorEmojis: [
      { emoji: '🪐', left: '82%', top: '16%', size: 'text-4xl', opacity: 'opacity-75' },
      { emoji: '🌙', left: '14%', top: '16%', size: 'text-3xl', opacity: 'opacity-75' },
      { emoji: '✨', left: '46%', top: '14%', size: 'text-2xl', opacity: 'opacity-65' },
      { emoji: '⭐', left: '72%', top: '76%', size: 'text-2xl', opacity: 'opacity-50' },
      { emoji: '🌟', left: '22%', top: '78%', size: 'text-3xl', opacity: 'opacity-55' },
    ],
  },
  {
    id: 'ocean_reef',
    name: 'Ocean Reef',
    emoji: '🐠',
    gradient: 'from-cyan-300 via-sky-400 to-blue-600',
    canvasColors: ['#67E8F9', '#2563EB'],
    decorEmojis: [
      { emoji: '🫧', left: '18%', top: '18%', size: 'text-3xl', opacity: 'opacity-70' },
      { emoji: '🫧', left: '78%', top: '20%', size: 'text-2xl', opacity: 'opacity-65' },
      { emoji: '🪸', left: '14%', top: '82%', size: 'text-4xl', opacity: 'opacity-65' },
      { emoji: '🐚', left: '84%', top: '84%', size: 'text-3xl', opacity: 'opacity-65' },
    ],
  },
  {
    id: 'magic_castle',
    name: 'Magic Castle',
    emoji: '🏰',
    gradient: 'from-pink-200 via-fuchsia-100 to-purple-200',
    canvasColors: ['#FBCFE8', '#DDD6FE'],
    decorEmojis: [
      { emoji: '🌈', left: '50%', top: '15%', size: 'text-5xl', opacity: 'opacity-55' },
      { emoji: '🏰', left: '14%', top: '76%', size: 'text-5xl', opacity: 'opacity-40' },
      { emoji: '✨', left: '85%', top: '20%', size: 'text-3xl', opacity: 'opacity-70' },
      { emoji: '🌸', left: '84%', top: '82%', size: 'text-3xl', opacity: 'opacity-60' },
    ],
  },
];

export const StickerAlbumScreen: React.FC<StickerAlbumScreenProps> = ({
  progress,
  onNavigateToStore,
  onNavigateToDesigner,
  onOpenMagicalBook,
}) => {
  const [activeTab, setActiveTab] = useState<'playground' | 'collection'>('playground');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [activeStickerModal, setActiveStickerModal] = useState<StickerItemDef | null>(null);

  // Playground state
  const [sceneId, setSceneId] = useState<string>('sunny_park');
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([
    { uid: 'init-1', emoji: '🦁', name: 'Lion', xPct: 30, yPct: 58, scale: 1.25, rotation: -6, flipped: false },
    { uid: 'init-2', emoji: '🌈', name: 'Rainbow', xPct: 68, yPct: 34, scale: 1.35, rotation: 8, flipped: false },
  ]);
  const [selectedUid, setSelectedUid] = useState<string | null>('init-1');
  const [bouncingUid, setBouncingUid] = useState<string | null>(null);
  const [stickerBursts, setStickerBursts] = useState<{ id: number; xPct: number; yPct: number; emoji: string }[]>([]);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const customImgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const dragStateRef = useRef<{
    mode: 'move' | 'transform' | 'pinch' | null;
    uid: string | null;
    startClientX: number;
    startClientY: number;
    startXPct: number;
    startYPct: number;
    startScale: number;
    startRotation: number;
    startAngleDeg: number;
    startDist: number;
  }>({
    mode: null,
    uid: null,
    startClientX: 0,
    startClientY: 0,
    startXPct: 50,
    startYPct: 50,
    startScale: 1,
    startRotation: 0,
    startAngleDeg: 0,
    startDist: 1,
  });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  const customStickers = getCustomStickers();
  customStickers.forEach((c) => {
    if (!customImgCacheRef.current.has(c.dataUrl)) {
      const img = new Image();
      img.src = c.dataUrl;
      customImgCacheRef.current.set(c.dataUrl, img);
    }
  });

  const allStickers: StickerItemDef[] = [
    ...customStickers.map((c) => ({
      id: c.id,
      name: c.name,
      emoji: c.dataUrl,
      category: 'custom',
      rarity: 'legendary' as const,
      packId: 'custom_studio',
      packName: 'My Custom Studio',
      costStars: 0,
      description: 'Hand-crafted custom sticker designed in Sticker Studio!',
    })),
    ...getAllStickersCatalog(),
  ];

  const unlockedIds = new Set(progress.unlockedStickers || []);
  const defaultUnlocked = [
    'star_gold',
    'crown',
    'heart',
    'balloon_red',
    'happy_sun',
    'baby_lion',
    'rainbow',
    'trophy',
  ];
  defaultUnlocked.forEach((id) => unlockedIds.add(id));
  customStickers.forEach((c) => unlockedIds.add(c.id));

  const defaultTrayItems = [
    { id: 'base_star_gold', emoji: '⭐', name: 'Gold Star', category: 'royal' },
    { id: 'base_crown', emoji: '👑', name: 'Crown', category: 'royal' },
    { id: 'base_heart', emoji: '💖', name: 'Heart', category: 'magic' },
    { id: 'base_balloon', emoji: '🎈', name: 'Balloon', category: 'food' },
    { id: 'base_sun', emoji: '🌞', name: 'Sunny', category: 'space' },
    { id: 'base_lion', emoji: '🦁', name: 'Lion', category: 'animals' },
    { id: 'base_rainbow', emoji: '🌈', name: 'Rainbow', category: 'magic' },
    { id: 'base_trophy', emoji: '🏆', name: 'Trophy', category: 'royal' },
  ];

  // Combined unlocked tray items (custom stickers + base playful stickers + unlocked catalog stickers)
  const allUnlockedTrayItems = [
    ...customStickers.map((c) => ({ id: c.id, emoji: c.dataUrl, name: c.name, category: 'custom' })),
    ...defaultTrayItems,
    ...getAllStickersCatalog()
      .filter((st) => unlockedIds.has(st.id))
      .map((st) => ({ id: st.id, emoji: st.emoji, name: st.name, category: st.category })),
  ];

  const unlockedTrayItems = selectedCategory === 'all'
    ? allUnlockedTrayItems
    : allUnlockedTrayItems.filter((item) => item.category === selectedCategory);

  const filteredStickers = allStickers.filter((st) => {
    const isUnl = unlockedIds.has(st.id);
    if (filterMode === 'unlocked' && !isUnl) return false;
    if (filterMode === 'locked' && isUnl) return false;
    if (selectedCategory !== 'all' && st.packId !== selectedCategory && st.category !== selectedCategory) return false;
    return true;
  });

  const unlockedCount = allStickers.filter((st) => unlockedIds.has(st.id)).length;
  const currentScene = SCENE_THEMES.find((s) => s.id === sceneId) || SCENE_THEMES[0];
  const selectedSticker = placedStickers.find((s) => s.uid === selectedUid) || null;

  const spawnStickerBurst = (xPct: number, yPct: number, emoji: string, uid?: string) => {
    const burstId = Date.now() + Math.floor(Math.random() * 1000);
    setStickerBursts((prev) => [...prev, { id: burstId, xPct, yPct, emoji }]);
    if (uid) {
      setBouncingUid(uid);
      window.setTimeout(() => {
        setBouncingUid((cur) => (cur === uid ? null : cur));
      }, 600);
    }
    window.setTimeout(() => {
      setStickerBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 750);
  };

  const addStickerToCanvas = (emoji: string, name: string, xPct?: number, yPct?: number) => {
    sounds.playRandomCartoonStickerSfx();
    const uid = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const fx = xPct ?? 35 + Math.random() * 30;
    const fy = yPct ?? 35 + Math.random() * 30;
    const newItem: PlacedSticker = {
      uid,
      emoji,
      name,
      xPct: fx,
      yPct: fy,
      scale: 1.15,
      rotation: Math.round((Math.random() - 0.5) * 20),
      flipped: false,
    };
    setPlacedStickers((prev) => [...prev, newItem]);
    setSelectedUid(uid);
    spawnStickerBurst(fx, fy, emoji, uid);
  };

  // HTML5 Drag & Drop from tray onto canvas
  const handleTrayDragStart = (e: React.DragEvent, emoji: string, name: string) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ emoji, name }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleCanvasDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/json');
    if (!raw || !canvasRef.current) return;
    try {
      const { emoji, name } = JSON.parse(raw);
      const rect = canvasRef.current.getBoundingClientRect();
      const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));
      addStickerToCanvas(emoji, name, xPct, yPct);
    } catch {
      // ignore invalid drag payload
    }
  };

  // Pointer Move & Two-Finger Pinch/Rotate on Placed Stickers
  const handleStickerPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    sticker: PlacedSticker
  ) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setSelectedUid(sticker.uid);

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      dragStateRef.current = {
        mode: 'pinch',
        uid: sticker.uid,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startXPct: sticker.xPct,
        startYPct: sticker.yPct,
        startScale: sticker.scale,
        startRotation: sticker.rotation,
        startAngleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
        startDist: Math.max(20, Math.hypot(dx, dy)),
      };
    } else {
      dragStateRef.current = {
        mode: 'move',
        uid: sticker.uid,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startXPct: sticker.xPct,
        startYPct: sticker.yPct,
        startScale: sticker.scale,
        startRotation: sticker.rotation,
        startAngleDeg: 0,
        startDist: 1,
      };
    }
  };

  // Dedicated drag handle for corner Resize + Rotate with single pointer / mouse
  const handleTransformHandleDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    sticker: PlacedSticker
  ) => {
    e.stopPropagation();
    if (!canvasRef.current) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = rect.left + (sticker.xPct / 100) * rect.width;
    const cy = rect.top + (sticker.yPct / 100) * rect.height;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    dragStateRef.current = {
      mode: 'transform',
      uid: sticker.uid,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startXPct: sticker.xPct,
      startYPct: sticker.yPct,
      startScale: sticker.scale,
      startRotation: sticker.rotation,
      startAngleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
      startDist: Math.max(16, Math.hypot(dx, dy)),
    };
  };

  const handleStickerPointerMove = (e: React.PointerEvent) => {
    const state = dragStateRef.current;
    if (!state.mode || !state.uid || !canvasRef.current) return;

    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    const rect = canvasRef.current.getBoundingClientRect();

    if (state.mode === 'pinch' && activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const dist = Math.max(20, Math.hypot(dx, dy));
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const nextScale = Math.max(0.45, Math.min(2.6, state.startScale * (dist / state.startDist)));
      const nextRot = Math.round(state.startRotation + (angle - state.startAngleDeg));

      setPlacedStickers((prev) =>
        prev.map((s) =>
          s.uid === state.uid ? { ...s, scale: Number(nextScale.toFixed(2)), rotation: nextRot } : s
        )
      );
      return;
    }

    if (state.mode === 'transform') {
      const target = placedStickers.find((s) => s.uid === state.uid);
      if (!target) return;
      const cx = rect.left + (target.xPct / 100) * rect.width;
      const cy = rect.top + (target.yPct / 100) * rect.height;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.max(16, Math.hypot(dx, dy));
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

      const nextScale = Math.max(0.45, Math.min(2.6, state.startScale * (dist / state.startDist)));
      const nextRot = Math.round(state.startRotation + (angle - state.startAngleDeg));

      setPlacedStickers((prev) =>
        prev.map((s) =>
          s.uid === state.uid ? { ...s, scale: Number(nextScale.toFixed(2)), rotation: nextRot } : s
        )
      );
      return;
    }

    if (state.mode === 'move') {
      const dxPct = ((e.clientX - state.startClientX) / rect.width) * 100;
      const dyPct = ((e.clientY - state.startClientY) / rect.height) * 100;
      const xPct = Math.max(6, Math.min(94, state.startXPct + dxPct));
      const yPct = Math.max(8, Math.min(92, state.startYPct + dyPct));

      setPlacedStickers((prev) =>
        prev.map((s) => (s.uid === state.uid ? { ...s, xPct, yPct } : s))
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const movedUid = dragStateRef.current.mode === 'move' ? dragStateRef.current.uid : null;
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size === 0) {
      if (movedUid) {
        const landed = placedStickers.find((s) => s.uid === movedUid);
        if (landed) {
          sounds.playRandomCartoonStickerSfx();
          spawnStickerBurst(landed.xPct, landed.yPct, landed.emoji, landed.uid);
        }
      }
      dragStateRef.current.mode = null;
      dragStateRef.current.uid = null;
    }
  };

  const updateSelectedSticker = (patch: Partial<PlacedSticker>) => {
    if (!selectedUid) return;
    setPlacedStickers((prev) => prev.map((s) => (s.uid === selectedUid ? { ...s, ...patch } : s)));
  };

  const bringSelectedToFront = () => {
    if (!selectedUid) return;
    sounds.playPop();
    setPlacedStickers((prev) => {
      const target = prev.find((s) => s.uid === selectedUid);
      if (!target) return prev;
      return [...prev.filter((s) => s.uid !== selectedUid), target];
    });
  };

  const handleSaveSceneImage = () => {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = 960;
    outCanvas.height = 640;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 0, outCanvas.height);
    grad.addColorStop(0, currentScene.canvasColors[0]);
    grad.addColorStop(1, currentScene.canvasColors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

    // Draw scene background decor
    currentScene.decorEmojis.forEach((d) => {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.font = '68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lx = (parseFloat(d.left) / 100) * outCanvas.width;
      const ly = (parseFloat(d.top) / 100) * outCanvas.height;
      ctx.fillText(d.emoji, lx, ly);
      ctx.restore();
    });

    // Draw user placed stickers
    placedStickers.forEach((st) => {
      ctx.save();
      const px = (st.xPct / 100) * outCanvas.width;
      const py = (st.yPct / 100) * outCanvas.height;
      ctx.translate(px, py);
      ctx.rotate((st.rotation * Math.PI) / 180);
      ctx.scale(st.flipped ? -st.scale : st.scale, st.scale);
      if (st.emoji.startsWith('data:image/')) {
        const cached = customImgCacheRef.current.get(st.emoji);
        if (cached && cached.complete) {
          ctx.drawImage(cached, -56, -56, 112, 112);
        }
      } else {
        ctx.font = '96px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.emoji, 0, 0);
      }
      ctx.restore();
    });

    const link = document.createElement('a');
    link.download = `Sticker_Playground_${currentScene.id}_${Date.now()}.png`;
    link.href = outCanvas.toDataURL('image/png');
    link.click();

    sounds.playMissionCompleteCheer();
    confetti({ particleCount: 55, spread: 75, origin: { y: 0.65 } });
    speakText('Awesome sticker picture saved!');
    setSavedNotice('Sticker scene downloaded!');
    setTimeout(() => setSavedNotice(null), 2600);
  };

  return (
    <div className="flex-1 w-full bg-[#FAF5FF] text-[#29354A] p-3 sm:p-5 flex flex-col overflow-y-auto select-none">
      <div className="max-w-6xl w-full mx-auto space-y-3">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={stickerAlbumHero}
        imageAlt="Colorful 3D open sticker album filled with cute cartoon stickers"
        kicker="COLLECT & DECORATE"
        title={activeTab === 'playground' ? 'Sticker Playground' : 'Sticker Album'}
        subtitle={
          activeTab === 'playground'
            ? 'Drag, resize, and rotate your favorite stickers onto magical scenes!'
            : `Collected ${unlockedCount} of ${allStickers.length} digital stickers!`
        }
        voiceGuide={
          activeTab === 'playground'
            ? 'Welcome to Sticker Playground! Drag stickers onto your scene and decorate!'
            : `You have collected ${unlockedCount} out of ${allStickers.length} stickers!`
        }
        borderClassName="border-purple-200"
        bgClassName="bg-gradient-to-br from-purple-100 to-pink-200"
        rightSlot={
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              onNavigateToStore();
            }}
            className="min-h-[44px] px-3.5 rounded-[16px] bg-gradient-to-r from-pink-400 to-purple-500 text-white font-black text-xs shrink-0 border-b-[3px] border-purple-700 cursor-pointer flex items-center gap-1.5 shadow-md"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Store</span>
          </button>
        }
      />

      {/* Quick Studio Actions Strip */}
      {(onOpenMagicalBook || onNavigateToDesigner) && (
        <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
          {onOpenMagicalBook && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onOpenMagicalBook();
              }}
              className="cartoon-btn-3d min-h-[40px] px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950 font-black text-xs border-b-2 border-orange-700 cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Magic Book</span>
            </button>
          )}
          {onNavigateToDesigner && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onNavigateToDesigner();
              }}
              className="cartoon-btn-3d min-h-[40px] px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white font-black text-xs border-b-2 border-violet-800 cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Design Custom Sticker</span>
            </button>
          )}
        </div>
      )}

      {/* Mode Switcher Tabs: Interactive Playground vs Collection Book */}
      <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border-2 border-purple-200 shadow-2xs shrink-0">
        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            setActiveTab('playground');
          }}
          className={`min-h-[42px] rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'playground'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xs'
              : 'text-purple-900 hover:bg-purple-50'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Sticker Playground</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            setActiveTab('collection');
          }}
          className={`min-h-[42px] rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'collection'
              ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-xs'
              : 'text-purple-900 hover:bg-purple-50'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Collection ({unlockedCount}/{allStickers.length})</span>
        </button>
      </div>

      {activeTab === 'playground' ? (
        <div className="space-y-3 flex-1 flex flex-col">
          {/* Scene Theme Selector & Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
              {SCENE_THEMES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setSceneId(sc.id);
                  }}
                  className={`ui-option-tile min-h-[40px] px-3 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1 cursor-pointer border-2 border-b-4 ${
                    sceneId === sc.id
                      ? 'ui-option-tile-active bg-gradient-to-b from-purple-500 to-indigo-600 text-white border-indigo-800 shadow-xs'
                      : 'bg-white text-purple-900 border-purple-200 hover:border-purple-400'
                  }`}
                >
                  <span className="ui-option-icon">{sc.emoji}</span>
                  <span>{sc.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setPlacedStickers([]);
                  setSelectedUid(null);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
              <button
                type="button"
                onClick={handleSaveSceneImage}
                className="cartoon-btn-3d px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white border-b-2 border-emerald-700 font-black text-xs flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save PNG</span>
              </button>
            </div>
          </div>

          {savedNotice && (
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black px-3 py-1.5 rounded-2xl text-center">
              ✨ {savedNotice}
            </div>
          )}

          {/* Interactive Playground Canvas */}
          <div
            ref={canvasRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleCanvasDrop}
            onPointerDown={() => setSelectedUid(null)}
            onPointerMove={handleStickerPointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ touchAction: 'none' }}
            className={`relative w-full h-[270px] sm:h-[320px] rounded-[28px] bg-gradient-to-b ${currentScene.gradient} border-4 border-purple-300 shadow-inner overflow-hidden`}
          >
            {/* Scene Decorative Layer */}
            {currentScene.decorEmojis.map((d, idx) => (
              <span
                key={idx}
                style={{ left: d.left, top: d.top, transform: 'translate(-50%, -50%)' }}
                className={`absolute pointer-events-none select-none ${d.size} ${d.opacity}`}
              >
                {d.emoji}
              </span>
            ))}

            {placedStickers.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none">
                <span className="text-4xl mb-1 animate-bounce">✨</span>
                <p className="text-sm font-black text-slate-700 bg-white/80 px-4 py-1.5 rounded-full shadow-xs">
                  Drag or tap any unlocked sticker below to place it here!
                </p>
              </div>
            )}

            {/* Draggable, Resizable, Rotatable Stickers */}
            {placedStickers.map((st) => {
              const isSelected = st.uid === selectedUid;
              const isBouncing = st.uid === bouncingUid;
              return (
                <div
                  key={st.uid}
                  onPointerDown={(e) => handleStickerPointerDown(e, st)}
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
                      ? 'ring-3 ring-amber-400 bg-white/25 shadow-lg z-20'
                      : 'z-10 hover:bg-white/15'
                  }`}
                >
                  {st.emoji.startsWith('data:image/') ? (
                    <img
                      src={st.emoji}
                      alt={st.name}
                      className={`w-14 h-14 object-contain pointer-events-none drop-shadow-sm ${isBouncing ? 'sticker-spring-in' : ''}`}
                    />
                  ) : (
                    <span className={`text-5xl leading-none block drop-shadow-sm ${isBouncing ? 'sticker-spring-in' : ''}`}>
                      {st.emoji}
                    </span>
                  )}

                  {/* Interactive Corner Resize/Rotate Handle */}
                  {isSelected && (
                    <button
                      type="button"
                      onPointerDown={(e) => handleTransformHandleDown(e, st)}
                      title="Drag to resize & rotate"
                      style={{
                        transform: `scale(${1 / st.scale})`,
                      }}
                      className="absolute -bottom-3 -right-3 w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-amber-950 shadow-md flex items-center justify-center cursor-nwse-resize"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {/* Bouncy Particle Explosions on Sticker Placement / Drop */}
            {stickerBursts.map((burst) => {
              const burstColors = ['#FACC15', '#EC4899', '#38BDF8', '#10B981', '#A855F7', '#F97316'];
              return (
                <div
                  key={burst.id}
                  style={{ left: `${burst.xPct}%`, top: `${burst.yPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30"
                >
                  {Array.from({ length: 12 }, (_, idx) => {
                    const rad = (idx / 12) * Math.PI * 2;
                    const dist = 36 + (idx % 3) * 12;
                    return (
                      <span
                        key={idx}
                        style={{
                          transform: `translate(${Math.cos(rad) * dist}px, ${Math.sin(rad) * dist}px) scale(0)`,
                          backgroundColor: burstColors[idx % burstColors.length],
                          transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease-out',
                          animation: 'pop-in 0.55s ease-out reverse forwards',
                        }}
                        className="absolute w-3 h-3 rounded-full border border-white shadow-xs"
                      />
                    );
                  })}
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-lg animate-ping">
                    ✨
                  </span>
                </div>
              );
            })}
          </div>

          {/* Selected Sticker Gesture & Slider Controls */}
          {selectedSticker ? (
            <div className="bg-white rounded-3xl p-3 border-2 border-purple-200 shadow-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {selectedSticker.emoji.startsWith('data:image/') ? (
                    <img src={selectedSticker.emoji} alt={selectedSticker.name} className="w-8 h-8 object-contain rounded-lg" />
                  ) : (
                    <span className="text-2xl">{selectedSticker.emoji}</span>
                  )}
                  <div>
                    <p className="text-xs font-black text-purple-950">
                      {selectedSticker.name} Selected
                    </p>
                    <p className="text-[10px] font-bold text-slate-500">
                      Size: {Math.round(selectedSticker.scale * 100)}% • Angle: {selectedSticker.rotation}°
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      updateSelectedSticker({ flipped: !selectedSticker.flipped });
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 font-black text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                    <span>Flip</span>
                  </button>
                  <button
                    type="button"
                    onClick={bringSelectedToFront}
                    className="px-2.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Front</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      setPlacedStickers((prev) => prev.filter((s) => s.uid !== selectedSticker.uid));
                      setSelectedUid(null);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-black text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 bg-purple-50 px-2.5 py-1.5 rounded-xl border border-purple-200">
                  <ZoomOut className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                  <span className="text-[10px] font-black text-purple-900 w-9">Size</span>
                  <input
                    type="range"
                    min={0.5}
                    max={2.4}
                    step={0.05}
                    value={selectedSticker.scale}
                    onChange={(e) =>
                      updateSelectedSticker({ scale: parseFloat(e.target.value) })
                    }
                    className="flex-1 accent-purple-600 cursor-pointer"
                  />
                  <ZoomIn className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                </div>

                <div className="flex items-center gap-2 bg-amber-50 px-2.5 py-1.5 rounded-xl border border-amber-200">
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedSticker({ rotation: selectedSticker.rotation - 15 })
                    }
                    className="p-0.5 text-amber-800 cursor-pointer"
                    aria-label="Rotate left"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-black text-amber-900 w-10">Rotate</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={selectedSticker.rotation}
                    onChange={(e) =>
                      updateSelectedSticker({ rotation: parseInt(e.target.value, 10) })
                    }
                    className="flex-1 accent-amber-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedSticker({ rotation: selectedSticker.rotation + 15 })
                    }
                    className="p-0.5 text-amber-800 cursor-pointer"
                    aria-label="Rotate right"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-purple-50 border border-purple-200 rounded-2xl px-3 py-2 text-center text-xs font-bold text-purple-800 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Tap any sticker on the canvas to resize, rotate, flip, or move it!</span>
            </div>
          )}

          {/* Unlocked Stickers Drag & Tap Tray with Theme Chips */}
          <div className="bg-white rounded-3xl p-3 border-2 border-purple-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-purple-950">
                ✨ Unlocked Stickers Tray (Drag onto canvas or tap)
              </span>
              <span className="text-[10px] font-bold text-purple-600">
                {unlockedTrayItems.length} ready
              </span>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
              {[
                ...STICKER_THEME_CATEGORIES.map((c) => ({ id: c.id, label: `${c.emoji} ${c.label}` })),
                { id: 'custom', label: '🪄 My Custom' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setSelectedCategory(cat.id);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 cursor-pointer border ${
                    selectedCategory === cat.id
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-purple-50 text-purple-900 border-purple-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {unlockedTrayItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => handleTrayDragStart(e, item.emoji, item.name)}
                  onClick={() => addStickerToCanvas(item.emoji, item.name)}
                  className="min-w-[62px] p-2 rounded-2xl bg-purple-50 hover:bg-purple-100 border-2 border-purple-200 hover:border-purple-400 flex flex-col items-center gap-0.5 cursor-grab active:cursor-grabbing shrink-0 transition-transform hover:scale-105"
                >
                  {item.emoji.startsWith('data:image/') ? (
                    <img src={item.emoji} alt={item.name} className="w-7 h-7 object-contain" />
                  ) : (
                    <span className="text-2xl leading-none">{item.emoji}</span>
                  )}
                  <span className="text-[9px] font-black text-purple-900 line-clamp-1 max-w-[60px]">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Progress Stats Banner */}
          <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 rounded-3xl p-3 text-white shadow-sm flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-2xl shrink-0">
                ✨
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-black">Album Progress</h3>
                <p className="text-[10px] text-purple-100 font-bold">
                  Unlock new packs in Store &amp; play with them in the Sticker Playground!
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-sm sm:text-base font-black bg-white/20 px-3 py-1 rounded-2xl border border-white/30">
                {unlockedCount} / {allStickers.length}
              </span>
            </div>
          </div>

          {/* Category Tabs & Filters */}
          <div className="space-y-2 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {[
                ...STICKER_THEME_CATEGORIES.map((c) => ({ id: c.id, label: `${c.emoji} ${c.label}` })),
                { id: 'custom', label: '🪄 My Custom' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    sounds.playPop();
                    setSelectedCategory(cat.id);
                  }}
                  className={`px-3 py-1.5 rounded-2xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-white text-purple-900 border border-purple-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Filter Unlocked vs Locked */}
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black uppercase text-purple-950 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-purple-600" />
                <span>Filter</span>
              </span>
              <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-purple-200 text-[10px] font-black">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-2 py-0.5 rounded-xl cursor-pointer ${
                    filterMode === 'all' ? 'bg-purple-500 text-white' : 'text-slate-600'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterMode('unlocked')}
                  className={`px-2 py-0.5 rounded-xl cursor-pointer ${
                    filterMode === 'unlocked' ? 'bg-emerald-500 text-white' : 'text-slate-600'
                  }`}
                >
                  Unlocked ({unlockedCount})
                </button>
                <button
                  onClick={() => setFilterMode('locked')}
                  className={`px-2 py-0.5 rounded-xl cursor-pointer ${
                    filterMode === 'locked' ? 'bg-rose-500 text-white' : 'text-slate-600'
                  }`}
                >
                  Locked ({allStickers.length - unlockedCount})
                </button>
              </div>
            </div>
          </div>

          {/* Stickers Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {filteredStickers.map((sticker) => {
              const isUnlocked = unlockedIds.has(sticker.id);
              return (
                <button
                  key={sticker.id}
                  onClick={() => {
                    sounds.playPop();
                    setActiveStickerModal(sticker);
                  }}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-between text-center relative transition-all cursor-pointer ${
                    isUnlocked
                      ? 'bg-white border-purple-300 shadow-xs hover:border-purple-500 hover:scale-105'
                      : 'bg-slate-100 border-slate-300 opacity-70 grayscale'
                  }`}
                >
                  {!isUnlocked && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center">
                      <Lock className="w-3 h-3" />
                    </div>
                  )}

                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-3xl my-1 overflow-hidden">
                    {sticker.emoji.startsWith('data:image/') ? (
                      <img src={sticker.emoji} alt={sticker.name} className="w-10 h-10 object-contain" />
                    ) : (
                      sticker.emoji
                    )}
                  </div>

                  <span className="text-[10px] font-black text-slate-800 line-clamp-1 mt-1">
                    {sticker.name}
                  </span>

                  <span
                    className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full mt-0.5 ${
                      sticker.rarity === 'legendary'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : sticker.rarity === 'epic'
                        ? 'bg-purple-100 text-purple-800 border border-purple-300'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {sticker.rarity}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Detail Sticker Modal */}
      <SpringModalOverlay
        isOpen={Boolean(activeStickerModal)}
        onBackdropClick={() => setActiveStickerModal(null)}
      >
        {activeStickerModal && (
          <SpringModalPanel className="bg-white rounded-3xl p-5 max-w-xs w-full border-4 border-purple-300 shadow-2xl text-center space-y-3 relative">
            <div className="w-20 h-20 rounded-3xl bg-purple-100 border-2 border-purple-200 mx-auto flex items-center justify-center text-5xl shadow-sm overflow-hidden">
              {activeStickerModal.emoji.startsWith('data:image/') ? (
                <img src={activeStickerModal.emoji} alt={activeStickerModal.name} className="w-16 h-16 object-contain" />
              ) : (
                activeStickerModal.emoji
              )}
            </div>

            <h3 className="text-base font-black text-slate-800 leading-tight">
              {activeStickerModal.name}
            </h3>

            <span className="text-xs font-black bg-purple-100 text-purple-900 px-2.5 py-0.5 rounded-full inline-block">
              Pack: {activeStickerModal.packName}
            </span>

            <p className="text-xs text-slate-600 font-semibold">
              {activeStickerModal.description}
            </p>

            {unlockedIds.has(activeStickerModal.id) ? (
              <button
                type="button"
                onClick={() => {
                  addStickerToCanvas(activeStickerModal.emoji, activeStickerModal.name);
                  setActiveStickerModal(null);
                  setActiveTab('playground');
                }}
                className="cartoon-btn-3d w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs border-b-2 border-emerald-700 cursor-pointer"
              >
                ✨ Place in Sticker Playground!
              </button>
            ) : (
              <button
                onClick={() => {
                  sounds.playPop();
                  setActiveStickerModal(null);
                  onNavigateToStore();
                }}
                className="cartoon-btn-3d w-full py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs border-b-2 border-purple-800 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Unlock Pack in Store ({activeStickerModal.costStars} Stars)</span>
              </button>
            )}

            <button
              onClick={() => setActiveStickerModal(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 underline block mx-auto cursor-pointer"
            >
              Close
            </button>
          </SpringModalPanel>
        )}
      </SpringModalOverlay>

      {/* Bottom Prev / Next Scene & Store Bar */}
      <div className="bg-white/95 rounded-2xl p-2 border-2 border-pink-200 shadow-xs flex items-center justify-between gap-2 shrink-0">
        {activeTab === 'playground' ? (
          <>
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                const idx = SCENE_THEMES.findIndex((s) => s.id === sceneId);
                const prev = SCENE_THEMES[(idx - 1 + SCENE_THEMES.length) % SCENE_THEMES.length];
                setSceneId(prev.id);
              }}
              className="cartoon-btn-3d min-h-[44px] px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-950 text-xs font-black border-b-2 border-pink-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>Prev Scene</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                const idx = SCENE_THEMES.findIndex((s) => s.id === sceneId);
                const next = SCENE_THEMES[(idx + 1) % SCENE_THEMES.length];
                setSceneId(next.id);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-black border-b-2 border-pink-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Next Scene ({currentScene.name})</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setActiveTab('playground');
            }}
            className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-black border-b-2 border-pink-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Next: Sticker Playground</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            onNavigateToStore();
          }}
          className="cartoon-btn-3d min-h-[44px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black border-b-2 border-amber-600 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next: Store</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* AdMob Policy Safe Banner */}
      <AdMobBanner className="shrink-0" />
      </div>
    </div>
  );
};
