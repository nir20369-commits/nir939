import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import {
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Grid,
  HelpCircle,
  Hash,
} from 'lucide-react';
import { markActivityCompleted } from '../services/progressDatabase';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import {
  PUZZLE_ASSETS,
  PuzzleAsset,
  PuzzleCategory,
  getPuzzlesByCategory
} from '../data/puzzleAssets';
import jigsawHeroPromax from '../assets/images/jigsaw_hero_promax_1797763055592.jpg';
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
}

export interface JigsawRecord {
  puzzleId: string;
  gridSize: number;
  difficulty: string;
  completed: boolean;
  completedAt: string;
}

export const JigsawPuzzleScreen: React.FC<JigsawPuzzleScreenProps> = ({
  onStarEarned,
  initialPuzzleId,
}) => {
  // Initial active puzzle scene
  const initialIdx = useMemo(() => {
    if (initialPuzzleId) {
      const found = PUZZLE_ASSETS.findIndex((p) => p.id === initialPuzzleId);
      if (found >= 0) return found;
    }
    return 0;
  }, [initialPuzzleId]);

  const [sceneIdx, setSceneIdx] = useState(initialIdx);
  // Grid size: 2 = 4 pcs (2x2), 3 = 9 pcs (3x3), 4 = 16 pcs (4x4), 5 = 25 pcs (5x5)
  const [gridSize, setGridSize] = useState<2 | 3 | 4 | 5>(2);
  const totalPieces = gridSize * gridSize;

  const currentScene: PuzzleAsset = PUZZLE_ASSETS[sceneIdx] || PUZZLE_ASSETS[0];

  const [masterArtUrl, setMasterArtUrl] = useState<string>('');
  const [pieceMasks, setPieceMasks] = useState<PieceMaskData[]>([]);

  // Placed pieces: slotIdx -> piece index (or null if empty)
  const [placedSlots, setPlacedSlots] = useState<(number | null)[]>([]);
  // Tray pieces remaining
  const [trayPieces, setTrayPieces] = useState<number[]>([]);
  const [selectedTrayPiece, setSelectedTrayPiece] = useState<number | null>(null);
  const [hintSlot, setHintSlot] = useState<number | null>(null);
  const [bouncingSlot, setBouncingSlot] = useState<number | null>(null);
  const [snapBurstSlot, setSnapBurstSlot] = useState<{ slotIdx: number; key: number } | null>(null);

  // Drag and drop state
  const [draggingPiece, setDraggingPiece] = useState<number | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPointerDown, setIsPointerDown] = useState(false);

  const [isCompleted, setIsCompleted] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [showSlotNumbers, setShowSlotNumbers] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<PuzzleCategory | 'All'>('All');

  const boardRef = useRef<HTMLDivElement | null>(null);
  const hasAwardedVictoryRef = useRef(false);

  // Per-puzzle persistent completion records
  const [completedRecords, setCompletedRecords] = useState<Record<string, JigsawRecord>>(() => {
    try {
      const saved = localStorage.getItem('kids_jigsaw_progress_v2');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const currentPuzzleKey = `${currentScene.id}_${gridSize}x${gridSize}`;
  const isCurrentPuzzleRecorded = !!completedRecords[currentPuzzleKey]?.completed;

  // Generate authentic interlocking jigsaw tiles from original high-resolution artwork
  const generateJigsawPieces = useCallback((grid: number, artCanvas: HTMLCanvasElement) => {
    const pieces: PieceMaskData[] = [];
    const cellW = artCanvas.width / grid;
    const cellH = artCanvas.height / grid;

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const pieceIdx = r * grid + c;
        const tileCanvas = document.createElement('canvas');
        tileCanvas.width = cellW;
        tileCanvas.height = cellH;
        const ctx = tileCanvas.getContext('2d');

        if (ctx) {
          const cornerR = Math.max(6, Math.min(18, cellW * 0.12));
          ctx.beginPath();
          ctx.roundRect(3, 3, cellW - 6, cellH - 6, cornerR);

          // Draw slice from master artwork
          ctx.save();
          ctx.clip();
          ctx.drawImage(
            artCanvas,
            c * cellW,
            r * cellH,
            cellW,
            cellH,
            0,
            0,
            cellW,
            cellH
          );
          ctx.restore();

          // 3D Bevel & Embossing outline
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
          ctx.lineWidth = 3;
          ctx.stroke();

          ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
          ctx.lineWidth = 2;
          ctx.stroke();

          pieces.push({
            index: pieceIdx,
            row: r,
            col: c,
            dataUrl: tileCanvas.toDataURL('image/png')
          });
        }
      }
    }

    setPieceMasks(pieces);
  }, []);

  // Initialize Puzzle when scene or grid size changes
  useEffect(() => {
    hasAwardedVictoryRef.current = false;
    const artCanvas = document.createElement('canvas');
    artCanvas.width = 800;
    artCanvas.height = 800;
    const ctx = artCanvas.getContext('2d');
    if (ctx) {
      currentScene.drawScene(ctx, 800, 800);
      setMasterArtUrl(artCanvas.toDataURL('image/png'));
      generateJigsawPieces(gridSize, artCanvas);
    }

    const indices = Array.from({ length: totalPieces }, (_, i) => i);
    setPlacedSlots(new Array(totalPieces).fill(null));
    // Shuffle pieces in tray
    setTrayPieces([...indices].sort(() => Math.random() - 0.5));
    setSelectedTrayPiece(null);
    setHintSlot(null);
    setDraggingPiece(null);
    setIsCompleted(false);
  }, [sceneIdx, gridSize, totalPieces, currentScene, generateJigsawPieces]);

  const triggerSlotSnapEffects = useCallback((slotIdx: number) => {
    sounds.playPuzzleSnapCheer();
    setBouncingSlot(slotIdx);
    const key = Date.now() + slotIdx;
    setSnapBurstSlot({ slotIdx, key });
    window.setTimeout(() => {
      setBouncingSlot((cur) => (cur === slotIdx ? null : cur));
    }, 600);
    window.setTimeout(() => {
      setSnapBurstSlot((cur) => (cur?.key === key ? null : cur));
    }, 700);
  }, []);

  // Check victory condition safely (exactly once)
  const checkVictory = useCallback((slots: (number | null)[]) => {
    const allPlacedCorrectly = slots.every((p, idx) => p === idx);
    if (allPlacedCorrectly && !hasAwardedVictoryRef.current) {
      hasAwardedVictoryRef.current = true;
      setIsCompleted(true);
      fireWandConfetti({ particleCount: 80, spread: 85, origin: { y: 0.58 } });
      triggerCelebration({
        title: `Puzzle Completed!`,
        subtitle: `Magnificent! You solved the ${currentScene.name} puzzle!`,
        icon: '🧩',
        stars: gridSize === 2 ? 6 : gridSize === 3 ? 10 : gridSize === 4 ? 15 : 20,
        duration: 5200,
      });
      speakText(`Magnificent! You completed the ${currentScene.name} puzzle!`);

      // Record progress independently for this specific puzzle & difficulty
      const starsToAward = gridSize === 2 ? 6 : gridSize === 3 ? 10 : gridSize === 4 ? 15 : 20;
      onStarEarned(starsToAward);
      recordMissionProgress('puzzles', 1);

      markActivityCompleted(`jigsaw_${currentScene.id}_${gridSize}`, 'jigsaw', `Jigsaw: ${currentScene.name} (${gridSize * gridSize} pcs)`, { puzzleId: currentScene.id, gridSize });
      const record: JigsawRecord = {
        puzzleId: currentScene.id,
        gridSize,
        difficulty: `${gridSize * gridSize} pieces`,
        completed: true,
        completedAt: new Date().toISOString()
      };

      setCompletedRecords((prev) => {
        const next = { ...prev, [currentPuzzleKey]: record };
        try {
          localStorage.setItem('kids_jigsaw_progress_v2', JSON.stringify(next));
        } catch {}
        return next;
      });
    }
  }, [currentScene, gridSize, onStarEarned, currentPuzzleKey]);

  // Handle Piece Selection & Placement (Tap mode)
  const handleSlotClick = (slotIdx: number) => {
    if (selectedTrayPiece === null) return;

    if (selectedTrayPiece === slotIdx) {
      // Correct spot!
      triggerSlotSnapEffects(slotIdx);
      const updated = [...placedSlots];
      updated[slotIdx] = selectedTrayPiece;
      setPlacedSlots(updated);

      const remaining = trayPieces.filter((p) => p !== selectedTrayPiece);
      setTrayPieces(remaining);
      setSelectedTrayPiece(null);
      setHintSlot(null);

      checkVictory(updated);
    } else {
      sounds.playCartoonBoing();
      speakText('Oops! That piece fits into another spot.');
    }
  };

  // Pointer Drag-and-Drop Handlers
  const handlePointerDownPiece = (pieceIdx: number, e: React.PointerEvent) => {
    e.preventDefault();
    sounds.playBloop();
    setDraggingPiece(pieceIdx);
    setSelectedTrayPiece(pieceIdx);
    setIsPointerDown(true);
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDown || draggingPiece === null) return;
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isPointerDown || draggingPiece === null) {
      setIsPointerDown(false);
      setDraggingPiece(null);
      return;
    }

    const board = boardRef.current;
    if (board) {
      const rect = board.getBoundingClientRect();
      const clientX = e.clientX;
      const clientY = e.clientY;

      // Check if dropped within board boundaries
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        const cellW = rect.width / gridSize;
        const cellH = rect.height / gridSize;

        const col = Math.floor((clientX - rect.left) / cellW);
        const row = Math.floor((clientY - rect.top) / cellH);

        if (col >= 0 && col < gridSize && row >= 0 && row < gridSize) {
          const targetSlot = row * gridSize + col;

          if (targetSlot === draggingPiece) {
            // SNAP TO CORRECT SLOT!
            triggerSlotSnapEffects(targetSlot);
            const updated = [...placedSlots];
            updated[targetSlot] = draggingPiece;
            setPlacedSlots(updated);

            const remaining = trayPieces.filter((p) => p !== draggingPiece);
            setTrayPieces(remaining);
            setSelectedTrayPiece(null);
            setHintSlot(null);

            checkVictory(updated);
          } else {
            // Wrong slot
            sounds.playCartoonBoing();
            speakText('Not quite right, try another spot!');
          }
        }
      }
    }

    setIsPointerDown(false);
    setDraggingPiece(null);
  };

  // Provide a friendly interactive hint
  const handleShowHint = () => {
    sounds.playPop();
    const firstEmpty = placedSlots.findIndex((s) => s === null);
    if (firstEmpty !== -1) {
      setSelectedTrayPiece(firstEmpty);
      setHintSlot(firstEmpty);
      speakText(`Look for piece number ${firstEmpty + 1}! It fits right here!`);
    }
  };

  // Restart current attempt cleanly
  const handleRestart = () => {
    sounds.playPop();
    hasAwardedVictoryRef.current = false;
    const indices = Array.from({ length: totalPieces }, (_, i) => i);
    setPlacedSlots(new Array(totalPieces).fill(null));
    setTrayPieces([...indices].sort(() => Math.random() - 0.5));
    setSelectedTrayPiece(null);
    setHintSlot(null);
    setIsCompleted(false);
  };

  const filteredScenes = catalogFilter === 'All'
    ? PUZZLE_ASSETS
    : getPuzzlesByCategory(catalogFilter);

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="flex-1 w-full text-[#24324D] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none gap-3"
    >
      {/* 0. Compact 3D Cartoon Hero Banner */}
      <div className="max-w-5xl w-full mx-auto shrink-0">
        <GameHeroBanner
          compact
          imageSrc={jigsawHeroPromax}
          imageAlt="3D smiling cartoon kids playing with colorful wooden jigsaw puzzle pieces"
          kicker="JIGSAW PUZZLE WORLD"
          title={currentScene.name}
          subtitle={`${gridSize * gridSize} Pieces · ${currentScene.category} · Drag pieces to complete the picture!`}
          voiceGuide={`Let's solve the ${currentScene.name} puzzle with ${gridSize * gridSize} pieces!`}
          borderClassName="border-amber-200"
          bgClassName="bg-gradient-to-br from-amber-100 to-sky-100"
        />
      </div>

      {/* 1. Frosted 8D Puzzle Controls Bar */}
      <div className="max-w-5xl w-full mx-auto ks-home-section-glass rounded-[26px] p-2.5 sm:px-4 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl drop-shadow-xs">🧩</span>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="font-['Fredoka'] text-base sm:text-lg font-bold text-[#24324D] leading-tight">
                    {currentScene.name}
                  </h2>
                  {isCurrentPuzzleRecorded && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-black">
                      ✓ Solved
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-600">
                  {gridSize * gridSize} Pieces · {currentScene.category}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                setIsCatalogOpen(true);
              }}
              className="sm:hidden min-h-[44px] px-3.5 py-1.5 rounded-2xl bg-white/95 hover:bg-amber-50 border-2 border-b-4 border-amber-400 text-amber-950 text-xs font-black shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Grid className="w-4 h-4" />
              <span>Puzzles</span>
            </motion.button>
          </div>

          <div className="flex items-center gap-2">
            {/* Difficulty selector: 4, 9, 16, 25 pcs */}
            <div className="grid grid-cols-4 gap-1.5 flex-1 sm:flex-initial bg-white/70 p-1 rounded-2xl border-2 border-amber-300/90 shadow-2xs">
              {([2, 3, 4, 5] as const).map((g) => (
                <motion.button
                  key={g}
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setGridSize(g);
                  }}
                  className={`min-h-[40px] px-2.5 py-1 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                    gridSize === g
                      ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-white shadow-sm'
                      : 'text-amber-950 hover:bg-amber-100/80'
                  }`}
                >
                  {g * g}p
                </motion.button>
              ))}
            </div>

            {/* Catalog / Gallery button (tablet/desktop) */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                setIsCatalogOpen(true);
              }}
              className="hidden sm:flex min-h-[46px] px-3.5 py-1.5 rounded-2xl bg-white/95 hover:bg-amber-50 border-2 border-b-4 border-amber-400 text-amber-950 text-xs font-black shadow-xs items-center gap-1.5 cursor-pointer"
            >
              <Grid className="w-4 h-4" />
              <span>All Puzzles</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* 2. Main Play Area */}
      <div className="flex-1 max-w-5xl w-full mx-auto flex flex-col items-center justify-center gap-3">
        {/* Frosted 8D Puzzle Board Frame */}
        <div className="ui-8d-card-spring w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[450px] bg-white/82 backdrop-blur-md p-2.5 sm:p-3 rounded-[30px] border-2 border-white/95 shadow-[0_18px_36px_-14px_rgba(37,59,105,0.24)]">
          <div
            ref={boardRef}
            className="relative w-full aspect-square rounded-[22px] bg-amber-100/75 border-2 border-amber-300 overflow-hidden"
          >
            {/* Background Reference Guide */}
            {showGuide && masterArtUrl && (
              <img
                src={masterArtUrl}
                alt="Guide"
                className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              />
            )}

            {/* Grid Slots */}
            <div
              className="w-full h-full grid"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                gridTemplateRows: `repeat(${gridSize}, 1fr)`
              }}
            >
              {Array.from({ length: totalPieces }, (_, slotIdx) => {
                const placedPieceIdx = placedSlots[slotIdx];
                const piece = placedPieceIdx !== null ? pieceMasks.find((p) => p.index === placedPieceIdx) : null;
                const isHinted = hintSlot === slotIdx;

                return (
                  <div
                    key={slotIdx}
                    onClick={() => handleSlotClick(slotIdx)}
                    className={`relative border border-amber-300/65 flex items-center justify-center transition-all cursor-pointer ${
                      isHinted ? 'ring-4 ring-amber-500 animate-pulse bg-amber-200/50' : ''
                    } ${placedPieceIdx !== null ? 'bg-transparent' : 'hover:bg-amber-200/35'}`}
                  >
                    {piece && (
                      <img
                        src={piece.dataUrl}
                        alt={`Piece ${slotIdx + 1}`}
                        className={`w-full h-full object-cover ${
                          bouncingSlot === slotIdx ? 'sticker-spring-in' : 'animate-scale-in'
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
                                transform: `translate(${Math.cos(rad) * 28}px, ${Math.sin(rad) * 28}px)`,
                                backgroundColor: palette[bIdx % palette.length],
                              }}
                              className="absolute w-2.5 h-2.5 rounded-full border border-white animate-ping"
                            />
                          );
                        })}
                        <span className="text-base animate-bounce drop-shadow">✨</span>
                      </div>
                    )}

                    {placedPieceIdx === null && showSlotNumbers && (
                      <span className="text-xs font-black text-amber-700/75 select-none">
                        {slotIdx + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Victory Overlay */}
            {isCompleted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={BOUNCY_CARD_SPRING}
                className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center"
              >
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 border-3 border-white shadow-lg flex items-center justify-center text-4xl mb-2 animate-bounce">
                  ⭐
                </div>
                <h3 className="font-['Fredoka'] text-xl sm:text-2xl font-bold text-white drop-shadow-md">
                  Puzzle Completed!
                </h3>
                <p className="text-xs sm:text-sm font-bold text-amber-100 mb-3">
                  You placed all {totalPieces} pieces correctly!
                </p>
                <div className="grid grid-cols-2 gap-2.5 w-full max-w-[260px]">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={handleRestart}
                    className="min-h-[46px] px-3 py-2 rounded-2xl bg-white text-slate-800 font-black text-xs border-2 border-b-4 border-slate-300 cursor-pointer"
                  >
                    Play Again
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      sounds.playPop();
                      const nextScene = (sceneIdx + 1) % PUZZLE_ASSETS.length;
                      setSceneIdx(nextScene);
                    }}
                    className="min-h-[46px] px-3 py-2 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-xs border-2 border-b-4 border-emerald-800 cursor-pointer"
                  >
                    Next Puzzle ➡️
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Frosted 8D Piece Tray (Remaining Pieces to Drag or Tap) */}
        <div className="w-full max-w-[460px] ks-home-section-glass rounded-[28px] p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
              Drag or Tap ({trayPieces.length} left)
            </span>
            <div className="flex items-center gap-1.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playTap();
                  setShowSlotNumbers((v) => !v);
                }}
                className={`min-h-[40px] min-w-[40px] p-2 rounded-xl text-xs font-black cursor-pointer border-2 border-b-3 flex items-center justify-center ${
                  showSlotNumbers
                    ? 'bg-sky-500 text-white border-sky-700'
                    : 'bg-white/90 hover:bg-white text-slate-700 border-slate-300'
                }`}
                title="Show Numbers"
              >
                <Hash className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playTap();
                  setShowGuide(!showGuide);
                }}
                className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-white/90 hover:bg-white text-slate-700 text-xs font-black cursor-pointer border-2 border-b-3 border-slate-300 flex items-center justify-center"
                title="Toggle Guide"
              >
                {showGuide ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleShowHint}
                className="min-h-[40px] flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black cursor-pointer border-2 border-b-3 border-amber-400"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Hint</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleRestart}
                className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-white/90 hover:bg-white text-slate-700 text-xs font-black cursor-pointer border-2 border-b-3 border-slate-300 flex items-center justify-center"
                title="Reset Puzzle"
              >
                <RotateCcw className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Tray Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto p-1.5 min-h-[78px] scrollbar-none bg-white/55 rounded-2xl border border-white/80">
            {trayPieces.length === 0 ? (
              <div className="w-full text-center py-2 text-xs font-black text-emerald-700">
                🎉 All pieces placed into the puzzle!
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
                    onPointerDown={(e) => handlePointerDownPiece(pIdx, e)}
                    className={`touch-none relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-amber-50 border-2 overflow-hidden cursor-grab active:cursor-grabbing transition-transform ${
                      isSelected || isHinted
                        ? 'border-amber-500 scale-110 shadow-md ring-3 ring-amber-400'
                        : 'border-amber-200 hover:scale-105 shadow-xs'
                    }`}
                  >
                    <img
                      src={piece.dataUrl}
                      alt={`Tile ${pIdx + 1}`}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                    <span className="absolute bottom-0.5 right-1 text-[9px] font-black text-slate-700 bg-white/85 px-1 rounded-full">
                      {pIdx + 1}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Compact 2-Column Mobile Bottom Puzzle Switcher */}
          <div className="pt-1.5 border-t border-white/75 space-y-2">
            <div className="flex items-center justify-between px-1 text-xs font-black text-amber-950">
              <span className="truncate">{currentScene.name}</span>
              <span className="bg-white/90 px-2.5 py-0.5 rounded-full border border-amber-200 tabular-nums">
                {sceneIdx + 1} / {PUZZLE_ASSETS.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  const prev = sceneIdx > 0 ? sceneIdx - 1 : 0;
                  setSceneIdx(prev);
                }}
                disabled={sceneIdx <= 0}
                className="min-h-[48px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 hover:bg-amber-50 disabled:opacity-35 text-slate-800 text-xs sm:text-sm font-black border-2 border-b-4 border-slate-300 cursor-pointer shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Prev Puzzle</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  const next = Math.min(PUZZLE_ASSETS.length - 1, sceneIdx + 1);
                  setSceneIdx(next);
                }}
                disabled={sceneIdx >= PUZZLE_ASSETS.length - 1}
                className="min-h-[48px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 disabled:opacity-35 text-amber-950 text-xs sm:text-sm font-black border-2 border-b-4 border-amber-700 cursor-pointer shadow-sm"
              >
                <span>Next Puzzle</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Dragged Piece following finger */}
      {draggingPiece !== null && (
        <div
          style={{
            position: 'fixed',
            left: `${dragPos.x - 35}px`,
            top: `${dragPos.y - 35}px`,
            width: '70px',
            height: '70px',
            pointerEvents: 'none',
            zIndex: 9999,
            transform: 'scale(1.15)',
            filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.3))'
          }}
          className="rounded-2xl overflow-hidden border-2 border-white"
        >
          {pieceMasks.find((p) => p.index === draggingPiece) && (
            <img
              src={pieceMasks.find((p) => p.index === draggingPiece)?.dataUrl}
              alt="Dragging"
              className="w-full h-full object-cover"
            />
          )}
        </div>
      )}

      {/* Puzzle Catalog / Scene Picker Modal */}
      <SpringModalOverlay isOpen={isCatalogOpen} onBackdropClick={() => setIsCatalogOpen(false)}>
        <SpringModalPanel className="w-full max-w-lg bg-white/95 backdrop-blur-md rounded-[30px] border-3 border-amber-300 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
          <div className="bg-gradient-to-r from-[#FFD65A] to-[#FBBF24] p-3.5 flex items-center justify-between border-b-2 border-amber-400">
            <h2 className="font-['Fredoka'] text-lg font-bold text-amber-950 flex items-center gap-1.5">
              <span>🧩</span> Choose a Jigsaw Puzzle
            </h2>
            <button
              type="button"
              onClick={() => setIsCatalogOpen(false)}
              className="w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-800 font-black text-sm flex items-center justify-center cursor-pointer shadow-xs"
            >
              ✕
            </button>
          </div>

          <div className="px-3 pt-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                'All',
                'Cute Animals',
                'Speedy Vehicles',
                'Dinosaurs',
                'Ocean Wonders',
                'Space & Planets',
                'Fairy Tales',
                'Nature & Seasons',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setCatalogFilter(cat);
                }}
                className={`min-h-[38px] px-2 py-1 rounded-xl text-[11px] font-black border cursor-pointer transition-colors ${
                  catalogFilter === cat
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                }`}
              >
                {cat === 'All' ? 'All' : cat.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="p-3 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {filteredScenes.map((scene) => {
              const recordKey = `${scene.id}_${gridSize}x${gridSize}`;
              const isDone = !!completedRecords[recordKey]?.completed;
              const isSelected = PUZZLE_ASSETS[sceneIdx]?.id === scene.id;

              return (
                <motion.button
                  key={scene.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={(e) => {
                    triggerMagicBurstFromElement(e.currentTarget, 'spark');
                    sounds.playPop();
                    const actualIdx = PUZZLE_ASSETS.findIndex((p) => p.id === scene.id);
                    if (actualIdx >= 0) setSceneIdx(actualIdx);
                    setIsCatalogOpen(false);
                  }}
                  className={`relative min-h-[104px] p-2.5 rounded-2xl border-2 border-b-4 text-left cursor-pointer transition-all flex flex-col items-center justify-center text-center ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50 shadow-md ring-2 ring-amber-400'
                      : 'border-slate-200 bg-slate-50/90 hover:bg-slate-100'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-2xl mb-1 shadow-2xs">
                    {scene.category === 'Cute Animals'
                      ? '🦁'
                      : scene.category === 'Speedy Vehicles'
                      ? '🚗'
                      : scene.category === 'Dinosaurs'
                      ? '🦖'
                      : scene.category === 'Ocean Wonders'
                      ? '🐳'
                      : scene.category === 'Fairy Tales'
                      ? '🦄'
                      : scene.category === 'Nature & Seasons'
                      ? '🌈'
                      : '🚀'}
                  </div>
                  <span className="text-xs font-black text-slate-800 leading-tight">
                    {scene.name}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 mt-0.5">
                    {scene.category}
                  </span>

                  {isDone && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                      ✓
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </SpringModalPanel>
      </SpringModalOverlay>
      <AdMobBanner className="mt-1" />
    </div>
  );
};
