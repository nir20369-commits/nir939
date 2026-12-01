import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, RotateCcw, CheckCircle2, Star, Clock, Trophy, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { markActivityCompleted } from '../services/progressDatabase';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { recordMissionProgress } from '../services/storage';

interface MemoryGameScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

export type MemoryTheme =
  | 'animals'
  | 'fruits_veggies'
  | 'vehicles'
  | 'sea'
  | 'shapes'
  | 'letters'
  | 'numbers'
  | 'birds_farm'
  | 'space'
  | 'fantasy';

interface MemoryCardItem {
  uid: string;
  pairId: string;
  name: string;
  icon: string;
  themeColor: string;
}

// 10 Themed Card Sets (8 unique pairs each)
const THEMES_CATALOG: Record<MemoryTheme, { title: string; cards: { pairId: string; name: string; icon: string; themeColor: string }[] }> = {
  animals: {
    title: 'Cute Animals',
    cards: [
      { pairId: 'lion', name: 'Lion', icon: '🦁', themeColor: 'from-amber-400 to-orange-500' },
      { pairId: 'panda', name: 'Panda', icon: '🐼', themeColor: 'from-slate-600 to-slate-900' },
      { pairId: 'elephant', name: 'Elephant', icon: '🐘', themeColor: 'from-sky-400 to-blue-600' },
      { pairId: 'puppy', name: 'Puppy', icon: '🐶', themeColor: 'from-yellow-400 to-amber-600' },
      { pairId: 'bunny', name: 'Bunny', icon: '🐰', themeColor: 'from-pink-400 to-rose-500' },
      { pairId: 'monkey', name: 'Monkey', icon: '🐵', themeColor: 'from-emerald-400 to-green-600' },
      { pairId: 'giraffe', name: 'Giraffe', icon: '🦒', themeColor: 'from-amber-400 to-yellow-600' },
      { pairId: 'tiger', name: 'Tiger', icon: '🐯', themeColor: 'from-orange-500 to-red-600' },
    ],
  },
  fruits_veggies: {
    title: 'Fruits & Veggies',
    cards: [
      { pairId: 'apple', name: 'Apple', icon: '🍎', themeColor: 'from-rose-400 to-red-600' },
      { pairId: 'banana', name: 'Banana', icon: '🍌', themeColor: 'from-yellow-300 to-amber-500' },
      { pairId: 'carrot', name: 'Carrot', icon: '🥕', themeColor: 'from-orange-400 to-amber-600' },
      { pairId: 'grapes', name: 'Grapes', icon: '🍇', themeColor: 'from-purple-400 to-indigo-600' },
      { pairId: 'strawberry', name: 'Strawberry', icon: '🍓', themeColor: 'from-pink-500 to-rose-600' },
      { pairId: 'broccoli', name: 'Broccoli', icon: '🥦', themeColor: 'from-emerald-400 to-green-600' },
      { pairId: 'watermelon', name: 'Watermelon', icon: '🍉', themeColor: 'from-green-500 to-rose-500' },
      { pairId: 'pineapple', name: 'Pineapple', icon: '🍍', themeColor: 'from-amber-400 to-orange-500' },
    ],
  },
  vehicles: {
    title: 'Speedy Vehicles',
    cards: [
      { pairId: 'racecar', name: 'Racecar', icon: '🏎️', themeColor: 'from-red-500 to-rose-700' },
      { pairId: 'rocket', name: 'Rocket', icon: '🚀', themeColor: 'from-sky-400 to-indigo-600' },
      { pairId: 'train', name: 'Train', icon: '🚂', themeColor: 'from-blue-500 to-indigo-700' },
      { pairId: 'bus', name: 'Bus', icon: '🚌', themeColor: 'from-amber-400 to-yellow-600' },
      { pairId: 'airplane', name: 'Airplane', icon: '✈️', themeColor: 'from-cyan-400 to-blue-600' },
      { pairId: 'helicopter', name: 'Helicopter', icon: '🚁', themeColor: 'from-emerald-400 to-teal-600' },
      { pairId: 'sailboat', name: 'Sailboat', icon: '⛵', themeColor: 'from-blue-400 to-cyan-600' },
      { pairId: 'firetruck', name: 'Firetruck', icon: '🚒', themeColor: 'from-rose-500 to-red-700' },
    ],
  },
  sea: {
    title: 'Sea Creatures',
    cards: [
      { pairId: 'dolphin', name: 'Dolphin', icon: '🐬', themeColor: 'from-cyan-400 to-blue-600' },
      { pairId: 'whale', name: 'Blue Whale', icon: '🐳', themeColor: 'from-blue-400 to-indigo-600' },
      { pairId: 'octopus', name: 'Octopus', icon: '🐙', themeColor: 'from-purple-400 to-pink-600' },
      { pairId: 'turtle', name: 'Sea Turtle', icon: '🐢', themeColor: 'from-emerald-400 to-teal-600' },
      { pairId: 'tropical_fish', name: 'Tropical Fish', icon: '🐠', themeColor: 'from-yellow-400 to-orange-500' },
      { pairId: 'starfish', name: 'Starfish', icon: '⭐', themeColor: 'from-rose-400 to-red-500' },
      { pairId: 'crab', name: 'Crab', icon: '🦀', themeColor: 'from-orange-400 to-rose-600' },
      { pairId: 'shark', name: 'Friendly Shark', icon: '🦈', themeColor: 'from-slate-400 to-blue-700' },
    ],
  },
  shapes: {
    title: 'Shapes & Colors',
    cards: [
      { pairId: 'circle', name: 'Circle', icon: '🔴', themeColor: 'from-rose-400 to-red-600' },
      { pairId: 'square', name: 'Square', icon: '🟦', themeColor: 'from-blue-400 to-indigo-600' },
      { pairId: 'triangle', name: 'Triangle', icon: '🔺', themeColor: 'from-orange-400 to-amber-600' },
      { pairId: 'star', name: 'Star', icon: '⭐', themeColor: 'from-yellow-300 to-amber-500' },
      { pairId: 'heart', name: 'Heart', icon: '💖', themeColor: 'from-pink-400 to-rose-500' },
      { pairId: 'diamond', name: 'Diamond', icon: '💎', themeColor: 'from-cyan-400 to-teal-600' },
      { pairId: 'crescent', name: 'Crescent', icon: '🌙', themeColor: 'from-indigo-400 to-purple-600' },
      { pairId: 'cube', name: 'Cube', icon: '🧊', themeColor: 'from-sky-300 to-blue-500' },
    ],
  },
  letters: {
    title: 'Letters & Objects',
    cards: [
      { pairId: 'A', name: 'A - Apple', icon: '🍎', themeColor: 'from-rose-400 to-red-600' },
      { pairId: 'B', name: 'B - Ball', icon: '⚽', themeColor: 'from-blue-400 to-indigo-600' },
      { pairId: 'C', name: 'C - Cat', icon: '🐱', themeColor: 'from-amber-400 to-orange-500' },
      { pairId: 'D', name: 'D - Dog', icon: '🐶', themeColor: 'from-emerald-400 to-green-600' },
      { pairId: 'S', name: 'S - Sun', icon: '☀️', themeColor: 'from-yellow-400 to-amber-500' },
      { pairId: 'K', name: 'K - Kite', icon: '🪁', themeColor: 'from-purple-400 to-violet-600' },
      { pairId: 'F', name: 'F - Fish', icon: '🐟', themeColor: 'from-cyan-400 to-blue-600' },
      { pairId: 'Z', name: 'Z - Zebra', icon: '🦓', themeColor: 'from-slate-600 to-slate-900' },
    ],
  },
  numbers: {
    title: 'Numbers & Quantities',
    cards: [
      { pairId: 'num1', name: '1 One', icon: '1️⃣', themeColor: 'from-rose-400 to-red-500' },
      { pairId: 'num2', name: '2 Two', icon: '2️⃣', themeColor: 'from-blue-400 to-indigo-500' },
      { pairId: 'num3', name: '3 Three', icon: '3️⃣', themeColor: 'from-emerald-400 to-green-500' },
      { pairId: 'num4', name: '4 Four', icon: '4️⃣', themeColor: 'from-amber-400 to-orange-500' },
      { pairId: 'num5', name: '5 Five', icon: '5️⃣', themeColor: 'from-purple-400 to-violet-500' },
      { pairId: 'num6', name: '6 Six', icon: '6️⃣', themeColor: 'from-pink-400 to-rose-500' },
      { pairId: 'num7', name: '7 Seven', icon: '7️⃣', themeColor: 'from-cyan-400 to-blue-500' },
      { pairId: 'num8', name: '8 Eight', icon: '8️⃣', themeColor: 'from-teal-400 to-emerald-600' },
    ],
  },
  birds_farm: {
    title: 'Birds & Farm',
    cards: [
      { pairId: 'duck', name: 'Duck', icon: '🦆', themeColor: 'from-yellow-400 to-amber-500' },
      { pairId: 'rooster', name: 'Rooster', icon: '🐓', themeColor: 'from-red-500 to-rose-600' },
      { pairId: 'owl', name: 'Owl', icon: '🦉', themeColor: 'from-amber-600 to-amber-800' },
      { pairId: 'parrot', name: 'Parrot', icon: '🦜', themeColor: 'from-emerald-400 to-green-600' },
      { pairId: 'sheep', name: 'Sheep', icon: '🐑', themeColor: 'from-slate-400 to-slate-600' },
      { pairId: 'cow', name: 'Cow', icon: '🐮', themeColor: 'from-blue-400 to-indigo-600' },
      { pairId: 'pig', name: 'Pig', icon: '🐷', themeColor: 'from-pink-400 to-rose-500' },
      { pairId: 'horse', name: 'Horse', icon: '🐴', themeColor: 'from-amber-500 to-yellow-600' },
    ],
  },
  space: {
    title: 'Space & Planets',
    cards: [
      { pairId: 'saturn', name: 'Saturn', icon: '🪐', themeColor: 'from-amber-400 to-indigo-700' },
      { pairId: 'astronaut', name: 'Astronaut', icon: '👨‍🚀', themeColor: 'from-slate-400 to-blue-600' },
      { pairId: 'rocket', name: 'Rocket', icon: '🚀', themeColor: 'from-rose-500 to-red-700' },
      { pairId: 'ufo', name: 'UFO Alien', icon: '🛸', themeColor: 'from-emerald-400 to-teal-600' },
      { pairId: 'moon', name: 'Moon', icon: '🌙', themeColor: 'from-yellow-200 to-indigo-500' },
      { pairId: 'sun', name: 'Sun', icon: '☀️', themeColor: 'from-yellow-400 to-orange-500' },
      { pairId: 'comet', name: 'Comet', icon: '☄️', themeColor: 'from-cyan-400 to-indigo-600' },
      { pairId: 'station', name: 'Space Station', icon: '🛰️', themeColor: 'from-blue-500 to-indigo-800' },
    ],
  },
  fantasy: {
    title: 'Fairy Tales',
    cards: [
      { pairId: 'unicorn', name: 'Unicorn', icon: '🦄', themeColor: 'from-pink-400 to-purple-600' },
      { pairId: 'castle', name: 'Castle', icon: '🏰', themeColor: 'from-indigo-400 to-purple-700' },
      { pairId: 'dragon', name: 'Dragon', icon: '🐉', themeColor: 'from-emerald-500 to-teal-700' },
      { pairId: 'crown', name: 'Crown', icon: '👑', themeColor: 'from-yellow-400 to-amber-600' },
      { pairId: 'wand', name: 'Wand', icon: '🪄', themeColor: 'from-purple-400 to-pink-500' },
      { pairId: 'rainbow', name: 'Rainbow', icon: '🌈', themeColor: 'from-red-400 to-blue-500' },
      { pairId: 'crystal', name: 'Crystal', icon: '🔮', themeColor: 'from-violet-400 to-purple-600' },
      { pairId: 'treasure', name: 'Treasure', icon: '💎', themeColor: 'from-amber-400 to-yellow-500' },
    ],
  },
};

