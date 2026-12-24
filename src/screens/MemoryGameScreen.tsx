import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Clock, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import { recordMissionProgress } from '../services/storage';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import memoryGameHeroPromax from '../assets/images/memory_game_hero_promax_1798030794937.jpg';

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

  const handleCardClick = (
    card: MemoryCardItem,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (
      flippedUids.includes(card.uid) ||
      matchedPairs.includes(card.pairId) ||
      flippedUids.length >= 2
    ) {
      return;
    }

    const cardEl = e.currentTarget;
    sounds.playBloop();
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves(m => m + 1);
      const firstCard = cards.find(c => c.uid === nextFlipped[0]);

      if (firstCard && firstCard.pairId === card.pairId) {
        // MATCH!
        sounds.playChime();
        triggerMagicBurstFromElement(cardEl, 'card');
        const updatedPairs = [...matchedPairs, card.pairId];
        setMatchedPairs(updatedPairs);
        setFlippedUids([]);
        speakText(`Match! That's ${card.name}!`);
        onStarEarned(2);

        if (updatedPairs.length === boardSize / 2) {
          // VICTORY! (triggerCelebration plays the equipped wand's unique chime + wand confetti)
          fireWandConfetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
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
        } else {
          fireWandConfetti({ particleCount: 28, spread: 54, origin: { y: 0.68 } });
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
    <div className="flex-1 w-full text-[#24324D] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none gap-3">
      <div className="max-w-4xl w-full mx-auto">
        <GameHeroBanner
          imageSrc={memoryGameHeroPromax}
          imageAlt="3D smiling baby fox cub flipping magical pastel memory cards"
          kicker="10 Memory Themes"
          title="Memory Flip Adventure"
          subtitle="Cards palto, yaad rakho aur smiling twin pairs dhoondho!"
          voiceGuide="Memory Flip Adventure! Cards palto, yaad rakho aur sahi pairs jeeto!"
          borderClassName="border-[#D1C2FA]"
          compact
        />
      </div>

      {/* Frosted 8D Theme Selector Grid (Compact 2-column mobile grid with large thumb buttons) */}
      <div className="max-w-4xl w-full mx-auto ks-home-section-glass rounded-[26px] p-2.5 sm:p-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {(Object.keys(THEMES_CATALOG) as MemoryTheme[]).map((theme) => {
            const isActive = activeTheme === theme;
            return (
              <motion.button
                key={theme}
                type="button"
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => {
                  triggerMagicBurstFromElement(e.currentTarget, 'spark');
                  initGame(theme, boardSize);
                }}
                className={`ui-option-tile min-h-[46px] px-3 py-2 rounded-2xl font-black text-xs flex items-center justify-center cursor-pointer border-2 border-b-4 ${
                  isActive
                    ? 'ui-option-tile-active bg-gradient-to-b from-purple-400 to-violet-600 text-white border-violet-800 shadow-[0_6px_14px_-4px_rgba(124,58,237,0.45)]'
                    : 'bg-white/90 text-slate-700 border-purple-200 hover:bg-purple-50'
                }`}
              >
                <span className="truncate">{THEMES_CATALOG[theme].title}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Frosted 8D Difficulty, Timer & Moves Bar */}
      <div className="max-w-4xl w-full mx-auto ks-home-section-glass rounded-[24px] p-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
          {[8, 12, 16].map((size) => (
            <motion.button
              key={size}
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                initGame(activeTheme, size as 8 | 12 | 16);
              }}
              className={`min-h-[44px] px-3 py-1.5 rounded-2xl font-black text-xs cursor-pointer border-b-[3px] whitespace-nowrap ${
                boardSize === size
                  ? 'bg-gradient-to-b from-[#FFE071] to-[#F59E0B] text-amber-950 border-amber-700 shadow-sm'
                  : 'bg-white/90 text-slate-700 border-slate-300 hover:bg-white'
              }`}
            >
              {size / 2} Pairs ({size === 8 ? 'Easy' : size === 12 ? 'Med' : 'Hard'})
            </motion.button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 text-xs font-black text-slate-700">
          <span className="flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-xl border border-indigo-200 shadow-2xs tabular-nums">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            {Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, '0')}
          </span>
          <span className="bg-white/90 px-3 py-1.5 rounded-xl border border-purple-200 shadow-2xs tabular-nums">
            Moves: {moves}
          </span>
          {bestScore !== null && (
            <span className="text-amber-800 font-black bg-amber-100/95 border border-amber-300 px-2.5 py-1.5 rounded-xl text-[11px] tabular-nums">
              Best: {bestScore}
            </span>
          )}
        </div>
      </div>

      {/* Frosted 8D Memory Cards Grid */}
      <div className="flex-1 max-w-xl w-full mx-auto flex flex-col justify-center my-0.5">
        <div className="ui-8d-card-spring bg-white/82 backdrop-blur-md rounded-[30px] p-3.5 sm:p-5 border-2 border-white/95 shadow-[0_18px_36px_-14px_rgba(37,59,105,0.22)] relative">
          <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
            {cards.map((card) => {
              const isFlipped = flippedUids.includes(card.uid) || matchedPairs.includes(card.pairId);
              const isMatched = matchedPairs.includes(card.pairId);

              return (
                <motion.button
                  key={card.uid}
                  type="button"
                  whileHover={!isMatched ? { y: -2, scale: 1.03 } : undefined}
                  whileTap={!isMatched ? { scale: 0.91 } : undefined}
                  transition={BOUNCY_CARD_SPRING}
                  onClick={(e) => handleCardClick(card, e)}
                  disabled={isMatched}
                  className={`aspect-square rounded-2xl flex items-center justify-center p-1 border-2 border-b-4 cursor-pointer relative ${
                    isMatched
                      ? 'bg-emerald-100/95 border-emerald-400 scale-95 opacity-85'
                      : isFlipped
                      ? `bg-gradient-to-br ${card.themeColor} text-white border-white shadow-md`
                      : 'bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 border-indigo-800 shadow-[0_6px_12px_-4px_rgba(79,70,229,0.45)]'
                  }`}
                >
                  {isFlipped ? (
                    <div className="flex flex-col items-center justify-center text-center">
                      <span className="text-3xl sm:text-4xl drop-shadow-xs">{card.icon}</span>
                      <span className="text-[10px] font-black leading-none mt-1 drop-shadow-xs line-clamp-1">
                        {card.name}
                      </span>
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-white/25 border border-white/40 flex items-center justify-center text-white font-black text-sm shadow-inner">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Victory Modal Overlay */}
          {isWon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={BOUNCY_CARD_SPRING}
              className="absolute inset-0 bg-white/94 backdrop-blur-md rounded-[30px] p-6 flex flex-col items-center justify-center text-center space-y-3 z-30"
            >
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 flex items-center justify-center text-3xl shadow-lg border-2 border-white animate-bounce">
                🌟
              </div>
              <h3 className="font-['Fredoka'] text-2xl font-bold text-slate-800">
                Super Memory Star!
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                You matched all {boardSize / 2} pairs in {moves} moves!
              </p>
              <div className="flex items-center gap-2 pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => initGame(activeTheme, boardSize)}
                  className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-gradient-to-b from-indigo-500 to-indigo-700 hover:brightness-105 text-white font-black text-sm shadow-md border-b-4 border-indigo-900 cursor-pointer flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Persistent Compact 2-Column Bottom Prev / Next Theme Thumb Bar */}
      <div className="w-full max-w-4xl mx-auto ks-home-section-glass p-2.5 rounded-[26px] shrink-0 space-y-2">
        <div className="flex items-center justify-between px-2 text-xs font-black text-purple-950">
          <span className="truncate">{THEMES_CATALOG[activeTheme].title}</span>
          <span className="bg-white/90 px-2.5 py-0.5 rounded-full border border-purple-200 tabular-nums">
            {(Object.keys(THEMES_CATALOG) as MemoryTheme[]).indexOf(activeTheme) + 1} / {Object.keys(THEMES_CATALOG).length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              const themes = Object.keys(THEMES_CATALOG) as MemoryTheme[];
              const idx = themes.indexOf(activeTheme);
              const prev = themes[idx > 0 ? idx - 1 : themes.length - 1];
              sounds.playPop();
              initGame(prev, boardSize);
            }}
            className="min-h-[48px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 hover:bg-purple-50 text-purple-900 text-xs sm:text-sm font-black border-2 border-b-4 border-purple-300 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Prev Theme</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              const themes = Object.keys(THEMES_CATALOG) as MemoryTheme[];
              const idx = themes.indexOf(activeTheme);
              const next = themes[(idx + 1) % themes.length];
              sounds.playPop();
              initGame(next, boardSize);
            }}
            className="min-h-[48px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-gradient-to-b from-purple-500 to-violet-700 hover:brightness-105 text-white text-xs sm:text-sm font-black border-2 border-b-4 border-violet-900 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>Next Theme</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </motion.button>
        </div>
      </div>
      <AdMobBanner className="mt-1" />
    </div>
  );
};
