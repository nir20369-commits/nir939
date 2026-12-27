import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { FloatingBackButton } from '../components/FloatingBackButton';
import { MasteryStars } from '../components/MasteryStars';
import { RewardedAdModal } from '../components/RewardedAdModal';
import {
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Grid,
  HelpCircle,
  Hash,
  Zap,
  Sparkles,
  Shuffle,
  Volume2,
  Image as ImageIcon,
  Wand2,
  X,
  Puzzle,
  CheckCircle2,
} from 'lucide-react';
import {
  getActivityMasteryStars,
  getCategoryMasteryStats,
  MasteryStarRating,
  recordActivityMastery,
  subscribeProgressDatabase,
} from '../services/progressDatabase';
import { adMobService } from '../services/adMobService';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import {
  PUZZLE_ASSETS,
  PUZZLE_CATEGORIES,
  PuzzleAsset,
  PuzzleCategory,
  getPuzzlesByCategory,
} from '../data/puzzleAssets';
import jigsawHeroPromax from '../assets/images/puzzle_world_clear_1798355143720.jpg';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import {
  BOUNCY_CARD_SPRING,
  BOUNCY_TAP_SPRING,
  SpringModalOverlay,
  SpringModalPanel,
} from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';

export interface JigsawPuzzleScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  initialPuzzleId?: string;
}

interface PieceMaskData {
  index: number;
  row: number;
  col: number;
  dataUrl: string;
  previewUrl: string;
}

export interface JigsawRecord {
  puzzleId: string;
  gridSize: number;
  difficulty: string;
  completed: boolean;
  stars?: 1 | 2 | 3;
  completedAt: string;
}

const ART_RESOLUTION = 640;
const TAB_OVERHANG_RATIO = 0.22; // exact tab protrusion outside each cell (22%)

function computeJigsawMasteryStars(mistakes: number, hintsUsed: number): 1 | 2 | 3 {
  if (hintsUsed === 0 && mistakes <= 2) return 3;
  if (hintsUsed <= 1 && mistakes <= 6) return 2;
  return 1;
}

function getHorizontalTabSign(r: number, c: number, grid: number): -1 | 0 | 1 {
  if (c < 0 || c >= grid - 1) return 0;
  return (r * 3 + c * 5) % 2 === 0 ? 1 : -1;
}

function getVerticalTabSign(r: number, c: number, grid: number): -1 | 0 | 1 {
  if (r < 0 || r >= grid - 1) return 0;
  return (r * 7 + c * 3) % 2 === 0 ? 1 : -1;
}

/**
 * Traces a classic interlocking jigsaw puzzle tile path around rect (x, y, w, h).
 * Signs: +1 = outward tab, -1 = inward notch, 0 = straight outer border.
 */
function traceJigsawPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  top: -1 | 0 | 1,
  right: -1 | 0 | 1,
  bottom: -1 | 0 | 1,
  left: -1 | 0 | 1
) {
  const neck = 0.36;
  const shoulder = 0.41;
  const tip = 0.5;
  const rightShoulder = 0.59;
  const rightNeck = 0.64;
  const tabDepthH = h * 0.2;
  const tabDepthW = w * 0.2;

  ctx.beginPath();
  ctx.moveTo(x, y);

  // Top edge (left -> right)
  if (top === 0) {
    ctx.lineTo(x + w, y);
  } else {
    const dir = -top; // outward is up (-y)
    ctx.lineTo(x + w * neck, y);
    ctx.bezierCurveTo(
      x + w * shoulder,
      y + dir * tabDepthH * 0.15,
      x + w * (neck - 0.03),
      y + dir * tabDepthH,
      x + w * tip,
      y + dir * tabDepthH
    );
    ctx.bezierCurveTo(
      x + w * (rightNeck + 0.03),
      y + dir * tabDepthH,
      x + w * rightShoulder,
      y + dir * tabDepthH * 0.15,
      x + w * rightNeck,
      y
    );
    ctx.lineTo(x + w, y);
  }

  // Right edge (top -> bottom)
  if (right === 0) {
    ctx.lineTo(x + w, y + h);
  } else {
    const dir = right; // outward is right (+x)
    ctx.lineTo(x + w, y + h * neck);
    ctx.bezierCurveTo(
      x + w + dir * tabDepthW * 0.15,
      y + h * shoulder,
      x + w + dir * tabDepthW,
      y + h * (neck - 0.03),
      x + w + dir * tabDepthW,
      y + h * tip
    );
    ctx.bezierCurveTo(
      x + w + dir * tabDepthW,
      y + h * (rightNeck + 0.03),
      x + w + dir * tabDepthW * 0.15,
      y + h * rightShoulder,
      x + w,
      y + h * rightNeck
    );
    ctx.lineTo(x + w, y + h);
  }

  // Bottom edge (right -> left)
  if (bottom === 0) {
    ctx.lineTo(x, y + h);
  } else {
    const dir = bottom; // outward is down (+y)
    ctx.lineTo(x + w * rightNeck, y + h);
    ctx.bezierCurveTo(
      x + w * rightShoulder,
      y + h + dir * tabDepthH * 0.15,
      x + w * (rightNeck + 0.03),
      y + h + dir * tabDepthH,
      x + w * tip,
      y + h + dir * tabDepthH
    );
    ctx.bezierCurveTo(
      x + w * (neck - 0.03),
      y + h + dir * tabDepthH,
      x + w * shoulder,
      y + h + dir * tabDepthH * 0.15,
      x + w * neck,
      y + h
    );
    ctx.lineTo(x, y + h);
  }

  // Left edge (bottom -> top)
  if (left === 0) {
    ctx.lineTo(x, y);
  } else {
    const dir = -left; // outward is left (-x)
    ctx.lineTo(x, y + h * rightNeck);
    ctx.bezierCurveTo(
      x + dir * tabDepthW * 0.15,
      y + h * rightShoulder,
      x + dir * tabDepthW,
      y + h * (rightNeck + 0.03),
      x + dir * tabDepthW,
      y + h * tip
    );
    ctx.bezierCurveTo(
      x + dir * tabDepthW,
      y + h * (neck - 0.03),
      x + dir * tabDepthW * 0.15,
      y + h * shoulder,
      x,
      y + h * neck
    );
    ctx.lineTo(x, y);
  }

  ctx.closePath();
}

