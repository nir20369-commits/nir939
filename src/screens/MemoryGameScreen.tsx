import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Clock, ChevronLeft, ChevronRight, Sparkles, Zap, Star, Lightbulb, Flame } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import { recordMissionProgress } from '../services/storage';
import {
  getActivityMasteryStars,
  getCategoryMasteryStats,
  MasteryStarRating,
  recordActivityMastery,
  subscribeProgressDatabase,
} from '../services/progressDatabase';
import { adMobService } from '../services/adMobService';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { FloatingBackButton } from '../components/FloatingBackButton';
import { MasteryStars } from '../components/MasteryStars';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import arcadeMemoryFoxBuddy from '../assets/images/arcade_memory_fox_buddy_1798357022062.jpg';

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

function computeMemoryMasteryStars(movesUsed: number, pairs: number): 1 | 2 | 3 {
  if (movesUsed <= pairs + 2) return 3;
  if (movesUsed <= pairs * 2) return 2;
  return 1;
}

export const MemoryGameScreen: React.FC<MemoryGameScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [activeTheme, setActiveTheme] = useState<MemoryTheme>('animals');
  const [boardSize, setBoardSize] = useState<8 | 12 | 16>(8);

  const [cards, setCards] = useState<MemoryCardItem[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [roundMasteryStars, setRoundMasteryStars] = useState<1 | 2 | 3>(3);
  const [isWon, setIsWon] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [streak, setStreak] = useState(0);
  const [consecutiveMisses, setConsecutiveMisses] = useState(0);
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [replayCount, setReplayCount] = useState(0);
  const [clueBanner, setClueBanner] = useState<string | null>(null);
  const [, setMasteryVersion] = useState(0);

  const timerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubDb = subscribeProgressDatabase(() => setMasteryVersion((v) => v + 1));
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      unsubDb();
      unsubBoost();
    };
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(`memory_best_${activeTheme}_${boardSize}`);
      if (stored) setBestScore(parseInt(stored, 10));
      else setBestScore(null);
    } catch {}
  }, [activeTheme, boardSize]);

  useEffect(() => {
    if (!isWon && matchedPairs.length < boardSize / 2 && moves > 0) {
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, [isWon, matchedPairs.length, boardSize, moves]);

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
    setStreak(0);
    setConsecutiveMisses(0);
    setHintPairId(null);
    setHintsUsed(0);
    setClueBanner(null);

    speakText(`Chalo dhoondho! ${THEMES_CATALOG[theme].title} ke twin cards milao!`);
  };

  const handlePeekHint = () => {
    if (isWon) return;
    const unmatched = cards.find((c) => !matchedPairs.includes(c.pairId));
    if (!unmatched) return;
    sounds.playCartoonChime();
    setHintPairId(unmatched.pairId);
    setHintsUsed((h) => h + 1);
    setConsecutiveMisses(0);
    setClueBanner(`Dekho! Dono "${unmatched.name}" cards chamak rahe hain!`);
    speakText(`Dekho dekho! Ye dono ${unmatched.name} twin cards hain!`);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHintPairId(null);
      setClueBanner(null);
    }, 1500);
  };

  useEffect(() => {
    initGame(activeTheme, boardSize);
  }, []);

  const allThemeKeys = Object.keys(THEMES_CATALOG) as MemoryTheme[];
  const memoryMasterySummary = getCategoryMasteryStats('memory', allThemeKeys.length);
  const activeThemeBestStars: MasteryStarRating = getActivityMasteryStars(`memory_${activeTheme}`);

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
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const firstCard = cards.find((c) => c.uid === nextFlipped[0]);

      if (firstCard && firstCard.pairId === card.pairId) {
        sounds.playChime();
        triggerMagicBurstFromElement(cardEl, 'card');
        const updatedPairs = [...matchedPairs, card.pairId];
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setConsecutiveMisses(0);
        setHintPairId(null);
        setClueBanner(null);
        setMatchedPairs(updatedPairs);
        setFlippedUids([]);

        const streakBonus = nextStreak >= 2 ? 1 : 0;
        if (nextStreak >= 3) {
          speakText(`Wah! ${card.name} match hua! Lagataar ${nextStreak} ki streak ban gayi!`);
        } else {
          speakText(`Shabash! Ye dono ${card.name} hain!`);
        }
        onStarEarned(2 + streakBonus);

        if (updatedPairs.length === boardSize / 2) {
          const earnedMastery = computeMemoryMasteryStars(nextMoves, boardSize / 2);
          setRoundMasteryStars(earnedMastery);
          fireWandConfetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
          setIsWon(true);
          recordMissionProgress('play_memory', 1);

          const isReplay = replayCount > 0;
          const replayBonus = isReplay ? 5 : 0;
          const winStars = (earnedMastery === 3 ? 10 : earnedMastery === 2 ? 7 : 6) + replayBonus;
          setReplayCount((r) => r + 1);
          onStarEarned(winStars);

          recordActivityMastery(
            `memory_${activeTheme}`,
            'memory',
            THEMES_CATALOG[activeTheme].title,
            earnedMastery,
            { boardSize, moves: nextMoves, elapsedSeconds, hintsUsed }
          );

          triggerCelebration({
            title: isReplay ? `Replay Bonus! (${earnedMastery}/3 ★)` : `Memory Champion! (${earnedMastery}/3 ★)`,
            subtitle: isReplay
              ? `Wah! ${nextMoves} moves mein jeet +5 Replay Bonus!`
              : `Shabash! Saare pairs ${nextMoves} moves mein mil gaye!`,
            icon: '🧠',
            stars: winStars,
          });
          speakText(
            isReplay
              ? `Wah champion! ${nextMoves} moves mein jeet gaye! Plus 5 replay bonus stars mile!`
              : `Shabash! ${nextMoves} moves mein saare cards match kar diye! ${earnedMastery} stars mile!`
          );

          try {
            const currentBest = localStorage.getItem(`memory_best_${activeTheme}_${boardSize}`);
            if (!currentBest || nextMoves < parseInt(currentBest, 10)) {
              localStorage.setItem(`memory_best_${activeTheme}_${boardSize}`, nextMoves.toString());
              setBestScore(nextMoves);
            }
          } catch {}
        } else {
          fireWandConfetti({ particleCount: 28, spread: 54, origin: { y: 0.68 } });
        }
      } else {
        setStreak(0);
        const nextMiss = consecutiveMisses + 1;
        setConsecutiveMisses(nextMiss);
        if (nextMiss >= 2) {
          setClueBanner('Madad chahiye? Upar Peek Hint button dabao!');
          speakText('Ek aur try karo! Chaaho to Peek Hint button daba sakte ho!');
        } else {
          speakText('Koi baat nahi, ek aur try karo!');
        }
        setTimeout(() => {
          sounds.playPop();
          setFlippedUids([]);
        }, 850);
      }
    }
  };

  return (
    <div className="relative flex-1 w-full bg-gradient-to-br from-[#EDE5FF] via-[#E7F4FF] to-[#FFEAF6] text-[#24324D] flex flex-col justify-between overflow-y-auto overflow-x-hidden select-none">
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

            <div className="min-h-[44px] px-3 rounded-full bg-white border-2 border-purple-200 shadow-sm flex items-center gap-2 text-xs font-black text-slate-800 whitespace-nowrap tabular-nums">
              <MasteryStars stars={activeThemeBestStars} size="xs" />
              <span className="hidden sm:inline text-slate-400">·</span>
              <span className="hidden sm:inline text-purple-900">
                {memoryMasterySummary.earnedStars}/{memoryMasterySummary.maxStars} ★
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
              className="min-h-[44px] px-3 rounded-full bg-gradient-to-b from-[#FFE071] to-[#F59E0B] border-2 border-white shadow-[0_8px_20px_-8px_rgba(217,119,6,0.55)] flex items-center gap-1 text-xs font-black text-amber-950 cursor-pointer whitespace-nowrap"
              aria-label="Boost stars with short clip"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>+30 ★</span>
            </motion.button>
          </div>
        }
      />

      <div className="relative z-10 max-w-4xl w-full mx-auto px-3 sm:px-5 pt-16 sm:pt-20 pb-5 flex flex-col gap-3 flex-1 justify-between">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={BOUNCY_CARD_SPRING}
        >
          <GameHeroBanner
            imageSrc={arcadeMemoryFoxBuddy}
            imageAlt="3D smiling baby orange fox winking with glowing golden star cards"
            kicker="10 Memory Themes"
            title="Memory Flip Adventure"
            subtitle="Cards palto, streak banao, Peek Hint lo aur replay bonus jeeto!"
            voiceGuide="Chalo dhoondho! Cards palto, yaad rakho aur sahi twin pairs milao!"
            borderClassName="border-white"
            compact
          />
        </motion.div>

        {/* Frosted 8D Theme Selector Grid with Persistent 3-Star Badges */}
        <div className="ks-home-section-glass rounded-[26px] p-2.5 sm:p-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {allThemeKeys.map((theme) => {
              const isActive = activeTheme === theme;
              const tStars = getActivityMasteryStars(`memory_${theme}`);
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
                  className={`ui-option-tile min-h-[54px] px-2.5 py-1.5 rounded-2xl font-black text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer border-2 border-b-4 ${
                    isActive
                      ? 'ui-option-tile-active bg-gradient-to-b from-purple-400 to-violet-600 text-white border-violet-800 shadow-[0_6px_14px_-4px_rgba(124,58,237,0.45)]'
                      : 'bg-white/90 text-slate-700 border-purple-200 hover:bg-purple-50'
                  }`}
                >
                  <span className="truncate w-full text-center">{THEMES_CATALOG[theme].title}</span>
                  <MasteryStars stars={tStars} size="xs" />
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Frosted 8D Difficulty, Timer & Moves Bar */}
        <div className="ks-home-section-glass rounded-[24px] p-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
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

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 text-xs font-black text-slate-700">
            <span className="flex items-center gap-1 bg-amber-100 text-amber-950 px-2.5 py-1.5 rounded-xl border border-amber-300 tabular-nums">
              <Flame className="w-3.5 h-3.5 text-orange-600 fill-orange-500" />
              {streak}
            </span>
            <span className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-indigo-200 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              {Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, '0')}
            </span>
            <span className="bg-white px-2.5 py-1.5 rounded-xl border border-purple-200 tabular-nums">
              Moves: {moves}
            </span>
            <button
              type="button"
              onClick={handlePeekHint}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl font-black text-xs inline-flex items-center gap-1 cursor-pointer border-b-2 transition-all ${
                consecutiveMisses >= 2
                  ? 'bg-amber-400 text-amber-950 border-amber-600 ring-4 ring-amber-200 animate-pulse'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Peek Hint</span>
            </button>
            {bestScore !== null && (
              <span className="text-amber-800 font-black bg-amber-100 border border-amber-300 px-2.5 py-1.5 rounded-xl text-[11px] tabular-nums inline-flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                Best {bestScore}
              </span>
            )}
          </div>
        </div>

        {clueBanner && (
          <div className="max-w-xl w-full mx-auto bg-amber-50 border-2 border-amber-300 text-amber-950 rounded-2xl px-3.5 py-2 text-xs font-black text-center">
            💡 {clueBanner}
          </div>
        )}

        {/* Solid High-Contrast Memory Cards Grid */}
        <div className="flex-1 max-w-xl w-full mx-auto flex flex-col justify-center my-0.5">
          <div className="ui-8d-card-spring bg-white rounded-[30px] p-3.5 sm:p-5 border-2 border-purple-100 shadow-[0_18px_36px_-14px_rgba(37,59,105,0.22)] relative">
            <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
              {cards.map((card) => {
                const isHinted = hintPairId === card.pairId && !matchedPairs.includes(card.pairId);
                const isFlipped =
                  flippedUids.includes(card.uid) || matchedPairs.includes(card.pairId) || isHinted;
                const isMatched = matchedPairs.includes(card.pairId);

                return (
                  <motion.button
                    key={card.uid}
                    type="button"
                    whileHover={!isMatched ? { y: -2, scale: 1.03 } : undefined}
                    whileTap={!isMatched ? { scale: 0.91 } : undefined}
                    animate={{ rotateY: isFlipped ? 0 : 180 }}
                    transition={BOUNCY_CARD_SPRING}
                    onClick={(e) => handleCardClick(card, e)}
                    disabled={isMatched}
                    style={{ transformStyle: 'preserve-3d' }}
                    className={`aspect-square rounded-2xl flex items-center justify-center p-1 border-2 border-b-4 cursor-pointer relative ${
                      isMatched
                        ? 'bg-emerald-100 border-emerald-400 scale-95 opacity-85'
                        : isHinted
                        ? `bg-gradient-to-br ${card.themeColor} text-white border-amber-300 ring-4 ring-amber-300 shadow-lg`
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
                      <div
                        style={{ transform: 'rotateY(180deg)' }}
                        className="w-8 h-8 rounded-full bg-white/25 border border-white/40 flex items-center justify-center text-white font-black text-sm shadow-inner"
                      >
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Crisp Victory Modal Overlay */}
            {isWon && (
              <motion.div
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={BOUNCY_CARD_SPRING}
                className="absolute inset-0 bg-white/98 rounded-[30px] p-5 flex flex-col items-center justify-center text-center space-y-2.5 z-30"
              >
                <img
                  src={arcadeMemoryFoxBuddy}
                  alt="Smiling fox buddy celebrating"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-3 border-amber-300 shadow-md"
                />
                <MasteryStars stars={roundMasteryStars} size="lg" animated showLabel />

                <h3 className="font-['Fredoka'] text-2xl font-bold text-slate-800">
                  Shabash! Memory Star!
                </h3>
                <p className="text-xs sm:text-sm font-bold text-slate-600">
                  {boardSize / 2} pairs sirf {moves} moves mein match hue!
                </p>
                {replayCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black">
                    🔁 Play Again · +5 ★ Replay Bonus!
                  </span>
                )}

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    setIsRewardModalOpen(true);
                  }}
                  className="min-h-[44px] w-full max-w-[260px] px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-400 text-amber-950 font-black text-xs border-2 border-b-4 border-amber-600 shadow-sm cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Watch 5s Clip · +30 ★ &amp; 2× Stars</span>
                </motion.button>

                <div className="flex items-center gap-2.5 pt-1">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => initGame(activeTheme, boardSize)}
                    className="min-h-[46px] px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs border-2 border-b-4 border-slate-300 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Play Again</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      const idx = allThemeKeys.indexOf(activeTheme);
                      const next = allThemeKeys[(idx + 1) % allThemeKeys.length];
                      initGame(next, boardSize);
                    }}
                    className="min-h-[46px] px-5 py-2 rounded-2xl bg-gradient-to-b from-purple-500 to-violet-700 hover:brightness-105 text-white font-black text-xs shadow-md border-2 border-b-4 border-violet-900 cursor-pointer flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Next Theme</span>
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Persistent Compact 2-Column Bottom Prev / Next Theme Thumb Bar */}
        <div className="ks-home-section-glass p-2.5 rounded-[26px] shrink-0 space-y-2">
          <div className="flex items-center justify-between px-2 text-xs font-black text-purple-950">
            <span className="truncate">{THEMES_CATALOG[activeTheme].title}</span>
            <span className="tabular-nums text-slate-600">
              {allThemeKeys.indexOf(activeTheme) + 1} / {allThemeKeys.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                const idx = allThemeKeys.indexOf(activeTheme);
                const prev = allThemeKeys[idx > 0 ? idx - 1 : allThemeKeys.length - 1];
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
                const idx = allThemeKeys.indexOf(activeTheme);
                const next = allThemeKeys[(idx + 1) % allThemeKeys.length];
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

      <RewardedAdModal
        isOpen={isRewardModalOpen}
        onClose={() => setIsRewardModalOpen(false)}
        onRewardEarned={(amount) => {
          onStarEarned(amount);
          speakText(`Wah! ${amount} bonus stars aur 2x star booster unlock ho gaya!`);
        }}
        rewardTitle="+30 Bonus Stars & 10m 2× Stars"
        rewardStars={30}
        boostMinutes={10}
      />
    </div>
  );
};

