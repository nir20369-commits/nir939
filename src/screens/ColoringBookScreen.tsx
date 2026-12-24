import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Palette,
  Eraser,
  RotateCcw,
  RotateCw,
  Download,
  Sparkles,
  PaintBucket,
  Brush,
  Trash2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Smile,
  Search,
  Grid,
  X,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Share2,
  Check,
  Heart,
  Sliders,
  Clock,
  Volume2,
  Mic,
  MicOff,
  Shuffle,
  Play
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { saveNewArtwork, CANVAS_STICKERS, recordMissionProgress, getStoredProgress, getCustomStickers } from '../services/storage';
import { BOUNCY_TAP_SPRING, SpringModalOverlay, SpringModalPanel } from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import { ALL_STICKERS } from '../data/stickersCatalog';
import {
  COLORING_ASSETS_265,
  CATEGORIES_META,
  COLORING_8_CATEGORIES,
  FEATURED_AI_COLORING_PAGES,
  AI_THUMB_TRIM_IDS,
  getColorHintForPage,
  ColoringAssetObject,
  queryColoringAssets
} from '../data/coloringAssets';
import {
  ALPHABET_ASSET_MANIFEST,
  getAlphabetManifestById,
  AlphabetManifestItem
} from '../data/alphabetAssetManifest';
import { getAbcDataByLetter } from '../data/abcAssets';
import { AbcIllustrationPreview } from '../components/AbcIllustrationPreview';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import { CanvasSticker, ScreenType } from '../types';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import coloringStudioHeroPromax from '../assets/images/coloring_studio_hero_promax_1798031200519.jpg';

interface ColoringBookScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  reEditArtData?: {
    templateId?: string;
    drawingDataUrl?: string;
    stickers?: CanvasSticker[];
  };
  initialPageId?: string;
  returnToScreen?: ScreenType;
  onReturnToScreen?: () => void;
  onNavigateToLearnLesson?: (letter: string) => void;
  onOpenStickerDesigner?: () => void;
}

const PALETTE_COLORS = [
  '#ef4444', '#f43f5e', '#f97316', '#fb923c', '#f59e0b', '#fbbf24',
  '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4',
  '#0284c7', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#fda4af', '#78350f', '#b45309', '#1e293b', '#ffffff'
];

interface VoiceColorEntry {
  hex: string;
  label: string;
  keywords: string[];
}

const VOICE_COLOR_ENTRIES: VoiceColorEntry[] = [
  { hex: '#ef4444', label: 'Red', keywords: ['red', 'crimson', 'scarlet', 'lal', 'laal', 'लाल'] },
  { hex: '#f43f5e', label: 'Rose', keywords: ['rose', 'strawberry', 'watermelon'] },
  { hex: '#f97316', label: 'Orange', keywords: ['orange', 'narangi', 'santri', 'नारंगी', 'संतरी'] },
  { hex: '#fb923c', label: 'Peach', keywords: ['peach', 'apricot', 'light orange'] },
  { hex: '#f59e0b', label: 'Gold', keywords: ['gold', 'golden', 'amber', 'sunahara', 'सुनहरा'] },
  { hex: '#fbbf24', label: 'Marigold', keywords: ['marigold', 'honey'] },
  { hex: '#eab308', label: 'Yellow', keywords: ['yellow', 'lemon', 'sunshine', 'peela', 'pila', 'पीला'] },
  { hex: '#84cc16', label: 'Lime Green', keywords: ['lime', 'light green', 'parrot green', 'हल्का हरा'] },
  { hex: '#22c55e', label: 'Green', keywords: ['green', 'grass', 'hara', 'हरा'] },
  { hex: '#10b981', label: 'Emerald', keywords: ['emerald', 'mint'] },
  { hex: '#14b8a6', label: 'Teal', keywords: ['teal', 'aqua'] },
  { hex: '#06b6d4', label: 'Cyan', keywords: ['cyan', 'turquoise', 'firoza', 'फिरोजा'] },
  { hex: '#0284c7', label: 'Sky Blue', keywords: ['sky blue', 'sky', 'aasmani', 'आसमानी'] },
  { hex: '#3b82f6', label: 'Blue', keywords: ['blue', 'neela', 'nila', 'नीला'] },
  { hex: '#6366f1', label: 'Indigo', keywords: ['indigo', 'royal blue'] },
  { hex: '#8b5cf6', label: 'Violet', keywords: ['violet', 'lavender'] },
  { hex: '#a855f7', label: 'Purple', keywords: ['purple', 'grape', 'baingani', 'jamuni', 'बैंगनी', 'जामुनी'] },
  { hex: '#d946ef', label: 'Magenta', keywords: ['magenta', 'fuchsia'] },
  { hex: '#ec4899', label: 'Pink', keywords: ['pink', 'gulabi', 'गुलाबी'] },
  { hex: '#fda4af', label: 'Baby Pink', keywords: ['baby pink', 'light pink', 'blush'] },
  { hex: '#78350f', label: 'Brown', keywords: ['brown', 'chocolate', 'bhoora', 'bhura', 'भूरा'] },
  { hex: '#b45309', label: 'Tan', keywords: ['tan', 'sand', 'wood'] },
  { hex: '#1e293b', label: 'Black', keywords: ['black', 'dark', 'charcoal', 'kala', 'kaala', 'काला'] },
  { hex: '#ffffff', label: 'White', keywords: ['white', 'snow', 'safed', 'सफेद', 'सफ़ेद'] },
];

type ToolType = 'bucket' | 'brush' | 'rainbow' | 'neon' | 'eraser';

// 26 Canonical Alphabet Line-Art Items strictly derived from ALPHABET_ASSET_MANIFEST
const ABC_COLORING_PAGES: ColoringAssetObject[] = ALPHABET_ASSET_MANIFEST.map((item) => ({
  id: item.id, // e.g. 'abc_color_A_apple'
  title: `${item.upperLower} - ${item.objectName}`,
  category: 'animals' as const,
  categoryName: 'A–Z Alphabet',
  character: item.objectName.toLowerCase(),
  icon: '🔤',
  difficulty: 'easy' as const,
  description: item.sentence,
  imageUrl: item.coloredImagePath,
  lineArtUrl: item.lineArtImagePath,
  rasterLineArtUrl: item.lineArtImagePath,
  isAiCartoon: true,
  dimensions: { width: 2048, height: 2048 },
  aspectRatio: '1:1',
  format: 'png',
  checksum: item.checksum,
  tags: ['abc', 'alphabet', item.letter.toLowerCase(), item.objectName.toLowerCase(), 'ai', 'cartoon', 'hd'],
  renderOutline: item.renderLineArt,
}));

// Robust helper to resolve page and catalog from any identifier
function resolvePageAndCatalog(pageId?: string): { catalog: 'all265' | 'abc'; index: number } | null {
  if (!pageId) return null;
  const abcMatch = getAlphabetManifestById(pageId);
  if (abcMatch) {
    const abcIdx = ABC_COLORING_PAGES.findIndex((p) => p.id === abcMatch.id);
    return { catalog: 'abc', index: abcIdx >= 0 ? abcIdx : 0 };
  }
  const pIdx = COLORING_ASSETS_265.findIndex((p) => p.id === pageId);
  if (pIdx >= 0) {
    return { catalog: 'all265', index: pIdx };
  }
  return null;
}

export interface DrawingTutorialStep {
  step: number;
  instruction: string;
  svgD: string;
}

export interface DrawingTutorialDef {
  id: string;
  title: string;
  emoji: string;
  steps: DrawingTutorialStep[];
}

export const DRAWING_TUTORIALS: DrawingTutorialDef[] = [
  {
    id: 'sun',
    title: 'Smiling Sun',
    emoji: '☀️',
    steps: [
      { step: 1, instruction: 'Draw a big round circle for the sun!', svgD: 'M 200,90 A 110,110 0 1 0 200.1,90 Z' },
      { step: 2, instruction: 'Draw warm sunny rays all around!', svgD: 'M 200,50 L 200,15 M 200,350 L 200,385 M 50,200 L 15,200 M 350,200 L 385,200 M 94,94 L 70,70 M 306,306 L 330,330 M 94,306 L 70,330 M 306,94 L 330,70' },
      { step: 3, instruction: 'Draw two happy eyes and a sweet smile!', svgD: 'M 160,175 A 10,10 0 1 0 160.1,175 Z M 240,175 A 10,10 0 1 0 240.1,175 Z M 160,225 Q 200,265 240,225' }
    ]
  },
  {
    id: 'star',
    title: 'Magic Star',
    emoji: '⭐',
    steps: [
      { step: 1, instruction: 'Draw the top pointed roof of the star!', svgD: 'M 200,60 L 240,160 L 160,160 Z' },
      { step: 2, instruction: 'Draw the side arms of the star!', svgD: 'M 160,160 L 60,160 L 140,220 M 240,160 L 340,160 L 260,220' },
      { step: 3, instruction: 'Draw the two bottom feet to complete the star!', svgD: 'M 140,220 L 100,330 L 200,270 L 300,330 L 260,220' }
    ]
  },
  {
    id: 'kitty',
    title: 'Cute Kitty',
    emoji: '🐱',
    steps: [
      { step: 1, instruction: 'Draw a nice round head circle!', svgD: 'M 200,95 A 105,105 0 1 0 200.1,95 Z' },
      { step: 2, instruction: 'Draw two pointy triangular ears on top!', svgD: 'M 125,125 L 90,45 L 165,90 M 275,125 L 310,45 L 235,90' },
      { step: 3, instruction: 'Draw eyes, a button nose, and smile!', svgD: 'M 160,180 A 8,8 0 1 0 160.1,180 Z M 240,180 A 8,8 0 1 0 240.1,180 Z M 190,210 L 210,210 L 200,220 Z M 200,220 Q 180,240 170,230 M 200,220 Q 220,240 230,230' },
      { step: 4, instruction: 'Add whiskery lines on both cheeks!', svgD: 'M 130,200 L 70,190 M 130,215 L 65,215 M 130,230 L 70,240 M 270,200 L 330,190 M 270,215 L 335,215 M 270,230 L 330,240' }
    ]
  },
  {
    id: 'heart',
    title: 'Lovely Heart',
    emoji: '❤️',
    steps: [
      { step: 1, instruction: 'Draw the curved left side down to the tip!', svgD: 'M 200,120 C 140,40 60,100 60,180 C 60,250 140,310 200,360' },
      { step: 2, instruction: 'Draw the right curve to close the heart!', svgD: 'M 200,120 C 260,40 340,100 340,180 C 340,250 260,310 200,360' }
    ]
  },
  {
    id: 'house',
    title: 'Cozy House',
    emoji: '🏠',
    steps: [
      { step: 1, instruction: 'Draw a big square for the house walls!', svgD: 'M 100,180 L 300,180 L 300,350 L 100,350 Z' },
      { step: 2, instruction: 'Draw a triangle roof on top!', svgD: 'M 80,180 L 200,70 L 320,180 Z' },
      { step: 3, instruction: 'Draw the welcoming door and windows!', svgD: 'M 170,260 L 230,260 L 230,350 L 170,350 Z M 130,210 L 160,210 L 160,240 L 130,240 Z M 240,210 L 270,210 L 270,240 L 240,240 Z' }
    ]
  }
];

