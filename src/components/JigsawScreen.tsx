import React, { useState, useEffect } from 'react';
import { ArrowLeft, Search, Lightbulb, RotateCcw, Home, Sparkles, Star, Check } from 'lucide-react';
import { sounds } from '../utils/audio';

interface JigsawScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
  initialCategory?: string;
}

interface PuzzleCategory {
  id: string;
  title: string;
  count: string;
  emoji: string;
  bg: string;
  imageTheme: string;
}

export const JigsawScreen: React.FC<JigsawScreenProps> = ({
  onBack,
  onReward,
  initialCategory,
}) => {
  const [activeCategory, setActiveCategory] = useState<PuzzleCategory | null>(null);
  const [pieceCount, setPieceCount] = useState<4 | 9 | 16>(9);
  const [tiles, setTiles] = useState<number[]>([]);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories: PuzzleCategory[] = [
    { id: 'animals', title: 'Animals', count: '20 Puzzles', emoji: '🐘', bg: 'from-blue-100 to-indigo-100', imageTheme: 'elephant' },
    { id: 'fruits', title: 'Fruits & Vegetables', count: '18 Puzzles', emoji: '🍎', bg: 'from-amber-100 to-rose-100', imageTheme: 'apple' },
    { id: 'vehicles', title: 'Vehicles', count: '16 Puzzles', emoji: '🚗', bg: 'from-red-100 to-orange-100', imageTheme: 'car' },
    { id: 'ocean', title: 'Ocean Animals', count: '15 Puzzles', emoji: '🐬', bg: 'from-cyan-100 to-sky-100', imageTheme: 'dolphin' },
    { id: 'dinosaurs', title: 'Dinosaurs', count: '12 Puzzles', emoji: '🦖', bg: 'from-emerald-100 to-teal-100', imageTheme: 'dino' },
    { id: 'space', title: 'Space & Planets', count: '12 Puzzles', emoji: '🪐', bg: 'from-purple-100 to-pink-100', imageTheme: 'space' },
  ];

  useEffect(() => {
    if (initialCategory) {
      const found = categories.find(c => c.title === initialCategory);
      if (found) setActiveCategory(found);
    }
  }, [initialCategory]);

  const initPuzzle = (count: 4 | 9 | 16) => {
    setPieceCount(count);
    const initial = Array.from({ length: count }, (_, i) => i);
    // Shuffle tiles
    const shuffled = [...initial].sort(() => Math.random() - 0.5);
    setTiles(shuffled);
    setSelectedTile(null);
    setIsSolved(false);
  };

  useEffect(() => {
    if (activeCategory) {
      initPuzzle(pieceCount);
    }
  }, [activeCategory, pieceCount]);

  const handleTileClick = (index: number) => {
    if (isSolved) return;
    sounds.playPop();

    if (selectedTile === null) {
      setSelectedTile(index);
    } else {
      // Swap tiles
      const newTiles = [...tiles];
      const temp = newTiles[selectedTile];
      newTiles[selectedTile] = newTiles[index];
      newTiles[index] = temp;
      setTiles(newTiles);
      setSelectedTile(null);

      // Check if solved
      const solved = newTiles.every((val, i) => val === i);
      if (solved) {
        setIsSolved(true);
        sounds.playFanfare();
        onReward(50);
      }
    }
  };

  const gridSize = pieceCount === 4 ? 2 : pieceCount === 9 ? 3 : 4;

  // 1. Puzzle Gameplay (Screen 10 in mockup)
  if (activeCategory) {
    return (
      <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3 bg-amber-50/50 min-h-screen">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              sounds.playPop();
              setActiveCategory(null);
            }}
            className="w-9 h-9 rounded-2xl bg-white hover:bg-amber-50 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <h1 className="text-base font-black text-slate-800">Jigsaw Puzzle</h1>
            <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
              Level 3/9
            </span>
          </div>

          <div className="w-9 h-9 rounded-2xl bg-white border border-amber-200 flex items-center justify-center text-amber-500 shadow-sm">
            <Star className="w-4 h-4 fill-amber-400" />
          </div>
        </div>

        {/* Piece Count Selector [4 Pieces] [9 Pieces] [16 Pieces] */}
        <div className="flex items-center justify-center gap-2">
          {([4, 9, 16] as const).map((count) => (
            <button
              key={count}
              onClick={() => {
                sounds.playPop();
                initPuzzle(count);
              }}
              className={`py-1.5 px-3 rounded-full text-xs font-black transition ${
                pieceCount === count
                  ? 'bg-amber-500 text-white shadow-sm scale-105'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-amber-50'
              }`}
            >
              {count} Pieces
            </button>
          ))}
        </div>

        {/* Puzzle Board Area (Baby Elephant illustration matching mockup) */}
        <div className="w-full max-w-sm aspect-square mx-auto bg-white rounded-3xl border-4 border-amber-300 p-2 shadow-lg relative overflow-hidden flex items-center justify-center">
          {isSolved && (
            <div className="absolute inset-0 bg-emerald-500/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-white animate-fade-in">
              <span className="text-5xl animate-bounce">🎉</span>
              <h2 className="text-2xl font-black mt-2">Puzzle Solved!</h2>
              <p className="text-xs font-bold text-emerald-100 mt-0.5">+50 Stars Earned!</p>
              <button
                onClick={() => initPuzzle(pieceCount)}
                className="mt-4 px-5 py-2 bg-white text-emerald-700 font-black text-xs rounded-full shadow-md cartoon-btn"
              >
                Play Again 🔄
              </button>
            </div>
          )}

          <div
            className="w-full h-full grid gap-1 relative rounded-2xl overflow-hidden bg-slate-100"
            style={{
              gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            }}
          >
            {tiles.map((tileIndex, slotIndex) => {
              const row = Math.floor(tileIndex / gridSize);
              const col = tileIndex % gridSize;
              const isSelected = selectedTile === slotIndex;

              return (
                <div
                  key={slotIndex}
                  onClick={() => handleTileClick(slotIndex)}
                  className={`relative cursor-pointer rounded-xl overflow-hidden border transition-all ${
                    isSelected
                      ? 'border-4 border-rose-500 scale-95 shadow-lg z-10'
                      : 'border-slate-300 hover:opacity-90'
                  }`}
                  style={{
                    backgroundColor: '#E0F2FE',
                  }}
                >
                  {/* Fragment of the Cute Baby Elephant Scene */}
                  <div
                    className="absolute w-[300px] sm:w-[350px] aspect-square flex items-center justify-center text-7xl select-none"
                    style={{
                      left: `-${col * (100 / gridSize)}%`,
                      top: `-${row * (100 / gridSize)}%`,
                      transform: 'scale(1)',
                      transformOrigin: 'top left',
                    }}
                  >
                    <div className="w-full h-full bg-gradient-to-b from-sky-200 via-emerald-100 to-amber-100 flex flex-col items-center justify-center">
                      <span className="text-6xl">🐘</span>
                      <span className="text-xs font-bold text-slate-500">Sunny Safari</span>
                    </div>
                  </div>

                  {/* Tile Number Hint */}
                  {showHint && (
                    <span className="absolute top-1 left-1 bg-black/60 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full z-10">
                      {tileIndex + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons: [Hint] [Restart] [Home] */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              sounds.playPop();
              setShowHint(!showHint);
            }}
            className={`flex items-center gap-1.5 py-2 px-4 rounded-2xl text-xs font-black transition border shadow-sm ${
              showHint ? 'bg-amber-400 text-amber-950 border-amber-500' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span>Hint</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              initPuzzle(pieceCount);
            }}
            className="flex items-center gap-1.5 py-2 px-4 rounded-2xl text-xs font-black bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm transition active:scale-95"
          >
            <RotateCcw className="w-4 h-4 text-blue-600" />
            <span>Restart</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              onBack();
            }}
            className="flex items-center gap-1.5 py-2 px-4 rounded-2xl text-xs font-black bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm transition active:scale-95"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. Puzzle Category Catalog (Screen 9 in mockup)
  const filteredCategories = categories.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3.5">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="w-9 h-9 rounded-2xl bg-white hover:bg-amber-50 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95 shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base font-black text-slate-800">Interactive Jigsaw Puzzle</h1>

        <div className="w-9 h-9 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search puzzles..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-amber-100 rounded-2xl text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 shadow-sm"
        />
      </div>

      {/* Categories Grid matching Screen 9 */}
      <div className="grid grid-cols-2 gap-3">
        {filteredCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              sounds.playPop();
              setActiveCategory(cat);
            }}
            className={`p-3.5 rounded-3xl bg-gradient-to-b ${cat.bg} border-2 border-white/80 cartoon-card flex flex-col items-center justify-between text-center transition hover:scale-105 active:scale-95 shadow-sm`}
          >
            <div className="w-20 h-20 rounded-2xl bg-white/80 flex items-center justify-center text-4xl shadow-inner mb-2">
              {cat.emoji}
            </div>

            <div>
              <h3 className="font-black text-slate-800 text-xs sm:text-sm leading-tight">
                {cat.title}
              </h3>
              <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                {cat.count}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
