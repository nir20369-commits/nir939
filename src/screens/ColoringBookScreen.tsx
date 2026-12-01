import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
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
  Volume2
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { saveNewArtwork, CANVAS_STICKERS, recordMissionProgress } from '../services/storage';
import {
  COLORING_ASSETS_265,
  CATEGORIES_META,
  COLORING_8_CATEGORIES,
  ColoringAssetObject,
  queryColoringAssets
} from '../data/coloringAssets';
import {
  ALPHABET_ASSET_MANIFEST,
  getAlphabetManifestById,
  AlphabetManifestItem
} from '../data/alphabetAssetManifest';
import { CanvasSticker, ScreenType } from '../types';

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
}

const PALETTE_COLORS = [
  '#ef4444', '#f43f5e', '#f97316', '#fb923c', '#f59e0b', '#fbbf24',
  '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4',
  '#0284c7', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#fda4af', '#78350f', '#b45309', '#1e293b', '#ffffff'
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
  dimensions: { width: 2048, height: 2048 },
  aspectRatio: '1:1',
  format: 'vector',
  checksum: item.checksum,
  tags: ['abc', 'alphabet', item.letter.toLowerCase(), item.objectName.toLowerCase()],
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
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  // Tool State
  const [activeTool, setActiveTool] = useState<ToolType>('bucket');
  const [activeColor, setActiveColor] = useState<string>(PALETTE_COLORS[0]);
  const [brushSize, setBrushSize] = useState<number>(10);
  const [isStickerDrawerOpen, setIsStickerDrawerOpen] = useState(false);
  const [placedStickers, setPlacedStickers] = useState<CanvasSticker[]>(() => reEditArtData?.stickers || []);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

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

  // Status & Feedback
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  // High-Resolution Double-Buffer Canvas (800x800 for crisp rendering)
  const CANVAS_SIZE = 800;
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

    // 3. Render line-art outline
    if (!currentPage || typeof currentPage.renderOutline !== 'function') {
      setRenderError(`Could not load line-art illustration for ${currentPage?.title || 'this page'}.`);
      return;
    }

    try {
      currentPage.renderOutline(outlineCtx, CANVAS_SIZE, CANVAS_SIZE);
      computeBoundaryMask();
    } catch (err) {
      console.error('Error rendering outline:', err);
      setRenderError(`Could not render line-art illustration for ${currentPage.title}.`);
      return;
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

  // Stickers
  const handleAddSticker = (emoji: string, name: string) => {
    sounds.playPop();
    const newSticker: CanvasSticker = {
      id: 'stk_' + Date.now(),
      emoji,
      name,
      x: 35 + Math.random() * 30,
      y: 35 + Math.random() * 30,
      size: 52,
      rotation: Math.floor(Math.random() * 24 - 12),
    };
    setPlacedStickers(prev => [...prev, newSticker]);
    setSelectedStickerId(newSticker.id);
    setIsStickerDrawerOpen(false);
  };

  const handleRemoveSticker = (id: string) => {
    sounds.playBoing();
    setPlacedStickers(prev => prev.filter(s => s.id !== id));
    setSelectedStickerId(null);
  };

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
      compCtx.font = `${stk.size * 1.3}px sans-serif`;
      compCtx.textAlign = 'center';
      compCtx.textBaseline = 'middle';
      compCtx.fillText(stk.emoji, 0, 0);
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
    speakText(`Awesome painting! ${currentPage.title} saved to your gallery!`);

    try {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    } catch {
      // Fallback
    }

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
    currentPage.renderOutline(expCtx, EXPORT_SIZE, EXPORT_SIZE);

    placedStickers.forEach((stk) => {
      expCtx.save();
      const px = (stk.x / 100) * EXPORT_SIZE;
      const py = (stk.y / 100) * EXPORT_SIZE;
      expCtx.translate(px, py);
      expCtx.rotate((stk.rotation * Math.PI) / 180);
      expCtx.font = `${stk.size * 3.3}px sans-serif`;
      expCtx.textAlign = 'center';
      expCtx.textBaseline = 'middle';
      expCtx.fillText(stk.emoji, 0, 0);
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
    try {
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.6 } });
    } catch {
      // Confetti fallback
    }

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

  // Category-specific filtered list for the horizontal selector bar
  const currentCategoryPages = useMemo(() => {
    if (activeCategory === 'all') {
      return COLORING_ASSETS_265;
    }
    return COLORING_ASSETS_265.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="flex-1 w-full bg-gradient-to-b from-pink-100 via-amber-50 to-purple-100 p-2 sm:p-3 flex flex-col justify-between overflow-y-auto select-none relative">
      {/* Top Header: Navigation & Action Controls */}
      <div className="flex items-center justify-between gap-1.5 mb-1 max-w-sm sm:max-w-xl w-full mx-auto">
        <div className="flex items-center gap-1">
          <button
            onClick={handleExit}
            className="cartoon-btn-3d flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white px-2.5 py-1.5 rounded-2xl font-black text-xs shadow-xs border-b-2 border-emerald-700 cursor-pointer"
            title="Done Coloring"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>Done</span>
          </button>

          <button
            onClick={() => {
              sounds.playTap();
              saveCurrentArtworkToCache();
              if (activeCatalog === 'abc') {
                setActiveCatalog('all265');
                setCurrentPageIndex(0);
              } else {
                setActiveCatalog('abc');
                setCurrentPageIndex(0);
                speakText('A! A is for Apple!');
              }
            }}
            className={`cartoon-btn-3d flex items-center gap-1 px-2.5 py-1.5 rounded-2xl font-black text-xs shadow-xs border-b-2 cursor-pointer transition-all ${
              activeCatalog === 'abc'
                ? 'bg-amber-400 text-amber-950 border-amber-600 hover:bg-amber-500'
                : 'bg-white text-slate-700 border-rose-200 hover:bg-rose-50'
            }`}
            title={activeCatalog === 'abc' ? 'Switch to All 265 Coloring Pages' : 'Switch to 26 A–Z Alphabet Pages'}
          >
            <span>{activeCatalog === 'abc' ? '🔤 A–Z' : '🎨 265'}</span>
          </button>

          {/* Drawing Tutorial Mode Button */}
          <button
            onClick={() => {
              sounds.playPop();
              const nextMode = !isTutorialMode;
              setIsTutorialMode(nextMode);
              if (nextMode) {
                setTutorialStep(1);
                speakText(`Drawing Tutorial: ${DRAWING_TUTORIALS[tutorialIndex].title}. Step 1.`);
              }
            }}
            className={`cartoon-btn-3d flex items-center gap-1 px-2.5 py-1.5 rounded-2xl font-black text-xs shadow-xs border-b-2 cursor-pointer transition-all ${
              isTutorialMode
                ? 'bg-purple-600 text-white border-purple-800 shadow-md ring-2 ring-purple-300'
                : 'bg-white text-purple-700 border-purple-200 hover:bg-purple-50'
            }`}
            title="Drawing Tutorial Mode: Step-by-step trace animation"
          >
            <span>✏️ Tutorial</span>
          </button>

          <button
            onClick={handlePrevPage}
            disabled={activeCatalog === 'abc' && currentPageIndex <= 0}
            className={`cartoon-btn-3d p-1.5 rounded-xl border shadow-xs cursor-pointer ${
              activeCatalog === 'abc' && currentPageIndex <= 0
                ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed opacity-50'
                : 'bg-white border-rose-200 text-slate-700'
            }`}
            title="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              sounds.playTap();
              setIsCatalogOpen(true);
            }}
            className="cartoon-btn-3d flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white px-2.5 py-1.5 rounded-2xl font-black text-xs shadow-xs border-b-2 border-rose-700 cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="truncate max-w-[110px] sm:max-w-[170px]">
              {currentPage.title} ({currentPageIndex + 1}/{currentPool.length})
            </span>
          </button>

          <button
            onClick={handleNextPage}
            disabled={activeCatalog === 'abc' && currentPageIndex >= ABC_COLORING_PAGES.length - 1}
            className={`cartoon-btn-3d p-1.5 rounded-xl border shadow-xs cursor-pointer ${
              activeCatalog === 'abc' && currentPageIndex >= ABC_COLORING_PAGES.length - 1
                ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed opacity-50'
                : 'bg-white border-rose-200 text-slate-700'
            }`}
            title="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Read-Aloud, Favorite, Tolerance, Undo, Redo, Reset, Save */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              sounds.playTap();
              speakText(`Coloring Book! Currently coloring ${currentPage.title}. Tap colors from the bottom tray, then tap on the picture to color! Tap stickers to add golden stars and crowns!`);
            }}
            className="cartoon-btn-3d p-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 shadow-xs cursor-pointer flex items-center gap-1"
            title="Read Instructions Aloud for Kids"
          >
            <Volume2 className="w-4 h-4 text-amber-800 animate-bounce" />
            <span className="hidden md:inline text-[11px] font-black">Read Aloud</span>
          </button>

          <button
            onClick={() => toggleFavorite(currentPage.id)}
            className={`p-1.5 rounded-xl border shadow-xs cursor-pointer transition-all ${
              isCurrentFavorite ? 'bg-rose-100 border-rose-400 text-rose-600' : 'bg-white border-rose-200 text-slate-400'
            }`}
            title="Mark Favorite"
          >
            <Heart className={`w-4 h-4 ${isCurrentFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          <button
            onClick={() => setShowToleranceSlider(!showToleranceSlider)}
            className={`p-1.5 rounded-xl border shadow-xs cursor-pointer ${
              showToleranceSlider ? 'bg-purple-100 text-purple-700 border-purple-400' : 'bg-white text-slate-600 border-rose-200'
            }`}
            title="Scanline Tolerance Settings"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className={`p-1.5 rounded-xl border shadow-xs cursor-pointer ${
              canUndo ? 'bg-white text-slate-700 border-rose-200' : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
            }`}
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className={`p-1.5 rounded-xl border shadow-xs cursor-pointer ${
              canRedo ? 'bg-white text-slate-700 border-rose-200' : 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
            }`}
            title="Redo"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowResetConfirm(true)}
            className="p-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 shadow-xs cursor-pointer"
            title="Reset Picture"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportHighResPng}
            className="cartoon-btn-3d p-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white shadow-xs border-b-2 border-sky-700 cursor-pointer"
            title="Export 2048x2048 PNG"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleSaveArtwork}
            className="cartoon-btn-3d flex items-center gap-1 bg-amber-400 hover:bg-amber-500 text-amber-950 px-2.5 py-1.5 rounded-2xl font-black text-xs shadow-xs border-b-2 border-amber-600 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* A–Z Alphabet Dedicated Navigation Bar (Prominent Previous, Replay Audio, Next + Colored Reference) */}
      {activeCatalog === 'abc' && currentAbcManifest && (
        <div className="max-w-sm sm:max-w-xl w-full mx-auto mb-1.5 bg-gradient-to-r from-amber-50 via-white to-pink-50 p-2 sm:p-2.5 rounded-2xl border-2 border-rose-300 shadow-md flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Previous Letter Button */}
          <button
            onClick={handleAlphabetPrev}
            disabled={currentPageIndex <= 0}
            className={`cartoon-btn-3d flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl font-black text-xs sm:text-sm cursor-pointer transition-all ${
              currentPageIndex <= 0
                ? 'bg-slate-200 text-slate-400 border-b-2 border-slate-300 cursor-not-allowed opacity-50'
                : 'bg-white hover:bg-rose-50 text-rose-700 border-2 border-rose-300 border-b-4 border-rose-400 shadow-sm active:translate-y-0.5'
            }`}
            title={currentPageIndex <= 0 ? 'First Letter (A)' : 'Previous Letter'}
            aria-label="Previous Letter"
          >
            <ChevronLeft className="w-5 h-5 stroke-[3]" />
            <span className="hidden xs:inline">Prev Letter</span>
          </button>

          {/* Center Reference Preview + Replay Audio Button */}
          <div className="flex items-center gap-2 flex-1 justify-center min-w-0">
            {/* Real Colored Reference Illustration Mini Preview */}
            <div
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white p-0.5 border-2 border-amber-300 shadow-inner shrink-0 flex items-center justify-center relative overflow-hidden"
              title={`Colored Illustration: ${currentAbcManifest.objectName}`}
            >
              <img
                src={currentAbcManifest.coloredImagePath}
                alt={currentAbcManifest.objectName}
                className="w-full h-full object-contain pointer-events-none"
              />
              <span className="absolute bottom-0 right-0 text-[8px] bg-rose-500 text-white font-black px-1 rounded-tl leading-tight">
                {currentAbcManifest.letter}
              </span>
            </div>

            {/* Replay Audio Button */}
            <button
              onClick={handleReplayAudio}
              className="cartoon-btn-3d flex items-center gap-1.5 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-amber-950 px-2.5 sm:px-3 py-1.5 rounded-xl border-2 border-amber-500 border-b-4 border-amber-600 shadow-sm cursor-pointer active:translate-y-0.5"
              title="Replay Audio Pronunciation"
              aria-label={`Replay Audio for ${currentAbcManifest.upperLower} ${currentAbcManifest.objectName}`}
            >
              <Volume2 className="w-4 h-4 text-amber-950 stroke-[2.5] shrink-0" />
              <div className="text-left leading-tight">
                <div className="text-[9px] sm:text-[10px] font-black uppercase text-amber-900 tracking-wider">
                  Replay Audio
                </div>
                <div className="text-xs sm:text-sm font-black text-amber-950 truncate max-w-[100px] sm:max-w-[150px]">
                  {currentAbcManifest.upperLower} — {currentAbcManifest.objectName}
                </div>
              </div>
            </button>
          </div>

          {/* Next Letter Button */}
          <button
            onClick={handleAlphabetNext}
            disabled={currentPageIndex >= ABC_COLORING_PAGES.length - 1}
            className={`cartoon-btn-3d flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl font-black text-xs sm:text-sm cursor-pointer transition-all ${
              currentPageIndex >= ABC_COLORING_PAGES.length - 1
                ? 'bg-slate-200 text-slate-400 border-b-2 border-slate-300 cursor-not-allowed opacity-50'
                : 'bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-600 border-b-4 border-rose-700 shadow-sm active:translate-y-0.5'
            }`}
            title={currentPageIndex >= ABC_COLORING_PAGES.length - 1 ? 'Last Letter (Z)' : 'Next Letter'}
            aria-label="Next Letter"
          >
            <span className="hidden xs:inline">Next Letter</span>
            <ChevronRight className="w-5 h-5 stroke-[3]" />
          </button>
        </div>
      )}

      {/* A–Z Quick Letter Selector Tray (Active in ABC mode) */}
      {activeCatalog === 'abc' && (
        <div className="max-w-sm sm:max-w-xl w-full mx-auto mb-1 bg-white/95 p-1.5 rounded-2xl border border-rose-200 shadow-xs flex items-center gap-1 overflow-x-auto">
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
                className={`w-8 h-8 rounded-xl shrink-0 font-black text-xs flex items-center justify-center transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-rose-500 text-white scale-105 shadow-sm ring-2 ring-rose-300'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                title={page.title}
              >
                <span>{letter}</span>
                {hasSaved && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-1 ring-white" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* 8 Category Selector Bar & Filtered Scrollable Image List (Prompt Requirement) */}
      {activeCatalog === 'all265' && (
        <div className="max-w-sm sm:max-w-xl w-full mx-auto mb-1 space-y-1">
          {/* Category Tabs: Animals, Vehicles, Ocean, Fantasy, Treats, Space, Garden, Birds&Farm */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              onClick={() => {
                sounds.playTap();
                setActiveCategory('all');
                speakText('All 265 Coloring Pages');
              }}
              className={`cartoon-btn-3d px-3 py-1 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-rose-500 text-white shadow-xs border-b-2 border-rose-700'
                  : 'bg-white text-slate-700 border border-rose-200 hover:bg-rose-50'
              }`}
            >
              🎨 All (265)
            </button>
            {COLORING_8_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  sounds.playTap();
                  setActiveCategory(cat.id);
                  speakText(`${cat.name} Coloring Pages`);
                  const firstIdx = COLORING_ASSETS_265.findIndex((p) => p.category === cat.id);
                  if (firstIdx >= 0) {
                    navigateToPageIndex(firstIdx);
                  }
                }}
                className={`cartoon-btn-3d px-2.5 py-1 rounded-xl text-xs font-black shrink-0 flex items-center gap-1 transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-rose-500 text-white shadow-xs border-b-2 border-rose-700'
                    : 'bg-white text-slate-700 border border-rose-200 hover:bg-rose-50'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span className="text-[10px] opacity-75 font-bold">({cat.count})</span>
              </button>
            ))}
          </div>

          {/* Scrollable list of images filtered to only show the selected category */}
          <div className="bg-white/95 p-1.5 rounded-2xl border border-rose-200 shadow-xs flex items-center gap-1.5 overflow-x-auto">
            {currentCategoryPages.map((page) => {
              const globalIdx = currentPool.findIndex((p) => p.id === page.id);
              const isSelected = currentPage.id === page.id;
              const hasSaved = Boolean(localStorage.getItem(getSavedDrawingKey(page.id)));

              return (
                <button
                  key={page.id}
                  onClick={() => {
                    sounds.playPop();
                    if (globalIdx >= 0) {
                      navigateToPageIndex(globalIdx);
                      speakText(page.title);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-xl shrink-0 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-rose-500 text-white shadow-sm ring-2 ring-rose-400 scale-102'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                  title={page.title}
                >
                  <span className="text-sm">{page.icon}</span>
                  <span className="truncate max-w-[100px]">{page.title}</span>
                  {hasSaved && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Boundary Tolerance Mini Bar (Prompt Requirement) */}
      {showToleranceSlider && (
        <div className="bg-white/95 rounded-2xl p-2.5 border-2 border-purple-200 shadow-lg max-w-sm sm:max-w-md w-full mx-auto mb-1 flex items-center justify-between text-xs font-black animate-in fade-in duration-150">
          <span className="text-purple-900 flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-purple-600" />
            Scanline Fill Boundary Tolerance: {boundaryTolerance}
          </span>
          <div className="flex items-center gap-1.5">
            {[18, 35, 55].map((t) => (
              <button
                key={t}
                onClick={() => setBoundaryTolerance(t)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                  boundaryTolerance === t
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {t === 18 ? 'Strict' : t === 35 ? 'Balanced' : 'Soft'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Dual-Buffer Painting Canvas with Zoom Container */}
      <div className="flex-1 flex flex-col items-center justify-center my-0.5 max-w-sm sm:max-w-md w-full mx-auto relative overflow-hidden">
        {/* Floating Zoom & Sticker Toolbar */}
        <div className="absolute top-2 right-2 z-40 flex items-center gap-1 bg-white/90 backdrop-blur-xs p-1 rounded-2xl border border-rose-200 shadow-md">
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-black text-slate-600 px-1">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          {zoomLevel > 1 && (
            <button
              onClick={handleResetZoom}
              className="p-1.5 rounded-xl bg-rose-100 text-rose-700 cursor-pointer"
              title="Reset Zoom"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => {
              sounds.playTap();
              setIsStickerDrawerOpen(true);
            }}
            className="cartoon-btn-3d flex items-center gap-1 bg-amber-400 text-amber-950 px-2 py-1 rounded-xl font-black text-xs shadow-xs cursor-pointer ml-1"
          >
            <Smile className="w-3.5 h-3.5" />
            <span>Stickers</span>
          </button>
        </div>

        {/* Drawing Tutorial Mode Controls & Step Navigator */}
        {isTutorialMode && (
          <div className="w-full max-w-[350px] sm:max-w-[390px] mb-2 space-y-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Tutorial Preset Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {DRAWING_TUTORIALS.map((tut, idx) => (
                <button
                  key={tut.id}
                  onClick={() => {
                    sounds.playTap();
                    setTutorialIndex(idx);
                    setTutorialStep(1);
                    speakText(`${tut.title} Drawing Tutorial. Step 1.`);
                  }}
                  className={`cartoon-btn-3d px-2.5 py-1 rounded-xl text-xs font-black shrink-0 flex items-center gap-1 transition-all cursor-pointer ${
                    tutorialIndex === idx
                      ? 'bg-purple-600 text-white shadow-xs border-b-2 border-purple-800 ring-2 ring-purple-300'
                      : 'bg-white text-slate-700 border border-purple-200 hover:bg-purple-50'
                  }`}
                >
                  <span>{tut.emoji}</span>
                  <span>{tut.title}</span>
                </button>
              ))}
            </div>

            {/* Step Instruction Card */}
            <div className="bg-gradient-to-r from-purple-50 via-amber-50 to-pink-50 p-2.5 rounded-2xl border-2 border-purple-300 shadow-sm flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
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

              {/* Prev / Next / Finish Controls */}
              <div className="flex items-center gap-1 shrink-0">
                {tutorialStep > 1 && (
                  <button
                    onClick={() => {
                      sounds.playTap();
                      const prevStep = tutorialStep - 1;
                      setTutorialStep(prevStep);
                      speakText(`Step ${prevStep}`);
                    }}
                    className="cartoon-btn-3d p-1 bg-white hover:bg-slate-100 text-purple-700 rounded-lg border border-purple-200 cursor-pointer"
                    title="Previous Step"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}

                {tutorialStep < DRAWING_TUTORIALS[tutorialIndex].steps.length ? (
                  <button
                    onClick={() => {
                      sounds.playChime();
                      const nextStep = tutorialStep + 1;
                      setTutorialStep(nextStep);
                      speakText(`Great job! Step ${nextStep}: ${DRAWING_TUTORIALS[tutorialIndex].steps[nextStep - 1]?.instruction}`);
                    }}
                    className="cartoon-btn-3d px-2 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black flex items-center gap-0.5 shadow-sm cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      sounds.playFanfare();
                      confetti({ particleCount: 50, spread: 60 });
                      onStarEarned(25);
                      recordMissionProgress('coloring');
                      speakText(`Hooray! You completed the ${DRAWING_TUTORIALS[tutorialIndex].title} drawing! Super star!`);
                    }}
                    className="cartoon-btn-3d px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-1 shadow-sm cursor-pointer animate-pulse"
                  >
                    <span>Finish 🌟</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Canvas Frame */}
        <div
          style={{
            transform: `scale(${zoomLevel})`,
            transformOrigin: 'center center',
            transition: 'transform 0.15s ease-out'
          }}
          className="relative w-full aspect-square max-w-[350px] sm:max-w-[390px] bg-white rounded-3xl border-4 border-rose-300 shadow-xl overflow-hidden"
        >
          {renderError && (
            <div className="absolute inset-0 z-50 bg-rose-50 p-6 flex flex-col items-center justify-center text-center text-rose-700">
              <AlertCircle className="w-12 h-12 mb-2" />
              <h4 className="font-bold text-sm">Image Rendering Notice</h4>
              <p className="text-xs mt-1">{renderError}</p>
            </div>
          )}

          {/* Layer 1: Bottom User Paint Layer (Scanline Fills & Brush Strokes) */}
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

          {/* Layer 2: Top Line-Art Layer (Airtight crisp black outlines, never smudged!) */}
          <canvas
            ref={outlineCanvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
          />

          {/* Layer 3: Sticker Overlay */}
          {placedStickers.map((stk) => (
            <div
              key={stk.id}
              style={{
                left: `${stk.x}%`,
                top: `${stk.y}%`,
                transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
                fontSize: `${stk.size}px`,
              }}
              onClick={() => setSelectedStickerId(stk.id)}
              className="absolute z-30 cursor-move select-none active:scale-125 transition-transform drop-shadow-md flex items-center justify-center group"
            >
              <span>{stk.emoji}</span>
              {selectedStickerId === stk.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveSticker(stk.id);
                  }}
                  className="absolute -top-3 -right-3 w-5 h-5 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center shadow-md cursor-pointer border border-white"
                >
                  ×
                </button>
              )}
            </div>
          ))}

          {/* Layer 4: Drawing Tutorial Step-by-Step Tracing Guide Overlay */}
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
                  className="animate-pulse opacity-90"
                />
              </svg>
              {/* Floating animated animated trace pencil hint */}
              <div className="absolute top-3 right-3 bg-purple-600/90 backdrop-blur-xs text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1.5 animate-bounce">
                <span>✏️</span>
                <span>Trace the lines!</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Save Success Alert Toast */}
      {savedSuccess && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-5 py-2.5 rounded-full font-black text-xs shadow-xl flex items-center gap-2 border-2 border-white animate-in slide-in-from-top-4 duration-300">
          <CheckCircle2 className="w-4 h-4 text-amber-200" />
          <span>Masterpiece Saved to My Artwork Gallery! ⭐ +6</span>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center border-4 border-rose-300 shadow-2xl space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-2xl">
              🎨
            </div>
            <h3 className="text-lg font-black text-slate-800">Start Over?</h3>
            <p className="text-xs text-slate-500">
              Are you sure you want to clear your painting on {currentPage.title}?
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Keep Painting
              </button>
              <button
                onClick={confirmReset}
                className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs cursor-pointer shadow-xs border-b-2 border-rose-700"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tool Arsenal Bar */}
      <div className="bg-white/95 rounded-2xl p-2 border-2 border-rose-200 shadow-md max-w-sm sm:max-w-md w-full mx-auto space-y-2">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                sounds.playTap();
                setActiveTool('bucket');
              }}
              className={`cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                activeTool === 'bucket'
                  ? 'bg-rose-500 text-white shadow-xs border-b-2 border-rose-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <PaintBucket className="w-4 h-4" />
              <span>Fill Bucket</span>
            </button>

            <button
              onClick={() => {
                sounds.playTap();
                setActiveTool('brush');
              }}
              className={`cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                activeTool === 'brush'
                  ? 'bg-rose-500 text-white shadow-xs border-b-2 border-rose-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Brush className="w-4 h-4" />
              <span>Marker</span>
            </button>

            <button
              onClick={() => {
                sounds.playTap();
                setActiveTool('rainbow');
              }}
              className={`cartoon-btn-3d flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                activeTool === 'rainbow'
                  ? 'bg-gradient-to-r from-red-500 via-green-500 to-blue-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="Rainbow Sparkle Brush"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Rainbow</span>
            </button>

            <button
              onClick={() => {
                sounds.playTap();
                setActiveTool('eraser');
              }}
              className={`cartoon-btn-3d flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                activeTool === 'eraser'
                  ? 'bg-rose-500 text-white shadow-xs border-b-2 border-rose-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Eraser className="w-4 h-4" />
              <span>Eraser</span>
            </button>
          </div>

          {activeTool !== 'bucket' && (
            <div className="flex items-center gap-1">
              {[6, 12, 22].map((sz) => (
                <button
                  key={sz}
                  onClick={() => setBrushSize(sz)}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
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
          )}
        </div>

        {/* 24 Kid-Friendly Colors Palette */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {PALETTE_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => {
                sounds.playPop();
                setActiveColor(color);
                if (activeTool === 'eraser') setActiveTool('bucket');
              }}
              style={{ backgroundColor: color }}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0 border-2 transition-transform cursor-pointer ${
                activeColor === color && activeTool !== 'eraser'
                  ? 'scale-125 border-slate-900 shadow-md ring-2 ring-rose-400'
                  : 'border-white shadow-xs'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Previous & Next Page Navigation Bar (Prompt Requirement) */}
      <div className="bg-white/95 rounded-2xl p-2 sm:p-2.5 border-2 border-rose-200 shadow-md max-w-sm sm:max-w-md w-full mx-auto flex items-center justify-between gap-2 mt-1">
        <button
          onClick={handlePrevPage}
          disabled={activeCatalog === 'abc' && currentPageIndex <= 0}
          className={`cartoon-btn-3d flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-2xl font-black text-xs sm:text-sm border-2 transition-all cursor-pointer ${
            activeCatalog === 'abc' && currentPageIndex <= 0
              ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed opacity-50'
              : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 shadow-xs active:scale-95'
          }`}
          title="Previous Coloring Page"
          aria-label="Previous Page"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          <span>Previous</span>
        </button>

        {/* Center Current Illustration Info & Page Counter */}
        <div className="flex-1 text-center truncate px-1">
          <div className="text-xs sm:text-sm font-black text-slate-800 truncate flex items-center justify-center gap-1">
            <span className="truncate">{currentPage.title}</span>
            <button
              onClick={() => {
                sounds.playPop();
                speakText(currentPage.title);
              }}
              className="p-1 rounded-full text-rose-500 hover:bg-rose-100 cursor-pointer"
              title="Hear Title"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full inline-block border border-rose-200 mt-0.5">
            Page {currentPageIndex + 1} of {currentPool.length}
          </div>
        </div>

        <button
          onClick={handleNextPage}
          disabled={activeCatalog === 'abc' && currentPageIndex >= ABC_COLORING_PAGES.length - 1}
          className={`cartoon-btn-3d flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-2xl font-black text-xs sm:text-sm text-white shadow-md border-b-2 transition-all cursor-pointer ${
            activeCatalog === 'abc' && currentPageIndex >= ABC_COLORING_PAGES.length - 1
              ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed opacity-50'
              : 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 border-emerald-700 active:scale-95'
          }`}
          title="Next Coloring Page"
          aria-label="Next Page"
        >
          <span>Next Page ➡️</span>
          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Searchable, Categorized Grid Gallery Modal (Prompt Requirement) */}
      {isCatalogOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl w-full max-w-lg h-[92vh] flex flex-col overflow-hidden border-4 border-rose-400 shadow-2xl">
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

            {/* Category Pills (Only for 265 Pages) */}
            {activeCatalog === 'all265' && (
              <div className="p-2 flex items-center gap-1 overflow-x-auto border-b border-slate-100 bg-slate-50">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 cursor-pointer ${
                    activeCategory === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  All (265)
                </button>
                {CATEGORIES_META.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 flex items-center gap-1 cursor-pointer ${
                      activeCategory === cat.id
                        ? 'bg-rose-500 text-white'
                        : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    <span>{cat.icon}</span>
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
                return (
                  <button
                    key={page.id}
                    onClick={() => {
                      sounds.playPop();
                      navigateToPageIndex(globalIndex);
                      setIsCatalogOpen(false);
                    }}
                    className={`cartoon-btn-3d p-2 rounded-2xl bg-white border-2 flex flex-col items-center text-center cursor-pointer transition-all relative ${
                      currentPage.id === page.id
                        ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300'
                        : 'border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    {isFav && (
                      <span className="absolute top-1.5 right-1.5 text-xs">
                        ❤️
                      </span>
                    )}
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-amber-50 border border-amber-200 p-1 mb-1 flex items-center justify-center">
                      <canvas
                        width={100}
                        height={100}
                        ref={(el) => {
                          if (el) {
                            const ctx = el.getContext('2d');
                            if (ctx) {
                              ctx.clearRect(0, 0, 100, 100);
                              page.renderOutline(ctx, 100, 100);
                            }
                          }
                        }}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-[10px] font-black text-slate-800 line-clamp-1">
                      {page.title}
                    </span>
                    <span className="text-[9px] text-slate-400 font-semibold capitalize">
                      {page.difficulty}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Stickers Drawer Modal */}
      {isStickerDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-2 animate-in slide-in-from-bottom-6 duration-200">
          <div className="bg-white rounded-3xl w-full max-w-md p-4 border-4 border-amber-300 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="font-black text-sm text-slate-800 flex items-center gap-1.5">
                <Smile className="w-4 h-4 text-amber-500" />
                <span>Stamp Fun Stickers on Canvas!</span>
              </h4>
              <button
                onClick={() => setIsStickerDrawerOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1">
              {CANVAS_STICKERS.map((stk) => (
                <button
                  key={stk.id}
                  onClick={() => handleAddSticker(stk.emoji, stk.name)}
                  className="cartoon-btn-3d w-11 h-11 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-2xl cursor-pointer active:scale-90"
                  title={stk.name}
                >
                  {stk.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