export const MemoryGameScreen: React.FC<MemoryGameScreenProps> = ({
  onStarEarned,
}) => {
  const [activeTheme, setActiveTheme] = useState<MemoryTheme>('animals');
  const [boardSize, setBoardSize] = useState<8 | 12 | 16>(8); // 4 pairs, 6 pairs, or 8 pairs

  const [cards, setCards] = useState<MemoryCardItem[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(null);

  // Timer ref
  const timerRef = useRef<number | null>(null);

  // Load Best Score from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`memory_best_${activeTheme}_${boardSize}`);
      if (stored) setBestScore(parseInt(stored, 10));
      else setBestScore(null);
    } catch {
      // Storage fallback
    }
  }, [activeTheme, boardSize]);

  // Elapsed timer ticker
  useEffect(() => {
    if (!isWon && matchedPairs.length < boardSize / 2 && moves > 0) {
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isWon, matchedPairs.length, boardSize, moves]);

  // Initialize Game
  const initGame = (theme: MemoryTheme, totalCards: 8 | 12 | 16) => {
    setActiveTheme(theme);
    setBoardSize(totalCards);

    const pairCount = totalCards / 2;
    const pool = THEMES_CATALOG[theme].cards.slice(0, pairCount);

    const deck: MemoryCardItem[] = [];
    pool.forEach((item) => {
      deck.push({ ...item, uid: `${item.pairId}_1` });
      deck.push({ ...item, uid: `${item.pairId}_2` });
    });

    const shuffled = deck.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlippedUids([]);
    setMatchedPairs([]);
    setMoves(0);
    setElapsedSeconds(0);
    setIsWon(false);

    speakText(`Find matching cards in ${THEMES_CATALOG[theme].title}!`);
  };

  useEffect(() => {
    initGame(activeTheme, boardSize);
  }, []);

  const handleCardClick = (card: MemoryCardItem) => {
    if (
      flippedUids.includes(card.uid) ||
      matchedPairs.includes(card.pairId) ||
      flippedUids.length >= 2
    ) {
      return;
    }

    sounds.playBloop();
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves(m => m + 1);
      const firstCard = cards.find(c => c.uid === nextFlipped[0]);

      if (firstCard && firstCard.pairId === card.pairId) {
        // MATCH!
        sounds.playChime();
        const updatedPairs = [...matchedPairs, card.pairId];
        setMatchedPairs(updatedPairs);
        setFlippedUids([]);
        speakText(`Match! That's ${card.name}!`);
        onStarEarned(2);

        if (updatedPairs.length === boardSize / 2) {
          // VICTORY!
          sounds.playFanfare();
          setIsWon(true);
          recordMissionProgress('play_memory', 1);
          onStarEarned(6);
          triggerCelebration({
            title: `Memory Champion!`,
            subtitle: `Super memory! You matched all pairs in ${moves + 1} moves!`,
            icon: '🧠',
            stars: 6,
          });
          speakText(`You won in ${moves + 1} moves! Great memory!`);

          // Save Best Score
          try {
            const currentBest = localStorage.getItem(`memory_best_${activeTheme}_${boardSize}`);
            const newScore = moves + 1;
            if (!currentBest || newScore < parseInt(currentBest, 10)) {
              localStorage.setItem(`memory_best_${activeTheme}_${boardSize}`, newScore.toString());
              setBestScore(newScore);
            }
          } catch {
            // Storage fallback
          }
        }
      } else {
        // NO MATCH -> FLIP BACK
        setTimeout(() => {
          sounds.playPop();
          setFlippedUids([]);
        }, 900);
      }
    }
  };

  return (
    <div className="flex-1 w-full bg-[#FFF9F0] text-[#29354A] p-2.5 sm:p-4 flex flex-col justify-between overflow-y-auto select-none">
      {/* 10 Themes Scroller Header */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-sm sm:max-w-xl w-full mx-auto">
        {(Object.keys(THEMES_CATALOG) as MemoryTheme[]).map((theme) => (
          <button
            key={theme}
            onClick={() => initGame(theme, boardSize)}
            className={`cartoon-btn-3d px-3 py-1.5 rounded-2xl font-black text-xs shrink-0 cursor-pointer transition-all border ${
              activeTheme === theme
                ? 'bg-[#B9A2FF] text-white shadow-[0_3px_0_#5e3ec4] border-[#8a68f0]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {THEMES_CATALOG[theme].title}
          </button>
        ))}
      </div>

      {/* Dedicated Theme Cycling Navigation Bar */}
      <div className="w-full max-w-sm sm:max-w-md mx-auto my-1 flex items-center justify-between gap-2 bg-white/95 p-1.5 rounded-2xl border-2 border-[#B9A2FF] shadow-xs">
        <button
          onClick={() => {
            const themes = Object.keys(THEMES_CATALOG) as MemoryTheme[];
            const idx = themes.indexOf(activeTheme);
            const prev = themes[idx > 0 ? idx - 1 : themes.length - 1];
            initGame(prev, boardSize);
          }}
          className="cartoon-btn-3d flex items-center gap-1 px-2.5 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-black border border-purple-300 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>◀ Prev Theme</span>
        </button>

        <span className="text-xs font-black text-purple-950 truncate">
          {THEMES_CATALOG[activeTheme].title}
        </span>

        <button
          onClick={() => {
            const themes = Object.keys(THEMES_CATALOG) as MemoryTheme[];
            const idx = themes.indexOf(activeTheme);
            const next = themes[(idx + 1) % themes.length];
            initGame(next, boardSize);
          }}
          className="cartoon-btn-3d flex items-center gap-1 px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black border border-purple-600 cursor-pointer"
        >
          <span>Next Theme ▶</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Board Size, Moves, & Timer Bar */}
      <div className="flex items-center justify-between max-w-sm sm:max-w-md w-full mx-auto my-1 px-1">
        <div className="flex items-center gap-1">
          {[8, 12, 16].map((size) => (
            <button
              key={size}
              onClick={() => initGame(activeTheme, size as 8 | 12 | 16)}
              className={`cartoon-btn-3d px-2.5 py-1 rounded-xl font-black text-xs cursor-pointer ${
                boardSize === size
                  ? 'bg-[#FFD65A] text-amber-950 shadow-xs border-b-2 border-amber-600'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {size / 2} Pairs ({size === 8 ? 'Easy' : size === 12 ? 'Med' : 'Hard'})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-black text-slate-700">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            {Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, '0')}
          </span>
          <span>Moves: {moves}</span>
          {bestScore && (
            <span className="text-amber-700 font-bold bg-amber-100 px-1.5 py-0.5 rounded-md text-[10px]">
              Best: {bestScore}
            </span>
          )}
        </div>
      </div>

      {/* Memory Cards Grid */}
      <div className="flex-1 max-w-sm sm:max-w-md w-full mx-auto flex flex-col justify-center my-0.5">
        <div className="bg-white rounded-3xl p-3 sm:p-4 border-4 border-[#B9A2FF] shadow-xl relative">
          <div
            className={`grid gap-2 ${
              boardSize === 8 ? 'grid-cols-4' : boardSize === 12 ? 'grid-cols-4' : 'grid-cols-4'
            }`}
          >
            {cards.map((card) => {
              const isFlipped = flippedUids.includes(card.uid) || matchedPairs.includes(card.pairId);
              const isMatched = matchedPairs.includes(card.pairId);

              return (
                <button
                  key={card.uid}
                  onClick={() => handleCardClick(card)}
                  disabled={isMatched}
                  className={`cartoon-btn-3d aspect-square rounded-2xl flex items-center justify-center p-1 border-2 transition-transform cursor-pointer relative ${
                    isMatched
                      ? 'bg-emerald-100 border-emerald-300 scale-95 opacity-80'
                      : isFlipped
                      ? `bg-gradient-to-br ${card.themeColor} text-white border-white shadow-md scale-102`
                      : 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-700 hover:scale-102'
                  }`}
                >
                  {isFlipped ? (
                    <div className="flex flex-col items-center justify-center text-center">
                      <span className="text-3xl sm:text-4xl">{card.icon}</span>
                      <span className="text-[9px] font-black leading-none mt-0.5 drop-shadow-xs line-clamp-1">
                        {card.name}
                      </span>
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white/80 font-black text-sm">
                      ?
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Victory Modal Overlay */}
          {isWon && (
            <div className="absolute inset-0 bg-white/95 rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3 z-30 animate-in zoom-in-75 duration-200">
              <div className="w-16 h-16 rounded-3xl bg-amber-400 text-amber-950 flex items-center justify-center text-3xl shadow-lg animate-bounce">
                🌟
              </div>
              <h3 className="text-xl font-black text-slate-800">
                Super Memory Star!
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                You matched all {boardSize / 2} pairs in {moves} moves!
              </p>
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => initGame(activeTheme, boardSize)}
                  className="cartoon-btn-3d px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-xs border-b-2 border-indigo-800 cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center text-xs font-bold text-slate-500 py-1">
        Flip cards and remember where friends are hiding! ⭐
      </div>
    </div>
  );
};