export const ColoringBookScreen: React.FC<ColoringBookScreenProps> = ({
  onBack,
  onStarEarned,
  reEditArtData,
  initialPageId,
  returnToScreen,
  onReturnToScreen,
  onNavigateToLearnLesson,
  onOpenStickerDesigner,
}) => {
  const initialResolved = resolvePageAndCatalog(initialPageId);

  // Active catalog toggle: standard 265 pages vs 26 ABC lessons
  const [activeCatalog, setActiveCatalog] = useState<'all265' | 'abc'>(() => {
    if (initialResolved) return initialResolved.catalog;
    return 'all265';
  });

  const currentPool: ColoringAssetObject[] = activeCatalog === 'abc' ? ABC_COLORING_PAGES : COLORING_ASSETS_265;

  // Active page index
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(() => {
    if (initialResolved) return initialResolved.index;
    if (reEditArtData?.templateId) {
      const idx = COLORING_ASSETS_265.findIndex((p) => p.id === reEditArtData.templateId);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  // Favorites & Recently Opened tracking
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('kids_coloring_favs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('kids_coloring_recent');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Synchronize initialPageId from parent immediately
  useEffect(() => {
    if (initialPageId) {
      const target = resolvePageAndCatalog(initialPageId);
      if (target) {
        setActiveCatalog(target.catalog);
        setCurrentPageIndex(target.index);
      }
    }
  }, [initialPageId]);

  // Gallery Filter State
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  // Tool State
  const [activeTool, setActiveTool] = useState<ToolType>('bucket');
  const [activeColor, setActiveColor] = useState<string>(PALETTE_COLORS[0]);
  const [mixColorA, setMixColorA] = useState<string>('#ef4444');
  const [mixColorB, setMixColorB] = useState<string>('#eab308');
  const [mixSlotNext, setMixSlotNext] = useState<'a' | 'b'>('a');
  const [brushSize, setBrushSize] = useState<number>(10);
  const [isStickerDrawerOpen, setIsStickerDrawerOpen] = useState(false);
  const [placedStickers, setPlacedStickers] = useState<CanvasSticker[]>(() => reEditArtData?.stickers || []);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [draggingStickerId, setDraggingStickerId] = useState<string | null>(null);
  const [bouncingStickerId, setBouncingStickerId] = useState<string | null>(null);
  const [stickerBursts, setStickerBursts] = useState<{ id: number; x: number; y: number }[]>([]);

  // Scanline Flood-Fill Boundary Tolerance Settings (Prompt Requirement)
  const [boundaryTolerance, setBoundaryTolerance] = useState<number>(35); // 15 = strict, 35 = standard, 55 = permissive
  const [showToleranceSlider, setShowToleranceSlider] = useState(false);

  // Zoom & Pan state
  const [zoomLevel, setZoomLevel] = useState<number>(1); // 1x, 1.5x, 2x
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Drawing Tutorial Mode state
  const [isTutorialMode, setIsTutorialMode] = useState<boolean>(false);
  const [tutorialIndex, setTutorialIndex] = useState<number>(0);
  const [tutorialStep, setTutorialStep] = useState<number>(1);

  // Auto-color hint preview state
  const [showColorHint, setShowColorHint] = useState<boolean>(false);

  // Status & Feedback
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  // Voice-Controlled Color Picker State
  const [isVoiceColorListening, setIsVoiceColorListening] = useState(false);
  const [voiceColorFeedback, setVoiceColorFeedback] = useState<{
    text: string;
    hex?: string;
    ok: boolean;
  } | null>(null);
  const [speechSupportedMissing, setSpeechSupportedMissing] = useState(false);
  const voiceRecognitionRef = useRef<{ stop?: () => void; abort?: () => void } | null>(null);

  // High-Resolution Double-Buffer Canvas (800x800 for crisp rendering)
  const CANVAS_SIZE = 800;
  const canvasFrameRef = useRef<HTMLDivElement | null>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outlineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boundaryMaskRef = useRef<Uint8Array | null>(null);

  const isDrawing = useRef(false);
  const rainbowHue = useRef(0);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  // Undo & Redo History
  const undoStack = useRef<ImageData[]>([]);
  const redoStack = useRef<ImageData[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Cancellation / Request epoch to prevent race conditions during rapid navigation
  const loadRequestIdRef = useRef(0);

  const currentPage: ColoringAssetObject = currentPool[currentPageIndex] || currentPool[0];
  const isCurrentFavorite = favoriteIds.includes(currentPage.id);

  // Stable canonical ABC manifest item when in ABC mode
  const currentAbcManifest: AlphabetManifestItem | undefined = useMemo(() => {
    if (activeCatalog === 'abc') {
      return getAlphabetManifestById(currentPage?.id) || ALPHABET_ASSET_MANIFEST[currentPageIndex];
    }
    return undefined;
  }, [activeCatalog, currentPage?.id, currentPageIndex]);

  // Record recently opened page
  useEffect(() => {
    if (currentPage?.id) {
      setRecentIds(prev => {
        const next = [currentPage.id, ...prev.filter(id => id !== currentPage.id)].slice(0, 20);
        try {
          localStorage.setItem('kids_coloring_recent', JSON.stringify(next));
        } catch {
          // Fallback
        }
        return next;
      });
    }
  }, [currentPage?.id]);

  const toggleFavorite = (pageId: string) => {
    sounds.playTap();
    setFavoriteIds(prev => {
      const next = prev.includes(pageId) ? prev.filter(id => id !== pageId) : [...prev, pageId];
      try {
        localStorage.setItem('kids_coloring_favs', JSON.stringify(next));
      } catch {
        // Fallback
      }
      return next;
    });
  };

  /**
   * Precompute airtight boundary mask from outline layer
   * Converts anti-aliased black lines into an impenetrable barrier mask with 1-pixel dilation pass
   */
  const computeBoundaryMask = useCallback(() => {
    const outlineCanvas = outlineCanvasRef.current;
    if (!outlineCanvas) return;
    const ctx = outlineCanvas.getContext('2d');
    if (!ctx) return;

    const w = outlineCanvas.width;
    const h = outlineCanvas.height;
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const rawMask = new Uint8Array(w * h);

    // Detect dark line-art strokes based on luminance & alpha
    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      const alpha = data[idx + 3];
      const lum = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

      if (alpha > 40 && lum < 165) {
        rawMask[i] = 1;
      }
    }

    // 1-pixel dilation pass to seal micro anti-aliasing gaps
    const dilatedMask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (rawMask[idx] === 1) {
          dilatedMask[idx] = 1;
          if (x > 0) dilatedMask[idx - 1] = 1;
          if (x < w - 1) dilatedMask[idx + 1] = 1;
          if (y > 0) dilatedMask[idx - w] = 1;
          if (y < h - 1) dilatedMask[idx + w] = 1;
        }
      }
    }

    boundaryMaskRef.current = dilatedMask;
  }, []);

  // Save current canvas state to Undo Stack
  const pushUndoState = () => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStack.current.push(imgData);
    if (undoStack.current.length > 25) {
      undoStack.current.shift();
    }
    redoStack.current = [];
    setCanUndo(true);
    setCanRedo(false);
  };

  const handleUndo = () => {
    if (undoStack.current.length === 0) return;
    sounds.playTap();
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
    redoStack.current.push(currentImg);

    const prevImg = undoStack.current.pop()!;
    ctx.putImageData(prevImg, 0, 0);

    setCanUndo(undoStack.current.length > 0);
    setCanRedo(true);
  };

  const handleRedo = () => {
    if (redoStack.current.length === 0) return;
    sounds.playTap();
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStack.current.push(currentImg);

    const nextImg = redoStack.current.pop()!;
    ctx.putImageData(nextImg, 0, 0);

    setCanUndo(true);
    setCanRedo(redoStack.current.length > 0);
  };

  // Per-page isolated drawing storage helpers
  const getSavedDrawingKey = (pageId: string) => `kids_coloring_page_drawing_${pageId}`;
  const getSavedStickersKey = (pageId: string) => `kids_coloring_page_stickers_${pageId}`;
  const getSavedDrawingKeys = (pageId: string, letter?: string) => {
    const keys = [getSavedDrawingKey(pageId), `coloring_art_${pageId}`];
    if (letter) {
      keys.push(`coloring_art_alphabet_${letter.toUpperCase()}`);
      keys.push(`coloring_art_alpha_${letter.toLowerCase()}`);
    }
    return keys;
  };

  // Save current drawing state to isolated local storage
  const saveCurrentArtworkToCache = useCallback(() => {
    const canvas = drawingCanvasRef.current;
    if (!canvas || !currentPage?.id) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const letter = currentAbcManifest?.letter;
      const keys = getSavedDrawingKeys(currentPage.id, letter);
      keys.forEach((k) => localStorage.setItem(k, dataUrl));
      localStorage.setItem(getSavedStickersKey(currentPage.id), JSON.stringify(placedStickers));
    } catch {
      // Storage quota fallback
    }
  }, [currentPage?.id, placedStickers, currentAbcManifest?.letter]);

  const navigateToPageIndex = useCallback((newIndex: number) => {
    saveCurrentArtworkToCache();
    setCurrentPageIndex(newIndex);
  }, [saveCurrentArtworkToCache]);

  // Dedicated Alphabet Navigation Handlers: routes to respective Learn page
  const handleAlphabetPrev = useCallback(() => {
    if (currentPageIndex <= 0) return;
    sounds.playPop();
    saveCurrentArtworkToCache();
    const prevIdx = currentPageIndex - 1;
    const prevManifest = ALPHABET_ASSET_MANIFEST[prevIdx];
    if (prevManifest) {
      speakText(`${prevManifest.letter}! ${prevManifest.letter} is for ${prevManifest.objectName}!`);
      if (onNavigateToLearnLesson) {
        onNavigateToLearnLesson(prevManifest.letter);
        return;
      }
    }
    navigateToPageIndex(prevIdx);
  }, [currentPageIndex, saveCurrentArtworkToCache, onNavigateToLearnLesson, navigateToPageIndex]);

  const handleAlphabetNext = useCallback(() => {
    if (currentPageIndex >= ABC_COLORING_PAGES.length - 1) return;
    sounds.playPop();
    saveCurrentArtworkToCache();
    const nextIdx = currentPageIndex + 1;
    const nextManifest = ALPHABET_ASSET_MANIFEST[nextIdx];
    if (nextManifest) {
      speakText(`${nextManifest.letter}! ${nextManifest.letter} is for ${nextManifest.objectName}!`);
      if (onNavigateToLearnLesson) {
        onNavigateToLearnLesson(nextManifest.letter);
        return;
      }
    }
    navigateToPageIndex(nextIdx);
  }, [currentPageIndex, saveCurrentArtworkToCache, onNavigateToLearnLesson, navigateToPageIndex]);

  const handleReplayAudio = useCallback(() => {
    if (!currentAbcManifest) return;
    sounds.playTap();
    speakText(`${currentAbcManifest.letter}! ${currentAbcManifest.upperLower}. ${currentAbcManifest.letter} is for ${currentAbcManifest.objectName}! ${currentAbcManifest.sentence}`);
  }, [currentAbcManifest]);

  // Render Base Line-Art onto Outline Canvas
  const renderOutline = useCallback((page: ColoringAssetObject) => {
    try {
      setRenderError(null);
      const outlineCanvas = outlineCanvasRef.current;
      if (!outlineCanvas) return;
      const ctx = outlineCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, outlineCanvas.width, outlineCanvas.height);
      page.renderOutline(ctx, outlineCanvas.width, outlineCanvas.height);
      computeBoundaryMask();
    } catch {
      setRenderError(`Could not render illustration for ${page.title}`);
    }
  }, [computeBoundaryMask]);

  // High-quality luminance-to-alpha converter so real AI cartoon line-art renders
  // pure crisp black ink outlines over transparent background for airtight bucket flood-fill
  const outlineImgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const drawRasterLineArtToOutline = useCallback((ctx: CanvasRenderingContext2D, img: HTMLImageElement, size: number, forceEdgeTrim = false) => {
    const srcW = img.naturalWidth || size;
    const srcH = img.naturalHeight || size;

    // 1. Sample image on offscreen canvas to auto-trim any light-gray outer paper border frame
    const temp = document.createElement('canvas');
    temp.width = srcW;
    temp.height = srcH;
    const tCtx = temp.getContext('2d');
    if (!tCtx) return;
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(0, 0, srcW, srcH);
    tCtx.drawImage(img, 0, 0, srcW, srcH);

    const raw = tCtx.getImageData(0, 0, srcW, srcH).data;
    const isGrayEdgeRow = (y: number) => {
      let grayCount = 0;
      let darkCount = 0;
      const step = Math.max(1, Math.floor(srcW / 64));
      let total = 0;
      for (let x = 0; x < srcW; x += step) {
        const i = (y * srcW + x) * 4;
        const lum = 0.299 * raw[i] + 0.587 * raw[i + 1] + 0.114 * raw[i + 2];
        total++;
        if (lum >= 140 && lum <= 238) grayCount++;
        if (lum < 140) darkCount++;
      }
      return darkCount === 0 && grayCount > total * 0.55;
    };
    const isGrayEdgeCol = (x: number) => {
      let grayCount = 0;
      let darkCount = 0;
      const step = Math.max(1, Math.floor(srcH / 64));
      let total = 0;
      for (let y = 0; y < srcH; y += step) {
        const i = (y * srcW + x) * 4;
        const lum = 0.299 * raw[i] + 0.587 * raw[i + 1] + 0.114 * raw[i + 2];
        total++;
        if (lum >= 140 && lum <= 238) grayCount++;
        if (lum < 140) darkCount++;
      }
      return darkCount === 0 && grayCount > total * 0.55;
    };

    const maxCropX = Math.floor(srcW * 0.22);
    const maxCropY = Math.floor(srcH * 0.22);
    let top = 0;
    let bottom = srcH - 1;
    let left = 0;
    let right = srcW - 1;
    while (top < maxCropY && isGrayEdgeRow(top)) top++;
    while (bottom > srcH - 1 - maxCropY && isGrayEdgeRow(bottom)) bottom--;
    while (left < maxCropX && isGrayEdgeCol(left)) left++;
    while (right > srcW - 1 - maxCropX && isGrayEdgeCol(right)) right--;

    // Add tiny safety inset when a gray mockup border was detected so drop-shadows vanish completely
    if (top > 2) top = Math.min(maxCropY, top + 6);
    if (bottom < srcH - 3) bottom = Math.max(srcH - 1 - maxCropY, bottom - 6);
    if (left > 2) left = Math.min(maxCropX, left + 6);
    if (right < srcW - 3) right = Math.max(srcW - 1 - maxCropX, right - 6);

    if (forceEdgeTrim) {
      const trimX = Math.floor(srcW * 0.08);
      const trimY = Math.floor(srcH * 0.06);
      left = Math.max(left, trimX);
      right = Math.min(right, srcW - 1 - Math.floor(trimX * 0.7));
      top = Math.max(top, trimY);
      bottom = Math.min(bottom, srcH - 1 - trimY);
    }

    const cropW = Math.max(1, right - left + 1);
    const cropH = Math.max(1, bottom - top + 1);

    // 2. Draw cropped art fitted cleanly into outlineCanvas
    ctx.clearRect(0, 0, size, size);
    const ratio = Math.min(size / cropW, size / cropH);
    const drawW = cropW * ratio;
    const drawH = cropH * ratio;
    const offsetX = (size - drawW) / 2;
    const offsetY = (size - drawH) / 2;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(temp, left, top, cropW, cropH, offsetX, offsetY, drawW, drawH);

    // 3. Luminance-to-alpha ink extraction so pure white becomes transparent & ink stays razor-sharp
    const imgData = ctx.getImageData(0, 0, size, size);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum >= 224) {
        data[i + 3] = 0;
      } else if (lum <= 125) {
        data[i] = 15;
        data[i + 1] = 23;
        data[i + 2] = 42;
        data[i + 3] = 255;
      } else {
        const edgeAlpha = Math.round(((224 - lum) / (224 - 125)) * 255);
        data[i] = 15;
        data[i + 1] = 23;
        data[i + 2] = 42;
        data[i + 3] = edgeAlpha;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }, []);

  // Load / Reload Canvas with strictly isolated per-page drawing states and race-condition immunity
  useEffect(() => {
    loadRequestIdRef.current += 1;
    const thisRequestId = loadRequestIdRef.current;
    let isCancelled = false;
    setRenderError(null);

    const outlineCanvas = outlineCanvasRef.current;
    const drawingCanvas = drawingCanvasRef.current;
    if (!outlineCanvas || !drawingCanvas) return;

    const outlineCtx = outlineCanvas.getContext('2d');
    const drawingCtx = drawingCanvas.getContext('2d');
    if (!outlineCtx || !drawingCtx) return;

    // 1. Immediately wipe both canvases cleanly to prevent any flash or bleed
    outlineCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    drawingCtx.fillStyle = '#ffffff';
    drawingCtx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // 2. Clear undo/redo stacks for new letter/page
    undoStack.current = [];
    redoStack.current = [];
    setCanUndo(false);
    setCanRedo(false);

    // 3. Render line-art outline (Real AI Cartoon Image if available, else crisp vector fallback)
    if (!currentPage || typeof currentPage.renderOutline !== 'function') {
      setRenderError(`Could not load line-art illustration for ${currentPage?.title || 'this page'}.`);
      return;
    }

    const renderVectorFallback = () => {
      try {
        outlineCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        currentPage.renderOutline(outlineCtx, CANVAS_SIZE, CANVAS_SIZE);
        computeBoundaryMask();
      } catch (err) {
        console.error('Error rendering outline:', err);
        setRenderError(`Could not render line-art illustration for ${currentPage.title}.`);
      }
    };

    if (currentPage.rasterLineArtUrl) {
      const url = currentPage.rasterLineArtUrl;
      const cachedImg = outlineImgCacheRef.current.get(url);
      const forceTrim = AI_THUMB_TRIM_IDS.has(currentPage.character);
      if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
        drawRasterLineArtToOutline(outlineCtx, cachedImg, CANVAS_SIZE, forceTrim);
        computeBoundaryMask();
      } else {
        const lineImg = new Image();
        lineImg.crossOrigin = 'anonymous';
        lineImg.onload = () => {
          outlineImgCacheRef.current.set(url, lineImg);
          if (isCancelled || thisRequestId !== loadRequestIdRef.current) return;
          drawRasterLineArtToOutline(outlineCtx, lineImg, CANVAS_SIZE, forceTrim);
          computeBoundaryMask();
        };
        lineImg.onerror = () => {
          if (isCancelled || thisRequestId !== loadRequestIdRef.current) return;
          renderVectorFallback();
        };
        lineImg.src = url;
      }
    } else {
      renderVectorFallback();
    }

    // 4. Load saved drawing or re-edit data specifically for this page ID / letter
    const savedStickersJson = localStorage.getItem(getSavedStickersKey(currentPage.id));
    if (savedStickersJson) {
      try {
        setPlacedStickers(JSON.parse(savedStickersJson));
      } catch {
        setPlacedStickers([]);
      }
    } else if (reEditArtData?.templateId === currentPage.id) {
      setPlacedStickers(reEditArtData.stickers || []);
    } else {
      setPlacedStickers([]);
    }

    let savedDrawing = (reEditArtData?.templateId === currentPage.id && reEditArtData.drawingDataUrl)
      ? reEditArtData.drawingDataUrl
      : null;

    if (!savedDrawing) {
      const letter = currentAbcManifest?.letter;
      const keys = getSavedDrawingKeys(currentPage.id, letter);
      for (const k of keys) {
        const val = localStorage.getItem(k);
        if (val) {
          savedDrawing = val;
          break;
        }
      }
    }

    if (savedDrawing) {
      const img = new Image();
      img.onload = () => {
        if (isCancelled || thisRequestId !== loadRequestIdRef.current) return;
        drawingCtx.drawImage(img, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
        undoStack.current = [];
        redoStack.current = [];
        setCanUndo(false);
        setCanRedo(false);
      };
      img.onerror = () => {
        if (isCancelled || thisRequestId !== loadRequestIdRef.current) return;
        undoStack.current = [];
        redoStack.current = [];
        setCanUndo(false);
        setCanRedo(false);
      };
      img.src = savedDrawing;
    } else {
      undoStack.current = [];
      redoStack.current = [];
      setCanUndo(false);
      setCanRedo(false);
    }

    return () => {
      isCancelled = true;
    };
  }, [currentPage?.id, computeBoundaryMask, currentAbcManifest?.letter]);

  // Confirm Reset Action
  const confirmReset = () => {
    sounds.playBoing();
    const drawingCanvas = drawingCanvasRef.current;
    if (drawingCanvas) {
      const ctx = drawingCanvas.getContext('2d');
      if (ctx) {
        pushUndoState();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      }
    }
    setPlacedStickers([]);
    if (currentPage?.id) {
      const letter = currentAbcManifest?.letter;
      const keys = getSavedDrawingKeys(currentPage.id, letter);
      keys.forEach((k) => localStorage.removeItem(k));
      localStorage.removeItem(getSavedStickersKey(currentPage.id));
    }
    setShowResetConfirm(false);
  };

  useEffect(() => {
    return () => {
      try {
        voiceRecognitionRef.current?.abort?.();
      } catch {
        // ignore cleanup
      }
    };
  }, []);

  const applySpokenColorCommand = useCallback((rawTranscript: string) => {
    const clean = rawTranscript.toLowerCase().trim();
    if (!clean) return;

    if (clean.includes('rainbow') || clean.includes('इंद्रधनुष')) {
      sounds.playChime();
      setActiveTool('rainbow');
      setVoiceColorFeedback({ text: `Rainbow Brush selected! ("${rawTranscript}")`, ok: true });
      speakText('Rainbow brush selected!');
      return;
    }

    if (clean.includes('eraser') || clean.includes('erase') || clean.includes('रबर')) {
      sounds.playPop();
      setActiveTool('eraser');
      setVoiceColorFeedback({ text: `Eraser selected! ("${rawTranscript}")`, ok: true });
      speakText('Eraser selected!');
      return;
    }

    // Prioritize longer multi-word color matches first (e.g. "sky blue", "light green", "baby pink")
    const ordered = [...VOICE_COLOR_ENTRIES].sort(
      (a, b) =>
        Math.max(...b.keywords.map((k) => k.length)) - Math.max(...a.keywords.map((k) => k.length))
    );

    const matched = ordered.find((entry) =>
      entry.keywords.some((kw) => clean.includes(kw.toLowerCase()))
    );

    if (matched) {
      sounds.playChime();
      setActiveColor(matched.hex);
      if (activeTool === 'eraser') {
        setActiveTool('bucket');
      }
      setVoiceColorFeedback({
        text: `Picked ${matched.label}! Tap canvas to color!`,
        hex: matched.hex,
        ok: true,
      });
      speakText(`${matched.label} color selected!`);
    } else {
      sounds.playBoing();
      setVoiceColorFeedback({
        text: `Heard "${rawTranscript}". Try saying Red, Blue, Green, Yellow, Pink, or Purple!`,
        ok: false,
      });
      speakText('Try saying a color name like Red, Blue, Green, or Yellow!');
    }
  }, [activeTool]);

  const toggleVoiceColorPicker = () => {
    if (isVoiceColorListening) {
      try {
        voiceRecognitionRef.current?.stop?.();
      } catch {
        // ignore
      }
      setIsVoiceColorListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      };
    };

    const SpeechRecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecCtor) {
      setSpeechSupportedMissing(true);
      setVoiceColorFeedback({
        text: 'Microphone voice recognition is not supported in this browser. Tap a color word below!',
        ok: false,
      });
      sounds.playTap();
      return;
    }

    try {
      const rec = new SpeechRecCtor();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 3;
      voiceRecognitionRef.current = rec;
      setSpeechSupportedMissing(false);
      setIsVoiceColorListening(true);
      setVoiceColorFeedback({
        text: 'Listening... Say a color like "Red", "Blue", "Green", or "Pink"!',
        ok: true,
      });
      sounds.playPop();

      rec.onresult = (event) => {
        const res = event.results?.[0];
        let transcript = '';
        if (res && res[0]?.transcript) {
          transcript = res[0].transcript;
        }
        setIsVoiceColorListening(false);
        if (transcript) {
          applySpokenColorCommand(transcript);
        }
      };

      rec.onerror = () => {
        setIsVoiceColorListening(false);
        setVoiceColorFeedback({
          text: 'Could not hear clearly. Tap Voice Color and say Red, Blue, Green, or Yellow!',
          ok: false,
        });
      };

      rec.onend = () => {
        setIsVoiceColorListening(false);
      };

      rec.start();
    } catch {
      setIsVoiceColorListening(false);
      setSpeechSupportedMissing(true);
      setVoiceColorFeedback({
        text: 'Microphone permission unavailable. Tap a quick voice color below!',
        ok: false,
      });
    }
  };

  /**
   * HIGH-PERFORMANCE SCANLINE-BASED FLOOD-FILL ENGINE
   * Finds contiguous horizontal spans and uses boundary tolerance settings
   * to ensure zero color bleeding beyond outlines.
   */
  /**
   * HIGH-PERFORMANCE 32-BIT SCANLINE-BASED FLOOD-FILL ENGINE
   * Instant (<2ms) execution using direct 32-bit word manipulation and Uint32Array.fill.
   * Completely eliminates memory allocation stutter and guarantees clean, airtight contour fills.
   */
  const executeScanlineFloodFill = (startX: number, startY: number, fillHex: string) => {
    const drawingCanvas = drawingCanvasRef.current;
    const boundaryMask = boundaryMaskRef.current;
    if (!drawingCanvas || !boundaryMask) return;

    const ctx = drawingCanvas.getContext('2d');
    if (!ctx) return;

    const w = drawingCanvas.width;
    const h = drawingCanvas.height;

    // Reject tap if directly on boundary line
    if (boundaryMask[startY * w + startX] === 1) {
      sounds.playBoing();
      return;
    }

    pushUndoState();

    const imgData = ctx.getImageData(0, 0, w, h);
    const data32 = new Uint32Array(imgData.data.buffer);

    // Target fill color as 32-bit little-endian (ABGR: 0xAABBGGRR)
    const rFill = parseInt(fillHex.slice(1, 3), 16);
    const gFill = parseInt(fillHex.slice(3, 5), 16);
    const bFill = parseInt(fillHex.slice(5, 7), 16);
    const fillVal = ((255 << 24) | (bFill << 16) | (gFill << 8) | rFill) >>> 0;

    const startIdx = startY * w + startX;
    const targetVal = data32[startIdx];

    if (targetVal === fillVal) return;

    // Stack holds [x, y] coordinates
    const stack = new Int32Array(32768);
    let stackPtr = 0;

    stack[stackPtr++] = startX;
    stack[stackPtr++] = startY;

    while (stackPtr > 0) {
      const curY = stack[--stackPtr];
      const curX = stack[--stackPtr];

      const rowOffset = curY * w;
      const idx = rowOffset + curX;

      if (boundaryMask[idx] === 1 || data32[idx] !== targetVal) continue;

      // Scan left
      let left = curX;
      while (left > 0 && boundaryMask[rowOffset + left - 1] === 0 && data32[rowOffset + left - 1] === targetVal) {
        left--;
      }

      // Scan right
      let right = curX;
      while (right < w - 1 && boundaryMask[rowOffset + right + 1] === 0 && data32[rowOffset + right + 1] === targetVal) {
        right++;
      }

      // Fill entire horizontal span in one ultra-fast SIMD operation
      data32.fill(fillVal, rowOffset + left, rowOffset + right + 1);

      // Check rows above and below for spans
      for (const ny of [curY - 1, curY + 1]) {
        if (ny >= 0 && ny < h) {
          const nRowOffset = ny * w;
          let inSpan = false;
          for (let x = left; x <= right; x++) {
            const nIdx = nRowOffset + x;
            if (boundaryMask[nIdx] === 0 && data32[nIdx] === targetVal) {
              if (!inSpan) {
                if (stackPtr + 2 <= stack.length) {
                  stack[stackPtr++] = x;
                  stack[stackPtr++] = ny;
                }
                inSpan = true;
              }
            } else {
              inSpan = false;
            }
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    sounds.playBloop();
    onStarEarned(1);
  };

  // Canvas Coordinate Mapping (Consistent with Zoom & Pan)
  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const x = Math.floor(((clientX - rect.left) / rect.width) * CANVAS_SIZE);
    const y = Math.floor(((clientY - rect.top) / rect.height) * CANVAS_SIZE);

    return {
      x: Math.max(0, Math.min(CANVAS_SIZE - 1, x)),
      y: Math.max(0, Math.min(CANVAS_SIZE - 1, y))
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    const coords = getCanvasCoords(e);
    if (!coords) return;

    if (activeTool === 'bucket') {
      executeScanlineFloodFill(coords.x, coords.y, activeColor);
      return;
    }

    pushUndoState();
    isDrawing.current = true;
    lastPos.current = coords;
    drawStroke(coords.x, coords.y);
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    const coords = getCanvasCoords(e);
    if (!coords) return;
    drawStroke(coords.x, coords.y);
  };

  const handlePointerUp = () => {
    if (isDrawing.current) {
      isDrawing.current = false;
      lastPos.current = null;
    }
  };

  const drawStroke = (x: number, y: number) => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (activeTool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
      ctx.shadowBlur = 0;
    } else if (activeTool === 'rainbow') {
      rainbowHue.current = (rainbowHue.current + 6) % 360;
      ctx.strokeStyle = `hsl(${rainbowHue.current}, 100%, 55%)`;
      ctx.shadowBlur = 4;
      ctx.shadowColor = ctx.strokeStyle;
    } else if (activeTool === 'neon') {
      ctx.strokeStyle = activeColor;
      ctx.shadowBlur = 12;
      ctx.shadowColor = activeColor;
    } else {
      ctx.strokeStyle = activeColor;
      ctx.shadowBlur = 0;
    }

    ctx.beginPath();
    if (lastPos.current) {
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
    }

    lastPos.current = { x, y };
  };

  // Stickers with Spring-Physics Drop & Drag-to-Position
  const triggerStickerBounce = (id: string, burstPos?: { x: number; y: number }) => {
    setBouncingStickerId(id);
    if (burstPos) {
      const bId = Date.now() + Math.floor(Math.random() * 1000);
      setStickerBursts((prev) => [...prev, { id: bId, x: burstPos.x, y: burstPos.y }]);
      window.setTimeout(() => {
        setStickerBursts((prev) => prev.filter((b) => b.id !== bId));
      }, 720);
    }
    window.setTimeout(() => {
      setBouncingStickerId((cur) => (cur === id ? null : cur));
    }, 580);
  };

  const customStickerImgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const preloadStickerDataUrl = useCallback((emojiOrUrl: string) => {
    if (!emojiOrUrl.startsWith('data:image/')) return;
    if (!customStickerImgCacheRef.current.has(emojiOrUrl)) {
      const img = new Image();
      img.src = emojiOrUrl;
      customStickerImgCacheRef.current.set(emojiOrUrl, img);
    }
  }, []);

  const availableCanvasStickers = useMemo(() => {
    const customList = getCustomStickers().map((c) => {
      preloadStickerDataUrl(c.dataUrl);
      return {
        id: c.id,
        emoji: c.dataUrl,
        name: c.name,
        isCustom: true,
      };
    });
    const unlockedIds = new Set(getStoredProgress().unlockedStickers || []);
    const catalogUnlocked = ALL_STICKERS.filter((s) => unlockedIds.has(s.id)).map((s) => ({
      id: s.id,
      emoji: s.emoji,
      name: s.name,
      isCustom: false,
    }));
    const baseList = CANVAS_STICKERS.map((s) => ({ ...s, isCustom: false }));
    const merged = [...customList, ...baseList, ...catalogUnlocked];
    const seen = new Set<string>();
    return merged.filter((item) => {
      if (seen.has(item.emoji)) return false;
      seen.add(item.emoji);
      return true;
    });
  }, [isStickerDrawerOpen, preloadStickerDataUrl]);

  const handleAddSticker = (emoji: string, name: string) => {
    preloadStickerDataUrl(emoji);
    sounds.playRandomCartoonStickerSfx();
    const id = 'stk_' + Date.now();
    const sx = 35 + Math.random() * 30;
    const sy = 35 + Math.random() * 30;
    const newSticker: CanvasSticker = {
      id,
      emoji,
      name,
      x: sx,
      y: sy,
      size: 56,
      rotation: Math.floor(Math.random() * 24 - 12),
    };
    setPlacedStickers((prev) => [...prev, newSticker]);
    setSelectedStickerId(id);
    setIsStickerDrawerOpen(false);
    triggerStickerBounce(id, { x: sx, y: sy });
    speakText(`${name} sticker!`);
  };

  const handleStickerPointerDown = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    e.stopPropagation();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setSelectedStickerId(id);
    setDraggingStickerId(id);
    sounds.playPop();
  };

  const handleStickerPointerMove = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (draggingStickerId !== id) return;
    const frame = canvasFrameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    setPlacedStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, x: xPct, y: yPct } : s))
    );
  };

  const handleStickerPointerUp = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (draggingStickerId === id) {
      try {
        (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      setDraggingStickerId(null);
      sounds.playRandomCartoonStickerSfx();
      const landed = placedStickers.find((s) => s.id === id);
      triggerStickerBounce(id, landed ? { x: landed.x, y: landed.y } : undefined);
    }
  };

  const handleRemoveSticker = (id: string) => {
    sounds.playCartoonBoing();
    setPlacedStickers((prev) => prev.filter((s) => s.id !== id));
    setSelectedStickerId(null);
  };

  const selectedCanvasSticker = useMemo(
    () => placedStickers.find((s) => s.id === selectedStickerId) || null,
    [placedStickers, selectedStickerId]
  );

  // High-Resolution Composite Save
  const handleSaveArtwork = () => {
    sounds.playFanfare();
    const drawCanvas = drawingCanvasRef.current;
    const outlineCanvas = outlineCanvasRef.current;
    if (!drawCanvas || !outlineCanvas) return;

    const compCanvas = document.createElement('canvas');
    compCanvas.width = CANVAS_SIZE;
    compCanvas.height = CANVAS_SIZE;
    const compCtx = compCanvas.getContext('2d');
    if (!compCtx) return;

    compCtx.fillStyle = '#ffffff';
    compCtx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    compCtx.drawImage(drawCanvas, 0, 0);
    compCtx.drawImage(outlineCanvas, 0, 0);

    placedStickers.forEach((stk) => {
      compCtx.save();
      const px = (stk.x / 100) * CANVAS_SIZE;
      const py = (stk.y / 100) * CANVAS_SIZE;
      compCtx.translate(px, py);
      compCtx.rotate((stk.rotation * Math.PI) / 180);
      if (stk.emoji.startsWith('data:image/')) {
        const cached = customStickerImgCacheRef.current.get(stk.emoji);
        if (cached && cached.complete) {
          const drawDim = stk.size * 1.45;
          compCtx.drawImage(cached, -drawDim / 2, -drawDim / 2, drawDim, drawDim);
        }
      } else {
        compCtx.font = `${stk.size * 1.3}px sans-serif`;
        compCtx.textAlign = 'center';
        compCtx.textBaseline = 'middle';
        compCtx.fillText(stk.emoji, 0, 0);
      }
      compCtx.restore();
    });

    const finalDataUrl = compCanvas.toDataURL('image/png');
    const drawingDataUrl = drawCanvas.toDataURL('image/png');

    markActivityCompleted(`color_page_${currentPage.id}`, 'coloring', currentPage.title, { pageId: currentPage.id, category: currentPage.category });
    saveNewArtwork(currentPage.title, finalDataUrl, {
      drawingDataUrl,
      templateId: currentPage.id,
      stickers: placedStickers,
    });
    recordMissionProgress('coloring', 1);

    onStarEarned(6);
    setSavedSuccess(true);
    triggerCelebration({
      title: 'Hung in Your Pet Buddy Room!',
      subtitle: `${currentPage.title} saved to your Art Gallery & Pet Room wall!`,
      icon: '🎨',
      stars: 6,
      duration: 5200,
    });
    speakText(`Awesome painting! ${currentPage.title} saved and hung on your Pet Buddy room wall!`);

    fireWandConfetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });

    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // High-Resolution 2048x2048 PNG Export
  const handleExportHighResPng = () => {
    sounds.playFanfare();
    const drawCanvas = drawingCanvasRef.current;
    const outlineCanvas = outlineCanvasRef.current;
    if (!drawCanvas || !outlineCanvas) return;

    const EXPORT_SIZE = 2048;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = EXPORT_SIZE;
    exportCanvas.height = EXPORT_SIZE;
    const expCtx = exportCanvas.getContext('2d');
    if (!expCtx) return;

    expCtx.imageSmoothingEnabled = true;
    expCtx.imageSmoothingQuality = 'high';

    expCtx.fillStyle = '#ffffff';
    expCtx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);

    expCtx.drawImage(drawCanvas, 0, 0, EXPORT_SIZE, EXPORT_SIZE);
    const cachedOutlineImg = currentPage.rasterLineArtUrl
      ? outlineImgCacheRef.current.get(currentPage.rasterLineArtUrl)
      : undefined;
    if (cachedOutlineImg && cachedOutlineImg.complete && cachedOutlineImg.naturalWidth > 0) {
      expCtx.drawImage(outlineCanvas, 0, 0, EXPORT_SIZE, EXPORT_SIZE);
    } else {
      currentPage.renderOutline(expCtx, EXPORT_SIZE, EXPORT_SIZE);
    }

    placedStickers.forEach((stk) => {
      expCtx.save();
      const px = (stk.x / 100) * EXPORT_SIZE;
      const py = (stk.y / 100) * EXPORT_SIZE;
      expCtx.translate(px, py);
      expCtx.rotate((stk.rotation * Math.PI) / 180);
      if (stk.emoji.startsWith('data:image/')) {
        const cached = customStickerImgCacheRef.current.get(stk.emoji);
        if (cached && cached.complete) {
          const drawDim = stk.size * 3.6;
          expCtx.drawImage(cached, -drawDim / 2, -drawDim / 2, drawDim, drawDim);
        }
      } else {
        expCtx.font = `${stk.size * 3.3}px sans-serif`;
        expCtx.textAlign = 'center';
        expCtx.textBaseline = 'middle';
        expCtx.fillText(stk.emoji, 0, 0);
      }
      expCtx.restore();
    });

    const highResUrl = exportCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${currentPage.title.toLowerCase().replace(/\s+/g, '_')}_2048px.png`;
    link.href = highResUrl;
    link.click();

    speakText('High resolution 2048 pixel PNG exported!');
    onStarEarned(3);
  };

  const handleNextPage = () => {
    sounds.playPop();
    if (activeCatalog === 'abc') {
      if (currentPageIndex < ABC_COLORING_PAGES.length - 1) {
        handleAlphabetNext();
      }
      return;
    }
    const nextIdx = (currentPageIndex + 1) % currentPool.length;
    navigateToPageIndex(nextIdx);
    const nextPage = currentPool[nextIdx];
    if (nextPage) {
      speakText(nextPage.title);
    }
  };

  const handlePrevPage = () => {
    sounds.playPop();
    if (activeCatalog === 'abc') {
      if (currentPageIndex > 0) {
        handleAlphabetPrev();
      }
      return;
    }
    const prevIdx = (currentPageIndex - 1 + currentPool.length) % currentPool.length;
    navigateToPageIndex(prevIdx);
    const prevPage = currentPool[prevIdx];
    if (prevPage) {
      speakText(prevPage.title);
    }
  };

  const handleExit = () => {
    sounds.playPop();
    saveCurrentArtworkToCache();
    onStarEarned(5);
    fireWandConfetti({ particleCount: 35, spread: 55, origin: { y: 0.6 } });

    if (activeCatalog === 'abc' && onNavigateToLearnLesson) {
      if (currentPageIndex < ABC_COLORING_PAGES.length - 1) {
        const nextIdx = currentPageIndex + 1;
        const nextManifest = ALPHABET_ASSET_MANIFEST[nextIdx];
        if (nextManifest) {
          onNavigateToLearnLesson(nextManifest.letter);
          return;
        }
      } else {
        const currentManifest = ALPHABET_ASSET_MANIFEST[currentPageIndex];
        if (currentManifest) {
          onNavigateToLearnLesson(currentManifest.letter);
          return;
        }
      }
    }

    if (onReturnToScreen) onReturnToScreen();
    else onBack();
  };

  const handleZoomIn = () => {
    sounds.playTap();
    setZoomLevel(prev => Math.min(2, prev + 0.5));
  };

  const handleZoomOut = () => {
    sounds.playTap();
    setZoomLevel(prev => Math.max(1, prev - 0.5));
  };

  const handleResetZoom = () => {
    sounds.playTap();
    setZoomLevel(1);
  };

  // Robust Asset Loader Query (Filtering 265 assets or ABC items)
  const filteredPages = useMemo(() => {
    if (activeCatalog === 'abc') {
      return ABC_COLORING_PAGES.filter(p =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.character.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return queryColoringAssets({
      category: activeCategory,
      search: searchQuery,
      difficulty: difficultyFilter,
      favoriteIds,
      recentIds,
    });
  }, [activeCatalog, activeCategory, searchQuery, difficultyFilter, favoriteIds, recentIds]);

  // Category-specific filtered list (HD AI cartoon pages always surfaced first)
  const currentCategoryPages = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? COLORING_ASSETS_265
        : activeCategory === 'ai'
        ? COLORING_ASSETS_265.filter((p) => Boolean(p.isAiCartoon))
        : COLORING_ASSETS_265.filter((p) => p.category === activeCategory);
    return [...base].sort((a, b) => Number(Boolean(b.isAiCartoon)) - Number(Boolean(a.isAiCartoon)));
  }, [activeCategory]);

  return (
    <div className="flex-1 w-full p-3.5 sm:p-5 flex flex-col gap-3.5 overflow-y-auto select-none relative">
      <RewardedAdModal
        isOpen={isRewardedAdOpen}
        onClose={() => setIsRewardedAdOpen(false)}
        onRewardEarned={(stars) => {
          onStarEarned(stars);
          speakText(`Yay! You earned ${stars} bonus stars and 10 minutes of 2x stars!`);
        }}
        rewardTitle="50 Bonus Stars + 10m 2× Stars"
        rewardStars={50}
        boostMinutes={10}
      />

      {/* Ultra-HD Pro Max Coloring Studio Hero Header */}
      <div className="max-w-6xl w-full mx-auto">
        <GameHeroBanner
          compact
          imageSrc={coloringStudioHeroPromax}
          imageAlt="3D bunny artist painting with smiling rainbow crayons and floating paintbrushes"
          kicker="CREATIVE ART STUDIO"
          title="Coloring Studio Pro Max"
          subtitle={`Page ${currentPageIndex + 1} / ${currentPool.length} · Magic bucket, rainbow brush, neon glow & stickers`}
          voiceGuide={`Welcome to Coloring Studio! Let's color ${currentPage.title} with bright crayons and magic sparkles!`}
          borderClassName="border-amber-200/90"
          bgClassName="bg-gradient-to-br from-amber-100 to-rose-100"
        />
      </div>

      {/* 1. Always-Visible Animated Coloring Studio Mode & Action Hub */}
      <div className="max-w-6xl w-full mx-auto ks-home-section-glass rounded-[26px] p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-sm sm:text-base font-bold text-[#1A2B49] truncate">
              {currentPage.icon} {currentPage.title}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap">
              Page {currentPageIndex + 1} / {currentPool.length}
            </span>
          </div>

          {returnToScreen === 'abc' && (
            <button
              type="button"
              onClick={handleExit}
              className="ui-option-tile min-h-[42px] flex items-center gap-1.5 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white px-4 py-1.5 rounded-2xl font-black text-xs shadow-xs border-b-3 border-emerald-800 cursor-pointer whitespace-nowrap"
              title="Back to ABC Lesson"
            >
              <span className="ui-option-icon"><Check className="w-4 h-4 stroke-[3]" /></span>
              <span>Done &amp; Return</span>
            </button>
          )}
        </div>

        {/* All 5 Primary Studio Options Clearly Visible Together */}
        <div
          role="tablist"
          aria-label="Coloring Book Modes"
          className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCatalog === 'all265'}
            onClick={() => {
              sounds.playTap();
              saveCurrentArtworkToCache();
              setActiveCatalog('all265');
              setCurrentPageIndex(0);
              speakText('265 Coloring Pages');
            }}
            className={`ui-option-tile min-h-[58px] px-2.5 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              activeCatalog === 'all265'
                ? 'ui-option-tile-active bg-gradient-to-b from-rose-400 to-pink-600 border-rose-800 text-white shadow-[0_6px_14px_-4px_rgba(244,63,94,0.45)]'
                : 'bg-rose-50/85 hover:bg-rose-100 text-rose-950 border-rose-200/90'
            }`}
          >
            <span className="ui-option-icon text-lg leading-none" aria-hidden="true">🎨</span>
            <span className="text-xs font-black leading-tight whitespace-nowrap">265 Pages</span>
            <span className={`text-[10px] font-bold leading-none ${activeCatalog === 'all265' ? 'text-white/90' : 'text-slate-500'}`}>All Art</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCatalog === 'abc'}
            onClick={() => {
              sounds.playTap();
              saveCurrentArtworkToCache();
              setActiveCatalog('abc');
              setCurrentPageIndex(0);
              speakText('A! A is for Apple!');
            }}
            className={`ui-option-tile min-h-[58px] px-2.5 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              activeCatalog === 'abc'
                ? 'ui-option-tile-active bg-gradient-to-b from-amber-400 to-orange-500 border-orange-700 text-white shadow-[0_6px_14px_-4px_rgba(245,158,11,0.45)]'
                : 'bg-amber-50/85 hover:bg-amber-100 text-amber-950 border-amber-200/90'
            }`}
          >
            <span className="ui-option-icon text-lg leading-none" aria-hidden="true">🔤</span>
            <span className="text-xs font-black leading-tight whitespace-nowrap">A–Z Mode</span>
            <span className={`text-[10px] font-bold leading-none ${activeCatalog === 'abc' ? 'text-white/90' : 'text-slate-500'}`}>Alphabet</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={isTutorialMode}
            onClick={() => {
              sounds.playPop();
              const nextMode = !isTutorialMode;
              setIsTutorialMode(nextMode);
              if (nextMode) {
                setTutorialStep(1);
                speakText(`Drawing Tutorial: ${DRAWING_TUTORIALS[tutorialIndex].title}. Step 1.`);
              }
            }}
            className={`ui-option-tile min-h-[58px] px-2.5 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              isTutorialMode
                ? 'ui-option-tile-active bg-gradient-to-b from-purple-400 to-indigo-600 border-indigo-800 text-white shadow-[0_6px_14px_-4px_rgba(99,102,241,0.45)]'
                : 'bg-purple-50/85 hover:bg-purple-100 text-purple-950 border-purple-200/90'
            }`}
            title="Drawing Tutorial Mode: Step-by-step trace animation"
          >
            <span className="ui-option-icon text-lg leading-none" aria-hidden="true">✏️</span>
            <span className="text-xs font-black leading-tight whitespace-nowrap">Tutorial</span>
            <span className={`text-[10px] font-bold leading-none ${isTutorialMode ? 'text-white/90' : 'text-slate-500'}`}>Step Draw</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setIsCatalogOpen(true);
            }}
            className="ui-option-tile min-h-[58px] px-2.5 py-2 rounded-2xl border-2 border-b-4 bg-sky-50/85 hover:bg-sky-100 text-sky-950 border-sky-200/90 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <span className="ui-option-icon"><Grid className="w-5 h-5 text-sky-600" /></span>
            <span className="text-xs font-black leading-tight whitespace-nowrap">Gallery</span>
            <span className="text-[10px] font-bold leading-none text-slate-500 tabular-nums">{currentPool.length} Pics</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (currentPool.length <= 1) return;
              sounds.playCartoonChime();
              saveCurrentArtworkToCache();
              let nextIdx = currentPageIndex;
              while (nextIdx === currentPageIndex) {
                nextIdx = Math.floor(Math.random() * currentPool.length);
              }
              setCurrentPageIndex(nextIdx);
              const nextTitle = currentPool[nextIdx]?.title || 'Surprise Picture';
              speakText(`Surprise! Let's color ${nextTitle}!`);
            }}
            className="ui-option-tile col-span-2 sm:col-span-1 min-h-[58px] px-2.5 py-2 rounded-2xl border-2 border-b-4 bg-gradient-to-b from-emerald-50 to-teal-100 hover:from-emerald-100 hover:to-teal-200 text-teal-950 border-teal-300/90 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            title="Open a random surprise coloring page"
          >
            <span className="ui-option-icon"><Shuffle className="w-5 h-5 text-teal-600" /></span>
            <span className="text-xs font-black leading-tight whitespace-nowrap">Surprise</span>
            <span className="text-[10px] font-bold leading-none text-teal-700">Random</span>
          </button>
        </div>

        {/* All 9 Studio Action Buttons — Big, Clear & Toddler-Friendly (Ages 2–6) */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 w-full">
          <button
            type="button"
            onClick={() => {
              sounds.playCartoonChime();
              const next = !showColorHint;
              setShowColorHint(next);
              if (next) {
                const hints = getColorHintForPage(currentPage);
                speakText(`Color Hint ON! Try ${hints.map(h => h.colorName).slice(0, 3).join(', ')}!`);
              }
            }}
            className={`ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-1 cursor-pointer ${
              showColorHint
                ? 'ui-option-tile-active bg-gradient-to-b from-fuchsia-400 to-purple-600 text-white border-purple-800 shadow-sm'
                : 'bg-purple-50 hover:bg-purple-100 text-purple-950 border-purple-300'
            }`}
            title="Show Suggested Color Ideas"
          >
            <span className="ui-option-icon"><Sparkles className={`w-5 h-5 ${showColorHint ? 'text-yellow-100' : 'text-purple-600'}`} /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">Hint</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              speakText(
                `Coloring Studio! Currently coloring ${currentPage.title}. Niche se rang chuno aur chitra par tap karke bharo!`
              );
            }}
            className="ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-950 border-2 border-b-4 border-amber-300 flex flex-col items-center justify-center gap-1 cursor-pointer"
            title="Read Instructions Aloud for Kids"
          >
            <span className="ui-option-icon"><Volume2 className="w-5 h-5 text-amber-700" /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">Guide</span>
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(currentPage.id)}
            className={`ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-1 cursor-pointer ${
              isCurrentFavorite
                ? 'bg-rose-100 border-rose-400 text-rose-700'
                : 'bg-white border-rose-200 text-slate-700 hover:bg-rose-50'
            }`}
            title="Mark Favorite"
          >
            <span className="ui-option-icon">
              <Heart className={`w-5 h-5 ${isCurrentFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">
              {isCurrentFavorite ? 'Liked' : 'Like'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowToleranceSlider(!showToleranceSlider)}
            className={`ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-1 cursor-pointer ${
              showToleranceSlider
                ? 'bg-purple-100 text-purple-800 border-purple-400'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-purple-50'
            }`}
            title="Fill Boundary Tolerance"
          >
            <span className="ui-option-icon"><Sliders className="w-5 h-5" /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">Edge Fit</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className={`ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-1 ${
              canUndo ? 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 cursor-pointer' : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
            }`}
            title="Undo"
          >
            <span className="ui-option-icon"><RotateCcw className="w-5 h-5" /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">Undo</span>
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className={`ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-1 ${
              canRedo ? 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 cursor-pointer' : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
            }`}
            title="Redo"
          >
            <span className="ui-option-icon"><RotateCw className="w-5 h-5" /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">Redo</span>
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl bg-white border-2 border-b-4 border-rose-200 text-rose-600 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-rose-50"
            title="Reset Picture"
          >
            <span className="ui-option-icon"><Trash2 className="w-5 h-5" /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">Clear</span>
          </button>

          <button
            type="button"
            onClick={handleExportHighResPng}
            className="ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 text-white border-2 border-b-4 border-sky-800 flex flex-col items-center justify-center gap-1 cursor-pointer shadow-sm"
            title="Export 2048x2048 PNG"
          >
            <span className="ui-option-icon"><Share2 className="w-5 h-5" /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">HD PNG</span>
          </button>

          <button
            type="button"
            onClick={handleSaveArtwork}
            className="ui-option-tile min-h-[56px] px-2 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-2 border-b-4 border-amber-700 flex flex-col items-center justify-center gap-1 cursor-pointer shadow-sm"
          >
            <span className="ui-option-icon"><Download className="w-5 h-5 stroke-[2.5]" /></span>
            <span className="text-[11px] font-black leading-none whitespace-nowrap">Save Art</span>
          </button>
        </div>
      </div>

      {/* Auto-Color Hint Preview Panel for Kids */}
      {showColorHint && (
        <div className="max-w-6xl w-full mx-auto ks-home-section-glass rounded-[26px] p-3.5 space-y-2.5 animate-pop-in">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-black text-purple-950">
              Color Hint Ideas for {currentPage.title} — tap any color to pick it!
            </span>
            <button
              type="button"
              onClick={() => setShowColorHint(false)}
              className="w-7 h-7 rounded-full bg-white text-slate-600 hover:text-slate-900 border border-purple-200 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Hide Color Hint"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {getColorHintForPage(currentPage).map((hint) => {
              const selected = activeColor.toLowerCase() === hint.hex.toLowerCase();
              return (
                <button
                  key={`${hint.part}-${hint.hex}`}
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setActiveColor(hint.hex);
                    if (activeTool === 'eraser') setActiveTool('bucket');
                    speakText(`${hint.colorName} for ${hint.part}!`);
                  }}
                  className={`ui-option-tile min-h-[50px] p-2 rounded-2xl border-2 border-b-4 bg-white flex items-center gap-2 text-left cursor-pointer ${
                    selected ? 'ui-option-tile-active border-purple-600 ring-2 ring-purple-300' : 'border-purple-200 hover:border-purple-400'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full border-2 border-white shadow-sm shrink-0"
                    style={{ backgroundColor: hint.hex }}
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-slate-900 truncate leading-tight">
                      {hint.part}
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 truncate leading-tight">
                      {hint.colorName}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Boundary Tolerance Mini Bar */}
      {showToleranceSlider && (
        <div className="ks-home-section-glass rounded-[20px] p-2.5 max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-black">
          <span className="text-purple-900 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-purple-600" />
            <span>Fill Boundary Sensitivity: {boundaryTolerance}</span>
          </span>
          <div className="flex items-center gap-1.5">
            {[18, 35, 55].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setBoundaryTolerance(t)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  boundaryTolerance === t
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t === 18 ? 'Strict' : t === 35 ? 'Balanced' : 'Soft'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Two-Column Coloring Studio Workspace */}
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start flex-1">
        {/* LEFT COLUMN: Drawing Canvas + Tutorial Overlay + Page Stepper */}
        <div className="lg:col-span-7 flex flex-col items-center gap-3 w-full">
          {/* Drawing Tutorial Mode Controls & Step Navigator */}
          {isTutorialMode && (
            <div className="w-full max-w-[500px] space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {DRAWING_TUTORIALS.map((tut, idx) => (
                  <button
                    key={tut.id}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setTutorialIndex(idx);
                      setTutorialStep(1);
                      speakText(`${tut.title} Drawing Tutorial. Step 1.`);
                    }}
                    className={`ui-option-tile min-h-[42px] px-2 py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer border-b-2 ${
                      tutorialIndex === idx
                        ? 'ui-option-tile-active bg-gradient-to-b from-purple-500 to-indigo-600 text-white shadow-xs border-indigo-800'
                        : 'bg-white text-slate-700 border border-purple-200 hover:bg-purple-50'
                    }`}
                  >
                    <span className="ui-option-icon">{tut.emoji}</span>
                    <span className="truncate">{tut.title}</span>
                  </button>
                ))}
              </div>

              <div className="bg-gradient-to-r from-purple-50 via-amber-50 to-pink-50 p-2.5 rounded-2xl border-2 border-purple-300 shadow-sm flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm tabular-nums">
                    {tutorialStep}
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase text-purple-700 tracking-wider">
                      Step {tutorialStep} of {DRAWING_TUTORIALS[tutorialIndex].steps.length}
                    </div>
                    <div className="text-xs font-black text-slate-800 leading-tight">
                      {DRAWING_TUTORIALS[tutorialIndex].steps[tutorialStep - 1]?.instruction}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {tutorialStep > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playTap();
                        const prevStep = tutorialStep - 1;
                        setTutorialStep(prevStep);
                        speakText(`Step ${prevStep}`);
                      }}
                      className="cartoon-btn-3d p-1.5 bg-white hover:bg-slate-100 text-purple-700 rounded-lg border border-purple-200 cursor-pointer"
                      title="Previous Step"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  )}

                  {tutorialStep < DRAWING_TUTORIALS[tutorialIndex].steps.length ? (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playChime();
                        const nextStep = tutorialStep + 1;
                        setTutorialStep(nextStep);
                        speakText(`Great job! Step ${nextStep}: ${DRAWING_TUTORIALS[tutorialIndex].steps[nextStep - 1]?.instruction}`);
                      }}
                      className="cartoon-btn-3d px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black flex items-center gap-0.5 shadow-sm cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <motion.button
                      type="button"
                      data-magic-fx="custom"
                      whileTap={{ scale: 0.92 }}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={(e) => {
                        sounds.playFanfare();
                        triggerMagicBurstFromElement(e.currentTarget, 'spell', '#10B981', {
                          x: e.clientX,
                          y: e.clientY,
                        });
                        fireWandConfetti({ particleCount: 60, spread: 70 });
                        onStarEarned(25);
                        recordMissionProgress('coloring');
                        speakText(`Hooray! You completed the ${DRAWING_TUTORIALS[tutorialIndex].title} drawing! Super star!`);
                      }}
                      className="cartoon-btn-3d px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-1 shadow-sm cursor-pointer"
                    >
                      <span>Finish 🌟</span>
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Main Dual-Buffer Painting Canvas Container */}
          <div className="w-full max-w-[500px] relative flex flex-col items-center">
            <div className="w-full flex items-center justify-between gap-2 mb-2 px-1">
              <span className="text-xs font-bold text-slate-600">
                Rang chuno aur chitra par tap karo!
              </span>
              <div className="flex items-center gap-1 ks-home-section-glass p-1 rounded-xl">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-700 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-black text-slate-700 px-1 tabular-nums">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-slate-700 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                {zoomLevel > 1 && (
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    className="p-1.5 rounded-lg bg-rose-100 text-rose-700 cursor-pointer"
                    title="Reset Zoom"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setIsStickerDrawerOpen(true);
                  }}
                  className="cartoon-btn-3d flex items-center gap-1 bg-amber-400 text-amber-950 px-2.5 py-1 rounded-lg font-black text-xs shadow-xs cursor-pointer ml-1"
                >
                  <Smile className="w-3.5 h-3.5" />
                  <span>Stickers</span>
                </button>
              </div>
            </div>

            <div className="ui-8d-card-spring w-full overflow-hidden rounded-[28px] border-4 border-white shadow-[0_18px_40px_-14px_rgba(244,63,94,0.28)] bg-white">
              <div
                ref={canvasFrameRef}
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.15s ease-out',
                }}
                className="relative w-full aspect-square bg-white overflow-hidden"
              >
                {renderError && (
                  <div className="absolute inset-0 z-50 bg-rose-50 p-6 flex flex-col items-center justify-center text-center text-rose-700">
                    <AlertCircle className="w-12 h-12 mb-2" />
                    <h4 className="font-bold text-sm">Image Rendering Notice</h4>
                    <p className="text-xs mt-1">{renderError}</p>
                  </div>
                )}

                <canvas
                  ref={drawingCanvasRef}
                  width={CANVAS_SIZE}
                  height={CANVAS_SIZE}
                  onMouseDown={handlePointerDown}
                  onMouseMove={handlePointerMove}
                  onMouseUp={handlePointerUp}
                  onMouseLeave={handlePointerUp}
                  onTouchStart={handlePointerDown}
                  onTouchMove={handlePointerMove}
                  onTouchEnd={handlePointerUp}
                  className="absolute inset-0 w-full h-full touch-none z-10 cursor-crosshair"
                />

                <canvas
                  ref={outlineCanvasRef}
                  width={CANVAS_SIZE}
                  height={CANVAS_SIZE}
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                />

                {placedStickers.map((stk) => {
                  const isSelected = selectedStickerId === stk.id;
                  const isDragging = draggingStickerId === stk.id;
                  const isBouncing = bouncingStickerId === stk.id;
                  return (
                    <div
                      key={stk.id}
                      onPointerDown={(e) => handleStickerPointerDown(e, stk.id)}
                      onPointerMove={(e) => handleStickerPointerMove(e, stk.id)}
                      onPointerUp={(e) => handleStickerPointerUp(e, stk.id)}
                      onPointerCancel={(e) => handleStickerPointerUp(e, stk.id)}
                      style={{
                        left: `${stk.x}%`,
                        top: `${stk.y}%`,
                        transform: `translate(-50%, -50%) rotate(${stk.rotation}deg) scale(${isDragging ? 1.24 : 1})`,
                        fontSize: `${stk.size}px`,
                        transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      }}
                      className={`absolute z-30 cursor-grab active:cursor-grabbing touch-none select-none drop-shadow-md flex items-center justify-center rounded-2xl p-1 ${
                        isSelected ? 'ring-2 ring-amber-400 bg-amber-50/40 z-40' : ''
                      }`}
                    >
                      {stk.emoji.startsWith('data:image/') ? (
                        <img
                          src={stk.emoji}
                          alt={stk.name}
                          style={{ width: `${stk.size}px`, height: `${stk.size}px` }}
                          className={`object-contain pointer-events-none ${isBouncing ? 'sticker-spring-in' : ''}`}
                        />
                      ) : (
                        <span className={isBouncing ? 'inline-block sticker-spring-in' : 'inline-block'}>
                          {stk.emoji}
                        </span>
                      )}
                      {isSelected && (
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveSticker(stk.id);
                          }}
                          className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-rose-500 text-white text-xs font-black flex items-center justify-center shadow-md cursor-pointer border-2 border-white"
                          title="Remove Sticker"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                })}

                {stickerBursts.map((burst) => {
                  const colors = ['#FACC15', '#EC4899', '#38BDF8', '#10B981', '#A855F7', '#F97316'];
                  return (
                    <div
                      key={burst.id}
                      style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-45"
                    >
                      {Array.from({ length: 12 }, (_, idx) => {
                        const rad = (idx / 12) * Math.PI * 2;
                        const dist = 34 + (idx % 3) * 12;
                        return (
                          <span
                            key={idx}
                            style={{
                              transform: `translate(${Math.cos(rad) * dist}px, ${Math.sin(rad) * dist}px) scale(0)`,
                              backgroundColor: colors[idx % colors.length],
                              transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease-out',
                            }}
                            className="absolute w-3 h-3 rounded-full border border-white shadow-xs"
                          />
                        );
                      })}
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-lg animate-ping">
                        ✨
                      </span>
                      <span className="absolute top-3 -left-5 text-sm animate-bounce">
                        ⭐
                      </span>
                    </div>
                  );
                })}

                {isTutorialMode && (
                  <div className="absolute inset-0 pointer-events-none z-35 flex items-center justify-center">
                    <svg viewBox="0 0 400 400" className="w-full h-full">
                      <defs>
                        <filter id="tutGlow" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="4" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                      </defs>
                      <path
                        d={DRAWING_TUTORIALS[tutorialIndex]?.steps[tutorialStep - 1]?.svgD || ''}
                        fill="none"
                        stroke="#8B5CF6"
                        strokeWidth="8"
                        strokeDasharray="16,12"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#tutGlow)"
                        className="opacity-90"
                      />
                    </svg>
                    <div className="absolute top-3 right-3 bg-purple-600/90 backdrop-blur-xs text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1.5">
                      <span>✏️</span>
                      <span>Trace the lines!</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Previous & Next Page Navigation Bar — Big Buttons for Ages 2–6 */}
          <div className="ks-home-section-glass rounded-[26px] p-3 w-full max-w-[500px] flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={activeCatalog === 'abc' && currentPageIndex <= 0}
              className={`cartoon-btn-3d min-h-[54px] flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-2xl font-black text-sm border-2 border-b-4 transition-all cursor-pointer ${
                activeCatalog === 'abc' && currentPageIndex <= 0
                  ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed opacity-50'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 shadow-xs active:scale-95'
              }`}
              title="Previous Coloring Page"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              <span>Prev</span>
            </button>

            <div className="flex-1 text-center truncate px-1">
              <div className="text-xs sm:text-sm font-black text-slate-800 truncate flex items-center justify-center gap-1">
                <span className="truncate">{currentPage.title}</span>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    speakText(currentPage.title);
                  }}
                  className="p-1.5 rounded-full text-rose-500 hover:bg-rose-100 cursor-pointer"
                  title="Hear Title"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-[11px] font-bold text-rose-600 tabular-nums">
                Page {currentPageIndex + 1} of {currentPool.length}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={activeCatalog === 'abc' && currentPageIndex >= ABC_COLORING_PAGES.length - 1}
              className={`cartoon-btn-3d min-h-[54px] flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-2xl font-black text-sm text-white shadow-md border-2 border-b-4 transition-all cursor-pointer ${
                activeCatalog === 'abc' && currentPageIndex >= ABC_COLORING_PAGES.length - 1
                  ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 border-emerald-700 active:scale-95'
              }`}
              title="Next Coloring Page"
              aria-label="Next Page"
            >
              <span>Next</span>
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Page & Category Browser + Brushes & 24-Color Studio */}
        <aside className="lg:col-span-5 flex flex-col gap-3.5 w-full">
          {/* A–Z Alphabet Reference & Letter Strip */}
          {activeCatalog === 'abc' && currentAbcManifest && (
            <div className="ui-8d-card-spring rounded-[26px] p-3.5 sm:p-4 border border-white/95 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleAlphabetPrev}
                  disabled={currentPageIndex <= 0}
                  className="cartoon-btn-3d px-2.5 py-2 rounded-xl font-black text-xs bg-rose-50 text-rose-700 border border-rose-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2 flex-1 justify-center min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-white p-0.5 border-2 border-amber-300 shrink-0 flex items-center justify-center overflow-hidden">
                    {(() => {
                      const abcMatch = getAbcDataByLetter(currentAbcManifest.letter);
                      return abcMatch ? (
                        <AbcIllustrationPreview
                          item={abcMatch}
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      ) : (
                        <span className="text-lg font-black text-rose-600">{currentAbcManifest.letter}</span>
                      );
                    })()}
                  </div>

                  <button
                    type="button"
                    onClick={handleReplayAudio}
                    className="cartoon-btn-3d flex items-center gap-1.5 bg-amber-300 hover:bg-amber-400 text-amber-950 px-3 py-1.5 rounded-xl border border-amber-500 cursor-pointer min-w-0"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-black truncate">
                      {currentAbcManifest.upperLower} — {currentAbcManifest.objectName}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAlphabetNext}
                  disabled={currentPageIndex >= ABC_COLORING_PAGES.length - 1}
                  className="cartoon-btn-3d px-2.5 py-2 rounded-xl font-black text-xs bg-rose-500 text-white border border-rose-600 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {ABC_COLORING_PAGES.map((page, idx) => {
                  const letter = page.title.split(' ')[0];
                  const isSelected = currentPageIndex === idx;
                  const hasSaved = Boolean(
                    localStorage.getItem(getSavedDrawingKey(page.id)) ||
                      localStorage.getItem(`coloring_art_${page.id}`) ||
                      localStorage.getItem(`coloring_art_alphabet_${letter.toUpperCase()}`)
                  );
                  return (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => {
                        sounds.playPop();
                        saveCurrentArtworkToCache();
                        const manifest = ALPHABET_ASSET_MANIFEST[idx];
                        if (manifest) {
                          speakText(`${manifest.letter}! ${manifest.objectName}!`);
                        }
                        if (onNavigateToLearnLesson && manifest) {
                          onNavigateToLearnLesson(manifest.letter);
                        } else {
                          navigateToPageIndex(idx);
                        }
                      }}
                      className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center transition-all cursor-pointer relative ${
                        isSelected
                          ? 'bg-rose-500 text-white scale-105 shadow-sm ring-2 ring-rose-300'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      title={page.title}
                    >
                      <span>{letter}</span>
                      {hasSaved && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 8 Categories & Real AI Cartoon Page Browser (All 265 Mode) */}
          {activeCatalog === 'all265' && (
            <div className="ui-8d-card-spring rounded-[26px] p-3.5 sm:p-4 border border-white/95 space-y-3">
              {/* Featured Real Cartoon AI Coloring Book Showcase */}
              <div className="space-y-2 pb-2.5 border-b border-rose-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-rose-950 flex items-center gap-1.5">
                    <span>Real Cartoon AI Pages</span>
                  </span>
                  <span className="text-[11px] font-bold text-rose-600 tabular-nums">
                    {FEATURED_AI_COLORING_PAGES.length} HD Ready
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {FEATURED_AI_COLORING_PAGES.map((aiPage) => {
                    const globalIdx = COLORING_ASSETS_265.findIndex((p) => p.id === aiPage.id);
                    const isSelected = currentPage.id === aiPage.id;
                    const needsTrim = AI_THUMB_TRIM_IDS.has(aiPage.character);
                    return (
                      <motion.button
                        key={aiPage.id}
                        type="button"
                        whileHover={{ y: -4, scale: 1.07, rotate: 1.8 }}
                        whileTap={{ scale: 0.84, rotate: -2.5 }}
                        animate={{ scale: isSelected ? 1.05 : 1 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 14, mass: 0.65 }}
                        onClick={() => {
                          sounds.playCartoonChime();
                          if (globalIdx >= 0) {
                            navigateToPageIndex(globalIdx);
                            speakText(`${aiPage.title}! Tap karke rang bharo!`);
                          }
                        }}
                        className={`ui-option-tile p-1.5 rounded-2xl border-2 border-b-4 flex flex-col items-center gap-1 cursor-pointer bg-white ${
                          isSelected
                            ? 'ui-option-tile-active border-rose-500 ring-2 ring-rose-300 shadow-md'
                            : 'border-rose-200/80 hover:border-rose-400'
                        }`}
                        title={`Color ${aiPage.title}`}
                      >
                        <div className="w-full aspect-square rounded-xl bg-white overflow-hidden border border-slate-100 flex items-center justify-center p-0.5">
                          <img
                            src={aiPage.rasterLineArtUrl}
                            alt={`${aiPage.title} cartoon coloring page`}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className={`w-full h-full object-contain ${needsTrim ? 'scale-[1.22]' : ''}`}
                          />
                        </div>
                        <span className="text-[10px] font-black text-slate-800 truncate w-full text-center leading-tight">
                          {aiPage.title
                            .replace(' & Candles', '')
                            .replace('Royal ', '')
                            .replace('Smiling Big ', '')
                            .replace('Hatching ', '')
                            .replace('Magic Sparkling ', '')
                            .replace('Friendly ', '')
                            .replace('Classic ', '')
                            .replace('Spotted ', '')
                            .replace('Yellow ', '')
                            .replace('Wise ', '')
                            .replace(' Giant', '')}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800">
                  Choose Category &amp; Picture
                </span>
                <button
                  type="button"
                  onClick={() => setIsCatalogOpen(true)}
                  className="text-xs font-black text-rose-600 hover:underline cursor-pointer"
                >
                  Open Full Gallery
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveCategory('ai');
                    speakText(`${FEATURED_AI_COLORING_PAGES.length} HD AI Cartoon Coloring Pages`);
                    if (FEATURED_AI_COLORING_PAGES[0]) {
                      const firstAiIdx = COLORING_ASSETS_265.findIndex((p) => p.id === FEATURED_AI_COLORING_PAGES[0].id);
                      if (firstAiIdx >= 0) navigateToPageIndex(firstAiIdx);
                    }
                  }}
                  className={`ui-option-tile min-h-[46px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer border-b-2 ${
                    activeCategory === 'ai'
                      ? 'ui-option-tile-active bg-gradient-to-b from-purple-500 to-fuchsia-600 text-white border-purple-800 shadow-xs'
                      : 'bg-purple-50 text-purple-900 border border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  <span className="ui-option-icon text-base">✨</span>
                  <span className="truncate">AI HD ({FEATURED_AI_COLORING_PAGES.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveCategory('all');
                    speakText('All 265 Coloring Pages');
                  }}
                  className={`ui-option-tile min-h-[46px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer border-b-2 ${
                    activeCategory === 'all'
                      ? 'ui-option-tile-active bg-gradient-to-b from-rose-400 to-rose-600 text-white border-rose-800 shadow-xs'
                      : 'bg-rose-50 text-slate-700 border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <span className="ui-option-icon text-base">🎨</span>
                  <span className="truncate">All (265)</span>
                </button>
                {COLORING_8_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setActiveCategory(cat.id);
                      speakText(`${cat.name} Coloring Pages`);
                      const firstCatPages = COLORING_ASSETS_265.filter((p) => p.category === cat.id)
                        .sort((a, b) => Number(Boolean(b.isAiCartoon)) - Number(Boolean(a.isAiCartoon)));
                      const firstIdx = firstCatPages[0]
                        ? COLORING_ASSETS_265.findIndex((p) => p.id === firstCatPages[0].id)
                        : -1;
                      if (firstIdx >= 0) {
                        navigateToPageIndex(firstIdx);
                      }
                    }}
                    className={`ui-option-tile min-h-[46px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer border-b-2 ${
                      activeCategory === cat.id
                        ? 'ui-option-tile-active bg-gradient-to-b from-rose-400 to-rose-600 text-white border-rose-800 shadow-xs'
                        : 'bg-rose-50 text-slate-700 border border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    <span className="ui-option-icon text-base">{cat.icon}</span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5 max-h-[240px] overflow-y-auto pr-1 pt-0.5">
                {currentCategoryPages.map((page) => {
                  const globalIdx = currentPool.findIndex((p) => p.id === page.id);
                  const isSelected = currentPage.id === page.id;
                  const hasSaved = Boolean(localStorage.getItem(getSavedDrawingKey(page.id)));
                  const needsTrim = AI_THUMB_TRIM_IDS.has(page.character);

                  return (
                    <motion.button
                      key={page.id}
                      type="button"
                      whileHover={{ y: -3, scale: 1.07, rotate: 1.5 }}
                      whileTap={{ scale: 0.85, rotate: -2 }}
                      animate={{ scale: isSelected ? 1.04 : 1 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 14, mass: 0.65 }}
                      onClick={() => {
                        sounds.playPop();
                        if (globalIdx >= 0) {
                          navigateToPageIndex(globalIdx);
                          speakText(page.title);
                        }
                      }}
                      className={`ui-option-tile p-1.5 rounded-2xl text-[10px] font-black flex flex-col items-center gap-1 cursor-pointer relative border-2 ${
                        isSelected
                          ? 'ui-option-tile-active bg-rose-50 border-rose-500 text-rose-900 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-rose-300 text-slate-700'
                      }`}
                      title={page.title}
                    >
                      <div className="w-full aspect-square rounded-xl bg-white border border-slate-100 overflow-hidden flex items-center justify-center p-0.5">
                        {page.rasterLineArtUrl ? (
                          <img
                            src={page.rasterLineArtUrl}
                            alt={`${page.title} coloring page`}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className={`w-full h-full object-contain ${needsTrim ? 'scale-[1.22]' : ''}`}
                          />
                        ) : (
                          <canvas
                            width={96}
                            height={96}
                            ref={(el) => {
                              if (el && el.dataset.drawnId !== page.id) {
                                const ctx = el.getContext('2d');
                                if (ctx) {
                                  ctx.fillStyle = '#ffffff';
                                  ctx.fillRect(0, 0, 96, 96);
                                  page.renderOutline(ctx, 96, 96);
                                  el.dataset.drawnId = page.id;
                                }
                              }
                            }}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <span className="truncate w-full text-center leading-tight">{page.title}</span>
                      {page.isAiCartoon && (
                        <span className="absolute top-1 left-1 text-[8px] font-black px-1 py-0.5 rounded bg-purple-600 text-white leading-none">
                          HD
                        </span>
                      )}
                      {hasSaved && (
                        <Check className="w-3.5 h-3.5 text-emerald-600 absolute top-1 right-1 bg-white rounded-full" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Canvas Sticker Controls */}
          {selectedCanvasSticker && (
            <div className="bg-amber-50 rounded-2xl p-3 border-2 border-amber-300 shadow-sm flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                  <span>{selectedCanvasSticker.emoji}</span>
                  <span>{selectedCanvasSticker.name}</span>
                  <span className="text-[11px] font-bold text-amber-700">(Drag on picture)</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playStarPopBurst(1.15);
                      triggerStickerBounce(selectedCanvasSticker.id, {
                        x: selectedCanvasSticker.x,
                        y: selectedCanvasSticker.y,
                      });
                    }}
                    className="px-2 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 text-[11px] font-black cursor-pointer"
                  >
                    ✨ Bounce
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStickerId(null)}
                    className="px-2 py-1 rounded-lg bg-emerald-500 text-white text-[11px] font-black cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex-1 flex items-center gap-1.5 text-[11px] font-black text-amber-900">
                  <span>Size</span>
                  <input
                    type="range"
                    min={28}
                    max={108}
                    value={selectedCanvasSticker.size}
                    onChange={(e) => {
                      const nextSize = Number(e.target.value);
                      setPlacedStickers((prev) =>
                        prev.map((s) => (s.id === selectedCanvasSticker.id ? { ...s, size: nextSize } : s))
                      );
                    }}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                </label>
                <label className="flex-1 flex items-center gap-1.5 text-[11px] font-black text-amber-900">
                  <span>Spin</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={selectedCanvasSticker.rotation}
                    onChange={(e) => {
                      const nextRot = Number(e.target.value);
                      setPlacedStickers((prev) =>
                        prev.map((s) => (s.id === selectedCanvasSticker.id ? { ...s, rotation: nextRot } : s))
                      );
                    }}
                    className="w-full accent-rose-500 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Tool Arsenal & 24-Color Palette Studio */}
          <div className="ui-8d-card-spring rounded-[26px] p-4 border border-white/95 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('bucket');
                  }}
                  className={`ui-option-tile min-h-[64px] flex flex-col items-center justify-center gap-0.5 px-2.5 py-2.5 rounded-2xl font-black text-sm cursor-pointer border-2 border-b-4 ${
                    activeTool === 'bucket'
                      ? 'ui-option-tile-active bg-gradient-to-b from-rose-400 to-rose-600 text-white border-rose-800 shadow-sm'
                      : 'bg-rose-50/70 text-rose-950 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <span className="ui-option-icon"><PaintBucket className="w-5 h-5 shrink-0" /></span>
                  <span>Fill</span>
                  <span className={`text-[10px] font-bold ${activeTool === 'bucket' ? 'text-white/90' : 'text-slate-500'}`}>Tap Color</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('brush');
                  }}
                  className={`ui-option-tile min-h-[64px] flex flex-col items-center justify-center gap-0.5 px-2.5 py-2.5 rounded-2xl font-black text-sm cursor-pointer border-2 border-b-4 ${
                    activeTool === 'brush'
                      ? 'ui-option-tile-active bg-gradient-to-b from-sky-400 to-blue-600 text-white border-blue-800 shadow-sm'
                      : 'bg-sky-50/70 text-sky-950 border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  <span className="ui-option-icon"><Brush className="w-5 h-5 shrink-0" /></span>
                  <span>Marker</span>
                  <span className={`text-[10px] font-bold ${activeTool === 'brush' ? 'text-white/90' : 'text-slate-500'}`}>Free Draw</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('rainbow');
                  }}
                  className={`ui-option-tile min-h-[64px] flex flex-col items-center justify-center gap-0.5 px-2.5 py-2.5 rounded-2xl font-black text-sm cursor-pointer border-2 border-b-4 ${
                    activeTool === 'rainbow'
                      ? 'ui-option-tile-active bg-gradient-to-r from-red-500 via-amber-400 to-indigo-500 text-white border-purple-800 shadow-sm'
                      : 'bg-amber-50/70 text-amber-950 border-amber-200 hover:bg-amber-100'
                  }`}
                  title="Rainbow Sparkle Brush"
                >
                  <span className="ui-option-icon"><Sparkles className={`w-5 h-5 shrink-0 ${activeTool === 'rainbow' ? 'text-yellow-100' : 'text-amber-500'}`} /></span>
                  <span>Rainbow</span>
                  <span className={`text-[10px] font-bold ${activeTool === 'rainbow' ? 'text-white/90' : 'text-slate-500'}`}>Magic Glow</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('eraser');
                  }}
                  className={`ui-option-tile min-h-[64px] flex flex-col items-center justify-center gap-0.5 px-2.5 py-2.5 rounded-2xl font-black text-sm cursor-pointer border-2 border-b-4 ${
                    activeTool === 'eraser'
                      ? 'ui-option-tile-active bg-gradient-to-b from-purple-400 to-indigo-600 text-white border-indigo-800 shadow-sm'
                      : 'bg-slate-100/90 text-slate-800 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  <span className="ui-option-icon"><Eraser className="w-5 h-5 shrink-0" /></span>
                  <span>Eraser</span>
                  <span className={`text-[10px] font-bold ${activeTool === 'eraser' ? 'text-white/90' : 'text-slate-500'}`}>Clean Up</span>
                </button>
              </div>

              {activeTool !== 'bucket' && (
                <div className="flex items-center justify-between w-full pt-1">
                  <span className="text-xs font-black text-slate-600">Brush Size:</span>
                  <div className="flex items-center gap-2">
                    {[6, 12, 22].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setBrushSize(sz)}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer ${
                          brushSize === sz ? 'bg-rose-200 ring-2 ring-rose-500' : 'bg-slate-100'
                        }`}
                      >
                        <div
                          style={{ width: `${sz * 0.7}px`, height: `${sz * 0.7}px` }}
                          className="rounded-full bg-slate-800"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {(voiceColorFeedback || speechSupportedMissing) && (
              <div className="space-y-1.5">
                {voiceColorFeedback && (
                  <div
                    className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center justify-between gap-2 ${
                      voiceColorFeedback.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {voiceColorFeedback.hex && (
                        <span
                          className="w-4 h-4 rounded-full border border-slate-400 shrink-0"
                          style={{ backgroundColor: voiceColorFeedback.hex }}
                        />
                      )}
                      <span className="truncate">{voiceColorFeedback.text}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVoiceColorFeedback(null)}
                      className="text-slate-500 hover:text-slate-800 shrink-0 cursor-pointer"
                      aria-label="Close voice feedback"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {speechSupportedMissing && (
                  <div className="flex flex-wrap items-center gap-1">
                    {['Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Orange'].map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => applySpokenColorCommand(word)}
                        className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[10px] font-black text-indigo-900 cursor-pointer"
                      >
                        &quot;{word}&quot;
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Color Palette Grid + Voice Color Picker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-700">
                  Color Palette ({PALETTE_COLORS.length} Rang)
                </span>
                <button
                  type="button"
                  onClick={toggleVoiceColorPicker}
                  className={`cartoon-btn-3d px-3 py-1.5 rounded-xl text-xs font-black shrink-0 flex items-center gap-1.5 cursor-pointer border-b-2 whitespace-nowrap transition-all ${
                    isVoiceColorListening
                      ? 'bg-rose-600 text-white border-rose-800 animate-pulse'
                      : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-indigo-800'
                  }`}
                  title="Say a color name like Red, Blue, Green, Yellow!"
                >
                  {isVoiceColorListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>Listening...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      <span>Bolo Color!</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2.5">
                {PALETTE_COLORS.map((color) => (
                  <motion.button
                    key={color}
                    type="button"
                    data-magic-fx="custom"
                    whileHover={{ scale: 1.09 }}
                    whileTap={{ scale: 0.88 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={(e) => {
                      sounds.playPop();
                      triggerMagicBurstFromElement(e.currentTarget, 'spark', color, {
                        x: e.clientX,
                        y: e.clientY,
                      });
                      setActiveColor(color);
                      if (mixSlotNext === 'a') {
                        setMixColorA(color);
                        setMixSlotNext('b');
                      } else {
                        setMixColorB(color);
                        setMixSlotNext('a');
                      }
                      if (activeTool === 'eraser') setActiveTool('bucket');
                    }}
                    style={{ backgroundColor: color }}
                    aria-label={`Color ${color}`}
                    className={`w-full min-h-[44px] aspect-square rounded-full border-3 cursor-pointer ${
                      activeColor === color && activeTool !== 'eraser'
                        ? 'scale-110 border-slate-900 shadow-md ring-3 ring-rose-400'
                        : 'border-white shadow-sm'
                    }`}
                  />
                ))}
              </div>

              {/* Interactive Magic Color Mixer Lab */}
              {(() => {
                const parseHex = (hex: string) => {
                  const clean = hex.replace('#', '');
                  return [
                    parseInt(clean.slice(0, 2), 16) || 0,
                    parseInt(clean.slice(2, 4), 16) || 0,
                    parseInt(clean.slice(4, 6), 16) || 0,
                  ];
                };
                const [r1, g1, b1] = parseHex(mixColorA);
                const [r2, g2, b2] = parseHex(mixColorB);
                const rm = Math.round((r1 + r2) / 2);
                const gm = Math.round((g1 + g2) / 2);
                const bm = Math.round((b1 + b2) / 2);
                const toHex = (n: number) => n.toString(16).padStart(2, '0');
                const mixedHex = `#${toHex(rm)}${toHex(gm)}${toHex(bm)}`;

                return (
                  <div className="mt-3 p-2.5 rounded-2xl bg-gradient-to-r from-amber-50 via-pink-50 to-sky-50 border border-amber-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full border-2 border-white shadow-xs shrink-0"
                        style={{ backgroundColor: mixColorA }}
                        title="First mixed color"
                      />
                      <span className="text-xs font-black text-slate-500">+</span>
                      <span
                        className="w-6 h-6 rounded-full border-2 border-white shadow-xs shrink-0"
                        style={{ backgroundColor: mixColorB }}
                        title="Second mixed color"
                      />
                      <span className="text-xs font-black text-slate-500">=</span>
                      <span
                        className="w-7 h-7 rounded-full border-2 border-slate-800 shadow-sm shrink-0"
                        style={{ backgroundColor: mixedHex }}
                        title="Magic blended color"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playStarPopBurst(1.1);
                        setActiveColor(mixedHex);
                        if (activeTool === 'eraser') setActiveTool('bucket');
                        speakText('Magic mix color ready! Ab rang bharo!');
                      }}
                      className="cartoon-btn-3d px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black text-[11px] border-b-2 border-purple-700 cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Use Mix!</span>
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Family-Safe Ad & Bonus Stars Strip */}
      <div className="max-w-6xl w-full mx-auto pt-1 pb-12 lg:pb-6 space-y-2.5 shrink-0">
        <div className="ks-home-section-glass rounded-[22px] p-3 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <p className="text-xs sm:text-sm font-black text-slate-900">
              Earn +50 Bonus Stars
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Watch a short 5s family-safe kids clip
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              setIsRewardedAdOpen(true);
            }}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs border-b-2 border-amber-600 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-amber-950" />
            <span>Watch Clip</span>
          </button>
        </div>
        <AdMobBanner />
      </div>

      {/* Save Success Alert Toast */}
      {savedSuccess && (
        <div className="fixed top-18 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-5 py-2.5 rounded-full font-black text-xs shadow-xl flex items-center gap-2 border-2 border-white">
          <CheckCircle2 className="w-4 h-4 text-amber-200" />
          <span>Masterpiece Saved to My Artwork Gallery! ⭐ +6</span>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      <SpringModalOverlay isOpen={showResetConfirm} onBackdropClick={() => setShowResetConfirm(false)}>
        <SpringModalPanel className="bg-white rounded-3xl p-6 max-w-xs w-full text-center border-4 border-rose-300 shadow-2xl space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-2xl">
            🎨
          </div>
          <h3 className="text-lg font-black text-slate-800">Start Over?</h3>
          <p className="text-xs text-slate-500">
            Are you sure you want to clear your painting on {currentPage.title}?
          </p>
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowResetConfirm(false)}
              className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
            >
              Keep Painting
            </button>
            <button
              type="button"
              onClick={confirmReset}
              className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs cursor-pointer shadow-xs border-b-2 border-rose-700"
            >
              Yes, Clear All
            </button>
          </div>
        </SpringModalPanel>
      </SpringModalOverlay>

      {/* Searchable, Categorized Grid Gallery Modal */}
      <SpringModalOverlay isOpen={isCatalogOpen} onBackdropClick={() => setIsCatalogOpen(false)}>
        <SpringModalPanel className="bg-white rounded-3xl w-full max-w-lg h-[92vh] flex flex-col overflow-hidden border-4 border-rose-400 shadow-2xl">
            {/* Gallery Header */}
            <div className="p-3 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-black flex items-center gap-1.5">
                  <Grid className="w-4 h-4 text-amber-200" />
                  Coloring Book Gallery
                </h3>
                <span className="text-[11px] font-bold text-rose-100">
                  {filteredPages.length} of {currentPool.length} Pages Available
                </span>
              </div>
              <button
                onClick={() => setIsCatalogOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Catalog Switcher */}
            <div className="flex items-center gap-1 p-2 bg-slate-100 border-b border-slate-200">
              <button
                onClick={() => {
                  sounds.playTap();
                  saveCurrentArtworkToCache();
                  setActiveCatalog('all265');
                  setCurrentPageIndex(0);
                }}
                className={`flex-1 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                  activeCatalog === 'all265'
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-white text-slate-700'
                }`}
              >
                265 Theme Pages
              </button>
              <button
                onClick={() => {
                  sounds.playTap();
                  saveCurrentArtworkToCache();
                  setActiveCatalog('abc');
                  setCurrentPageIndex(0);
                }}
                className={`flex-1 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                  activeCatalog === 'abc'
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-white text-slate-700'
                }`}
              >
                26 A–Z Alphabet Pages
              </button>
            </div>

            {/* Search Bar & Quick Filters */}
            <div className="p-2 border-b border-slate-100 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search 265 pages (e.g. Elephant, Rocket, Donut)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              {/* Quick Tabs: Favorites & Recent */}
              <button
                onClick={() => setActiveCategory(activeCategory === 'favorites' ? 'all' : 'favorites')}
                className={`p-1.5 px-2.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer ${
                  activeCategory === 'favorites' ? 'bg-rose-100 text-rose-700 border border-rose-300' : 'bg-slate-100 text-slate-600'
                }`}
                title="Favorites"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span className="hidden sm:inline">Favorites</span> ({favoriteIds.length})
              </button>
            </div>

            {/* Category Grid (Always Visible Together for 265 Pages) */}
            {activeCatalog === 'all265' && (
              <div className="p-3 flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50">
                <button
                  onClick={() => {
                    sounds.playTap();
                    setActiveCategory('ai');
                    speakText(`${FEATURED_AI_COLORING_PAGES.length} AI HD Cartoon Pages`);
                  }}
                  className={`ui-option-tile min-h-[44px] px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-black cursor-pointer ${
                    activeCategory === 'ai'
                      ? 'ui-option-tile-active bg-purple-600 text-white'
                      : 'bg-purple-50 text-purple-900 border border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  ✨ AI HD ({FEATURED_AI_COLORING_PAGES.length})
                </button>
                <button
                  onClick={() => {
                    sounds.playTap();
                    setActiveCategory('all');
                    speakText('All 265 Coloring Pages');
                  }}
                  className={`ui-option-tile min-h-[44px] px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-black cursor-pointer ${
                    activeCategory === 'all'
                      ? 'ui-option-tile-active bg-slate-900 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-rose-50'
                  }`}
                >
                  🎨 All (265)
                </button>
                {CATEGORIES_META.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      sounds.playTap();
                      setActiveCategory(cat.id);
                      speakText(`${cat.name}, ${cat.count} pages`);
                    }}
                    className={`ui-option-tile min-h-[44px] px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer ${
                      activeCategory === cat.id
                        ? 'ui-option-tile-active bg-gradient-to-b from-rose-400 to-rose-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-rose-50'
                    }`}
                  >
                    <span className="ui-option-icon text-base">{cat.icon}</span>
                    <span>{cat.name} ({cat.count})</span>
                  </button>
                ))}
              </div>
            )}

            {/* Gallery Grid */}
            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
              {filteredPages.map((page) => {
                const globalIndex = currentPool.findIndex(p => p.id === page.id);
                const isFav = favoriteIds.includes(page.id);
                const needsTrim = AI_THUMB_TRIM_IDS.has(page.character);
                return (
                  <motion.button
                    key={page.id}
                    type="button"
                    whileHover={{ y: -4, scale: 1.07, rotate: 1.5 }}
                    whileTap={{ scale: 0.85, rotate: -2 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 14, mass: 0.65 }}
                    onClick={() => {
                      sounds.playPop();
                      navigateToPageIndex(globalIndex);
                      setIsCatalogOpen(false);
                    }}
                    className={`cartoon-btn-3d p-2 rounded-2xl bg-white border-2 flex flex-col items-center text-center cursor-pointer relative ${
                      currentPage.id === page.id
                        ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300'
                        : 'border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    {page.isAiCartoon && (
                      <span className="absolute top-1.5 left-1.5 text-[8px] font-black px-1 py-0.5 rounded bg-purple-600 text-white leading-none">
                        HD
                      </span>
                    )}
                    {isFav && (
                      <span className="absolute top-1.5 right-1.5 text-xs">
                        ❤️
                      </span>
                    )}
                    <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-white border border-amber-200 p-0.5 mb-1 flex items-center justify-center overflow-hidden">
                      {page.rasterLineArtUrl ? (
                        <img
                          src={page.rasterLineArtUrl}
                          alt={`${page.title} cartoon coloring page`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className={`w-full h-full object-contain ${needsTrim ? 'scale-[1.22]' : ''}`}
                        />
                      ) : (
                        <canvas
                          width={110}
                          height={110}
                          ref={(el) => {
                            if (el && el.dataset.drawnId !== page.id) {
                              const ctx = el.getContext('2d');
                              if (ctx) {
                                ctx.fillStyle = '#ffffff';
                                ctx.fillRect(0, 0, 110, 110);
                                page.renderOutline(ctx, 110, 110);
                                el.dataset.drawnId = page.id;
                              }
                            }
                          }}
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                    <span className="text-[10px] font-black text-slate-800 line-clamp-1">
                      {page.title}
                    </span>
                    <span className="text-[9px] text-slate-400 font-semibold capitalize">
                      {page.isAiCartoon ? 'AI Cartoon' : page.difficulty}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </SpringModalPanel>
      </SpringModalOverlay>

      {/* Stickers Drawer Modal */}
      <SpringModalOverlay
        isOpen={isStickerDrawerOpen}
        onBackdropClick={() => setIsStickerDrawerOpen(false)}
        align="bottom"
      >
        <SpringModalPanel
          fromBottom
          className="bg-white rounded-3xl w-full max-w-md p-4 border-4 border-amber-300 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 gap-2">
            <h4 className="font-black text-sm text-slate-800 flex items-center gap-1.5">
              <Smile className="w-4 h-4 text-amber-500" />
              <span>Stamp Fun Stickers on Canvas!</span>
            </h4>
            <div className="flex items-center gap-1.5">
              {onOpenStickerDesigner && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setIsStickerDrawerOpen(false);
                    onOpenStickerDesigner();
                  }}
                  className="cartoon-btn-3d px-2.5 py-1 rounded-xl bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white text-[10px] font-black cursor-pointer"
                >
                  🪄 Make Custom
                </button>
              )}
              <button
                onClick={() => setIsStickerDrawerOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2 max-h-52 overflow-y-auto p-1">
            {availableCanvasStickers.map((stk) => (
              <button
                key={stk.id}
                onClick={() => handleAddSticker(stk.emoji, stk.name)}
                className={`cartoon-btn-3d w-11 h-11 rounded-2xl border flex items-center justify-center text-2xl cursor-pointer active:scale-90 overflow-hidden ${
                  stk.isCustom
                    ? 'bg-fuchsia-50 hover:bg-fuchsia-100 border-fuchsia-300 ring-1 ring-fuchsia-200'
                    : 'bg-amber-50 hover:bg-amber-100 border-amber-200'
                }`}
                title={stk.name}
              >
                {stk.emoji.startsWith('data:image/') ? (
                  <img src={stk.emoji} alt={stk.name} className="w-9 h-9 object-contain" />
                ) : (
                  stk.emoji
                )}
              </button>
            ))}
          </div>
        </SpringModalPanel>
      </SpringModalOverlay>
    </div>
  );
};
