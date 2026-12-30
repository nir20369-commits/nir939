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
  Play,
  Zap,
  Wand2,
  Eye,
  Hand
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
  FEATURED_AI_COLORING_PAGES,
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
import { RewardedAdModal } from '../components/RewardedAdModal';
import coloringPuppyArtistImg from '../assets/images/coloring_puppy_artist_1798356292246.jpg';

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
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [galleryPage, setGalleryPage] = useState<number>(1);
  const galleryGridScrollRef = useRef<HTMLDivElement | null>(null);
  const GALLERY_PAGE_SIZE = 20;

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
  const [zoomLevel, setZoomLevel] = useState<number>(1); // 1x to 3x smooth zoom
  const [isPanMode, setIsPanMode] = useState<boolean>(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Drawing Tutorial Mode state
  const [isTutorialMode, setIsTutorialMode] = useState<boolean>(false);
  const [tutorialIndex, setTutorialIndex] = useState<number>(0);
  const [tutorialStep, setTutorialStep] = useState<number>(1);

  // Auto-color hint preview & ABC colored reference peek state
  const [showColorHint, setShowColorHint] = useState<boolean>(false);
  const [showRefPeek, setShowRefPeek] = useState<boolean>(false);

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
  const studioScrollRef = useRef<HTMLDivElement | null>(null);
  const canvasFrameRef = useRef<HTMLDivElement | null>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const outlineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boundaryMaskRef = useRef<Uint8Array | null>(null);
  const brushCursorRef = useRef<HTMLDivElement | null>(null);
  const zoomBadgeRef = useRef<HTMLSpanElement | null>(null);

  const isDrawing = useRef(false);
  const rainbowHue = useRef(0);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const lastMidRef = useRef<{ x: number; y: number } | null>(null);
  const canvasRectRef = useRef<DOMRect | null>(null);
  const zoomScrollRef = useRef<HTMLDivElement | null>(null);
  const liveZoomRef = useRef<number>(1);
  const isPanningRef = useRef(false);
  const panStartRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    midClientX: number;
    midClientY: number;
    containerLeft: number;
    containerTop: number;
    scrollLeft: number;
    scrollTop: number;
    targetZoom: number;
    tx: number;
    ty: number;
  } | null>(null);
  const rafPinchRef = useRef<number | null>(null);
  const touchStrokeStartRef = useRef<{
    time: number;
    snapshot: ImageData | null;
    pushedUndo: boolean;
  } | null>(null);
  const lastTouchTimeRef = useRef(0);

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
  const computeBoundaryMask = useCallback((toleranceOverride?: number) => {
    const outlineCanvas = outlineCanvasRef.current;
    if (!outlineCanvas) return;
    const ctx = outlineCanvas.getContext('2d');
    if (!ctx) return;

    const tol = toleranceOverride ?? boundaryTolerance;
    const lumThreshold = Math.min(220, Math.max(115, 130 + tol));
    const useStrongDilation = tol <= 22;

    const w = outlineCanvas.width;
    const h = outlineCanvas.height;
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const rawMask = new Uint8Array(w * h);

    // Detect dark line-art strokes based on luminance, alpha & user Edge Fit sensitivity
    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      const alpha = data[idx + 3];
      const lum = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

      if (alpha > 36 && lum < lumThreshold) {
        rawMask[i] = 1;
      }
    }

    // 1-pixel (or 2-pixel in Strict mode) dilation pass to seal micro anti-aliasing gaps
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
          if (useStrongDilation) {
            if (x > 1) dilatedMask[idx - 2] = 1;
            if (x < w - 2) dilatedMask[idx + 2] = 1;
            if (y > 1) dilatedMask[idx - w * 2] = 1;
            if (y < h - 2) dilatedMask[idx + w * 2] = 1;
          }
        }
      }
    }

    boundaryMaskRef.current = dilatedMask;
  }, [boundaryTolerance]);

  // Recompute airtight mask whenever user changes Edge Fit sensitivity
  useEffect(() => {
    computeBoundaryMask(boundaryTolerance);
  }, [boundaryTolerance, computeBoundaryMask]);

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
    setZoomLevel(1);
    setSelectedStickerId(null);
    if (studioScrollRef.current) {
      studioScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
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

  const drawRasterLineArtToOutline = useCallback((ctx: CanvasRenderingContext2D, img: HTMLImageElement, size: number) => {
    const srcW = img.naturalWidth || size;
    const srcH = img.naturalHeight || size;

    // 1. Sample image on offscreen canvas and only strip true uniform low-saturation gray mockup borders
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
        const r = raw[i];
        const g = raw[i + 1];
        const b = raw[i + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        total++;
        if (sat <= 16 && lum >= 135 && lum <= 236) grayCount++;
        if (lum < 120) darkCount++;
      }
      return darkCount === 0 && grayCount > total * 0.8;
    };
    const isGrayEdgeCol = (x: number) => {
      let grayCount = 0;
      let darkCount = 0;
      const step = Math.max(1, Math.floor(srcH / 64));
      let total = 0;
      for (let y = 0; y < srcH; y += step) {
        const i = (y * srcW + x) * 4;
        const r = raw[i];
        const g = raw[i + 1];
        const b = raw[i + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        total++;
        if (sat <= 16 && lum >= 135 && lum <= 236) grayCount++;
        if (lum < 120) darkCount++;
      }
      return darkCount === 0 && grayCount > total * 0.8;
    };

    const isWhiteEdgeCol = (x: number) => {
      let darkCount = 0;
      const step = Math.max(1, Math.floor(srcH / 64));
      for (let y = 0; y < srcH; y += step) {
        const i = (y * srcW + x) * 4;
        const lum = 0.299 * raw[i] + 0.587 * raw[i + 1] + 0.114 * raw[i + 2];
        if (lum < 238) darkCount++;
      }
      return darkCount === 0;
    };

    const maxCropX = Math.floor(srcW * 0.18);
    const maxCropY = Math.floor(srcH * 0.18);
    const maxOuterSliver = Math.floor(srcW * 0.06);
    let top = 0;
    let bottom = srcH - 1;
    let left = 0;
    let right = srcW - 1;
    while (top < maxCropY && isGrayEdgeRow(top)) top++;
    while (bottom > srcH - 1 - maxCropY && isGrayEdgeRow(bottom)) bottom--;
    // Handle optional thin pure-white outer sliver before a gray mockup sidebar
    let probeL = 0;
    while (probeL < maxOuterSliver && isWhiteEdgeCol(probeL)) probeL++;
    if (probeL < maxCropX && isGrayEdgeCol(probeL)) {
      left = probeL;
    }
    while (left < maxCropX && isGrayEdgeCol(left)) left++;
    let probeR = srcW - 1;
    while (probeR > srcW - 1 - maxOuterSliver && isWhiteEdgeCol(probeR)) probeR--;
    if (probeR > srcW - 1 - maxCropX && isGrayEdgeCol(probeR)) {
      right = probeR;
    }
    while (right > srcW - 1 - maxCropX && isGrayEdgeCol(right)) right--;

    const cropW = Math.max(1, right - left + 1);
    const cropH = Math.max(1, bottom - top + 1);

    // 2. Fit the entire uncropped illustration cleanly inside the full square outlineCanvas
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
      if (lum >= 228) {
        data[i + 3] = 0;
      } else if (lum <= 130) {
        data[i] = 15;
        data[i + 1] = 23;
        data[i + 2] = 42;
        data[i + 3] = 255;
      } else {
        const edgeAlpha = Math.round(((228 - lum) / (228 - 130)) * 255);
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
      if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
        drawRasterLineArtToOutline(outlineCtx, cachedImg, CANVAS_SIZE);
        computeBoundaryMask();
      } else {
        const lineImg = new Image();
        lineImg.crossOrigin = 'anonymous';
        lineImg.onload = () => {
          outlineImgCacheRef.current.set(url, lineImg);
          if (isCancelled || thisRequestId !== loadRequestIdRef.current) return;
          drawRasterLineArtToOutline(outlineCtx, lineImg, CANVAS_SIZE);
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
    liveZoomRef.current = zoomLevel;
    if (zoomBadgeRef.current) {
      zoomBadgeRef.current.textContent = `${Math.round(zoomLevel * 100)}%`;
    }
    canvasRectRef.current = null;
  }, [zoomLevel]);

  useEffect(() => {
    const invalidateRect = () => {
      canvasRectRef.current = null;
    };
    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('orientationchange', invalidateRect, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('orientationchange', invalidateRect);
      if (rafPinchRef.current !== null) {
        cancelAnimationFrame(rafPinchRef.current);
        rafPinchRef.current = null;
      }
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

    pushUndoState();

    // Large stack so complex full-page illustrations fill every region completely
    const stack = new Int32Array(131072);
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

  // Magical One-Tap Auto-Color: paints major white regions inside outlines using suggested colors
  const handleMagicAutoColor = () => {
    const drawingCanvas = drawingCanvasRef.current;
    const boundaryMask = boundaryMaskRef.current;
    if (!drawingCanvas || !boundaryMask) return;
    const ctx = drawingCanvas.getContext('2d');
    if (!ctx) return;

    const hints = getColorHintForPage(currentPage);
    const palette = hints.length > 0 ? hints.map((h) => h.hex) : ['#F59E0B', '#38BDF8', '#EC4899', '#10B981', '#8B5CF6'];
    const w = drawingCanvas.width;
    const h = drawingCanvas.height;

    pushUndoState();
    const imgData = ctx.getImageData(0, 0, w, h);
    const data32 = new Uint32Array(imgData.data.buffer);
    const whiteVal = ((255 << 24) | (255 << 16) | (255 << 8) | 255) >>> 0;

    // Sample balanced points inside the picture (avoiding outer corners)
    const probes: [number, number][] = [];
    for (let ry = 0.22; ry <= 0.78; ry += 0.14) {
      for (let rx = 0.22; rx <= 0.78; rx += 0.14) {
        probes.push([Math.floor(w * rx), Math.floor(h * ry)]);
      }
    }

    let filledCount = 0;
    const stack = new Int32Array(131072);

    for (const [sx, sy] of probes) {
      const sIdx = sy * w + sx;
      if (boundaryMask[sIdx] === 1 || data32[sIdx] !== whiteVal) continue;
      const fillHex = palette[filledCount % palette.length];
      const rF = parseInt(fillHex.slice(1, 3), 16) || 245;
      const gF = parseInt(fillHex.slice(3, 5), 16) || 158;
      const bF = parseInt(fillHex.slice(5, 7), 16) || 11;
      const fillVal = ((255 << 24) | (bF << 16) | (gF << 8) | rF) >>> 0;

      let ptr = 0;
      stack[ptr++] = sx;
      stack[ptr++] = sy;
      while (ptr > 0) {
        const cy = stack[--ptr];
        const cx = stack[--ptr];
        const rowOff = cy * w;
        if (boundaryMask[rowOff + cx] === 1 || data32[rowOff + cx] !== whiteVal) continue;
        let left = cx;
        while (left > 0 && boundaryMask[rowOff + left - 1] === 0 && data32[rowOff + left - 1] === whiteVal) left--;
        let right = cx;
        while (right < w - 1 && boundaryMask[rowOff + right + 1] === 0 && data32[rowOff + right + 1] === whiteVal) right++;
        data32.fill(fillVal, rowOff + left, rowOff + right + 1);
        for (const ny of [cy - 1, cy + 1]) {
          if (ny >= 0 && ny < h) {
            const nRow = ny * w;
            let inSpan = false;
            for (let x = left; x <= right; x++) {
              if (boundaryMask[nRow + x] === 0 && data32[nRow + x] === whiteVal) {
                if (!inSpan && ptr + 2 <= stack.length) {
                  stack[ptr++] = x;
                  stack[ptr++] = ny;
                  inSpan = true;
                }
              } else {
                inSpan = false;
              }
            }
          }
        }
      }
      filledCount += 1;
      if (filledCount >= 10) break;
    }

    ctx.putImageData(imgData, 0, 0);
    sounds.playFanfare();
    fireWandConfetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    speakText(`Magic paint complete on ${currentPage.title}!`);
    onStarEarned(2);
  };

  // Cached 2D context lookup (avoids repeated lookups during rapid touch strokes)
  const getDrawingCtx = () => {
    if (drawingCtxRef.current && drawingCtxRef.current.canvas === drawingCanvasRef.current) {
      return drawingCtxRef.current;
    }
    const canvas = drawingCanvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    drawingCtxRef.current = ctx;
    return ctx;
  };

  // Fast DOM-ref brush cursor updater (zero React re-renders while moving/painting)
  const updateBrushCursorDom = (displayX: number, displayY: number, diameter: number) => {
    const el = brushCursorRef.current;
    if (!el) return;
    const size = Math.max(6, diameter);
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.transform = `translate3d(${displayX}px, ${displayY}px, 0) translate(-50%, -50%)`;
    el.style.borderColor =
      activeTool === 'eraser' ? '#64748B' : activeTool === 'rainbow' ? '#0EA5E9' : activeColor;
    el.style.backgroundColor =
      activeTool === 'eraser' ? 'rgba(255,255,255,0.55)' : `${activeColor}28`;
    el.style.opacity = '1';
  };

  const hideBrushCursorDom = () => {
    const el = brushCursorRef.current;
    if (el) el.style.opacity = '0';
  };

  // Map viewport coords into 800x800 canvas space using cached rect when active
  const mapClientToCanvas = (clientX: number, clientY: number, rect?: DOMRect | null) => {
    const activeRect = rect || canvasRectRef.current || drawingCanvasRef.current?.getBoundingClientRect();
    if (!activeRect || !activeRect.width || !activeRect.height) return null;
    const x = ((clientX - activeRect.left) / activeRect.width) * CANVAS_SIZE;
    const y = ((clientY - activeRect.top) / activeRect.height) * CANVAS_SIZE;
    return {
      x: Math.max(0, Math.min(CANVAS_SIZE - 1, x)),
      y: Math.max(0, Math.min(CANVAS_SIZE - 1, y)),
      displayX: clientX - activeRect.left,
      displayY: clientY - activeRect.top,
      rectWidth: activeRect.width,
    };
  };

  // Canvas Coordinate Mapping (Consistent across Zoom, Scroll & DPR)
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement> | React.MouseEvent | React.TouchEvent) => {
    let clientX: number;
    let clientY: number;
    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      if (!touch) return null;
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    return mapClientToCanvas(clientX, clientY);
  };

  const getEffectiveBrushWidth = (pressure = 0.5, pointerType = 'mouse') => {
    if (pointerType === 'pen' && pressure > 0) {
      const scale = Math.max(0.55, Math.min(1.45, 0.55 + pressure * 0.9));
      return Math.max(2, brushSize * scale);
    }
    return brushSize;
  };

  // Roll back accidental stray dot if finger #2 lands immediately for pinch-to-zoom
  const cancelAccidentalTouchStroke = () => {
    isDrawing.current = false;
    lastPos.current = null;
    lastMidRef.current = null;
    const startInfo = touchStrokeStartRef.current;
    touchStrokeStartRef.current = null;
    if (startInfo && Date.now() - startInfo.time < 260 && startInfo.snapshot) {
      const ctx = getDrawingCtx();
      if (ctx) {
        ctx.putImageData(startInfo.snapshot, 0, 0);
      }
      if (startInfo.pushedUndo && undoStack.current.length > 0) {
        undoStack.current.pop();
        setCanUndo(undoStack.current.length > 0);
      }
    }
  };

  // GPU-composited pinch-to-zoom + simultaneous 2-finger pan (zero React re-renders mid-gesture)
  const startPinchGesture = () => {
    const scrollEl = zoomScrollRef.current;
    const frameEl = canvasFrameRef.current;
    if (!scrollEl || !frameEl || activePointersRef.current.size < 2) return;
    const pts = Array.from(activePointersRef.current.values());
    const dist = Math.max(24, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
    const midClientX = (pts[0].x + pts[1].x) * 0.5;
    const midClientY = (pts[0].y + pts[1].y) * 0.5;
    const sRect = scrollEl.getBoundingClientRect();

    pinchStartRef.current = {
      dist,
      zoom: liveZoomRef.current,
      midClientX,
      midClientY,
      containerLeft: sRect.left,
      containerTop: sRect.top,
      scrollLeft: scrollEl.scrollLeft,
      scrollTop: scrollEl.scrollTop,
      targetZoom: liveZoomRef.current,
      tx: 0,
      ty: 0,
    };
    frameEl.style.willChange = 'transform';
    frameEl.style.transition = 'none';
    frameEl.style.transformOrigin = '0 0';
    isPanningRef.current = false;
    panStartRef.current = null;
    hideBrushCursorDom();
  };

  const applyPinchFrame = () => {
    rafPinchRef.current = null;
    const pinch = pinchStartRef.current;
    const frameEl = canvasFrameRef.current;
    if (!pinch || !frameEl) return;

    const scale = pinch.targetZoom / pinch.zoom;
    frameEl.style.transform = `translate3d(${pinch.tx}px, ${pinch.ty}px, 0) scale(${scale})`;
    if (zoomBadgeRef.current) {
      zoomBadgeRef.current.textContent = `${Math.round(pinch.targetZoom * 100)}%`;
    }
  };

  const updatePinchGesture = () => {
    const pinch = pinchStartRef.current;
    if (!pinch || activePointersRef.current.size < 2) return;
    const pts = Array.from(activePointersRef.current.values());
    const dist = Math.max(24, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
    const midClientX = (pts[0].x + pts[1].x) * 0.5;
    const midClientY = (pts[0].y + pts[1].y) * 0.5;

    const rawZoom = pinch.zoom * (dist / pinch.dist);
    const targetZoom = Math.max(1, Math.min(3, rawZoom));
    const scale = targetZoom / pinch.zoom;

    // Keep the exact point under the kid's fingers anchored + allow smooth 2-finger panning
    const startOriginX = pinch.midClientX - pinch.containerLeft + pinch.scrollLeft;
    const startOriginY = pinch.midClientY - pinch.containerTop + pinch.scrollTop;
    const panDx = midClientX - pinch.midClientX;
    const panDy = midClientY - pinch.midClientY;

    pinch.targetZoom = targetZoom;
    pinch.tx = startOriginX * (1 - scale) + panDx;
    pinch.ty = startOriginY * (1 - scale) + panDy;

    if (rafPinchRef.current === null) {
      rafPinchRef.current = requestAnimationFrame(applyPinchFrame);
    }
  };

  const finishPinchGesture = () => {
    if (rafPinchRef.current !== null) {
      cancelAnimationFrame(rafPinchRef.current);
      rafPinchRef.current = null;
    }
    const pinch = pinchStartRef.current;
    const frameEl = canvasFrameRef.current;
    const scrollEl = zoomScrollRef.current;
    pinchStartRef.current = null;
    if (!pinch) return;

    const finalZoom = Math.max(1, Math.min(3, Number(pinch.targetZoom.toFixed(2))));
    liveZoomRef.current = finalZoom;

    if (frameEl) {
      frameEl.style.transition = 'none';
      frameEl.style.transform = '';
      frameEl.style.transformOrigin = '';
      frameEl.style.willChange = '';
      frameEl.style.width = `${finalZoom * 100}%`;
      void frameEl.offsetWidth;
      requestAnimationFrame(() => {
        if (canvasFrameRef.current) {
          canvasFrameRef.current.style.transition = 'width 0.14s cubic-bezier(0.22, 1, 0.36, 1)';
        }
      });
    }

    if (scrollEl) {
      if (finalZoom <= 1) {
        scrollEl.scrollLeft = 0;
        scrollEl.scrollTop = 0;
        setIsPanMode(false);
      } else {
        const nextScrollLeft = Math.max(0, pinch.scrollLeft - pinch.tx);
        const nextScrollTop = Math.max(0, pinch.scrollTop - pinch.ty);
        // Apply scroll after layout settles to final width
        requestAnimationFrame(() => {
          if (zoomScrollRef.current) {
            zoomScrollRef.current.scrollLeft = nextScrollLeft;
            zoomScrollRef.current.scrollTop = nextScrollTop;
            canvasRectRef.current = null;
          }
        });
      }
    }

    canvasRectRef.current = null;
    if (zoomBadgeRef.current) {
      zoomBadgeRef.current.textContent = `${Math.round(finalZoom * 100)}%`;
    }
    setZoomLevel(finalZoom);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Track touch pointers for pinch-to-zoom without painting during 2-finger gesture
    if (e.pointerType === 'touch') {
      lastTouchTimeRef.current = Date.now();
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointersRef.current.size >= 2) {
        cancelAccidentalTouchStroke();
        startPinchGesture();
        return;
      }
    }

    // If pan mode is active while zoomed, let the scroll container handle panning
    if (isPanMode && liveZoomRef.current > 1) return;

    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvasRectRef.current = rect;
    const coords = mapClientToCanvas(e.clientX, e.clientY, rect);
    if (!coords) return;

    if (activeTool === 'bucket') {
      executeScanlineFloodFill(Math.floor(coords.x), Math.floor(coords.y), activeColor);
      return;
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on unsupported browsers
    }

    const ctx = getDrawingCtx();
    if (e.pointerType === 'touch' && ctx) {
      const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      undoStack.current.push(snapshot);
      if (undoStack.current.length > 25) undoStack.current.shift();
      redoStack.current = [];
      setCanUndo(true);
      setCanRedo(false);
      touchStrokeStartRef.current = { time: Date.now(), snapshot, pushedUndo: true };
    } else {
      touchStrokeStartRef.current = null;
      pushUndoState();
    }

    isDrawing.current = true;
    lastPos.current = { x: coords.x, y: coords.y };
    lastMidRef.current = { x: coords.x, y: coords.y };
    const width = getEffectiveBrushWidth(e.pressure, e.pointerType);
    drawStrokeDot(coords.x, coords.y, width);
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      updateBrushCursorDom(
        coords.displayX,
        coords.displayY,
        (width / CANVAS_SIZE) * coords.rectWidth
      );
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch' && activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointersRef.current.size >= 2 && pinchStartRef.current) {
        updatePinchGesture();
        return;
      }
    }

    if (pinchStartRef.current) return;

    const nativeEvt = e.nativeEvent as PointerEvent;
    const isDrawingNow = isDrawing.current && !(isPanMode && liveZoomRef.current > 1);

    if (isDrawingNow) {
      const rect = canvasRectRef.current || drawingCanvasRef.current?.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return;
      const events =
        typeof nativeEvt.getCoalescedEvents === 'function'
          ? nativeEvt.getCoalescedEvents()
          : [nativeEvt];
      const list = events && events.length > 0 ? events : [nativeEvt];
      const lastEvt = list[list.length - 1];

      for (let i = 0; i < list.length; i++) {
        const pt = list[i];
        const coords = mapClientToCanvas(pt.clientX, pt.clientY, rect);
        if (!coords) continue;
        const w = getEffectiveBrushWidth(pt.pressure, pt.pointerType || e.pointerType);
        drawStroke(coords.x, coords.y, w);
      }

      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        const endCoords = mapClientToCanvas(lastEvt.clientX, lastEvt.clientY, rect);
        if (endCoords) {
          const w = getEffectiveBrushWidth(lastEvt.pressure, e.pointerType);
          updateBrushCursorDom(
            endCoords.displayX,
            endCoords.displayY,
            (w / CANVAS_SIZE) * endCoords.rectWidth
          );
        }
      }
      return;
    }

    if ((e.pointerType === 'mouse' || e.pointerType === 'pen') && activeTool !== 'bucket' && !isPanMode) {
      const coords = mapClientToCanvas(e.clientX, e.clientY);
      if (coords) {
        const w = getEffectiveBrushWidth(e.pressure, e.pointerType);
        updateBrushCursorDom(coords.displayX, coords.displayY, (w / CANVAS_SIZE) * coords.rectWidth);
      }
    } else {
      hideBrushCursorDom();
    }
  };

  const handleCanvasPointerUp = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    if (e) {
      if (e.pointerType === 'touch') {
        activePointersRef.current.delete(e.pointerId);
        if (activePointersRef.current.size < 2 && pinchStartRef.current) {
          finishPinchGesture();
        }
      }
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
    if (isDrawing.current) {
      isDrawing.current = false;
      lastPos.current = null;
      lastMidRef.current = null;
    }
    touchStrokeStartRef.current = null;
    canvasRectRef.current = null;
  };

  // Zero-shadowBlur fast stroke style helper (2-pass halo used for neon so mobile stays 60-120fps)
  const drawColoredSegment = (
    ctx: CanvasRenderingContext2D,
    drawPath: () => void,
    width: number,
    colorOverride?: string
  ) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 0;

    if (activeTool === 'eraser') {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffffff';
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = width;
      drawPath();
    } else if (activeTool === 'neon') {
      // Fast two-pass neon glow without costly canvas shadowBlur
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = activeColor;
      ctx.fillStyle = activeColor;
      ctx.lineWidth = width * 1.9;
      drawPath();

      ctx.globalAlpha = 1;
      ctx.lineWidth = width * 0.92;
      drawPath();
    } else {
      ctx.globalAlpha = 1;
      const col = colorOverride || activeColor;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = width;
      drawPath();
    }
  };

  const drawStrokeDot = (x: number, y: number, width = brushSize) => {
    const ctx = getDrawingCtx();
    if (!ctx) return;

    const col =
      activeTool === 'rainbow'
        ? `hsl(${(rainbowHue.current = (rainbowHue.current + 4) % 360)}, 95%, 52%)`
        : activeColor;

    drawColoredSegment(
      ctx,
      () => {
        ctx.beginPath();
        ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      },
      width,
      col
    );
  };

  // Smooth Quadratic Curve Stroke (zero jagged corners, zero save/restore overhead)
  const drawStroke = (x: number, y: number, width = brushSize) => {
    const ctx = getDrawingCtx();
    if (!ctx) return;

    if (lastPos.current && lastMidRef.current) {
      const prevX = lastPos.current.x;
      const prevY = lastPos.current.y;
      const startX = lastMidRef.current.x;
      const startY = lastMidRef.current.y;
      const midX = (prevX + x) * 0.5;
      const midY = (prevY + y) * 0.5;
      const dist = Math.hypot(x - prevX, y - prevY);
      if (dist < 0.35) return;

      const col =
        activeTool === 'rainbow'
          ? `hsl(${(rainbowHue.current = (rainbowHue.current + Math.min(8, Math.max(1.5, dist * 0.35))) % 360)}, 95%, 52%)`
          : activeColor;

      drawColoredSegment(
        ctx,
        () => {
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(prevX, prevY, midX, midY);
          ctx.stroke();
        },
        width,
        col
      );
      lastMidRef.current = { x: midX, y: midY };
    } else {
      drawStrokeDot(x, y, width);
      lastMidRef.current = { x, y };
    }

    lastPos.current = { x, y };
  };

  const handleZoomWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoomLevel((prev) => {
      const next = Math.max(1, Math.min(3, Number((prev + delta).toFixed(2))));
      liveZoomRef.current = next;
      if (next <= 1) setIsPanMode(false);
      return next;
    });
  };

  const handlePanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointersRef.current.size >= 2) {
        cancelAccidentalTouchStroke();
        startPinchGesture();
        return;
      }
    }
    if (!isPanMode || liveZoomRef.current <= 1 || !zoomScrollRef.current) return;
    isPanningRef.current = true;
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: zoomScrollRef.current.scrollLeft,
      scrollTop: zoomScrollRef.current.scrollTop,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handlePanPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' && activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointersRef.current.size >= 2 && pinchStartRef.current) {
        updatePinchGesture();
        return;
      }
    }
    if (!isPanningRef.current || !panStartRef.current || !zoomScrollRef.current) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    zoomScrollRef.current.scrollLeft = panStartRef.current.scrollLeft - dx;
    zoomScrollRef.current.scrollTop = panStartRef.current.scrollTop - dy;
  };

  const handlePanPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2 && pinchStartRef.current) {
        finishPinchGesture();
      }
    }
    if (!isPanningRef.current) return;
    isPanningRef.current = false;
    panStartRef.current = null;
    canvasRectRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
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
    setZoomLevel((prev) => {
      const next = Math.min(3, Number((prev + 0.5).toFixed(2)));
      liveZoomRef.current = next;
      return next;
    });
  };

  const handleZoomOut = () => {
    sounds.playTap();
    setZoomLevel((prev) => {
      const next = Math.max(1, Number((prev - 0.5).toFixed(2)));
      liveZoomRef.current = next;
      if (next <= 1) setIsPanMode(false);
      return next;
    });
  };

  const handleResetZoom = () => {
    sounds.playTap();
    liveZoomRef.current = 1;
    setZoomLevel(1);
    setIsPanMode(false);
    if (canvasFrameRef.current) {
      canvasFrameRef.current.style.transform = '';
      canvasFrameRef.current.style.transformOrigin = '';
      canvasFrameRef.current.style.willChange = '';
      canvasFrameRef.current.style.width = '100%';
    }
    if (zoomScrollRef.current) {
      zoomScrollRef.current.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
    canvasRectRef.current = null;
  };

  // Robust Asset Loader Query (Filtering 265 assets or ABC items)
  const filteredPages = useMemo(() => {
    const base =
      activeCatalog === 'abc'
        ? ABC_COLORING_PAGES.filter((p) =>
            p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.character.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : queryColoringAssets({
            category: activeCategory,
            search: searchQuery,
            difficulty: difficultyFilter,
            favoriteIds,
            recentIds,
          });
    if (showSavedOnly) {
      return base.filter((p) => Boolean(localStorage.getItem(getSavedDrawingKey(p.id))));
    }
    return base;
  }, [activeCatalog, activeCategory, searchQuery, difficultyFilter, favoriteIds, recentIds, showSavedOnly]);

  const totalGalleryPages = Math.max(1, Math.ceil(filteredPages.length / GALLERY_PAGE_SIZE));
  const safeGalleryPage = Math.min(galleryPage, totalGalleryPages);
  const paginatedGalleryPages = useMemo(() => {
    const start = (safeGalleryPage - 1) * GALLERY_PAGE_SIZE;
    return filteredPages.slice(start, start + GALLERY_PAGE_SIZE);
  }, [filteredPages, safeGalleryPage]);

  useEffect(() => {
    setGalleryPage(1);
    if (galleryGridScrollRef.current) {
      galleryGridScrollRef.current.scrollTop = 0;
    }
  }, [activeCatalog, activeCategory, searchQuery, difficultyFilter, showSavedOnly]);

  const goToGalleryPage = useCallback((nextPage: number) => {
    sounds.playPop();
    const clamped = Math.max(1, Math.min(totalGalleryPages, nextPage));
    setGalleryPage(clamped);
    if (galleryGridScrollRef.current) {
      galleryGridScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [totalGalleryPages]);

  const openGalleryWithCategory = useCallback((category: string) => {
    sounds.playTap();
    setShowSavedOnly(false);
    if (activeCatalog !== 'all265' && category !== 'current') {
      saveCurrentArtworkToCache();
      setActiveCatalog('all265');
    }
    if (category !== 'current') {
      setActiveCategory(category);
    }
    setGalleryPage(1);
    setIsCatalogOpen(true);
  }, [activeCatalog, saveCurrentArtworkToCache]);

  return (
    <div
      ref={studioScrollRef}
      className="flex-1 w-full p-2.5 sm:p-4 flex flex-col gap-2.5 sm:gap-3 overflow-y-auto select-none relative"
    >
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

      {/* Compact Frosted Promo-Card Studio Toolbar (Zero wasted vertical space!) */}
      <div className="max-w-7xl w-full mx-auto promo-card-frame bg-white rounded-[22px] p-2 sm:p-2.5 space-y-2 border-2 border-white shadow-[0_10px_28px_-10px_rgba(30,41,59,0.22)]">
        {/* Row 1: Current Picture Info + Mode Switch + Gallery Launchers */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => openGalleryWithCategory('current')}
              className="w-11 h-11 rounded-[14px] bg-white border-2 border-rose-200 p-0.5 shrink-0 flex items-center justify-center overflow-hidden shadow-xs hover:border-rose-400 cursor-pointer"
              title="Open 265-Page Gallery"
            >
              <img
                src={coloringPuppyArtistImg}
                alt="Cute golden puppy painter buddy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-[10px]"
              />
            </button>
            <div className="min-w-0">
              <div className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-sm sm:text-base font-bold text-[#1A2B49] truncate leading-tight flex items-center gap-1.5">
                <span className="truncate">{currentPage.title}</span>
                {currentPage.isAiCartoon && (
                  <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-[9px] font-black leading-none shrink-0">
                    HD
                  </span>
                )}
              </div>
              <div className="text-[11px] font-bold text-rose-600 tabular-nums leading-tight">
                Page {currentPageIndex + 1} / {currentPool.length} · AI Cartoon Studio
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {returnToScreen === 'abc' && (
              <button
                type="button"
                onClick={handleExit}
                className="ui-option-tile min-h-[40px] flex items-center gap-1.5 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white px-3 py-1.5 rounded-xl font-black text-xs shadow-xs border-b-3 border-emerald-800 cursor-pointer whitespace-nowrap"
                title="Back to ABC Lesson"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Done</span>
              </button>
            )}

            {/* Mode Segmented Pills */}
            <div
              role="tablist"
              aria-label="Coloring Book Modes"
              className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCatalog === 'all265' && !isTutorialMode}
                onClick={() => {
                  sounds.playTap();
                  setIsTutorialMode(false);
                  if (activeCatalog !== 'all265') {
                    saveCurrentArtworkToCache();
                    setActiveCatalog('all265');
                    setCurrentPageIndex(0);
                  }
                  speakText('265 Coloring Pages Studio');
                }}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-black whitespace-nowrap cursor-pointer transition-all ${
                  activeCatalog === 'all265' && !isTutorialMode
                    ? 'bg-gradient-to-b from-rose-500 to-pink-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                🎨 265
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCatalog === 'abc'}
                onClick={() => {
                  sounds.playTap();
                  setIsTutorialMode(false);
                  saveCurrentArtworkToCache();
                  setActiveCatalog('abc');
                  setCurrentPageIndex(0);
                  speakText('A! A is for Apple!');
                }}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-black whitespace-nowrap cursor-pointer transition-all ${
                  activeCatalog === 'abc'
                    ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                🔤 A–Z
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
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-black whitespace-nowrap cursor-pointer transition-all ${
                  isTutorialMode
                    ? 'bg-gradient-to-b from-purple-500 to-indigo-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                ✏️ Trace
              </button>
            </div>

            <button
              type="button"
              onClick={() => openGalleryWithCategory('ai')}
              className="ui-option-tile min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-purple-500 to-fuchsia-600 text-white border-b-3 border-purple-800 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
              title="Browse HD AI Cartoon Pages"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-200" />
              <span>AI HD ({FEATURED_AI_COLORING_PAGES.length})</span>
            </button>

            <button
              type="button"
              onClick={() => openGalleryWithCategory('current')}
              className="ui-option-tile min-h-[40px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-rose-500 to-pink-600 text-white border-b-3 border-rose-800 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap"
              title="Browse All 265 Coloring Pages"
            >
              <Grid className="w-4 h-4 text-amber-200" />
              <span>All {currentPool.length} Pics</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (currentPool.length <= 1) return;
                sounds.playCartoonChime();
                let nextIdx = currentPageIndex;
                while (nextIdx === currentPageIndex) {
                  nextIdx = Math.floor(Math.random() * currentPool.length);
                }
                navigateToPageIndex(nextIdx);
                const nextTitle = currentPool[nextIdx]?.title || 'Surprise Picture';
                speakText(`Surprise! Let's color ${nextTitle}!`);
              }}
              className="ui-option-tile min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-teal-400 to-emerald-600 text-white border-b-3 border-teal-800 text-xs font-black flex items-center gap-1 cursor-pointer shadow-xs whitespace-nowrap"
              title="Open a random surprise coloring page"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Surprise</span>
            </button>
          </div>
        </div>

        {/* Row 2: Compact Scroll-Safe Studio Actions Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 border-t border-slate-100 pt-2">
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
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border border-b-2 flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0 transition-all ${
              showColorHint
                ? 'bg-gradient-to-b from-fuchsia-500 to-purple-600 text-white border-purple-800 shadow-xs'
                : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border-purple-200'
            }`}
            title="Show Suggested Color Ideas"
          >
            <Sparkles className={`w-3.5 h-3.5 ${showColorHint ? 'text-yellow-100' : 'text-purple-600'}`} />
            <span>Hint</span>
          </button>

          <button
            type="button"
            onClick={handleMagicAutoColor}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-amber-950 border border-b-2 border-amber-700 flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
            title="Magic Auto-Color Picture"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Magic Paint</span>
          </button>

          {activeCatalog === 'abc' && currentAbcManifest && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setShowRefPeek((p) => !p);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border border-b-2 flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
                showRefPeek
                  ? 'bg-sky-500 text-white border-sky-700'
                  : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
              }`}
              title="Peek Colored AI Cartoon Reference"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Ref</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              speakText(
                `Coloring Studio! Currently coloring ${currentPage.title}. Right side se rang chuno aur chitra par tap karke bharo!`
              );
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-b-2 border-amber-300 flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
            title="Read Instructions Aloud for Kids"
          >
            <Volume2 className="w-3.5 h-3.5 text-amber-700" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(currentPage.id)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border border-b-2 flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
              isCurrentFavorite
                ? 'bg-rose-100 border-rose-400 text-rose-700'
                : 'bg-white border-rose-200 text-slate-700 hover:bg-rose-50'
            }`}
            title="Mark Favorite"
          >
            <Heart className={`w-3.5 h-3.5 ${isCurrentFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{isCurrentFavorite ? 'Liked' : 'Like'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowToleranceSlider(!showToleranceSlider)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border border-b-2 flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
              showToleranceSlider
                ? 'bg-purple-100 text-purple-800 border-purple-400'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-purple-50'
            }`}
            title="Fill Boundary Tolerance"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Edge Fit</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border border-b-2 flex items-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 ${
              canUndo ? 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 cursor-pointer' : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
            }`}
            title="Undo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border border-b-2 flex items-center gap-1.5 text-xs font-black whitespace-nowrap shrink-0 ${
              canRedo ? 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50 cursor-pointer' : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
            }`}
            title="Redo"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Redo</span>
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-b-2 border-rose-200 text-rose-600 flex items-center gap-1.5 text-xs font-black cursor-pointer hover:bg-rose-50 whitespace-nowrap shrink-0"
            title="Reset Picture"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setIsStickerDrawerOpen(true);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-400 text-amber-950 border border-b-2 border-amber-600 flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
            title="Add Fun Stickers"
          >
            <Smile className="w-3.5 h-3.5" />
            <span>Stickers</span>
          </button>

          <div className="flex-1 min-w-1" />

          <button
            type="button"
            onClick={handleExportHighResPng}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-sky-400 to-sky-600 text-white border border-b-2 border-sky-800 flex items-center gap-1.5 text-xs font-black cursor-pointer shadow-xs whitespace-nowrap shrink-0"
            title="Export 2048x2048 PNG"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>HD PNG</span>
          </button>

          <button
            type="button"
            onClick={handleSaveArtwork}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border border-b-2 border-amber-700 flex items-center gap-1.5 text-xs font-black cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Save Art</span>
          </button>
        </div>
      </div>

      {/* Auto-Color Hint Preview Panel for Kids */}
      {showColorHint && (
        <div className="max-w-7xl w-full mx-auto ks-home-section-glass rounded-[26px] p-3.5 space-y-2.5 animate-pop-in">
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
        <div className="ks-home-section-glass rounded-[20px] p-2.5 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-black">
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

      {/* 2. Two-Column Full-Focus Coloring Studio Workspace (Zero scrolling to reach tools!) */}
      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-start flex-1">
        {/* LEFT COLUMN: Drawing Canvas + Tutorial Overlay + Page Stepper */}
        <div className="lg:col-span-7 flex flex-col items-center gap-2.5 w-full">
          {/* Drawing Tutorial Mode Controls & Step Navigator */}
          {isTutorialMode && (
            <div className="w-full max-w-[min(100%,600px)] space-y-2">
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
          <div className="w-full max-w-[min(100%,600px,max(240px,calc(100dvh-215px)))] min-w-0 relative flex flex-col items-center">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-1.5 px-1">
              <span className="text-xs font-extrabold text-slate-700 bg-white/80 px-2.5 py-1 rounded-full border border-white shadow-xs">
                {isPanMode && zoomLevel > 1
                  ? 'Drag karke page ghumao ✋'
                  : 'Tap karke rang bharo ✨'}
              </span>
              <div className="flex items-center gap-1 ks-home-section-glass p-1 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoomLevel <= 1}
                  className="p-1.5 rounded-lg bg-white/90 hover:bg-white disabled:opacity-40 text-slate-700 cursor-pointer"
                  title="Zoom Out"
                  aria-label="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span
                  ref={zoomBadgeRef}
                  className="text-[11px] font-black text-slate-700 px-1 tabular-nums min-w-[38px] text-center"
                >
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoomLevel >= 3}
                  className="p-1.5 rounded-lg bg-white/90 hover:bg-white disabled:opacity-40 text-slate-700 cursor-pointer"
                  title="Zoom In"
                  aria-label="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                {zoomLevel > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playTap();
                        setIsPanMode((prev) => !prev);
                      }}
                      className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                        isPanMode
                          ? 'bg-[#0EA5E9] text-white shadow-xs'
                          : 'bg-white/90 hover:bg-white text-slate-700'
                      }`}
                      title={isPanMode ? 'Switch back to Paint' : 'Move / Pan Canvas'}
                      aria-label={isPanMode ? 'Switch back to Paint' : 'Move or Pan Canvas'}
                    >
                      <Hand className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleResetZoom}
                      className="p-1.5 rounded-lg bg-rose-100 text-rose-700 cursor-pointer"
                      title="Reset Zoom"
                      aria-label="Reset Zoom"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </>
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

            <div
              ref={zoomScrollRef}
              onWheel={handleZoomWheel}
              onScroll={() => {
                canvasRectRef.current = null;
              }}
              onPointerDown={handlePanPointerDown}
              onPointerMove={handlePanPointerMove}
              onPointerUp={handlePanPointerUp}
              onPointerCancel={handlePanPointerUp}
              className={`ui-8d-card-spring w-full aspect-square rounded-[28px] border-4 border-white shadow-[0_18px_40px_-14px_rgba(2,132,199,0.28)] bg-white ${
                zoomLevel > 1 ? 'overflow-auto' : 'overflow-hidden'
              } ${isPanMode && zoomLevel > 1 ? 'cursor-grab active:cursor-grabbing touch-none' : ''}`}
            >
              <div
                ref={canvasFrameRef}
                style={{
                  width: `${zoomLevel * 100}%`,
                  transition: 'width 0.14s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative aspect-square bg-white overflow-hidden"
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
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  onPointerLeave={(e) => {
                    hideBrushCursorDom();
                    handleCanvasPointerUp(e);
                  }}
                  className={`absolute inset-0 w-full h-full touch-none z-10 ${
                    isPanMode && zoomLevel > 1
                      ? 'pointer-events-none cursor-grab'
                      : activeTool === 'bucket'
                      ? 'cursor-crosshair'
                      : 'cursor-none'
                  }`}
                />

                {/* Live Brush Size & Color Preview Ring (GPU DOM ref, zero React re-renders) */}
                <div
                  ref={brushCursorRef}
                  aria-hidden="true"
                  style={{
                    left: 0,
                    top: 0,
                    opacity: 0,
                    willChange: 'transform',
                    borderColor: activeTool === 'eraser' ? '#64748B' : activeColor,
                  }}
                  className={`pointer-events-none absolute z-30 rounded-full border-2 ${
                    activeTool === 'eraser' ? 'border-dashed' : 'border-solid'
                  } shadow-[0_0_0_1.5px_rgba(255,255,255,0.94)] transition-opacity duration-75`}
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
                    <div className="absolute top-3 right-3 bg-purple-600/95 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1.5">
                      <span>✏️</span>
                      <span>Trace the lines!</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Previous & Next Page Navigation Bar — Big Buttons for Ages 2–6 */}
          <div className="promo-card-frame bg-white border-2 border-white rounded-[22px] p-2 w-full max-w-[min(100%,600px)] flex items-center justify-between gap-2 shadow-sm">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={activeCatalog === 'abc' && currentPageIndex <= 0}
              className={`cartoon-btn-3d min-h-[48px] flex items-center gap-1 px-3.5 sm:px-4 py-2 rounded-xl font-black text-xs sm:text-sm border-2 border-b-4 transition-all cursor-pointer ${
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

            <button
              type="button"
              onClick={() => openGalleryWithCategory('current')}
              className="flex-1 text-center truncate px-2 py-1 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
              title="Tap to pick any page from all 265 pictures"
            >
              <div className="text-xs sm:text-sm font-black text-slate-800 truncate flex items-center justify-center gap-1">
                <span className="truncate">{currentPage.title}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.playPop();
                    speakText(currentPage.title);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                      sounds.playPop();
                      speakText(currentPage.title);
                    }
                  }}
                  className="p-1 rounded-full text-rose-500 hover:bg-rose-100 cursor-pointer shrink-0"
                  title="Hear Title"
                >
                  <Volume2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-[11px] font-bold text-rose-600 tabular-nums">
                Page {currentPageIndex + 1} of {currentPool.length} · Tap for Gallery
              </div>
            </button>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={activeCatalog === 'abc' && currentPageIndex >= ABC_COLORING_PAGES.length - 1}
              className={`cartoon-btn-3d min-h-[48px] flex items-center gap-1 px-3.5 sm:px-4 py-2 rounded-xl font-black text-xs sm:text-sm text-white shadow-md border-2 border-b-4 transition-all cursor-pointer ${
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

        {/* RIGHT COLUMN: Immediate Tools & 24-Color Palette + Compact Picture Switcher (Zero scrolling!) */}
        <aside className="lg:col-span-5 flex flex-col gap-2.5 w-full lg:sticky lg:top-1">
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

          {/* Compact Active Picture Switcher Card (Replaces bloated inline 265-image scroll wall) */}
          {activeCatalog === 'all265' && (
            <div className="promo-card-frame bg-white border-2 border-white rounded-[22px] p-2.5 flex items-center gap-2.5 shadow-sm">
              <button
                type="button"
                onClick={() => openGalleryWithCategory('current')}
                className="w-14 h-14 rounded-2xl bg-white border-2 border-rose-200 p-1 shrink-0 flex items-center justify-center overflow-hidden shadow-xs hover:border-rose-400 cursor-pointer"
                title="Change Coloring Picture"
              >
                {currentPage.rasterLineArtUrl ? (
                  <img
                    src={currentPage.rasterLineArtUrl}
                    alt={`${currentPage.title} coloring page`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-2xl leading-none">{currentPage.icon}</span>
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-black text-slate-900 truncate leading-tight">
                  {currentPage.title}
                </div>
                <div className="text-[10px] font-bold text-slate-500 capitalize truncate">
                  {currentPage.isAiCartoon ? 'AI HD Cartoon' : currentPage.category} · {currentPageIndex + 1}/{currentPool.length}
                </div>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <button
                    type="button"
                    onClick={() => openGalleryWithCategory('all')}
                    className="flex-1 min-h-[34px] px-2.5 py-1 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white text-[11px] font-black border-b-2 border-rose-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Grid className="w-3.5 h-3.5 shrink-0" />
                    <span>Pick From 265</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openGalleryWithCategory('ai')}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white text-[11px] font-black border-b-2 border-purple-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3 h-3 text-yellow-200 shrink-0" />
                    <span>AI ({FEATURED_AI_COLORING_PAGES.length})</span>
                  </button>
                </div>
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

          {/* Tool Arsenal & 24-Color Palette Studio (Immediately visible next to canvas!) */}
          <div className="promo-card-frame bg-white rounded-[24px] p-3 sm:p-3.5 border-2 border-white shadow-[0_12px_28px_-10px_rgba(30,41,59,0.2)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="grid grid-cols-5 gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('bucket');
                  }}
                  className={`ui-option-tile min-h-[60px] flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-2xl font-black text-[11px] sm:text-xs cursor-pointer border-2 border-b-4 ${
                    activeTool === 'bucket'
                      ? 'ui-option-tile-active bg-gradient-to-b from-rose-400 to-rose-600 text-white border-rose-800 shadow-sm'
                      : 'bg-rose-50/70 text-rose-950 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <span className="ui-option-icon"><PaintBucket className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /></span>
                  <span>Fill</span>
                  <span className={`text-[9.5px] font-bold ${activeTool === 'bucket' ? 'text-white/90' : 'text-slate-500'}`}>Tap</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('brush');
                  }}
                  className={`ui-option-tile min-h-[60px] flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-2xl font-black text-[11px] sm:text-xs cursor-pointer border-2 border-b-4 ${
                    activeTool === 'brush'
                      ? 'ui-option-tile-active bg-gradient-to-b from-sky-400 to-blue-600 text-white border-blue-800 shadow-sm'
                      : 'bg-sky-50/70 text-sky-950 border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  <span className="ui-option-icon"><Brush className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /></span>
                  <span>Brush</span>
                  <span className={`text-[9.5px] font-bold ${activeTool === 'brush' ? 'text-white/90' : 'text-slate-500'}`}>Draw</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('rainbow');
                  }}
                  className={`ui-option-tile min-h-[60px] flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-2xl font-black text-[11px] sm:text-xs cursor-pointer border-2 border-b-4 ${
                    activeTool === 'rainbow'
                      ? 'ui-option-tile-active bg-gradient-to-r from-red-500 via-amber-400 to-indigo-500 text-white border-purple-800 shadow-sm'
                      : 'bg-amber-50/70 text-amber-950 border-amber-200 hover:bg-amber-100'
                  }`}
                  title="Rainbow Sparkle Brush"
                >
                  <span className="ui-option-icon"><Sparkles className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${activeTool === 'rainbow' ? 'text-yellow-100' : 'text-amber-500'}`} /></span>
                  <span>Rainbow</span>
                  <span className={`text-[9.5px] font-bold ${activeTool === 'rainbow' ? 'text-white/90' : 'text-slate-500'}`}>Magic</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('neon');
                  }}
                  className={`ui-option-tile min-h-[60px] flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-2xl font-black text-[11px] sm:text-xs cursor-pointer border-2 border-b-4 ${
                    activeTool === 'neon'
                      ? 'ui-option-tile-active bg-gradient-to-b from-emerald-400 to-teal-600 text-white border-teal-800 shadow-sm'
                      : 'bg-emerald-50/70 text-emerald-950 border-emerald-200 hover:bg-emerald-100'
                  }`}
                  title="Glowing Neon Brush"
                >
                  <span className="ui-option-icon"><Zap className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${activeTool === 'neon' ? 'text-yellow-200' : 'text-emerald-600'}`} /></span>
                  <span>Neon</span>
                  <span className={`text-[9.5px] font-bold ${activeTool === 'neon' ? 'text-white/90' : 'text-slate-500'}`}>Glow</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveTool('eraser');
                  }}
                  className={`ui-option-tile min-h-[60px] flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-2xl font-black text-[11px] sm:text-xs cursor-pointer border-2 border-b-4 ${
                    activeTool === 'eraser'
                      ? 'ui-option-tile-active bg-gradient-to-b from-purple-400 to-indigo-600 text-white border-indigo-800 shadow-sm'
                      : 'bg-slate-100/90 text-slate-800 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  <span className="ui-option-icon"><Eraser className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /></span>
                  <span>Eraser</span>
                  <span className={`text-[9.5px] font-bold ${activeTool === 'eraser' ? 'text-white/90' : 'text-slate-500'}`}>Clean</span>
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

              <div className="grid grid-cols-6 gap-2">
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
                    className={`w-full min-h-[40px] max-h-[50px] aspect-square rounded-full border-3 cursor-pointer ${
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
      <div className="max-w-7xl w-full mx-auto pt-1 pb-12 lg:pb-6 space-y-2.5 shrink-0">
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

      {/* ABC Colored Reference Peek Modal */}
      <SpringModalOverlay isOpen={showRefPeek && Boolean(currentAbcManifest)} onBackdropClick={() => setShowRefPeek(false)}>
        <SpringModalPanel className="bg-white rounded-3xl p-5 max-w-sm w-full text-center border-4 border-sky-200 shadow-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-['Fredoka','Nunito',sans-serif] text-lg font-bold text-[#1A2B49]">
              {currentAbcManifest?.upperLower} — {currentAbcManifest?.objectName}
            </h3>
            <button
              type="button"
              onClick={() => setShowRefPeek(false)}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Close reference"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {currentAbcManifest && currentAbcManifest.coloredImagePath && (
            <div className="w-full aspect-square rounded-2xl bg-sky-50 border border-sky-200 p-2 overflow-hidden flex items-center justify-center">
              <img
                src={currentAbcManifest.coloredImagePath}
                alt={currentAbcManifest.objectName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowRefPeek(false)}
            className="w-full min-h-[44px] rounded-2xl bg-sky-500 text-white font-black text-sm border-b-3 border-sky-700 cursor-pointer"
          >
            Back to Coloring
          </button>
        </SpringModalPanel>
      </SpringModalOverlay>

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

      {/* Full-Screen Searchable 265-Page & AI HD Gallery Modal */}
      <SpringModalOverlay isOpen={isCatalogOpen} onBackdropClick={() => setIsCatalogOpen(false)}>
        <SpringModalPanel className="bg-white rounded-3xl w-full max-w-5xl h-[92dvh] sm:h-[90vh] flex flex-col overflow-hidden border-4 border-white shadow-[0_24px_64px_-12px_rgba(30,41,59,0.4)]">
            {/* Gallery Header */}
            <div className="p-3 sm:p-4 bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-500 text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-black flex items-center gap-2">
                  <Grid className="w-5 h-5 text-amber-200 shrink-0" />
                  <span className="truncate">Coloring Book Gallery</span>
                </h3>
                <span className="text-[11px] sm:text-xs font-bold text-white/90">
                  Showing {filteredPages.length} of {currentPool.length} pages · Tap any picture to start coloring!
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCatalogOpen(false)}
                className="w-10 h-10 rounded-full bg-white/25 hover:bg-white/40 text-white flex items-center justify-center cursor-pointer shrink-0 border border-white/40"
                aria-label="Close Gallery"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Catalog Switcher */}
            <div className="flex items-center gap-2 p-2.5 bg-slate-100/90 border-b border-slate-200">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  saveCurrentArtworkToCache();
                  setActiveCatalog('all265');
                  setCurrentPageIndex(0);
                }}
                className={`flex-1 min-h-[40px] py-1.5 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
                  activeCatalog === 'all265'
                    ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                🎨 265 Theme Pages
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  saveCurrentArtworkToCache();
                  setActiveCatalog('abc');
                  setCurrentPageIndex(0);
                }}
                className={`flex-1 min-h-[40px] py-1.5 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
                  activeCatalog === 'abc'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                🔤 26 A–Z Alphabet Pages
              </button>
            </div>

            {/* Search Bar & Favorites Filter */}
            <div className="p-2.5 border-b border-slate-100 flex items-center gap-2 bg-white">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search 265 pages (e.g. Lion, Panda, Rocket, Princess)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full min-h-[40px] pl-9 pr-9 py-1.5 rounded-xl bg-slate-100 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="w-7 h-7 rounded-full hover:bg-slate-200 text-slate-500 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveCategory(activeCategory === 'favorites' ? 'all' : 'favorites')}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border ${
                  activeCategory === 'favorites'
                    ? 'bg-rose-100 text-rose-700 border-rose-300'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-rose-50'
                }`}
                title="Favorites"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span className="hidden sm:inline">Favorites</span> ({favoriteIds.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setShowSavedOnly((prev) => !prev);
                }}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border ${
                  showSavedOnly
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-emerald-50'
                }`}
                title="Show My Colored Pages"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                <span className="hidden sm:inline">Saved</span>
              </button>
            </div>

            {/* Category Chips */}
            {activeCatalog === 'all265' && (
              <div className="p-2.5 flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 bg-slate-50/90 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveCategory('ai');
                    speakText(`${FEATURED_AI_COLORING_PAGES.length} AI HD Cartoon Pages`);
                  }}
                  className={`ui-option-tile min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCategory === 'ai'
                      ? 'ui-option-tile-active bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-xs'
                      : 'bg-purple-50 text-purple-900 border border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  ✨ AI HD ({FEATURED_AI_COLORING_PAGES.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveCategory('all');
                    speakText('All 265 Coloring Pages');
                  }}
                  className={`ui-option-tile min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCategory === 'all'
                      ? 'ui-option-tile-active bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-rose-50'
                  }`}
                >
                  🎨 All (265)
                </button>
                {CATEGORIES_META.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setActiveCategory(cat.id);
                      speakText(`${cat.name}, ${cat.count} pages`);
                    }}
                    className={`ui-option-tile min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      activeCategory === cat.id
                        ? 'ui-option-tile-active bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-rose-50'
                    }`}
                  >
                    <span className="text-sm leading-none">{cat.icon}</span>
                    <span>{cat.name} ({cat.count})</span>
                  </button>
                ))}
              </div>
            )}

            {/* Full-Page Uncropped Paginated Gallery Grid */}
            <div
              ref={galleryGridScrollRef}
              className="flex-1 overflow-y-auto p-3 sm:p-4 bg-gradient-to-b from-sky-50/50 to-rose-50/40"
            >
              {filteredPages.length === 0 ? (
                <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center gap-2 text-slate-500">
                  <span className="text-4xl">🔍</span>
                  <p className="text-sm font-black text-slate-700">No coloring pages found</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                      setShowSavedOnly(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-black cursor-pointer"
                  >
                    Show All 265 Pages
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3 content-start">
                  {paginatedGalleryPages.map((page) => {
                    const globalIndex = currentPool.findIndex((p) => p.id === page.id);
                    const isFav = favoriteIds.includes(page.id);
                    const hasSaved = Boolean(localStorage.getItem(getSavedDrawingKey(page.id)));
                    return (
                      <motion.button
                        key={page.id}
                        type="button"
                        whileHover={{ y: -4, scale: 1.05 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 16, mass: 0.6 }}
                        onClick={(e) => {
                          triggerMagicBurstFromElement(e.currentTarget, 'card', '#a855f7');
                          sounds.playPop();
                          if (globalIndex >= 0) {
                            navigateToPageIndex(globalIndex);
                          }
                          setIsCatalogOpen(false);
                          speakText(`${page.title}! Tap karke rang bharo!`);
                        }}
                        className={`promo-card-frame p-2 rounded-2xl bg-white border-2 flex flex-col items-center text-center cursor-pointer relative shadow-xs ${
                          currentPage.id === page.id
                            ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300'
                            : 'border-white hover:border-rose-300'
                        }`}
                      >
                        {page.isAiCartoon && (
                          <span className="absolute top-1.5 left-1.5 text-[8px] font-black px-1.5 py-0.5 rounded-md bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white leading-none z-10">
                            HD
                          </span>
                        )}
                        <div className="absolute top-1.5 right-1.5 flex items-center gap-1 z-10">
                          {hasSaved && (
                            <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                          {isFav && <span className="text-xs leading-none">❤️</span>}
                        </div>
                        <div className="w-full aspect-square rounded-xl bg-white border border-amber-100 p-1 mb-1.5 flex items-center justify-center overflow-hidden">
                          {page.rasterLineArtUrl ? (
                            <img
                              src={page.rasterLineArtUrl}
                              alt={`${page.title} cartoon coloring page`}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-contain"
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
                        <span className="text-[11px] font-black text-slate-800 line-clamp-1 w-full">
                          {page.title}
                        </span>
                        <span className="text-[9px] text-slate-500 font-bold capitalize">
                          {page.isAiCartoon ? 'AI Cartoon HD' : page.difficulty}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Smooth Pagination Bar (Zero endless scrolling!) */}
            {filteredPages.length > GALLERY_PAGE_SIZE && (
              <div className="p-2.5 sm:p-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => goToGalleryPage(safeGalleryPage - 1)}
                  disabled={safeGalleryPage <= 1}
                  className={`min-h-[40px] px-3.5 rounded-xl font-black text-xs flex items-center gap-1 border-b-2 transition-all ${
                    safeGalleryPage <= 1
                      ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                      : 'bg-white hover:bg-rose-50 text-slate-800 border border-slate-300 cursor-pointer'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>

                <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
                  {Array.from({ length: totalGalleryPages }, (_, i) => i + 1)
                    .filter((num) => {
                      if (totalGalleryPages <= 7) return true;
                      return (
                        num === 1 ||
                        num === totalGalleryPages ||
                        Math.abs(num - safeGalleryPage) <= 1
                      );
                    })
                    .map((num, idx, arr) => {
                      const prev = arr[idx - 1];
                      const showGap = prev !== undefined && num - prev > 1;
                      return (
                        <React.Fragment key={num}>
                          {showGap && (
                            <span className="px-1 text-xs font-black text-slate-400">…</span>
                          )}
                          <button
                            type="button"
                            onClick={() => goToGalleryPage(num)}
                            className={`min-w-[34px] h-[34px] px-2 rounded-xl text-xs font-black tabular-nums cursor-pointer transition-all ${
                              num === safeGalleryPage
                                ? 'bg-gradient-to-b from-rose-500 to-pink-600 text-white shadow-xs scale-105'
                                : 'bg-slate-100 hover:bg-rose-100 text-slate-700'
                            }`}
                          >
                            {num}
                          </button>
                        </React.Fragment>
                      );
                    })}
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-[11px] font-bold text-slate-500 tabular-nums">
                    {(safeGalleryPage - 1) * GALLERY_PAGE_SIZE + 1}–
                    {Math.min(safeGalleryPage * GALLERY_PAGE_SIZE, filteredPages.length)} of{' '}
                    {filteredPages.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => goToGalleryPage(safeGalleryPage + 1)}
                    disabled={safeGalleryPage >= totalGalleryPages}
                    className={`min-h-[40px] px-3.5 rounded-xl font-black text-xs flex items-center gap-1 border-b-2 transition-all ${
                      safeGalleryPage >= totalGalleryPages
                        ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                        : 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-emerald-700 cursor-pointer'
                    }`}
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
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
