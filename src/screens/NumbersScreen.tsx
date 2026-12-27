import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  BOUNCY_CARD_SPRING,
  BOUNCY_TAP_SPRING,
} from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import {
  Volume2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  Star,
  Paintbrush,
  BookOpen,
  Trophy,
  HelpCircle,
  Play,
  Square,
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { NUMBERS_1_TO_100 } from '../data/numbersData';
import { LanguageCode } from '../types';
import { NumberColoringView } from '../components/NumberColoringView';
import { markActivityCompleted } from '../services/progressDatabase';
import { recordMissionProgress } from '../services/storage';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { VoicePracticeRecorder } from '../components/VoicePracticeRecorder';
import { GuidedTracingPad } from '../components/GuidedTracingPad';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import confetti from 'canvas-confetti';
import numbersWorldHeroClean from '../assets/images/numbers_100_promax_1798355166496.jpg';
import numbersQuizPenguin from '../assets/images/numbers_quiz_penguin_1798356289641.jpg';

interface NumbersScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  language?: LanguageCode;
}

type NumberTab = 'learn' | 'count' | 'bubbles' | 'trace' | 'color' | 'puzzle';

interface FruitBubble {
  id: number;
  count: number;
  fruit: string;
  xPct: number;
  yPct: number;
  speedY: number;
  swayOffset: number;
  tint: string;
  popped: boolean;
}

const BUBBLE_FRUITS = ['🍎', '🍓', '🍌', '🍇', '🍊', '🍉'];
const BUBBLE_TINTS = [
  'from-sky-200/90 to-cyan-100/80 border-sky-400',
  'from-pink-200/90 to-rose-100/80 border-pink-400',
  'from-amber-200/90 to-yellow-100/80 border-amber-400',
  'from-emerald-200/90 to-teal-100/80 border-emerald-400',
  'from-purple-200/90 to-indigo-100/80 border-purple-400',
];

