import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Trophy,
  ArrowLeft,
  Grid,
  HelpCircle,
  Star,
  Sparkles,
  Check,
  CheckCircle2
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
import { triggerCelebration } from '../components/ConfettiExplosion';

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
  onBack,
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

  // Check victory condition safely (exactly once)
  const checkVictory = useCallback((slots: (number | null)[]) => {
    const allPlacedCorrectly = slots.every((p, idx) => p === idx);
    if (allPlacedCorrectly && !hasAwardedVictoryRef.current) {
      hasAwardedVictoryRef.current = true;
      setIsCompleted(true);
      sounds.playFanfare();
      triggerCelebration({
        title: `Puzzle Completed!`,
        subtitle: `Magnificent! You solved the ${currentScene.name} puzzle!`,
        icon: '🧩',
        stars: gridSize === 2 ? 6 : gridSize === 3 ? 10 : gridSize === 4 ? 15 : 20,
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
      sounds.playChime();
      const updated = [...placedSlots];
      updated[slotIdx] = selectedTrayPiece;
      setPlacedSlots(updated);

      const remaining = trayPieces.filter((p) => p !== selectedTrayPiece);
      setTrayPieces(remaining);
      setSelectedTrayPiece(null);
      setHintSlot(null);

      checkVictory(updated);
    } else {
      sounds.playBoing();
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
            sounds.playChime();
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
            sounds.playBoing();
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
      className="flex-1 w-full bg-[#FFFBEB] text-[#1E293B] flex flex-col justify-between overflow-hidden select-none"
    >
      {/* 1. Header with Controls */}
      <div className="bg-[#FFD65A] px-3 py-2 border-b-4 border-amber-400 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sounds.playPop();
              onBack();
            }}
            className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-white border-2 border-amber-500 shadow-xs flex items-center justify-center font-bold text-slate-700 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl">🧩</span>
              <h1 className="text-base sm:text-lg font-black text-amber-950 tracking-tight leading-tight">
                {currentScene.name}
              </h1>
            </div>
            <p className="text-[11px] font-bold text-amber-900/80">
              {gridSize * gridSize} Pieces • {currentScene.category}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Difficulty selector: 4, 9, 16, 25 pcs */}
          <div className="flex items-center gap-1 bg-white/90 p-1 rounded-2xl border-2 border-amber-400 shadow-xs">
            {([2, 3, 4, 5] as const).map((g) => (
              <button
                key={g}
                onClick={() => {
                  sounds.playTap();
                  setGridSize(g);
                }}
                className={`px-2 py-0.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                  gridSize === g
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-amber-950 hover:bg-amber-100'
                }`}
              >
                {g * g}p
              </button>
            ))}
          </div>

          {/* Catalog / Gallery button */}
          <button
            onClick={() => {
              sounds.playPop();
              setIsCatalogOpen(true);
            }}
            className="cartoon-btn-3d px-2.5 py-1.5 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-500 text-amber-900 text-xs font-black shadow-xs flex items-center gap-1 cursor-pointer"
          >
            <Grid className="w-4 h-4" />
            <span className="hidden sm:inline">Puzzles</span>
          </button>
        </div>
      </div>

      {/* 2. Main Play Area */}
      <div className="flex-1 p-2 sm:p-3 overflow-y-auto flex flex-col items-center justify-center gap-3">
        {/* Puzzle Board Canvas */}
        <div
          ref={boardRef}
          className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-square rounded-3xl bg-amber-100/70 border-4 border-amber-400 shadow-lg overflow-hidden"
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
                  className={`relative border border-amber-300/60 flex items-center justify-center transition-all cursor-pointer ${
                    isHinted ? 'ring-4 ring-amber-500 animate-pulse bg-amber-200/50' : ''
                  } ${placedPieceIdx !== null ? 'bg-transparent' : 'hover:bg-amber-200/30'}`}
                >
                  {piece && (
                    <img
                      src={piece.dataUrl}
                      alt={`Piece ${slotIdx + 1}`}
                      className="w-full h-full object-cover animate-scale-in"
                    />
                  )}

                  {placedPieceIdx === null && showSlotNumbers && (
                    <span className="text-xs font-black text-amber-600/60 select-none">
                      {slotIdx + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Victory Overlay */}
          {isCompleted && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-3xl bg-amber-400 border-3 border-white shadow-lg flex items-center justify-center text-4xl mb-2 animate-bounce">
                ⭐
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white drop-shadow-md">
                Puzzle Completed!
              </h3>
              <p className="text-xs sm:text-sm font-bold text-amber-100 mb-3">
                You placed all {totalPieces} pieces correctly!
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRestart}
                  className="cartoon-btn-3d px-4 py-2 rounded-2xl bg-white text-slate-800 font-black text-xs border-2 border-slate-300 cursor-pointer"
                >
                  Play Again
                </button>
                <button
                  onClick={() => {
                    sounds.playPop();
                    const nextScene = (sceneIdx + 1) % PUZZLE_ASSETS.length;
                    setSceneIdx(nextScene);
                  }}
                  className="cartoon-btn-3d px-4 py-2 rounded-2xl bg-emerald-500 text-white font-black text-xs border-2 border-emerald-600 cursor-pointer"
                >
                  Next Puzzle ➡️
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Piece Tray (Remaining Pieces to Drag or Tap) */}
        <div className="w-full max-w-[420px] bg-white rounded-3xl p-2.5 border-3 border-amber-300 shadow-sm flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Drag or Tap Pieces ({trayPieces.length} left):
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowGuide(!showGuide)}
                className="cartoon-btn-3d p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer border border-slate-300"
                title="Toggle Guide"
              >
                {showGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleShowHint}
                className="cartoon-btn-3d flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black cursor-pointer border border-amber-300"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Hint</span>
              </button>
              <button
                onClick={handleRestart}
                className="cartoon-btn-3d p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer border border-slate-300"
                title="Reset Puzzle"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tray Grid / Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto p-1.5 min-h-[76px] scrollbar-none">
            {trayPieces.length === 0 ? (
              <div className="w-full text-center py-2 text-xs font-black text-emerald-600">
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
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-amber-50 border-2 overflow-hidden cursor-grab active:cursor-grabbing transition-transform ${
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
                    <span className="absolute bottom-0.5 right-1 text-[9px] font-black text-slate-700 bg-white/80 px-1 rounded-full">
                      {pIdx + 1}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* App-Wide Consistent Navigation: ◀ Previous Puzzle and Next Puzzle ▶ */}
          <div className="w-full flex items-center justify-between px-2 pt-2 border-t border-amber-200">
            <button
              onClick={() => {
                sounds.playPop();
                const prev = sceneIdx > 0 ? sceneIdx - 1 : 0;
                setSceneIdx(prev);
              }}
              disabled={sceneIdx <= 0}
              className="cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 disabled:opacity-30 text-slate-800 text-xs font-black border border-slate-300 cursor-pointer shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>◀ Previous Puzzle</span>
            </button>

            <span className="text-xs font-black text-amber-950 truncate max-w-[140px] text-center">
              {currentScene.name} ({sceneIdx + 1}/{PUZZLE_ASSETS.length})
            </span>

            <button
              onClick={() => {
                sounds.playPop();
                const next = Math.min(PUZZLE_ASSETS.length - 1, sceneIdx + 1);
                setSceneIdx(next);
              }}
              disabled={sceneIdx >= PUZZLE_ASSETS.length - 1}
              className="cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-30 text-amber-950 text-xs font-black border border-amber-500 cursor-pointer shadow-xs"
            >
              <span>Next Puzzle ▶</span>
              <ChevronRight className="w-4 h-4" />
            </button>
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
      {isCatalogOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-3xl border-3 border-amber-300 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="bg-[#FFD65A] p-3 flex items-center justify-between border-b-2 border-amber-400">
              <h2 className="text-base font-black text-amber-950 flex items-center gap-1.5">
                <span>🧩</span> Choose a Jigsaw Puzzle
              </h2>
              <button
                onClick={() => setIsCatalogOpen(false)}
                className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-800 font-black text-sm flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filteredScenes.map((scene, idx) => {
                const recordKey = `${scene.id}_${gridSize}x${gridSize}`;
                const isDone = !!completedRecords[recordKey]?.completed;
                const isSelected = PUZZLE_ASSETS[sceneIdx]?.id === scene.id;

                return (
                  <button
                    key={scene.id}
                    onClick={() => {
                      sounds.playPop();
                      const actualIdx = PUZZLE_ASSETS.findIndex((p) => p.id === scene.id);
                      if (actualIdx >= 0) setSceneIdx(actualIdx);
                      setIsCatalogOpen(false);
                    }}
                    className={`relative p-2 rounded-2xl border-2 text-left cursor-pointer transition-all flex flex-col items-center text-center ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50 shadow-md ring-2 ring-amber-400'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-2xl mb-1">
                      {scene.category === 'Cute Animals' ? '🦁' : scene.category === 'Speedy Vehicles' ? '🚗' : scene.category === 'Fairy Tales' ? '🦄' : '🚀'}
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
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