export const JigsawPuzzleScreen: React.FC<JigsawPuzzleScreenProps> = ({
  onBack,
  onStarEarned,
  initialPuzzleId,
}) => {
  const initialIdx = useMemo(() => {
    if (initialPuzzleId) {
      const found = PUZZLE_ASSETS.findIndex((p) => p.id === initialPuzzleId);
      if (found >= 0) return found;
    }
    return 0;
  }, [initialPuzzleId]);

  const [sceneIdx, setSceneIdx] = useState(initialIdx);
  const [gridSize, setGridSize] = useState<2 | 3 | 4 | 5>(2);
  const [pieceStyle, setPieceStyle] = useState<'jigsaw' | 'tiles'>('jigsaw');
  const totalPieces = gridSize * gridSize;

  const currentScene: PuzzleAsset = PUZZLE_ASSETS[sceneIdx] || PUZZLE_ASSETS[0];

  const [masterArtUrl, setMasterArtUrl] = useState<string>(currentScene.imageUrl);
  const [pieceMasks, setPieceMasks] = useState<PieceMaskData[]>([]);
  const [isLoadingPieces, setIsLoadingPieces] = useState(true);

  const [placedSlots, setPlacedSlots] = useState<(number | null)[]>([]);
  const [trayPieces, setTrayPieces] = useState<number[]>([]);
  const [selectedTrayPiece, setSelectedTrayPiece] = useState<number | null>(null);
  const [hintSlot, setHintSlot] = useState<number | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [bouncingSlot, setBouncingSlot] = useState<number | null>(null);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [snapBurstSlot, setSnapBurstSlot] = useState<{ slotIdx: number; key: number } | null>(null);

  const [draggingPiece, setDraggingPiece] = useState<number | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const [mistakesCount, setMistakesCount] = useState(0);
  const [hintsUsedCount, setHintsUsedCount] = useState(0);
  const [roundMasteryStars, setRoundMasteryStars] = useState<1 | 2 | 3>(3);

  const [isCompleted, setIsCompleted] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [showSlotNumbers, setShowSlotNumbers] = useState(false);
  const [isPeekOpen, setIsPeekOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<PuzzleCategory | 'All'>('All');
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [, setMasteryVersion] = useState(0);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const trayScrollRef = useRef<HTMLDivElement | null>(null);
  const hasAwardedVictoryRef = useRef(false);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const buildIdRef = useRef(0);

  const [completedRecords, setCompletedRecords] = useState<Record<string, JigsawRecord>>(() => {
    try {
      const saved = localStorage.getItem('kids_jigsaw_progress_v2');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const unsubDb = subscribeProgressDatabase(() => setMasteryVersion((v) => v + 1));
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      unsubDb();
      unsubBoost();
    };
  }, []);

  const currentPuzzleKey = `${currentScene.id}_${gridSize}x${gridSize}`;
  const currentActivityId = `jigsaw_${currentScene.id}_${gridSize}`;
  const persistedBestStars: MasteryStarRating = Math.max(
    getActivityMasteryStars(currentActivityId),
    completedRecords[currentPuzzleKey]?.stars ??
      (completedRecords[currentPuzzleKey]?.completed ? 1 : 0)
  ) as MasteryStarRating;
  const categoryMastery = getCategoryMasteryStats('jigsaw', PUZZLE_ASSETS.length);

  const placedCount = useMemo(
    () => placedSlots.reduce<number>((acc, slot) => (slot !== null ? acc + 1 : acc), 0),
    [placedSlots]
  );
  const progressPct = totalPieces > 0 ? Math.round((placedCount / totalPieces) * 100) : 0;

  const generatePiecesFromCanvas = useCallback(
    (grid: number, mode: 'jigsaw' | 'tiles', artCanvas: HTMLCanvasElement): PieceMaskData[] => {
      const pieces: PieceMaskData[] = [];
      const cellW = artCanvas.width / grid;
      const cellH = artCanvas.height / grid;
      const pad = mode === 'jigsaw' ? Math.round(cellW * TAB_OVERHANG_RATIO) : 0;
      const outW = Math.round(cellW + pad * 2);
      const outH = Math.round(cellH + pad * 2);

      for (let r = 0; r < grid; r++) {
        for (let c = 0; c < grid; c++) {
          const pieceIdx = r * grid + c;
          const tileCanvas = document.createElement('canvas');
          tileCanvas.width = outW;
          tileCanvas.height = outH;
          const ctx = tileCanvas.getContext('2d');
          if (!ctx) continue;

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          const top: -1 | 0 | 1 = r === 0 ? 0 : (-getVerticalTabSign(r - 1, c, grid) as -1 | 1);
          const right = getHorizontalTabSign(r, c, grid);
          const bottom = getVerticalTabSign(r, c, grid);
          const left: -1 | 0 | 1 = c === 0 ? 0 : (-getHorizontalTabSign(r, c - 1, grid) as -1 | 1);

          if (mode === 'jigsaw') {
            traceJigsawPath(ctx, pad, pad, cellW, cellH, top, right, bottom, left);
          } else {
            const cornerR = Math.max(6, Math.min(18, cellW * 0.1));
            ctx.beginPath();
            ctx.roundRect(2, 2, cellW - 4, cellH - 4, cornerR);
          }

          ctx.save();
          ctx.clip();
          ctx.drawImage(artCanvas, pad - c * cellW, pad - r * cellH, artCanvas.width, artCanvas.height);

          // Subtle glossy bevel inside each piece
          if (mode === 'jigsaw') {
            traceJigsawPath(ctx, pad, pad, cellW, cellH, top, right, bottom, left);
            ctx.lineWidth = Math.max(2, cellW * 0.025);
            ctx.strokeStyle = 'rgba(255,255,255,0.68)';
            ctx.stroke();
          }
          ctx.restore();

          // Crisp outer dark rim for crystal-clear piece visibility
          if (mode === 'jigsaw') {
            traceJigsawPath(ctx, pad, pad, cellW, cellH, top, right, bottom, left);
            ctx.lineWidth = Math.max(1.5, cellW * 0.014);
            ctx.strokeStyle = 'rgba(17, 31, 56, 0.38)';
            ctx.stroke();
          } else {
            ctx.strokeStyle = 'rgba(255,255,255,0.75)';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.strokeStyle = 'rgba(17, 31, 56, 0.25)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          const url = tileCanvas.toDataURL('image/png');
          pieces.push({
            index: pieceIdx,
            row: r,
            col: c,
            dataUrl: url,
            previewUrl: url,
          });
        }
      }

      return pieces;
    },
    []
  );

  // Load real AI cartoon image (with cache + fallback canvas drawer) & slice pieces
  useEffect(() => {
    const thisBuildId = ++buildIdRef.current;
    hasAwardedVictoryRef.current = false;
    setIsLoadingPieces(true);

    const indices = Array.from({ length: totalPieces }, (_, i) => i);
    setPlacedSlots(new Array(totalPieces).fill(null));
    setTrayPieces([...indices].sort(() => Math.random() - 0.5));
    setSelectedTrayPiece(null);
    setHintSlot(null);
    setHoverSlot(null);
    setDraggingPiece(null);
    setMistakesCount(0);
    setHintsUsedCount(0);
    setIsCompleted(false);

    const buildFromSource = (imgEl: HTMLImageElement | null) => {
      if (thisBuildId !== buildIdRef.current) return;
      const artCanvas = document.createElement('canvas');
      artCanvas.width = ART_RESOLUTION;
      artCanvas.height = ART_RESOLUTION;
      const ctx = artCanvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (imgEl && imgEl.naturalWidth > 0) {
        // Cover-crop square cleanly with zero distortion
        const srcW = imgEl.naturalWidth;
        const srcH = imgEl.naturalHeight;
        const scale = Math.max(ART_RESOLUTION / srcW, ART_RESOLUTION / srcH);
        const drawW = srcW * scale;
        const drawH = srcH * scale;
        const dx = (ART_RESOLUTION - drawW) / 2;
        const dy = (ART_RESOLUTION - drawH) / 2;
        ctx.drawImage(imgEl, dx, dy, drawW, drawH);
        setMasterArtUrl(currentScene.imageUrl);
      } else {
        currentScene.drawScene(ctx, ART_RESOLUTION, ART_RESOLUTION);
        setMasterArtUrl(artCanvas.toDataURL('image/png'));
      }

      const pieces = generatePiecesFromCanvas(gridSize, pieceStyle, artCanvas);
      if (thisBuildId !== buildIdRef.current) return;
      setPieceMasks(pieces);
      setIsLoadingPieces(false);
    };

    const cached = imageCacheRef.current.get(currentScene.imageUrl);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      buildFromSource(cached);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      imageCacheRef.current.set(currentScene.imageUrl, img);
      buildFromSource(img);
    };
    img.onerror = () => {
      buildFromSource(null);
    };
    img.src = currentScene.imageUrl;
  }, [sceneIdx, gridSize, pieceStyle, totalPieces, currentScene, generatePiecesFromCanvas]);

  const triggerSlotSnapEffects = useCallback((slotIdx: number) => {
    sounds.playPuzzleSnapCheer();
    setBouncingSlot(slotIdx);
    const key = Date.now() + slotIdx;
    setSnapBurstSlot({ slotIdx, key });
    window.setTimeout(() => {
      setBouncingSlot((cur) => (cur === slotIdx ? null : cur));
    }, 520);
    window.setTimeout(() => {
      setSnapBurstSlot((cur) => (cur?.key === key ? null : cur));
    }, 640);
  }, []);

  const triggerWrongSlotFeedback = useCallback((slotIdx: number) => {
    sounds.playCartoonBoing();
    setMistakesCount((m) => m + 1);
    setWrongSlot(slotIdx);
    window.setTimeout(() => {
      setWrongSlot((cur) => (cur === slotIdx ? null : cur));
    }, 450);
  }, []);

  const checkVictory = useCallback(
    (slots: (number | null)[], finalMistakes: number, finalHints: number) => {
      const allPlacedCorrectly = slots.every((p, idx) => p === idx);
      if (allPlacedCorrectly && !hasAwardedVictoryRef.current) {
        hasAwardedVictoryRef.current = true;
        const earnedMastery = computeJigsawMasteryStars(finalMistakes, finalHints);
        setRoundMasteryStars(earnedMastery);
        setIsCompleted(true);

        const baseStars = gridSize === 2 ? 6 : gridSize === 3 ? 10 : gridSize === 4 ? 15 : 20;
        const masteryBonus = earnedMastery === 3 ? 4 : earnedMastery === 2 ? 2 : 0;
        const starsToAward = baseStars + masteryBonus;

        fireWandConfetti({ particleCount: 72, spread: 82, origin: { y: 0.56 } });
        triggerCelebration({
          title: `Puzzle Completed! (${earnedMastery}/3 ★)`,
          subtitle: `Awesome! You solved ${currentScene.name}!`,
          icon: currentScene.emoji,
          stars: starsToAward,
          duration: 4600,
        });
        speakText(
          `Awesome! You earned ${earnedMastery} stars completing the ${currentScene.name} puzzle!`
        );

        onStarEarned(starsToAward);
        recordMissionProgress('puzzles', 1);

        recordActivityMastery(
          currentActivityId,
          'jigsaw',
          `Jigsaw: ${currentScene.name} (${gridSize * gridSize} pcs)`,
          earnedMastery,
          { puzzleId: currentScene.id, gridSize, mistakes: finalMistakes, hintsUsed: finalHints }
        );

        setCompletedRecords((prev) => {
          const prevStars = prev[currentPuzzleKey]?.stars ?? 0;
          const record: JigsawRecord = {
            puzzleId: currentScene.id,
            gridSize,
            difficulty: `${gridSize * gridSize} pieces`,
            completed: true,
            stars: Math.max(prevStars, earnedMastery) as 1 | 2 | 3,
            completedAt: new Date().toISOString(),
          };
          const next = { ...prev, [currentPuzzleKey]: record };
          try {
            localStorage.setItem('kids_jigsaw_progress_v2', JSON.stringify(next));
          } catch {}
          return next;
        });
      }
    },
    [currentScene, gridSize, onStarEarned, currentPuzzleKey, currentActivityId]
  );

  const placePieceAtSlot = useCallback(
    (pieceIdx: number, slotIdx: number, hintDelta = 0) => {
      if (placedSlots[slotIdx] !== null) return false;
      if (pieceIdx !== slotIdx) {
        triggerWrongSlotFeedback(slotIdx);
        speakText('Try another spot!');
        return false;
      }

      triggerSlotSnapEffects(slotIdx);
      const updated = [...placedSlots];
      updated[slotIdx] = pieceIdx;
      setPlacedSlots(updated);
      setTrayPieces((prev) => prev.filter((p) => p !== pieceIdx));
      setSelectedTrayPiece(null);
      setHintSlot(null);
      setHoverSlot(null);

      checkVictory(updated, mistakesCount, hintsUsedCount + hintDelta);
      return true;
    },
    [placedSlots, mistakesCount, hintsUsedCount, triggerSlotSnapEffects, triggerWrongSlotFeedback, checkVictory]
  );

  const handleSlotClick = (slotIdx: number) => {
    if (selectedTrayPiece === null || placedSlots[slotIdx] !== null) return;
    placePieceAtSlot(selectedTrayPiece, slotIdx);
  };

  const getSlotUnderPoint = useCallback(
    (clientX: number, clientY: number): number | null => {
      const board = boardRef.current;
      if (!board) return null;
      const rect = board.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const col = Math.floor(((clientX - rect.left) / rect.width) * gridSize);
      const row = Math.floor(((clientY - rect.top) / rect.height) * gridSize);
      if (col < 0 || col >= gridSize || row < 0 || row >= gridSize) return null;
      return row * gridSize + col;
    },
    [gridSize]
  );

  const handlePointerDownPiece = (pieceIdx: number, e: React.PointerEvent) => {
    e.preventDefault();
    sounds.playBloop();
    setDraggingPiece(pieceIdx);
    setSelectedTrayPiece(pieceIdx);
    setDragPos({ x: e.clientX, y: e.clientY });
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setHoverSlot(null);
  };

  // Global window pointer listeners guarantee dragging NEVER gets stuck on touch/mouse
  useEffect(() => {
    if (draggingPiece === null) return;

    const handleMove = (e: PointerEvent) => {
      setDragPos({ x: e.clientX, y: e.clientY });
      if (dragStartRef.current) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        if (Math.hypot(dx, dy) > 8) {
          dragStartRef.current.moved = true;
        }
      }
      setHoverSlot(getSlotUnderPoint(e.clientX, e.clientY));
    };

    const handleFinish = (e: PointerEvent) => {
      const didMove = Boolean(dragStartRef.current?.moved);
      const targetSlot = getSlotUnderPoint(e.clientX, e.clientY);

      if (didMove && targetSlot !== null) {
        placePieceAtSlot(draggingPiece, targetSlot);
      }
      setDraggingPiece(null);
      setHoverSlot(null);
      dragStartRef.current = null;
    };

    const handleCancel = () => {
      setDraggingPiece(null);
      setHoverSlot(null);
      dragStartRef.current = null;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleFinish);
    window.addEventListener('pointercancel', handleCancel);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleFinish);
      window.removeEventListener('pointercancel', handleCancel);
    };
  }, [draggingPiece, getSlotUnderPoint, placePieceAtSlot]);

  const scrollTrayToPiece = (pieceIdx: number) => {
    const container = trayScrollRef.current;
    if (!container) return;
    const node = container.querySelector(`[data-tray-piece="${pieceIdx}"]`) as HTMLElement | null;
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  const handleShowHint = () => {
    sounds.playPop();
    const firstEmpty = placedSlots.findIndex((s) => s === null);
    if (firstEmpty !== -1) {
      setHintsUsedCount((h) => h + 1);
      setSelectedTrayPiece(firstEmpty);
      setHintSlot(firstEmpty);
      scrollTrayToPiece(firstEmpty);
      speakText(`Find piece ${firstEmpty + 1}! It snaps right into the glowing spot.`);
    }
  };

  const handleAutoSnapOne = () => {
    const firstEmpty = placedSlots.findIndex((s) => s === null);
    if (firstEmpty === -1 || isCompleted) return;
    setHintsUsedCount((h) => h + 1);
    placePieceAtSlot(firstEmpty, firstEmpty, 1);
  };

  const handleShuffleTray = () => {
    if (trayPieces.length <= 1) return;
    sounds.playMagicSparkTap();
    setTrayPieces((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  };

  const handleRestart = () => {
    sounds.playPop();
    hasAwardedVictoryRef.current = false;
    const indices = Array.from({ length: totalPieces }, (_, i) => i);
    setPlacedSlots(new Array(totalPieces).fill(null));
    setTrayPieces([...indices].sort(() => Math.random() - 0.5));
    setSelectedTrayPiece(null);
    setHintSlot(null);
    setHoverSlot(null);
    setWrongSlot(null);
    setMistakesCount(0);
    setHintsUsedCount(0);
    setIsCompleted(false);
  };

  const handleGoPrevPuzzle = () => {
    sounds.playPop();
    setSceneIdx((prev) => (prev - 1 + PUZZLE_ASSETS.length) % PUZZLE_ASSETS.length);
  };

  const handleGoNextPuzzle = () => {
    sounds.playPop();
    setSceneIdx((prev) => (prev + 1) % PUZZLE_ASSETS.length);
  };

  const filteredScenes =
    catalogFilter === 'All' ? PUZZLE_ASSETS : getPuzzlesByCategory(catalogFilter);

  const pieceOverhangPct = pieceStyle === 'jigsaw' ? TAB_OVERHANG_RATIO * 100 : 0;
  const activePieceMask =
    draggingPiece !== null ? pieceMasks.find((p) => p.index === draggingPiece) : undefined;

  return (
    <div className="relative flex-1 w-full bg-gradient-to-br from-[#FFF6DD] via-[#EBF5FF] to-[#FFEAF6] text-[#111F38] flex flex-col overflow-y-auto overflow-x-hidden select-none">
      {/* Crisp Back Button + Mastery & Booster HUD */}
      <FloatingBackButton
        onBack={onBack}
        label="Home"
        rightSlot={
          <div className="flex items-center gap-1.5">
            {boostRemainingSec > 0 && (
              <div className="min-h-[44px] px-3 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 border-2 border-white shadow-sm flex items-center gap-1 text-[11px] font-black text-amber-950 whitespace-nowrap tabular-nums">
                <Zap className="w-3.5 h-3.5 fill-amber-950" />
                <span>2× {Math.ceil(boostRemainingSec / 60)}m</span>
              </div>
            )}

            <div className="min-h-[44px] px-3 rounded-full bg-white border-2 border-[#D0E0F7] shadow-sm flex items-center gap-2 text-xs font-black text-[#111F38] whitespace-nowrap tabular-nums">
              <MasteryStars stars={persistedBestStars} size="xs" />
              <span className="hidden sm:inline text-slate-300">·</span>
              <span className="hidden sm:inline text-amber-700">
                {categoryMastery.earnedStars} ★
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                setIsRewardModalOpen(true);
              }}
              className="min-h-[44px] px-3 rounded-full bg-gradient-to-b from-[#FFE071] to-[#F59E0B] border-2 border-white shadow-sm flex items-center gap-1 text-xs font-black text-amber-950 cursor-pointer whitespace-nowrap"
              aria-label="Boost stars with short clip"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>+30 ★</span>
            </motion.button>
          </div>
        }
      />

      <div className="relative z-10 max-w-5xl w-full mx-auto px-3 sm:px-5 pt-16 sm:pt-20 pb-5 flex flex-col gap-3 flex-1 justify-between">
        {/* Live Ultra-HD AI Cartoon Hero Banner showing the active puzzle picture */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={BOUNCY_CARD_SPRING}
          className="shrink-0"
        >
          <GameHeroBanner
            compact
            imageSrc={currentScene.imageUrl || jigsawHeroPromax}
            imageAlt={currentScene.description}
            kicker="Ultra-HD AI Cartoon Jigsaw"
            title={currentScene.name}
            subtitle={`${totalPieces} ${pieceStyle === 'jigsaw' ? 'Jigsaw' : 'Tile'} Pieces · ${currentScene.category}`}
            voiceGuide={`${currentScene.name}! ${currentScene.description}`}
            borderClassName="border-[#D0E0F7]"
            bgClassName="bg-gradient-to-br from-amber-50 to-sky-50"
          />
        </motion.div>

        {/* Clean Puzzle Controls Bar (Grid Size + Shape Style + All Puzzles Picker) */}
        <div className="bg-white rounded-[22px] p-3 sm:px-4 border-2 border-[#D0E0F7] shadow-[0_8px_20px_-12px_rgba(17,31,56,0.18),0_4px_0_rgba(172,200,240,0.72)] shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setIsPeekOpen(true);
                  }}
                  aria-label="Preview full puzzle picture"
                  className="w-11 h-11 rounded-[14px] overflow-hidden border-2 border-[#BFD6F6] shadow-xs shrink-0 cursor-pointer relative group"
                >
                  {currentScene.imageUrl ? (
                    <img
                      src={currentScene.imageUrl}
                      alt={currentScene.name}
                      className="w-full h-full object-cover transition-transform duration-150 group-hover:scale-110"
                    />
                  ) : (
                    <span className="text-xl flex items-center justify-center w-full h-full">🧩</span>
                  )}
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-[#111F38] leading-tight truncate">
                      {currentScene.name}
                    </h2>
                    <MasteryStars stars={persistedBestStars} size="xs" />
                  </div>
                  <p className="text-xs font-bold text-[#435775] tabular-nums">
                    {placedCount}/{totalPieces} Placed · {hintsUsedCount} hints · {mistakesCount} misses
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setIsCatalogOpen(true);
                }}
                className="sm:hidden min-h-[42px] px-3 rounded-[14px] bg-gradient-to-b from-amber-300 to-amber-400 border-2 border-b-[3px] border-amber-600 text-amber-950 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Grid className="w-4 h-4" />
                <span>{PUZZLE_ASSETS.length}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {/* Piece Count Selector */}
              <div className="grid grid-cols-4 gap-1 flex-1 sm:flex-initial bg-[#EFF5FF] p-1 rounded-[14px] border border-[#CFE0F7]">
                {([2, 3, 4, 5] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setGridSize(g);
                    }}
                    className={`min-h-[38px] px-2.5 rounded-[10px] text-xs font-black cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
                      gridSize === g
                        ? 'bg-gradient-to-b from-[#3B82F6] to-[#2563EB] text-white shadow-xs'
                        : 'text-[#111F38] hover:bg-white'
                    }`}
                  >
                    {g * g}p
                  </button>
                ))}
              </div>

              {/* Interlocking Jigsaw vs Square Tiles Toggle */}
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setPieceStyle((s) => (s === 'jigsaw' ? 'tiles' : 'jigsaw'));
                }}
                title="Switch between interlocking jigsaw pieces and square tiles"
                aria-label="Toggle piece shape style"
                className={`min-h-[44px] px-3 rounded-[14px] text-xs font-black border-2 border-b-[3px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  pieceStyle === 'jigsaw'
                    ? 'bg-[#F4EFFF] text-[#5B21B6] border-[#C4B5FD] border-b-[#8B5CF6]'
                    : 'bg-[#E6F1FF] text-[#1D4ED8] border-[#BFDBFE] border-b-[#60A5FA]'
                }`}
              >
                <Puzzle className="w-4 h-4 shrink-0" />
                <span>{pieceStyle === 'jigsaw' ? 'Jigsaw' : 'Tiles'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setIsCatalogOpen(true);
                }}
                className="hidden sm:flex min-h-[44px] px-3.5 rounded-[14px] bg-gradient-to-b from-amber-300 to-amber-400 hover:brightness-105 border-2 border-b-[3px] border-amber-600 text-amber-950 text-xs font-black items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Grid className="w-4 h-4" />
                <span>All {PUZZLE_ASSETS.length}</span>
              </button>
            </div>
          </div>

          {/* Crisp Live Solve Progress Bar */}
          <div className="mt-2.5 h-2.5 w-full rounded-full bg-[#EFF5FF] border border-[#CFE0F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#10B981] transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Main Play Area: Crisp Board + Full Tool Bar + Real Cartoon Piece Tray */}
        <div className="flex-1 w-full flex flex-col items-center justify-center gap-3">
          <div className="w-full max-w-[350px] sm:max-w-[430px] lg:max-w-[470px] bg-white p-2.5 sm:p-3 rounded-[26px] border-2 border-[#C8DCF8] shadow-[0_14px_28px_-14px_rgba(17,31,56,0.22),0_5px_0_rgba(162,196,242,0.78)]">
            <div
              ref={boardRef}
              className="relative w-full aspect-square rounded-[18px] bg-[#FFF8E8] border-2 border-[#F3D082] overflow-hidden"
            >
              {showGuide && masterArtUrl && (
                <img
                  src={masterArtUrl}
                  alt="Guide"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover opacity-28 pointer-events-none"
                />
              )}

              {isLoadingPieces && (
                <div className="absolute inset-0 bg-white/85 flex flex-col items-center justify-center gap-2 z-20">
                  <span className="text-3xl animate-bounce">{currentScene.emoji}</span>
                  <span className="text-xs font-extrabold text-[#1D4ED8]">
                    Cutting HD cartoon pieces...
                  </span>
                </div>
              )}

              <div
                className="w-full h-full grid relative"
                style={{
                  gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                  gridTemplateRows: `repeat(${gridSize}, 1fr)`,
                }}
              >
                {Array.from({ length: totalPieces }, (_, slotIdx) => {
                  const placedPieceIdx = placedSlots[slotIdx];
                  const piece =
                    placedPieceIdx !== null
                      ? pieceMasks.find((p) => p.index === placedPieceIdx)
                      : null;
                  const isHinted = hintSlot === slotIdx;
                  const isHovered = hoverSlot === slotIdx && placedPieceIdx === null;
                  const isWrong = wrongSlot === slotIdx;

                  return (
                    <div
                      key={slotIdx}
                      onClick={() => handleSlotClick(slotIdx)}
                      className={`relative border border-[#D4E2F6]/65 flex items-center justify-center cursor-pointer transition-colors ${
                        isWrong
                          ? 'bg-rose-200/70 animate-shake'
                          : isHinted
                          ? 'ring-4 ring-inset ring-amber-400 bg-amber-200/45 z-10'
                          : isHovered
                          ? 'ring-4 ring-inset ring-[#3B82F6] bg-sky-200/45 z-10'
                          : placedPieceIdx !== null
                          ? 'bg-transparent'
                          : 'hover:bg-amber-100/45'
                      }`}
                    >
                      {piece && piece.dataUrl && (
                        <img
                          src={piece.dataUrl}
                          alt={`Piece ${slotIdx + 1}`}
                          draggable={false}
                          style={{
                            left: `-${pieceOverhangPct}%`,
                            top: `-${pieceOverhangPct}%`,
                            width: `${100 + pieceOverhangPct * 2}%`,
                            height: `${100 + pieceOverhangPct * 2}%`,
                            maxWidth: 'none',
                          }}
                          className={`absolute pointer-events-none select-none z-[2] ${
                            bouncingSlot === slotIdx ? 'sticker-spring-in' : ''
                          }`}
                        />
                      )}

                      {snapBurstSlot?.slotIdx === slotIdx && (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
                          {Array.from({ length: 8 }, (_, bIdx) => {
                            const rad = (bIdx / 8) * Math.PI * 2;
                            const palette = ['#FACC15', '#EC4899', '#38BDF8', '#10B981'];
                            return (
                              <span
                                key={bIdx}
                                style={{
                                  transform: `translate(${Math.cos(rad) * 26}px, ${Math.sin(rad) * 26}px)`,
                                  backgroundColor: palette[bIdx % palette.length],
                                }}
                                className="absolute w-2.5 h-2.5 rounded-full border border-white animate-ping"
                              />
                            );
                          })}
                          <span className="text-lg">✨</span>
                        </div>
                      )}

                      {placedPieceIdx === null && showSlotNumbers && (
                        <span className="text-xs sm:text-sm font-black text-[#111F38]/75 bg-white/80 px-1.5 py-0.5 rounded-md select-none tabular-nums">
                          {slotIdx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Crisp Victory Overlay showing the Completed Ultra-HD AI Cartoon Picture */}
              {isCompleted && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={BOUNCY_CARD_SPRING}
                  className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center p-4 text-center gap-2 z-30"
                >
                  <div className="w-20 h-20 rounded-[18px] overflow-hidden border-[3px] border-amber-400 shadow-md flex items-center justify-center bg-amber-50">
                    {currentScene.imageUrl ? (
                      <img
                        src={currentScene.imageUrl}
                        alt={currentScene.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl">🧩</span>
                    )}
                  </div>
                  <MasteryStars stars={roundMasteryStars} size="lg" animated showLabel />

                  <h3 className="font-['Fredoka','Nunito',sans-serif] text-xl font-bold text-[#111F38]">
                    Puzzle Solved!
                  </h3>
                  <p className="text-xs font-bold text-[#435775]">
                    {currentScene.name} · {totalPieces} pieces · {mistakesCount} misses
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      setIsRewardModalOpen(true);
                    }}
                    className="min-h-[42px] w-full max-w-[260px] px-3 py-1.5 rounded-[14px] bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-400 text-amber-950 font-black text-xs border-2 border-b-[3px] border-amber-600 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Watch Clip · +30 ★ &amp; 2× Boost</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5 w-full max-w-[260px]">
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="min-h-[44px] px-3 py-2 rounded-[14px] bg-white text-[#111F38] font-black text-xs border-2 border-b-[3px] border-slate-300 cursor-pointer whitespace-nowrap"
                    >
                      Play Again
                    </button>
                    <button
                      type="button"
                      onClick={handleGoNextPuzzle}
                      className="min-h-[44px] px-3 py-2 rounded-[14px] bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-xs border-2 border-b-[3px] border-emerald-800 cursor-pointer whitespace-nowrap"
                    >
                      Next Puzzle
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Complete Pro-Max Puzzle Tool Studio + Piece Tray */}
          <div className="w-full max-w-[520px] bg-white rounded-[24px] p-3 border-2 border-[#C8DCF8] shadow-[0_12px_24px_-14px_rgba(17,31,56,0.2),0_4px_0_rgba(172,200,240,0.75)] flex flex-col gap-2.5">
            {/* Full Tool Action Row (all cleanly labeled & ≥42px touch targets) */}
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setIsPeekOpen(true);
                }}
                aria-label="Peek full picture"
                className="min-h-[44px] rounded-[12px] bg-[#E8F2FF] hover:bg-[#D4E7FF] text-[#1D4ED8] border border-[#BFDBFE] border-b-[3px] border-b-[#93C5FD] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Peek</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setShowGuide((v) => !v);
                }}
                aria-label="Toggle ghost guide"
                className={`min-h-[44px] rounded-[12px] border border-b-[3px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cursor-pointer ${
                  showGuide
                    ? 'bg-[#2563EB] text-white border-[#1D4ED8] border-b-[#1E3A8A]'
                    : 'bg-[#F8FBFF] hover:bg-[#E8F2FF] text-[#435775] border-[#D0E0F7] border-b-[#AFC8EC]'
                }`}
              >
                {showGuide ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span>Guide</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setShowSlotNumbers((v) => !v);
                }}
                aria-label="Toggle slot numbers"
                className={`min-h-[44px] rounded-[12px] border border-b-[3px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cursor-pointer ${
                  showSlotNumbers
                    ? 'bg-[#0284C7] text-white border-[#0369A1] border-b-[#075985]'
                    : 'bg-[#F8FBFF] hover:bg-[#E8F2FF] text-[#435775] border-[#D0E0F7] border-b-[#AFC8EC]'
                }`}
              >
                <Hash className="w-4 h-4" />
                <span>1–{totalPieces}</span>
              </button>

              <button
                type="button"
                onClick={handleShowHint}
                aria-label="Show hint for next piece"
                className="min-h-[44px] rounded-[12px] bg-[#FFF4CC] hover:bg-[#FFE99E] text-[#92400E] border border-[#F6D365] border-b-[3px] border-b-[#E0B037] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Hint</span>
              </button>

              <button
                type="button"
                onClick={handleAutoSnapOne}
                disabled={isCompleted || placedCount === totalPieces}
                aria-label="Magic snap one piece"
                className="min-h-[44px] rounded-[12px] bg-[#F3EEFF] hover:bg-[#E6DBFF] disabled:opacity-40 text-[#5B21B6] border border-[#C4B5FD] border-b-[3px] border-b-[#9B7CF6] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cursor-pointer"
              >
                <Wand2 className="w-4 h-4" />
                <span>Magic</span>
              </button>

              <button
                type="button"
                onClick={handleShuffleTray}
                disabled={trayPieces.length <= 1}
                aria-label="Shuffle remaining pieces"
                className="min-h-[44px] rounded-[12px] bg-[#E8FAF0] hover:bg-[#D1F5E0] disabled:opacity-40 text-[#065F46] border border-[#A7F3D0] border-b-[3px] border-b-[#4ADE80] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Mix</span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart puzzle"
                className="min-h-[44px] rounded-[12px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] border-b-[3px] border-b-[#94A3B8] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>

            {/* Piece Tray Header + Voice Read-Aloud */}
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#435775] tabular-nums">
                Drag or Tap Piece · {trayPieces.length} left
              </span>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  speakText(`${currentScene.name}. ${currentScene.description}`);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-[#E8F2FF] hover:bg-[#D4E7FF] text-[#1D4ED8] text-[11px] font-extrabold cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Story</span>
              </button>
            </div>

            {/* Interactive Real-Photo Piece Tray */}
            <div
              ref={trayScrollRef}
              className="flex items-center gap-2 overflow-x-auto p-2 min-h-[84px] no-scrollbar bg-[#F3F8FF] rounded-[16px] border border-[#D4E2F6]"
            >
              {trayPieces.length === 0 ? (
                <div className="w-full text-center py-2 text-xs font-black text-emerald-700 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>All pieces snapped into the picture!</span>
                </div>
              ) : (
                trayPieces.map((pIdx) => {
                  const piece = pieceMasks.find((p) => p.index === pIdx);
                  const isSelected = selectedTrayPiece === pIdx;
                  const isHinted = hintSlot === pIdx;

                  if (!piece) return null;

                  return (
                    <div
                      key={pIdx}
                      data-tray-piece={pIdx}
                      onPointerDown={(e) => handlePointerDownPiece(pIdx, e)}
                      className={`touch-none relative w-16 h-16 sm:w-[70px] sm:h-[70px] shrink-0 rounded-[14px] bg-white border-2 overflow-hidden cursor-grab active:cursor-grabbing transition-transform flex items-center justify-center p-0.5 ${
                        isSelected || isHinted
                          ? 'border-amber-500 scale-105 shadow-md ring-2 ring-amber-400'
                          : 'border-[#C8DCF8] hover:border-[#3B82F6] shadow-xs'
                      }`}
                    >
                      {piece.previewUrl ? (
                        <img
                          src={piece.previewUrl}
                          alt={`Tile ${pIdx + 1}`}
                          draggable={false}
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      ) : (
                        <span className="text-lg font-black text-slate-400">{pIdx + 1}</span>
                      )}
                      <span className="absolute bottom-0.5 right-0.5 text-[9px] font-black text-[#111F38] bg-white/95 border border-[#D0E0F7] px-1 rounded-md tabular-nums leading-tight">
                        {pIdx + 1}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Puzzle Switcher */}
            <div className="pt-1.5 border-t border-[#E2ECFA] space-y-2">
              <div className="flex items-center justify-between px-1 text-xs font-black text-[#111F38]">
                <span className="truncate flex items-center gap-1.5">
                  <span>{currentScene.emoji}</span>
                  <span>{currentScene.name}</span>
                </span>
                <span className="text-[#435775] tabular-nums shrink-0">
                  {sceneIdx + 1} / {PUZZLE_ASSETS.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleGoPrevPuzzle}
                  className="min-h-[46px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-[14px] bg-[#F8FBFF] hover:bg-[#E8F2FF] text-[#111F38] text-xs sm:text-sm font-black border-2 border-b-[3px] border-[#C8DCF8] cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>Prev Puzzle</span>
                </button>

                <button
                  type="button"
                  onClick={handleGoNextPuzzle}
                  className="min-h-[46px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-[14px] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 text-amber-950 text-xs sm:text-sm font-black border-2 border-b-[3px] border-amber-700 cursor-pointer whitespace-nowrap"
                >
                  <span>Next Puzzle</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <AdMobBanner className="mt-1" />
      </div>

      {/* Floating Dragged Interlocking Piece */}
      {draggingPiece !== null && activePieceMask && (
        <div
          style={{
            position: 'fixed',
            left: `${dragPos.x - 42}px`,
            top: `${dragPos.y - 42}px`,
            width: '84px',
            height: '84px',
            pointerEvents: 'none',
            zIndex: 9999,
            transform: 'scale(1.12)',
          }}
          className="flex items-center justify-center drop-shadow-xl"
        >
          {activePieceMask.dataUrl ? (
            <img
              src={activePieceMask.dataUrl}
              alt="Dragging"
              draggable={false}
              className="w-full h-full object-contain"
            />
          ) : null}
        </div>
      )}

      {/* Full HD Reference Picture Peek Modal */}
      <SpringModalOverlay isOpen={isPeekOpen} onBackdropClick={() => setIsPeekOpen(false)}>
        <SpringModalPanel className="w-full max-w-md bg-white rounded-[26px] border-2 border-[#C8DCF8] shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-4 py-3 text-white flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <ImageIcon className="w-5 h-5 shrink-0" />
              <span className="font-['Fredoka','Nunito',sans-serif] text-base font-bold truncate">
                {currentScene.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsPeekOpen(false)}
              aria-label="Close picture preview"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-3.5 space-y-3">
            <div className="w-full aspect-square rounded-[18px] overflow-hidden border-2 border-[#D4E2F6] bg-[#F3F8FF] flex items-center justify-center">
              {currentScene.imageUrl ? (
                <img
                  src={currentScene.imageUrl}
                  alt={currentScene.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-6xl">🧩</span>
              )}
            </div>
            <p className="text-xs font-bold text-[#435775] text-center">{currentScene.description}</p>
            <button
              type="button"
              onClick={() => setIsPeekOpen(false)}
              className="w-full min-h-[44px] rounded-[14px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-sm cursor-pointer"
            >
              Back to Puzzle
            </button>
          </div>
        </SpringModalPanel>
      </SpringModalOverlay>

      {/* Puzzle Catalog Modal with REAL Ultra-HD AI Cartoon Thumbnails */}
      <SpringModalOverlay isOpen={isCatalogOpen} onBackdropClick={() => setIsCatalogOpen(false)}>
        <SpringModalPanel className="w-full max-w-2xl bg-white rounded-[28px] border-2 border-[#C8DCF8] shadow-2xl flex flex-col max-h-[86vh] overflow-hidden">
          <div className="bg-gradient-to-r from-[#FFD65A] to-[#FBBF24] px-4 py-3.5 flex items-center justify-between border-b-2 border-amber-400">
            <div>
              <h2 className="font-['Fredoka','Nunito',sans-serif] text-lg font-bold text-amber-950 flex items-center gap-2">
                <span>🧩</span> Choose an AI Cartoon Puzzle ({PUZZLE_ASSETS.length})
              </h2>
              <p className="text-[11px] font-bold text-amber-900/85 tabular-nums">
                Mastered {categoryMastery.masteredCount} levels · {categoryMastery.earnedStars} Mastery ★
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCatalogOpen(false)}
              className="w-10 h-10 rounded-full bg-white hover:bg-amber-50 text-[#111F38] font-black text-sm flex items-center justify-center cursor-pointer shadow-xs"
              aria-label="Close puzzle picker"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-3.5 pt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {PUZZLE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setCatalogFilter(cat.id);
                }}
                className={`min-h-[38px] px-3 py-1 rounded-[12px] text-[11px] font-black border cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
                  catalogFilter === cat.id
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-[#FFF9E6] text-amber-950 border-amber-200 hover:bg-amber-100'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.shortLabel}</span>
              </button>
            ))}
          </div>

          <div className="p-3.5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredScenes.map((scene) => {
              const recordKey = `${scene.id}_${gridSize}x${gridSize}`;
              const actId = `jigsaw_${scene.id}_${gridSize}`;
              const tileStars = Math.max(
                getActivityMasteryStars(actId),
                completedRecords[recordKey]?.stars ??
                  (completedRecords[recordKey]?.completed ? 1 : 0)
              ) as MasteryStarRating;
              const isSelected = PUZZLE_ASSETS[sceneIdx]?.id === scene.id;

              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={(e) => {
                    triggerMagicBurstFromElement(e.currentTarget, 'spark');
                    sounds.playPop();
                    const actualIdx = PUZZLE_ASSETS.findIndex((p) => p.id === scene.id);
                    if (actualIdx >= 0) setSceneIdx(actualIdx);
                    setIsCatalogOpen(false);
                  }}
                  className={`relative rounded-[18px] p-2 border-2 border-b-[4px] text-left cursor-pointer transition-colors flex flex-col gap-1.5 ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-300'
                      : 'border-[#D0E0F7] bg-[#F8FBFF] hover:bg-[#EDF4FF]'
                  }`}
                >
                  <div className="w-full aspect-square rounded-[12px] overflow-hidden bg-white border border-[#D4E2F6] relative flex items-center justify-center">
                    {scene.imageUrl ? (
                      <img
                        src={scene.imageUrl}
                        alt={scene.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl">{scene.emoji || '🧩'}</span>
                    )}
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  <div className="px-0.5 flex flex-col gap-0.5">
                    <span className="text-xs font-black text-[#111F38] leading-tight line-clamp-1">
                      {scene.name}
                    </span>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold text-[#435775] truncate">
                        {scene.category}
                      </span>
                      <MasteryStars stars={tileStars} size="xs" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </SpringModalPanel>
      </SpringModalOverlay>

      {/* COPPA-Safe Rewarded Ad Star Booster Modal */}
      <RewardedAdModal
        isOpen={isRewardModalOpen}
        onClose={() => setIsRewardModalOpen(false)}
        onRewardEarned={(amount) => {
          onStarEarned(amount);
          speakText(`Yay! Plus ${amount} bonus stars and 2 times star booster unlocked!`);
        }}
        rewardTitle="+30 Bonus Stars & 10m 2× Stars"
        rewardStars={30}
        boostMinutes={10}
      />
    </div>
  );
};