export const NumbersScreen: React.FC<NumbersScreenProps> = ({
  onStarEarned,
  language = 'en',
}) => {
  // Current active number (1 to 100)
  const [activeNumber, setActiveNumber] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('kids_active_number');
      return saved ? Math.max(1, Math.min(100, parseInt(saved, 10))) : 1;
    } catch {
      return 1;
    }
  });

  const [activeTab, setActiveTab] = useState<NumberTab>('learn');
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [completedNumbers, setCompletedNumbers] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('kids_numbers_progress_v1');
      return saved ? JSON.parse(saved) : [1, 2, 3];
    } catch {
      return [1, 2, 3];
    }
  });

  // Range filter for quick jumping (1-10, 11-20, etc.)
  const [rangeFilter, setRangeFilter] = useState<number>(0);
  const [skipStep, setSkipStep] = useState<1 | 2 | 5 | 10>(1);
  const [isCountingAloud, setIsCountingAloud] = useState(false);
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const countAloudRef = useRef<number | null>(null);

  const stopCountAloud = () => {
    if (countAloudRef.current) {
      window.clearTimeout(countAloudRef.current);
      countAloudRef.current = null;
    }
    setIsCountingAloud(false);
  };

  useEffect(() => {
    return () => {
      if (countAloudRef.current) window.clearTimeout(countAloudRef.current);
    };
  }, []);

  const handleToggleCountAloud = () => {
    if (isCountingAloud) {
      stopCountAloud();
      return;
    }
    sounds.playPop();
    setIsCountingAloud(true);
    const startNum = rangeFilter * 10 + 1;
    let stepIdx = 0;

    const tick = () => {
      const n = startNum + stepIdx;
      if (stepIdx >= 10 || n > 100) {
        stopCountAloud();
        sounds.playChime();
        speakText(`Shabash! You counted from ${startNum} to ${Math.min(100, startNum + 9)}!`);
        return;
      }
      setActiveNumber(n);
      sounds.playPop();
      speakText(`${n}`);
      stepIdx += 1;
      countAloudRef.current = window.setTimeout(tick, 950);
    };
    tick();
  };

  const handleNextNumber = () => {
    stopCountAloud();
    if (activeNumber < 100) {
      sounds.playPop();
      const next = Math.min(100, activeNumber + skipStep);
      setActiveNumber(next);
      setRangeFilter(Math.floor((next - 1) / 10));
      setCountedIndices([]);
    }
  };

  const handlePrevNumber = () => {
    stopCountAloud();
    if (activeNumber > 1) {
      sounds.playPop();
      const prev = Math.max(1, activeNumber - skipStep);
      setActiveNumber(prev);
      setRangeFilter(Math.floor((prev - 1) / 10));
      setCountedIndices([]);
    }
  };
 // 0 = 1-10, 1 = 11-20, etc.

  // Puzzle State (All 3 real interactive Math Puzzle modes!)
  const [puzzleType, setPuzzleType] = useState<'missing' | 'count' | 'compare'>('missing');
  const [puzzleAnswer, setPuzzleAnswer] = useState<number | null>(null);
  const [puzzleSolved, setPuzzleSolved] = useState<boolean>(false);
  const [puzzleStreak, setPuzzleStreak] = useState<number>(0);
  const [puzzleHint, setPuzzleHint] = useState<string | null>(null);
  const [puzzleRoundSeed, setPuzzleRoundSeed] = useState<number>(0);

  // Fruit Bubble Counting Game State
  const targetBubbleCount = activeNumber <= 10 ? activeNumber : ((activeNumber - 1) % 9) + 2;
  const [fruitBubbles, setFruitBubbles] = useState<FruitBubble[]>([]);
  const [bubbleBursts, setBubbleBursts] = useState<{ id: number; xPct: number; yPct: number; label: string }[]>([]);
  const [bubbleFeedback, setBubbleFeedback] = useState<string | null>(null);
  const [bubblesPoppedRound, setBubblesPoppedRound] = useState(0);

  const buildFruitBubblesRound = (target: number) => {
    const distractors = [
      Math.max(1, target - 1),
      Math.min(10, target + 1),
      Math.max(1, target === 2 ? 4 : target - 2),
      Math.min(10, target + 2),
    ].filter((n) => n !== target);

    const counts = [
      target,
      target,
      target,
      distractors[0] ?? 2,
      distractors[1] ?? 4,
      distractors[2] ?? 6,
      distractors[3] ?? 5,
    ].sort(() => Math.random() - 0.5);

    const nextBubbles: FruitBubble[] = counts.map((cnt, idx) => ({
      id: Date.now() + idx,
      count: cnt,
      fruit: BUBBLE_FRUITS[idx % BUBBLE_FRUITS.length],
      xPct: 12 + (idx % 4) * 23 + (Math.random() * 6 - 3),
      yPct: 18 + Math.floor(idx / 4) * 44 + (Math.random() * 14 - 7),
      speedY: 0.08 + Math.random() * 0.08,
      swayOffset: idx * 0.9,
      tint: BUBBLE_TINTS[idx % BUBBLE_TINTS.length],
      popped: false,
    }));
    setFruitBubbles(nextBubbles);
    setBubblesPoppedRound(0);
    setBubbleFeedback(null);
  };

  useEffect(() => {
    if (activeTab === 'bubbles') {
      buildFruitBubblesRound(targetBubbleCount);
      speakText(`Pop the bubbles that have ${targetBubbleCount} yummy fruits!`);
    }
  }, [activeTab, targetBubbleCount]);

  // Lightweight gentle float for Fruit Bubbles (12fps throttled instead of 60fps thrashing)
  useEffect(() => {
    if (activeTab !== 'bubbles') return;
    let tick = 0;
    const interval = window.setInterval(() => {
      tick += 0.28;
      setFruitBubbles((prev) =>
        prev.map((b) => {
          if (b.popped) return b;
          let nextY = b.yPct - b.speedY * 4.5;
          if (nextY < 12) nextY = 86;
          const nextX = Math.max(12, Math.min(88, b.xPct + Math.sin(tick + b.swayOffset) * 0.9));
          return { ...b, xPct: nextX, yPct: nextY };
        })
      );
    }, 180);
    return () => window.clearInterval(interval);
  }, [activeTab]);

  const handlePopFruitBubble = (
    bubble: FruitBubble,
    e?: React.MouseEvent<HTMLElement>
  ) => {
    if (bubble.popped) return;
    if (bubble.count === targetBubbleCount) {
      sounds.playStarPopBurst(1.15);
      if (e?.currentTarget) {
        triggerMagicBurstFromElement(e.currentTarget, 'card', '#0EA5E9', {
          x: e.clientX,
          y: e.clientY,
        });
      }
      const bId = Date.now() + bubble.id;
      setBubbleBursts((prev) => [
        ...prev,
        { id: bId, xPct: bubble.xPct, yPct: bubble.yPct, label: `${bubble.count}! +2 ⭐` },
      ]);
      window.setTimeout(() => {
        setBubbleBursts((prev) => prev.filter((p) => p.id !== bId));
      }, 750);

      const updated = fruitBubbles.map((b) => (b.id === bubble.id ? { ...b, popped: true } : b));
      setFruitBubbles(updated);
      const nextPopped = bubblesPoppedRound + 1;
      setBubblesPoppedRound(nextPopped);
      onStarEarned(2);
      setBubbleFeedback(`Pop! ${bubble.count} fruits! Super counting! ⭐`);
      speakText(`Pop! ${bubble.count} fruits!`);

      const remainingTargets = updated.filter((b) => !b.popped && b.count === targetBubbleCount).length;
      if (remainingTargets === 0) {
        markCompleted(activeNumber);
        sounds.playMissionCompleteCheer();
        onStarEarned(5);
        try {
          confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
        } catch {}
        setBubbleFeedback(`All ${targetBubbleCount}-fruit bubbles popped! +5 Bonus ⭐`);
        speakText(`Hooray! You found all ${targetBubbleCount}-fruit bubbles!`);
        window.setTimeout(() => {
          buildFruitBubblesRound(targetBubbleCount);
        }, 1700);
      }
    } else {
      sounds.playBoing();
      setBubbleFeedback(`Oops! Count carefully — that bubble has ${bubble.count} fruits!`);
      speakText(`Oops! That bubble has ${bubble.count} fruits! Find ${targetBubbleCount}!`);
    }
  };

  const lesson = NUMBERS_1_TO_100[activeNumber - 1] || NUMBERS_1_TO_100[0];

  // Save current active number
  useEffect(() => {
    try {
      localStorage.setItem('kids_active_number', activeNumber.toString());
    } catch {}
    setCountedIndices([]);
    setPuzzleSolved(false);
    setPuzzleAnswer(null);
    setPuzzleHint(null);
  }, [activeNumber]);

  // Sync rangeFilter when activeNumber changes outside range
  useEffect(() => {
    const group = Math.floor((activeNumber - 1) / 10);
    setRangeFilter(group);
  }, [activeNumber]);

  // Audio pronunciation
  const speakCurrentNumber = () => {
    sounds.playTap();
    const word = lesson.words[language] || lesson.words.en || activeNumber.toString();
    speakText(`${activeNumber}! ${word}! ${lesson.sentence}`);
  };

  const markCompleted = (num: number) => {
    markActivityCompleted(`num_${num}`, 'numbers', `Number ${num} - ${lesson.words.en}`, { number: num });
    if (!completedNumbers.includes(num)) {
      const next = [...completedNumbers, num];
      setCompletedNumbers(next);
      try {
        localStorage.setItem('kids_numbers_progress_v1', JSON.stringify(next));
      } catch {}
      sounds.playFanfare();
      recordMissionProgress('count_numbers', 1);
      onStarEarned(5);
    }
  };

  const handleItemTap = (idx: number, e?: React.MouseEvent<HTMLElement>) => {
    sounds.playPop();
    if (!countedIndices.includes(idx)) {
      const next = [...countedIndices, idx];
      setCountedIndices(next);
      speakText(`${next.length}!`);
      if (next.length === activeNumber) {
        markCompleted(activeNumber);
        sounds.playFanfare();
        if (e?.currentTarget) {
          triggerMagicBurstFromElement(e.currentTarget, 'spell', '#14B8A6', {
            x: e.clientX,
            y: e.clientY,
          });
        }
        triggerCelebration({
          title: `Counted All ${activeNumber}!`,
          subtitle: `Terrific job counting all ${activeNumber} ${lesson.itemName}s!`,
          icon: '🔢',
          stars: 5,
        });
        speakText(`Hooray! You counted all ${activeNumber} ${lesson.itemName}s!`);
      }
    }
  };

  const puzzleData = React.useMemo(() => {
    const missing = activeNumber;
    const prev = Math.max(1, missing - 1);
    const next = Math.min(100, missing + 1);
    const countTarget = Math.max(1, Math.min(12, activeNumber <= 12 ? activeNumber : ((activeNumber + puzzleRoundSeed - 1) % 10) + 2));
    const compareA = Math.max(1, Math.min(100, activeNumber));
    const delta = ((activeNumber + puzzleRoundSeed) % 7) + 2;
    const compareB =
      (activeNumber + puzzleRoundSeed) % 2 === 0
        ? Math.max(1, compareA - delta === compareA ? compareA + delta : compareA - delta)
        : Math.min(100, compareA + delta === compareA ? Math.max(1, compareA - delta) : compareA + delta);
    const compareAnswer = Math.max(compareA, compareB);

    const buildOpts = (target: number) => {
      const set = new Set<number>([target]);
      const candidates = [target - 2, target - 1, target + 1, target + 2, target + 3];
      for (const c of candidates) {
        if (set.size >= 3) break;
        if (c >= 1 && c <= 100 && c !== target) set.add(c);
      }
      return Array.from(set).sort((a, b) => a - b);
    };

    const activeAnswer =
      puzzleType === 'missing'
        ? missing
        : puzzleType === 'count'
        ? countTarget
        : compareAnswer;

    const options =
      puzzleType === 'compare'
        ? [compareA, compareB].sort((a, b) => a - b)
        : buildOpts(activeAnswer);

    return {
      prev,
      next,
      missing,
      countTarget,
      compareA,
      compareB,
      activeAnswer,
      options,
    };
  }, [activeNumber, puzzleType, puzzleRoundSeed]);

  const handlePuzzleHint = () => {
    sounds.playChime();
    let msg = '';
    if (puzzleType === 'missing') {
      msg = `Hint: Count from ${puzzleData.prev}... what comes right before ${puzzleData.next}?`;
    } else if (puzzleType === 'count') {
      msg = `Hint: Tap and count each ${lesson.itemName} one by one — there are more than ${Math.max(0, puzzleData.countTarget - 2)}!`;
    } else {
      const big = Math.max(puzzleData.compareA, puzzleData.compareB);
      msg = `Hint: Look at the taller bar! ${big} is bigger than ${Math.min(puzzleData.compareA, puzzleData.compareB)}!`;
    }
    setPuzzleHint(msg);
    speakText(msg);
  };

  const handlePuzzleSelect = (choice: number, e?: React.MouseEvent<HTMLElement>) => {
    sounds.playTap();
    setPuzzleAnswer(choice);
    if (choice === puzzleData.activeAnswer) {
      setPuzzleSolved(true);
      setPuzzleStreak((s) => s + 1);
      setPuzzleHint(null);
      sounds.playFanfare();
      markCompleted(activeNumber);
      if (e?.currentTarget) {
        triggerMagicBurstFromElement(e.currentTarget, 'spell', '#8B5CF6', {
          x: e.clientX,
          y: e.clientY,
        });
      }
      triggerCelebration({
        title: `Math Star!`,
        subtitle:
          puzzleType === 'missing'
            ? `You found missing number ${choice}!`
            : puzzleType === 'count'
            ? `Exact count! There are ${choice} ${lesson.itemName}s!`
            : `Awesome! ${choice} is the bigger number!`,
        icon: '🐧',
        stars: 5,
      });
      speakText(`Correct! ${choice} is right! Super math!`);
    } else {
      setPuzzleStreak(0);
      sounds.playBoing();
      const hintMsg =
        puzzleType === 'missing'
          ? `Close! Try the number between ${puzzleData.prev} and ${puzzleData.next}.`
          : puzzleType === 'count'
          ? `Oops! Count carefully one by one and try again!`
          : `Good try! Which bar is taller? Tap the bigger number!`;
      setPuzzleHint(hintMsg);
      speakText(hintMsg);
    }
  };

  return (
    <div className="flex-1 w-full text-[#1A2B49] flex flex-col overflow-y-auto select-none">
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

      {/* Ultra-HD Pro Max Numbers Hero Banner */}
      <div className="px-3.5 sm:px-6 pt-3.5 sm:pt-5 shrink-0">
        <div className="max-w-6xl mx-auto">
          <GameHeroBanner
            compact
            imageSrc={numbersWorldHeroClean}
            imageAlt="3D baby blue elephant counting glossy 1 2 3 toy blocks beside a rainbow abacus"
            kicker="COUNTING & MATH WORLD"
            title="Numbers 1–100 Studio"
            subtitle="Count aloud, pop fruit bubbles, trace digits, color & solve fun puzzles!"
            voiceGuide={`Let's count! Tap the Speak button to hear number ${activeNumber}!`}
            borderClassName="border-emerald-200"
            bgClassName="bg-gradient-to-br from-emerald-100 to-sky-100"
            rightSlot={
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={speakCurrentNumber}
                className="min-h-[44px] px-4 rounded-[16px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white border-b-[3px] border-b-[#2B64B0] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-md"
                title="Hear Pronunciation"
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>#{activeNumber}</span>
              </motion.button>
            }
          />
        </div>
      </div>

      {/* 1. Always-Visible 6-Mode Navigation & Mastery Header */}
      <div className="px-3.5 sm:px-6 pt-3.5 pb-1 shrink-0">
        <div className="max-w-6xl mx-auto ks-home-section-glass rounded-[26px] p-3.5 sm:p-4.5 space-y-3">
          {/* Top Row: Clean Mastery Status + Progress Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#1A2B49] tabular-nums whitespace-nowrap">
                <Trophy className="w-4 h-4 text-[#DDA027] shrink-0" />
                <span>{completedNumbers.length}/100 Mastered</span>
              </span>
              <span className="hidden sm:inline text-[#CBD9F0]" aria-hidden="true">·</span>
              <span className="hidden sm:inline text-xs font-semibold text-[#5C6F8C] truncate">
                Choose any activity below — all 6 modes open here!
              </span>
            </div>
            <span className="text-xs font-extrabold text-[#2459A6] tabular-nums">
              Active #{activeNumber}
            </span>
          </div>

          {/* Slim 1–100 Mastery Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-[#EAF1FC] border border-[#DCE6F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4C91E8] via-[#9274E8] to-[#34A853] transition-all duration-500"
              style={{ width: `${Math.max(3, Math.min(100, completedNumbers.length))}%` }}
            />
          </div>

          {/* All 6 Learning Modes Visible Together: 3x2 on Mobile, 6-in-a-row on Tablet & Desktop */}
          <div
            role="tablist"
            aria-label="Numbers 1 to 100 Activities"
            className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5 w-full"
          >
            {[
              {
                id: 'learn',
                label: 'Learn',
                sub: 'Words',
                icon: BookOpen,
                activeCls: 'from-amber-400 to-orange-500 border-orange-600 text-white shadow-[0_8px_18px_-5px_rgba(245,158,11,0.5)]',
                idleCls: 'bg-white/85 hover:bg-amber-50/90 text-amber-950 border-white',
                iconIdleCls: 'text-amber-600',
              },
              {
                id: 'count',
                label: 'Count',
                sub: `${countedIndices.length}/${activeNumber}`,
                icon: CheckCircle2,
                activeCls: 'from-teal-400 to-emerald-600 border-emerald-700 text-white shadow-[0_8px_18px_-5px_rgba(16,185,129,0.5)]',
                idleCls: 'bg-white/85 hover:bg-teal-50/90 text-teal-950 border-white',
                iconIdleCls: 'text-teal-600',
              },
              {
                id: 'bubbles',
                label: 'Fruits',
                sub: 'Bubbles',
                emoji: '🍎',
                activeCls: 'from-cyan-400 to-sky-600 border-sky-700 text-white shadow-[0_8px_18px_-5px_rgba(14,165,233,0.5)]',
                idleCls: 'bg-white/85 hover:bg-sky-50/90 text-sky-950 border-white',
                iconIdleCls: 'text-sky-600',
              },
              {
                id: 'trace',
                label: 'Trace',
                sub: 'Write',
                icon: Sparkles,
                activeCls: 'from-blue-400 to-indigo-600 border-indigo-700 text-white shadow-[0_8px_18px_-5px_rgba(99,102,241,0.5)]',
                idleCls: 'bg-white/85 hover:bg-indigo-50/90 text-indigo-950 border-white',
                iconIdleCls: 'text-indigo-600',
              },
              {
                id: 'color',
                label: 'Color',
                sub: 'Paint',
                icon: Paintbrush,
                activeCls: 'from-pink-400 to-rose-600 border-rose-700 text-white shadow-[0_8px_18px_-5px_rgba(244,63,94,0.5)]',
                idleCls: 'bg-white/85 hover:bg-rose-50/90 text-rose-950 border-white',
                iconIdleCls: 'text-rose-600',
              },
              {
                id: 'puzzle',
                label: 'Puzzle',
                sub: 'Quiz',
                icon: HelpCircle,
                activeCls: 'from-purple-400 to-violet-600 border-violet-700 text-white shadow-[0_8px_18px_-5px_rgba(139,92,246,0.5)]',
                idleCls: 'bg-white/85 hover:bg-purple-50/90 text-purple-950 border-white',
                iconIdleCls: 'text-purple-600',
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setActiveTab(tab.id as NumberTab);
                  }}
                  className={`min-h-[60px] px-2.5 py-2 rounded-[18px] border border-b-[3px] flex flex-col items-center justify-center gap-0.5 text-center cursor-pointer transition-colors ${
                    isActive
                      ? `bg-gradient-to-b ${tab.activeCls}`
                      : tab.idleCls
                  }`}
                >
                  {Icon ? (
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isActive ? 'text-white stroke-[2.5]' : tab.iconIdleCls
                      }`}
                    />
                  ) : (
                    <span className="text-lg leading-none" aria-hidden="true">
                      {tab.emoji}
                    </span>
                  )}
                  <span className="text-xs sm:text-sm font-extrabold leading-tight whitespace-nowrap">
                    {tab.label}
                  </span>
                  <span
                    className={`text-[10.5px] font-bold leading-none tabular-nums whitespace-nowrap ${
                      isActive ? 'text-white/90' : 'text-[#5C6F8C]'
                    }`}
                  >
                    {tab.sub}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Balanced Two-Column Numbers Studio */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* LEFT COLUMN: Active Number Learning Stage */}
        <div className="md:col-span-7 flex flex-col items-center w-full">
          {activeTab === 'learn' && (
            <div className="ui-8d-card-spring w-full rounded-[26px] p-4 sm:p-6 border border-white/95 flex flex-col items-center">
              <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-4 mb-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05, rotate: -2 }}
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_CARD_SPRING}
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-[24px] flex items-center justify-center shadow-lg border-4 border-white cursor-pointer shrink-0"
                  style={{ backgroundColor: lesson.color }}
                  onClick={speakCurrentNumber}
                >
                  <span className="font-['Fredoka','Nunito',sans-serif] text-5xl sm:text-6xl font-bold text-white filter drop-shadow-md tabular-nums">
                    {lesson.number}
                  </span>
                </motion.button>

                <div className="flex-1 text-center sm:text-left min-w-0">
                  <div className="text-xs font-bold text-[#5C6F8C]">
                    Number {activeNumber} · {lesson.groupType} · Exact Count {activeNumber}
                  </div>
                  <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-2xl sm:text-3xl font-bold text-[#1A2B49] mt-0.5">
                    {lesson.words[language] || lesson.words.en}
                  </h2>
                  <p className="text-sm font-bold text-amber-700 mt-1">
                    &quot;{lesson.sentence}&quot;
                  </p>
                  <p className="text-xs font-semibold text-[#5C6F8C] mt-1">
                    Chalo gino aur suno! Tap any {lesson.itemName} below.
                  </p>
                </div>
              </div>

              {/* Exact Quantity Illustration Area */}
              <div className="w-full bg-[#FFF9E6]/85 p-3.5 rounded-[20px] border border-amber-200/80">
                <div className="flex items-center justify-between mb-2.5 gap-2">
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1">
                    <span>Count the {lesson.itemName}s:</span>
                    <span className="text-amber-700 tabular-nums">({activeNumber} total)</span>
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      sounds.playPop();
                      setActiveTab('count');
                    }}
                    className="min-h-[34px] text-xs font-extrabold text-teal-800 bg-white px-3 py-1 rounded-[12px] border border-teal-200 hover:bg-teal-50 cursor-pointer"
                  >
                    Tap &amp; Count Mode
                  </motion.button>
                </div>

              {/* Grid of Exact Items */}
              <div
                className="max-h-48 overflow-y-auto p-2.5 bg-white/95 rounded-[16px] border border-amber-200/70 flex flex-wrap gap-2 items-center justify-center"
              >
                {Array.from({ length: activeNumber }, (_, i) => (
                  <motion.button
                    key={i}
                    type="button"
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={(e) => handleItemTap(i, e)}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-[12px] bg-amber-50 hover:bg-amber-100 border border-amber-200/80 flex items-center justify-center text-lg sm:text-xl cursor-pointer"
                    title={`Item #${i + 1}`}
                  >
                    {lesson.itemEmoji}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Interactive Tens & Ones Place-Value Blocks Visualizer */}
            {(() => {
              const tens = Math.floor(activeNumber / 10);
              const ones = activeNumber % 10;
              return (
                <div className="w-full mt-3.5 bg-gradient-to-r from-sky-50 via-indigo-50 to-emerald-50 rounded-[20px] p-3.5 border border-sky-200/80 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#1A2B49]">
                      Tens &amp; Ones Blocks ({activeNumber} = {tens} Ten{tens === 1 ? '' : 's'} + {ones} One{ones === 1 ? '' : 's'})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playPop();
                        speakText(`${activeNumber} has ${tens} tens and ${ones} ones!`);
                      }}
                      className="min-h-[32px] px-2.5 py-1 rounded-[10px] bg-white hover:bg-sky-100 text-sky-800 text-[11px] font-black border border-sky-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Hear</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-end gap-2">
                    {Array.from({ length: tens }, (_, tIdx) => (
                      <button
                        key={`ten-${tIdx}`}
                        type="button"
                        onClick={() => {
                          sounds.playPop();
                          speakText(`${(tIdx + 1) * 10}!`);
                        }}
                        className="px-2 py-1.5 rounded-[10px] bg-gradient-to-b from-amber-300 to-amber-500 border-b-[3px] border-amber-700 text-amber-950 font-black text-xs cursor-pointer shadow-xs tabular-nums"
                        title={`Ten rod #${tIdx + 1} (${(tIdx + 1) * 10})`}
                      >
                        10
                      </button>
                    ))}
                    {Array.from({ length: ones }, (_, oIdx) => (
                      <button
                        key={`one-${oIdx}`}
                        type="button"
                        onClick={() => {
                          sounds.playBloop();
                          speakText(`${tens * 10 + oIdx + 1}!`);
                        }}
                        className="w-7 h-7 rounded-[8px] bg-gradient-to-b from-sky-300 to-sky-500 border-b-[3px] border-sky-700 text-white font-black text-[11px] flex items-center justify-center cursor-pointer shadow-xs"
                        title={`One block #${oIdx + 1}`}
                      >
                        1
                      </button>
                    ))}
                    {tens === 0 && ones === 0 && (
                      <span className="text-xs font-bold text-slate-500">Zero</span>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Voice Recording & Pronunciation Comparison Studio */}
            <div className="w-full mt-3.5">
              <VoicePracticeRecorder
                promptLabel={`${activeNumber} (${lesson.words[language] || lesson.words.en || ''})`}
                guideSpeechText={`${activeNumber}! ${lesson.words[language] || lesson.words.en || ''}! ${lesson.sentence}`}
                expectedKeywords={[
                  activeNumber.toString(),
                  lesson.words.en || '',
                  lesson.words[language] || '',
                ].filter(Boolean)}
                onBonusStars={(stars) => onStarEarned(stars)}
                accentTheme="amber"
              />
            </div>

            {/* Direct Page Flip Navigation inside Learn Card */}
            <div className="flex items-center justify-between w-full mt-4 pt-3.5 border-t border-[#E6EEF9] gap-2.5">
              <motion.button
                type="button"
                whileHover={activeNumber > 1 ? { scale: 1.03 } : undefined}
                whileTap={activeNumber > 1 ? { scale: 0.95 } : undefined}
                transition={BOUNCY_TAP_SPRING}
                onClick={handlePrevNumber}
                disabled={activeNumber <= 1}
                className="min-h-[44px] flex items-center gap-1.5 px-4 py-2 rounded-[15px] bg-[#EFF4FC] hover:bg-[#E1EAF9] disabled:opacity-40 text-[#1A2B49] font-extrabold text-xs sm:text-sm border border-[#DCE6F7] shadow-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={activeNumber < 100 ? { scale: 1.03 } : undefined}
                whileTap={activeNumber < 100 ? { scale: 0.95 } : undefined}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleNextNumber}
                disabled={activeNumber >= 100}
                className="min-h-[44px] flex items-center gap-1.5 px-5 py-2 rounded-[15px] bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 disabled:opacity-40 text-white font-extrabold text-xs sm:text-sm shadow-sm border-b-[3px] border-emerald-700 cursor-pointer"
              >
                <span>Next Number</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        )}

        {/* TAB 2.5: FRUIT BUBBLE COUNTING MINI-GAME */}
        {activeTab === 'bubbles' && (
          <div className="ui-8d-card-spring w-full max-w-2xl rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center space-y-3.5">
            <div className="w-full flex items-center justify-between gap-2">
              <div>
                <h3 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-cyan-950 flex items-center gap-1.5">
                  <span>🫧</span>
                  <span>Fruit Bubble Counting!</span>
                </h3>
                <p className="text-xs font-bold text-[#5C6F8C]">
                  Pop every floating bubble with exactly{' '}
                  <span className="text-cyan-700 font-black text-sm">{targetBubbleCount}</span> fruits!
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  buildFruitBubblesRound(targetBubbleCount);
                }}
                className="min-h-[40px] px-3.5 py-1.5 rounded-[14px] bg-cyan-100 hover:bg-cyan-200 text-cyan-900 font-extrabold text-xs flex items-center gap-1.5 border border-cyan-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Bubbles</span>
              </motion.button>
            </div>

            {/* Floating Fruit Bubbles Stage */}
            <div className="relative w-full h-72 sm:h-80 rounded-[22px] bg-gradient-to-b from-sky-100 via-cyan-50 to-emerald-50 border-2 border-cyan-200/80 shadow-inner overflow-hidden">
              {fruitBubbles.map((bubble) =>
                bubble.popped ? null : (
                  <button
                    key={bubble.id}
                    type="button"
                    data-magic-fx="custom"
                    onClick={(e) => handlePopFruitBubble(bubble, e)}
                    style={{
                      left: `${bubble.xPct}%`,
                      top: `${bubble.yPct}%`,
                      transition: 'left 180ms linear, top 180ms linear',
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br ${bubble.tint} border-2 shadow-lg flex flex-wrap items-center justify-center p-2.5 gap-0.5 cursor-pointer hover:scale-110 active:scale-90`}
                  >
                    <div className="absolute top-2 left-3 w-4 h-2.5 rounded-full bg-white/70 rotate-[-25deg] pointer-events-none" />
                    {Array.from({ length: bubble.count }, (_, idx) => (
                      <span
                        key={idx}
                        className={`${bubble.count > 6 ? 'text-sm' : 'text-base sm:text-lg'} leading-none drop-shadow-2xs select-none`}
                      >
                        {bubble.fruit}
                      </span>
                    ))}
                  </button>
                )
              )}

              {/* Bubble Splash Burst Feedback */}
              {bubbleBursts.map((burst) => (
                <div
                  key={burst.id}
                  style={{ left: `${burst.xPct}%`, top: `${burst.yPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
                >
                  <div className="bg-amber-300 text-amber-950 font-black text-xs px-2.5 py-0.5 rounded-full border border-white shadow-md animate-bounce whitespace-nowrap">
                    {burst.label}
                  </div>
                </div>
              ))}
            </div>

            {bubbleFeedback && (
              <div className="w-full rounded-[16px] bg-cyan-50 border border-cyan-200 px-3.5 py-2.5 text-center text-xs font-black text-cyan-950">
                {bubbleFeedback}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INTERACTIVE COUNTING (Tap each item to count) */}
        {activeTab === 'count' && (
          <div className="ui-8d-card-spring w-full max-w-2xl rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3.5 gap-2">
              <div>
                <h3 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-teal-950">
                  Tap each {lesson.itemName} to count!
                </h3>
                <p className="text-xs font-bold text-[#5C6F8C]">
                  Counted: {countedIndices.length} of {activeNumber}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  setCountedIndices([]);
                }}
                className="min-h-[40px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] bg-[#EFF4FC] hover:bg-[#E1EAF9] text-[#425573] text-xs font-extrabold cursor-pointer border border-[#DCE6F7]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </motion.button>
            </div>

            {/* Interactive Tap Items */}
            <div className="w-full max-h-60 overflow-y-auto p-3.5 bg-teal-50/70 rounded-[20px] border border-teal-200/80 flex flex-wrap gap-2.5 items-center justify-center">
              {Array.from({ length: activeNumber }, (_, i) => {
                const isCounted = countedIndices.includes(i);
                return (
                  <motion.button
                    key={i}
                    data-magic-fx="custom"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={(e) => handleItemTap(i, e)}
                    className={`relative w-12 h-12 rounded-[16px] flex items-center justify-center text-2xl transition-colors cursor-pointer ${
                      isCounted
                        ? 'bg-teal-500 text-white scale-105 shadow-md ring-2 ring-teal-300'
                        : 'bg-white border border-teal-200 shadow-xs'
                    }`}
                  >
                    <span>{lesson.itemEmoji}</span>
                    {isCounted && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black flex items-center justify-center border border-white">
                        {countedIndices.indexOf(i) + 1}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {countedIndices.length === activeNumber && (
              <div className="mt-3.5 flex items-center gap-2 bg-emerald-100 text-emerald-900 px-4 py-2.5 rounded-[16px] border border-emerald-300 animate-bounce">
                <Star className="w-5 h-5 fill-amber-400 text-amber-600" />
                <span className="text-sm font-black">
                  Fantastic! You counted all {activeNumber} {lesson.itemName}s!
                </span>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GUIDED NUMBER TRACING */}
        {activeTab === 'trace' && (
          <div className="ui-8d-card-spring w-full max-w-lg rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center gap-3.5">
            <div className="w-full flex items-center justify-between gap-2">
              <h3 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-[#1A2B49]">
                Trace Number {activeNumber} ({lesson.words[language] || lesson.words.en})
              </h3>
              <span className="text-xs font-bold text-[#5C6F8C]">
                Start at green 1
              </span>
            </div>

            <GuidedTracingPad
              glyph={activeNumber.toString()}
              accentColor={lesson.color || '#3B82F6'}
              promptHint={`Dotted line par ungli chalao aur ${activeNumber} likho!`}
              praiseSpeech={`Shabash! Bahut sundar number ${activeNumber} trace kiya! ${lesson.words[language] || lesson.words.en}!`}
              phonicsSpeech={`Number ${activeNumber}! ${lesson.words[language] || lesson.words.en}! ${lesson.sentence}`}
              rewardStars={3}
              onComplete={(stars) => {
                markCompleted(activeNumber);
                onStarEarned(stars);
              }}
              onNextAction={activeNumber < 100 ? handleNextNumber : undefined}
              nextButtonLabel={activeNumber < 100 ? `Next #${activeNumber + 1}` : undefined}
            />
          </div>
        )}

        {/* TAB 4: LEAK-PROOF REAL NUMBER COLORING PAGE */}
        {activeTab === 'color' && (
          <NumberColoringView
            activeNumber={activeNumber}
            lesson={lesson}
            onNextNumber={handleNextNumber}
            onPrevNumber={handlePrevNumber}
            hasNext={activeNumber < 100}
            hasPrev={activeNumber > 1}
            onColorCompleted={(num) => markCompleted(num)}
          />
        )}

        {/* TAB 5: 3-MODE AI CARTOON MATH PUZZLE STUDIO */}
        {activeTab === 'puzzle' && (
          <div className="ui-8d-card-spring w-full max-w-xl rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center text-center gap-3.5">
            {/* Penguin Math Buddy Header */}
            <div className="w-full flex items-center justify-between gap-2.5 bg-gradient-to-r from-purple-50 via-sky-50 to-amber-50 p-2.5 rounded-[20px] border border-purple-200/90 text-left">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={numbersQuizPenguin}
                  alt="Cute baby penguin holding a rainbow abacus"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-[16px] object-cover border-2 border-white shadow-sm shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[10.5px] font-black uppercase tracking-wider text-purple-700">
                    Math Quiz Studio
                  </div>
                  <h3 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-[#1A2B49] truncate">
                    {puzzleType === 'missing'
                      ? 'Missing Number Mystery!'
                      : puzzleType === 'count'
                      ? 'Count & Tap Quiz!'
                      : 'Which Number is Bigger?'}
                  </h3>
                </div>
              </div>
              <div className="text-right shrink-0 pr-1">
                <div className="text-xs font-black text-amber-700 tabular-nums">
                  {puzzleStreak} 🔥 Streak
                </div>
                <button
                  type="button"
                  onClick={handlePuzzleHint}
                  className="mt-1 min-h-[32px] px-2.5 rounded-[10px] bg-amber-300 hover:bg-amber-400 text-amber-950 font-black text-[11px] cursor-pointer"
                >
                  💡 Hint
                </button>
              </div>
            </div>

            {/* 3 Working Puzzle Mode Tabs */}
            <div className="grid grid-cols-3 gap-1.5 w-full bg-[#F3F6FC] p-1 rounded-[16px] border border-[#DCE6F7]">
              {(
                [
                  { id: 'missing', label: 'Missing ?' },
                  { id: 'count', label: 'Count It' },
                  { id: 'compare', label: 'Bigger >' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setPuzzleType(m.id);
                    setPuzzleSolved(false);
                    setPuzzleAnswer(null);
                    setPuzzleHint(null);
                    setPuzzleRoundSeed((r) => r + 1);
                  }}
                  className={`min-h-[38px] rounded-[12px] text-xs font-black cursor-pointer transition-colors ${
                    puzzleType === m.id
                      ? 'bg-gradient-to-b from-purple-500 to-violet-600 text-white shadow-xs'
                      : 'text-[#425573] hover:bg-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Puzzle Stage */}
            {puzzleType === 'missing' && (
              <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 py-2">
                <div className="w-16 h-16 rounded-[18px] bg-purple-100 border border-purple-300 flex items-center justify-center text-2xl font-black text-purple-900 shadow-xs tabular-nums">
                  {puzzleData.prev}
                </div>
                <div className="w-16 h-16 rounded-[18px] bg-amber-100 border-2 border-dashed border-amber-500 flex items-center justify-center text-2xl font-black text-amber-950 shadow-sm tabular-nums">
                  {puzzleSolved ? puzzleData.missing : '?'}
                </div>
                <div className="w-16 h-16 rounded-[18px] bg-purple-100 border border-purple-300 flex items-center justify-center text-2xl font-black text-purple-900 shadow-xs tabular-nums">
                  {puzzleData.next}
                </div>
              </div>
            )}

            {puzzleType === 'count' && (
              <div className="w-full p-3.5 rounded-[20px] bg-teal-50 border border-teal-200 flex flex-wrap items-center justify-center gap-2 min-h-[96px]">
                {Array.from({ length: puzzleData.countTarget }, (_, i) => (
                  <span
                    key={i}
                    className="w-11 h-11 rounded-[14px] bg-white border border-teal-200 shadow-xs flex items-center justify-center text-2xl"
                  >
                    {lesson.itemEmoji}
                  </span>
                ))}
              </div>
            )}

            {puzzleType === 'compare' && (
              <div className="w-full grid grid-cols-2 gap-3 p-3 rounded-[20px] bg-sky-50 border border-sky-200 items-end">
                {[puzzleData.compareA, puzzleData.compareB].map((val, idx) => {
                  const pct = Math.max(18, Math.round((val / Math.max(puzzleData.compareA, puzzleData.compareB, 1)) * 100));
                  return (
                    <div key={`${val}-${idx}`} className="flex flex-col items-center gap-1.5">
                      <div className="w-full h-24 rounded-[14px] bg-white/80 border border-sky-200 flex items-end justify-center p-2">
                        <div
                          className={`w-12 rounded-t-[10px] ${
                            idx === 0 ? 'bg-gradient-to-t from-sky-500 to-cyan-300' : 'bg-gradient-to-t from-amber-500 to-yellow-300'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-lg font-black text-[#1A2B49] tabular-nums">{val}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {puzzleHint && (
              <div className="w-full rounded-[14px] bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-extrabold text-amber-950">
                {puzzleHint}
              </div>
            )}

            {/* Answer Choices */}
            <div className={`grid ${puzzleData.options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-3 w-full`}>
              {puzzleData.options.map((option, idx) => (
                <motion.button
                  key={`${option}-${idx}`}
                  data-magic-fx="custom"
                  whileHover={!puzzleSolved ? { y: -2, scale: 1.03 } : undefined}
                  whileTap={!puzzleSolved ? { scale: 0.94 } : undefined}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={(e) => handlePuzzleSelect(option, e)}
                  disabled={puzzleSolved}
                  className={`min-h-[54px] p-3 rounded-[18px] text-xl font-black transition-colors cursor-pointer shadow-sm border-b-[3px] tabular-nums ${
                    puzzleSolved && option === puzzleData.activeAnswer
                      ? 'bg-emerald-500 text-white border-emerald-700'
                      : puzzleAnswer === option && option !== puzzleData.activeAnswer
                      ? 'bg-rose-100 text-rose-900 border-rose-300 opacity-75'
                      : 'bg-[#F3EEFF] hover:bg-[#E9E0FF] text-purple-950 border-purple-300'
                  }`}
                >
                  {option}
                </motion.button>
              ))}
            </div>

            {/* Dedicated Previous / New Round / Next Puzzle Navigation */}
            <div className="flex items-center justify-between w-full pt-3 border-t border-[#E6EEF9] gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handlePrevNumber}
                disabled={activeNumber <= 1}
                className="flex-1 min-h-[44px] py-2 px-3 rounded-[15px] bg-[#EFF4FC] hover:bg-[#E1EAF9] text-[#1A2B49] font-extrabold text-xs disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer border border-[#DCE6F7]"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </motion.button>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setPuzzleRoundSeed((r) => r + 1);
                  setPuzzleSolved(false);
                  setPuzzleAnswer(null);
                  setPuzzleHint(null);
                }}
                className="min-h-[44px] px-3 rounded-[15px] bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs border border-amber-300 cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleNextNumber}
                disabled={activeNumber >= 100}
                className="flex-1 min-h-[44px] py-2 px-3 rounded-[15px] bg-gradient-to-b from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white font-extrabold text-xs disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer border-b-[3px] border-violet-800"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        )}
        </div>

        {/* RIGHT COLUMN: Always-Ready 1–100 Number Pad & Range Explorer */}
        <aside className="ui-8d-card-spring md:col-span-5 rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col gap-3.5 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-[#1A2B49]">
                1–100 Number Pad
              </h3>
              <p className="text-xs font-semibold text-[#5C6F8C]">
                Koi bhi number chuno aur ginti suno!
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleToggleCountAloud}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-[14px] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap border-b-[3px] ${
                isCountingAloud
                  ? 'bg-rose-500 text-white border-rose-700'
                  : 'bg-sky-500 hover:bg-sky-600 text-white border-sky-700'
              }`}
            >
              {isCountingAloud ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Count {rangeFilter * 10 + 1}–{(rangeFilter + 1) * 10}</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Skip-Counting Step Selector */}
          <div className="flex items-center justify-between gap-2 bg-[#FFF9E6]/90 rounded-[16px] px-3 py-2 border border-amber-200/80">
            <span className="text-[11.5px] font-black text-amber-950 whitespace-nowrap">
              Skip Step:
            </span>
            <div className="flex items-center gap-1.5">
              {([1, 2, 5, 10] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSkipStep(step);
                  }}
                  className={`min-h-[34px] px-2.5 rounded-[10px] text-xs font-black cursor-pointer tabular-nums transition-colors ${
                    skipStep === step
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  +{step}
                </button>
              ))}
            </div>
          </div>

          {/* 10 Range Group Buttons */}
          <div className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: 10 }, (_, i) => {
              const start = i * 10 + 1;
              const end = (i + 1) * 10;
              const isCurrentGroup = rangeFilter === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setRangeFilter(i);
                    setActiveNumber(start);
                  }}
                  className={`min-h-[38px] px-1.5 py-1 rounded-[12px] text-[11px] font-black whitespace-nowrap cursor-pointer transition-colors tabular-nums ${
                    isCurrentGroup
                      ? 'bg-amber-500 text-white shadow-xs border border-amber-600'
                      : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200/80'
                  }`}
                >
                  {start}–{end}
                </button>
              );
            })}
          </div>

          {/* 10 Tactile Number Tiles in Active Decade */}
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }, (_, idx) => {
              const num = rangeFilter * 10 + idx + 1;
              if (num > 100) return null;
              const isSelected = num === activeNumber;
              const isDone = completedNumbers.includes(num);

              return (
                <motion.button
                  key={num}
                  type="button"
                  whileHover={{ y: -2, scale: 1.05 }}
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    setActiveNumber(num);
                    speakText(`${num}!`);
                  }}
                  className={`relative min-h-[48px] rounded-[15px] text-sm sm:text-base font-black transition-colors cursor-pointer flex items-center justify-center tabular-nums ${
                    isSelected
                      ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-white scale-105 shadow-md ring-2 ring-amber-300 border-b-[3px] border-amber-700'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100'
                      : 'bg-[#F4F8FF] text-[#1A2B49] border border-[#DCE6F7] hover:bg-amber-50'
                  }`}
                >
                  <span>{num}</span>
                  {isDone && !isSelected && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Quick Prev / Next Stepper */}
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E6EEF9]">
            <motion.button
              type="button"
              whileTap={activeNumber > 1 ? { scale: 0.95 } : undefined}
              transition={BOUNCY_TAP_SPRING}
              onClick={handlePrevNumber}
              disabled={activeNumber <= 1}
              className="flex-1 min-h-[42px] rounded-[15px] bg-[#EFF4FC] hover:bg-[#E1EAF9] disabled:opacity-40 flex items-center justify-center gap-1 font-extrabold text-xs text-[#1A2B49] cursor-pointer border border-[#DCE6F7]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev (#{Math.max(1, activeNumber - skipStep)})</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={activeNumber < 100 ? { scale: 0.95 } : undefined}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleNextNumber}
              disabled={activeNumber >= 100}
              className="flex-1 min-h-[42px] rounded-[15px] bg-amber-400 hover:bg-amber-500 disabled:opacity-40 flex items-center justify-center gap-1 font-extrabold text-xs text-amber-950 cursor-pointer border-b-[3px] border-amber-600"
            >
              <span>Next (#{Math.min(100, activeNumber + skipStep)})</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        </aside>
      </div>

      {/* Bottom Family-Safe Ad & Bonus Stars Strip */}
      <div className="max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-1 pb-20 lg:pb-8 space-y-3">
        <div className="ks-home-section-glass rounded-[22px] p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <p className="text-xs sm:text-sm font-black text-[#1A2B49]">
              Earn +50 Bonus Stars
            </p>
            <p className="text-[11px] font-semibold text-[#5C6F8C]">
              Watch a short 5s family-safe kids clip
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              setIsRewardedAdOpen(true);
            }}
            className="min-h-[42px] px-4 py-1.5 rounded-[14px] bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs border-b-[3px] border-amber-600 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-amber-950" />
            <span>Watch Clip</span>
          </motion.button>
        </div>
        <AdMobBanner />
      </div>
    </div>
  );
};
