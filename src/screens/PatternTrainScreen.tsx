import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Lightbulb, Sparkles, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import arcadeTrainElephantBuddy from '../assets/images/arcade_train_elephant_buddy_1798357023839.jpg';

interface PatternTrainScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

type PatternTopic = 'all' | 'shapes' | 'animals' | 'numbers';

interface PatternItem {
  display: string;
  spoken: string;
  carColor: string;
}

interface PatternPuzzle {
  id: string;
  topic: Exclude<PatternTopic, 'all'>;
  ruleName: string;
  clue: string;
  sequence: PatternItem[];
  answer: PatternItem;
  choices: PatternItem[];
}

const CAR_PALETTES = [
  'bg-rose-100 border-rose-400 text-rose-950',
  'bg-sky-100 border-sky-400 text-sky-950',
  'bg-amber-100 border-amber-400 text-amber-950',
  'bg-emerald-100 border-emerald-400 text-emerald-950',
  'bg-violet-100 border-violet-400 text-violet-950',
];

const PATTERN_PUZZLES: PatternPuzzle[] = [
  // Shapes & Colors
  {
    id: 'sh-1',
    topic: 'shapes',
    ruleName: 'AB-AB Color Pattern',
    clue: 'Red, Blue, Red, Blue... which color comes next?',
    sequence: [
      { display: '🔴', spoken: 'Red circle', carColor: CAR_PALETTES[0] },
      { display: '🔵', spoken: 'Blue circle', carColor: CAR_PALETTES[1] },
      { display: '🔴', spoken: 'Red circle', carColor: CAR_PALETTES[0] },
      { display: '🔵', spoken: 'Blue circle', carColor: CAR_PALETTES[1] },
    ],
    answer: { display: '🔴', spoken: 'Red circle', carColor: CAR_PALETTES[0] },
    choices: [
      { display: '🔴', spoken: 'Red circle', carColor: CAR_PALETTES[0] },
      { display: '🟢', spoken: 'Green circle', carColor: CAR_PALETTES[3] },
      { display: '🟡', spoken: 'Yellow circle', carColor: CAR_PALETTES[2] },
    ],
  },
  {
    id: 'sh-2',
    topic: 'shapes',
    ruleName: 'Star & Moon Repeat',
    clue: 'Look closely: Star, Star, Moon, Moon, Star... what follows?',
    sequence: [
      { display: '⭐', spoken: 'Star', carColor: CAR_PALETTES[2] },
      { display: '⭐', spoken: 'Star', carColor: CAR_PALETTES[2] },
      { display: '🌙', spoken: 'Moon', carColor: CAR_PALETTES[4] },
      { display: '🌙', spoken: 'Moon', carColor: CAR_PALETTES[4] },
      { display: '⭐', spoken: 'Star', carColor: CAR_PALETTES[2] },
    ],
    answer: { display: '⭐', spoken: 'Star', carColor: CAR_PALETTES[2] },
    choices: [
      { display: '⭐', spoken: 'Star', carColor: CAR_PALETTES[2] },
      { display: '☀️', spoken: 'Sun', carColor: CAR_PALETTES[0] },
      { display: '🌙', spoken: 'Moon', carColor: CAR_PALETTES[4] },
    ],
  },
  {
    id: 'sh-3',
    topic: 'shapes',
    ruleName: 'ABC Shape Trio',
    clue: 'Triangle, Square, Heart, Triangle, Square... finish the trio!',
    sequence: [
      { display: '🔺', spoken: 'Triangle', carColor: CAR_PALETTES[0] },
      { display: '🟦', spoken: 'Blue square', carColor: CAR_PALETTES[1] },
      { display: '💜', spoken: 'Purple heart', carColor: CAR_PALETTES[4] },
      { display: '🔺', spoken: 'Triangle', carColor: CAR_PALETTES[0] },
      { display: '🟦', spoken: 'Blue square', carColor: CAR_PALETTES[1] },
    ],
    answer: { display: '💜', spoken: 'Purple heart', carColor: CAR_PALETTES[4] },
    choices: [
      { display: '💜', spoken: 'Purple heart', carColor: CAR_PALETTES[4] },
      { display: '🟩', spoken: 'Green square', carColor: CAR_PALETTES[3] },
      { display: '🔺', spoken: 'Triangle', carColor: CAR_PALETTES[0] },
    ],
  },
  {
    id: 'sh-4',
    topic: 'shapes',
    ruleName: 'Rainbow Hearts',
    clue: 'Pink heart, Yellow heart, Pink heart, Yellow heart...',
    sequence: [
      { display: '💖', spoken: 'Pink heart', carColor: CAR_PALETTES[0] },
      { display: '💛', spoken: 'Yellow heart', carColor: CAR_PALETTES[2] },
      { display: '💖', spoken: 'Pink heart', carColor: CAR_PALETTES[0] },
      { display: '💛', spoken: 'Yellow heart', carColor: CAR_PALETTES[2] },
    ],
    answer: { display: '💖', spoken: 'Pink heart', carColor: CAR_PALETTES[0] },
    choices: [
      { display: '💖', spoken: 'Pink heart', carColor: CAR_PALETTES[0] },
      { display: '💙', spoken: 'Blue heart', carColor: CAR_PALETTES[1] },
      { display: '💚', spoken: 'Green heart', carColor: CAR_PALETTES[3] },
    ],
  },

  // Animals
  {
    id: 'an-1',
    topic: 'animals',
    ruleName: 'Pet Parade',
    clue: 'Cat, Dog, Cat, Dog... who hops into the last train car?',
    sequence: [
      { display: '🐱', spoken: 'Cat', carColor: CAR_PALETTES[0] },
      { display: '🐶', spoken: 'Dog', carColor: CAR_PALETTES[1] },
      { display: '🐱', spoken: 'Cat', carColor: CAR_PALETTES[0] },
      { display: '🐶', spoken: 'Dog', carColor: CAR_PALETTES[1] },
    ],
    answer: { display: '🐱', spoken: 'Cat', carColor: CAR_PALETTES[0] },
    choices: [
      { display: '🐱', spoken: 'Cat', carColor: CAR_PALETTES[0] },
      { display: '🐸', spoken: 'Frog', carColor: CAR_PALETTES[3] },
      { display: '🦁', spoken: 'Lion', carColor: CAR_PALETTES[2] },
    ],
  },
  {
    id: 'an-2',
    topic: 'animals',
    ruleName: 'Jungle Trio',
    clue: 'Lion, Monkey, Elephant, Lion, Monkey... who comes next?',
    sequence: [
      { display: '🦁', spoken: 'Lion', carColor: CAR_PALETTES[2] },
      { display: '🐵', spoken: 'Monkey', carColor: CAR_PALETTES[0] },
      { display: '🐘', spoken: 'Elephant', carColor: CAR_PALETTES[1] },
      { display: '🦁', spoken: 'Lion', carColor: CAR_PALETTES[2] },
      { display: '🐵', spoken: 'Monkey', carColor: CAR_PALETTES[0] },
    ],
    answer: { display: '🐘', spoken: 'Elephant', carColor: CAR_PALETTES[1] },
    choices: [
      { display: '🐘', spoken: 'Elephant', carColor: CAR_PALETTES[1] },
      { display: '🐧', spoken: 'Penguin', carColor: CAR_PALETTES[4] },
      { display: '🦁', spoken: 'Lion', carColor: CAR_PALETTES[2] },
    ],
  },
  {
    id: 'an-3',
    topic: 'animals',
    ruleName: 'Ocean Friends',
    clue: 'Fish, Fish, Whale, Whale, Fish... finish the ocean train!',
    sequence: [
      { display: '🐠', spoken: 'Fish', carColor: CAR_PALETTES[1] },
      { display: '🐠', spoken: 'Fish', carColor: CAR_PALETTES[1] },
      { display: '🐳', spoken: 'Whale', carColor: CAR_PALETTES[4] },
      { display: '🐳', spoken: 'Whale', carColor: CAR_PALETTES[4] },
      { display: '🐠', spoken: 'Fish', carColor: CAR_PALETTES[1] },
    ],
    answer: { display: '🐠', spoken: 'Fish', carColor: CAR_PALETTES[1] },
    choices: [
      { display: '🐠', spoken: 'Fish', carColor: CAR_PALETTES[1] },
      { display: '🐙', spoken: 'Octopus', carColor: CAR_PALETTES[0] },
      { display: '🐳', spoken: 'Whale', carColor: CAR_PALETTES[4] },
    ],
  },
  {
    id: 'an-4',
    topic: 'animals',
    ruleName: 'Bug & Butterfly',
    clue: 'Bee, Butterfly, Bee, Butterfly... who flies next?',
    sequence: [
      { display: '🐝', spoken: 'Bee', carColor: CAR_PALETTES[2] },
      { display: '🦋', spoken: 'Butterfly', carColor: CAR_PALETTES[4] },
      { display: '🐝', spoken: 'Bee', carColor: CAR_PALETTES[2] },
      { display: '🦋', spoken: 'Butterfly', carColor: CAR_PALETTES[4] },
    ],
    answer: { display: '🐝', spoken: 'Bee', carColor: CAR_PALETTES[2] },
    choices: [
      { display: '🐝', spoken: 'Bee', carColor: CAR_PALETTES[2] },
      { display: '🐞', spoken: 'Ladybug', carColor: CAR_PALETTES[0] },
      { display: '🦋', spoken: 'Butterfly', carColor: CAR_PALETTES[4] },
    ],
  },

  // Numbers & ABC
  {
    id: 'nu-1',
    topic: 'numbers',
    ruleName: 'Count by 1s',
    clue: '1, 2, 3, 4... which number rides in the caboose?',
    sequence: [
      { display: '1', spoken: '1', carColor: CAR_PALETTES[0] },
      { display: '2', spoken: '2', carColor: CAR_PALETTES[1] },
      { display: '3', spoken: '3', carColor: CAR_PALETTES[2] },
      { display: '4', spoken: '4', carColor: CAR_PALETTES[3] },
    ],
    answer: { display: '5', spoken: '5', carColor: CAR_PALETTES[4] },
    choices: [
      { display: '5', spoken: '5', carColor: CAR_PALETTES[4] },
      { display: '7', spoken: '7', carColor: CAR_PALETTES[1] },
      { display: '9', spoken: '9', carColor: CAR_PALETTES[0] },
    ],
  },
  {
    id: 'nu-2',
    topic: 'numbers',
    ruleName: 'Skip Count by 2s',
    clue: 'Add 2 each time: 2, 4, 6, 8... what comes next?',
    sequence: [
      { display: '2', spoken: '2', carColor: CAR_PALETTES[1] },
      { display: '4', spoken: '4', carColor: CAR_PALETTES[2] },
      { display: '6', spoken: '6', carColor: CAR_PALETTES[3] },
      { display: '8', spoken: '8', carColor: CAR_PALETTES[4] },
    ],
    answer: { display: '10', spoken: '10', carColor: CAR_PALETTES[0] },
    choices: [
      { display: '10', spoken: '10', carColor: CAR_PALETTES[0] },
      { display: '9', spoken: '9', carColor: CAR_PALETTES[2] },
      { display: '12', spoken: '12', carColor: CAR_PALETTES[3] },
    ],
  },
  {
    id: 'nu-3',
    topic: 'numbers',
    ruleName: 'ABC Letter Train',
    clue: 'Say your ABCs: A, B, C, D... what letter is next?',
    sequence: [
      { display: 'A', spoken: 'A', carColor: CAR_PALETTES[0] },
      { display: 'B', spoken: 'B', carColor: CAR_PALETTES[1] },
      { display: 'C', spoken: 'C', carColor: CAR_PALETTES[2] },
      { display: 'D', spoken: 'D', carColor: CAR_PALETTES[3] },
    ],
    answer: { display: 'E', spoken: 'E', carColor: CAR_PALETTES[4] },
    choices: [
      { display: 'E', spoken: 'E', carColor: CAR_PALETTES[4] },
      { display: 'G', spoken: 'G', carColor: CAR_PALETTES[1] },
      { display: 'Z', spoken: 'Z', carColor: CAR_PALETTES[0] },
    ],
  },
  {
    id: 'nu-4',
    topic: 'numbers',
    ruleName: 'Skip Count by 5s',
    clue: 'Count by fives: 5, 10, 15, 20... what is next?',
    sequence: [
      { display: '5', spoken: '5', carColor: CAR_PALETTES[2] },
      { display: '10', spoken: '10', carColor: CAR_PALETTES[3] },
      { display: '15', spoken: '15', carColor: CAR_PALETTES[4] },
      { display: '20', spoken: '20', carColor: CAR_PALETTES[0] },
    ],
    answer: { display: '25', spoken: '25', carColor: CAR_PALETTES[1] },
    choices: [
      { display: '25', spoken: '25', carColor: CAR_PALETTES[1] },
      { display: '21', spoken: '21', carColor: CAR_PALETTES[2] },
      { display: '30', spoken: '30', carColor: CAR_PALETTES[3] },
    ],
  },
];

export const PatternTrainScreen: React.FC<PatternTrainScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [topic, setTopic] = useState<PatternTopic>('all');
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [status, setStatus] = useState<'playing' | 'won' | 'wrong'>('playing');
  const [showClue, setShowClue] = useState(false);
  const [consecutiveMisses, setConsecutiveMisses] = useState(0);
  const [whistlePulse, setWhistlePulse] = useState(0);
  const celebrationTimersRef = useRef<number[]>([]);

  const clearCelebrationTimers = () => {
    celebrationTimersRef.current.forEach((id) => window.clearTimeout(id));
    celebrationTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearCelebrationTimers();
    };
  }, []);

  const fireTrainConfetti = (isBonus: boolean) => {
    const trainColors = ['#F43F5E', '#38BDF8', '#FBBF24', '#10B981', '#A855F7', '#FB923C'];
    confetti({
      particleCount: isBonus ? 75 : 50,
      spread: 80,
      origin: { x: 0.5, y: 0.58 },
      colors: trainColors,
      shapes: isBonus ? ['star', 'circle'] : ['circle', 'square'],
    });
    const tSide = window.setTimeout(() => {
      confetti({
        particleCount: isBonus ? 55 : 35,
        angle: 60,
        spread: 65,
        origin: { x: 0.1, y: 0.65 },
        colors: trainColors,
      });
      confetti({
        particleCount: isBonus ? 55 : 35,
        angle: 120,
        spread: 65,
        origin: { x: 0.9, y: 0.65 },
        colors: trainColors,
      });
    }, 240);
    celebrationTimersRef.current.push(tSide);
  };

  const triggerWhistleToot = () => {
    sounds.playTrainWhistle();
    setWhistlePulse((prev) => prev + 1);
  };

  const pool = useMemo(
    () => (topic === 'all' ? PATTERN_PUZZLES : PATTERN_PUZZLES.filter((p) => p.topic === topic)),
    [topic]
  );

  const currentPuzzle = pool[puzzleIdx % pool.length];

  const shuffledChoices = useMemo(() => {
    return [...currentPuzzle.choices].sort(() => Math.random() - 0.5);
  }, [currentPuzzle]);

  const speakPattern = (puzzle: PatternPuzzle) => {
    const seqWords = puzzle.sequence.map((s) => s.spoken).join(', ');
    speakText(`${seqWords}, batao aage kya aayega?`);
  };

  useEffect(() => {
    setSelectedChoice(null);
    setStatus('playing');
    setShowClue(false);
    setConsecutiveMisses(0);
    speakPattern(currentPuzzle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic, puzzleIdx]);

  const handleChoiceTap = (choice: PatternItem, e: React.MouseEvent<HTMLButtonElement>) => {
    if (status === 'won') return;
    setSelectedChoice(choice.display);

    if (choice.display === currentPuzzle.answer.display) {
      setStatus('won');
      setConsecutiveMisses(0);
      const nextStreak = streak + 1;
      const nextSolved = solvedCount + 1;
      setStreak(nextStreak);
      setSolvedCount(nextSolved);
      const isBonus = nextStreak % 3 === 0 || nextSolved % 4 === 0;
      const reward = isBonus ? 5 : 3;

      clearCelebrationTimers();
      triggerWhistleToot();
      fireTrainConfetti(isBonus);
      const tChime = window.setTimeout(() => {
        sounds.playFanfare(0.5);
      }, 620);
      celebrationTimersRef.current.push(tChime);
      onStarEarned(reward);
      recordMissionProgress('puzzles', 1);
      triggerStarFlight({
        amount: reward,
        sourceElement: e.currentTarget,
        label: nextSolved % 4 === 0 ? 'Replay Bonus!' : isBonus ? 'Train Streak!' : 'Shabash!',
      });
      speakText(
        isBonus
          ? `Choo choo! Wah! ${choice.spoken} bilkul sahi! Streak bonus mila!`
          : `Choo choo! Shabash! ${choice.spoken} sahi jawab hai!`
      );

      const tNext = window.setTimeout(() => {
        setPuzzleIdx((prev) => (prev + 1) % pool.length);
      }, 2100);
      celebrationTimersRef.current.push(tNext);
    } else {
      setStatus('wrong');
      setStreak(0);
      const nextMiss = consecutiveMisses + 1;
      setConsecutiveMisses(nextMiss);
      sounds.playBoing();
      if (nextMiss >= 2) {
        setShowClue(true);
        speakText(`Ek aur try karo! Clue dekho: ${currentPuzzle.clue}`);
      } else {
        speakText(`Ek aur try karo! ${choice.spoken} nahi hai, pattern phir se suno!`);
      }
      setTimeout(() => {
        setStatus('playing');
      }, 650);
    }
  };

  return (
    <div className="flex-1 w-full bg-transparent text-[#263650] p-3 sm:p-5 flex flex-col overflow-y-auto select-none">
      <div className="max-w-5xl w-full mx-auto space-y-3.5 pb-4">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={arcadeTrainElephantBuddy}
        imageAlt="3D baby elephant train conductor waving on fluffy clouds"
        kicker="LOGIC & PATTERNS"
        title="Pattern Train"
        subtitle={`Trains Completed: ${solvedCount} · Hints, streaks aur replay bonus jeeto!`}
        voiceGuide={`Choo choo! Pattern Train mein swagat hai! ${currentPuzzle.clue}`}
        borderClassName="border-white"
        bgClassName="bg-gradient-to-br from-cyan-100 to-sky-200"
        rightSlot={
          <div className="min-h-[44px] px-3.5 rounded-[16px] bg-gradient-to-b from-amber-200 to-amber-400 border border-amber-300 border-b-[3px] border-b-amber-600 text-amber-950 font-black text-xs flex items-center gap-1.5 shadow-md tabular-nums">
            <Flame className="w-4 h-4 text-orange-600 fill-orange-500" />
            <span>{streak}</span>
          </div>
        }
      />

      {/* Solid High-Contrast Topic Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-white p-1.5 rounded-[22px] border-2 border-cyan-100 shadow-[0_8px_20px_-10px_rgba(38,54,80,0.16)] shrink-0">
        {(
          [
            ['all', '🌟 Mix'],
            ['shapes', '🎨 Shapes'],
            ['animals', '🐾 Pets'],
            ['numbers', '🔢 123/ABC'],
          ] as [PatternTopic, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              sounds.playPop();
              setTopic(id);
              setPuzzleIdx(0);
            }}
            className={`min-h-[44px] rounded-[16px] text-xs font-black transition-all cursor-pointer px-2 whitespace-nowrap ${
              topic === id
                ? 'bg-gradient-to-b from-cyan-400 to-sky-600 text-white border-b-[3px] border-sky-800 shadow-sm'
                : 'text-[#263650] hover:bg-cyan-50/80'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Frosted 8D Train Track Board */}
      <div className="ks-home-section-glass rounded-[30px] p-4 sm:p-6 border-2 border-white/95 shadow-[0_16px_34px_-16px_rgba(38,54,80,0.2)] flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-black text-cyan-950 bg-white/90 border border-cyan-200 px-3.5 py-1.5 rounded-full shadow-xs">
            🧩 {currentPuzzle.ruleName}
          </span>
          <button
            onClick={() => {
              sounds.playPop();
              speakPattern(currentPuzzle);
            }}
            className="cartoon-btn-3d min-h-[44px] px-4 rounded-full bg-sky-100/95 hover:bg-sky-200 text-sky-950 text-xs font-black border border-sky-300 border-b-[3px] border-b-sky-400 flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Hear Pattern</span>
          </button>
        </div>

        {/* Visual Animated Glossy Train */}
        <div className="bg-gradient-to-b from-sky-50/90 via-white/80 to-emerald-50/90 rounded-[26px] border-2 border-white/95 shadow-[inset_0_2px_10px_rgba(56,189,248,0.12)] p-3.5 sm:p-5 overflow-x-auto no-scrollbar">
          <div className="flex items-end justify-center gap-1.5 min-w-max mx-auto py-1">
            {/* Locomotive Engine (tap anytime to toot the whistle!) */}
            <div className="flex flex-col items-center relative">
              <AnimatePresence>
                {(status === 'won' || whistlePulse > 0) && (
                  <motion.div
                    key={whistlePulse}
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20"
                    initial={{ opacity: 0, y: 12, scale: 0.6 }}
                    animate={{ opacity: [0, 1, 1, 0], y: -26, scale: [0.7, 1.15, 1.35] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.05, ease: 'easeOut' }}
                  >
                    <span className="text-xl drop-shadow-sm">💨</span>
                    {status === 'won' && <span className="text-base drop-shadow-sm">🎵</span>}
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.button
                type="button"
                onClick={triggerWhistleToot}
                whileTap={{ scale: 0.92 }}
                animate={
                  status === 'won'
                    ? { y: [0, -7, 0, -4, 0], rotate: [0, -4, 4, -2, 0] }
                    : { y: 0, rotate: 0 }
                }
                transition={{ duration: 0.65, ease: 'easeOut' }}
                aria-label="Toot train whistle"
                className="relative overflow-hidden w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] bg-gradient-to-b from-rose-400 to-red-600 border-2 border-rose-200 border-b-4 border-b-red-900 shadow-md flex items-center justify-center text-3xl cursor-pointer"
              >
                <div className="absolute inset-0 ui-8d-gloss pointer-events-none opacity-65" />
                <span className="relative z-10">🚂</span>
              </motion.button>
              <div className="flex gap-2.5 mt-1">
                <span className="w-3.5 h-3.5 rounded-full bg-slate-800 border-2 border-slate-500 shadow-xs" />
                <span className="w-3.5 h-3.5 rounded-full bg-slate-800 border-2 border-slate-500 shadow-xs" />
              </div>
            </div>

            {currentPuzzle.sequence.map((item, idx) => (
              <React.Fragment key={idx}>
                <div className="w-2.5 h-1.5 bg-slate-500/80 mb-5 rounded-full shadow-xs" />
                <div className="flex flex-col items-center">
                  <div
                    className={`relative overflow-hidden w-13 h-14 sm:w-15 sm:h-16 rounded-[18px] border-2 border-b-4 shadow-md flex items-center justify-center text-2xl sm:text-3xl font-bold font-['Fredoka',sans-serif] ${item.carColor}`}
                  >
                    <div className="absolute inset-0 ui-8d-gloss pointer-events-none opacity-55" />
                    <span className="relative z-10">{item.display}</span>
                  </div>
                  <div className="flex gap-2 mt-1">
                    <span className="w-3 h-3 rounded-full bg-slate-700 border border-slate-500" />
                    <span className="w-3 h-3 rounded-full bg-slate-700 border border-slate-500" />
                  </div>
                </div>
              </React.Fragment>
            ))}

            {/* Connector + Mystery Caboose */}
            <div className="w-2.5 h-1.5 bg-slate-500/80 mb-5 rounded-full shadow-xs" />
            <div className="flex flex-col items-center">
              <div
                className={`relative overflow-hidden w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] border-2 flex items-center justify-center text-2xl sm:text-3xl font-bold font-['Fredoka',sans-serif] transition-all ${
                  status === 'won'
                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-200 border-b-4 border-b-emerald-800 text-white scale-110 shadow-md'
                    : status === 'wrong'
                    ? 'bg-rose-100 border-rose-500 text-rose-700 animate-shake'
                    : 'bg-amber-50 border-amber-500 border-dashed text-amber-600 ring-2 ring-amber-200/80'
                }`}
              >
                <span className="relative z-10">{status === 'won' ? currentPuzzle.answer.display : '?'}</span>
              </div>
              <div className="flex gap-2 mt-1">
                <span className="w-3 h-3 rounded-full bg-slate-700 border border-slate-500" />
                <span className="w-3 h-3 rounded-full bg-slate-700 border border-slate-500" />
              </div>
            </div>
          </div>

          {/* Rounded Wooden Track Sleepers & Metallic Rail */}
          <div className="w-full h-2.5 bg-gradient-to-b from-slate-400 to-slate-600 rounded-full mt-1 shadow-xs" />
          <div className="w-full h-1.5 border-t-[3px] border-dashed border-amber-800/50 mt-0.5" />
        </div>

        {/* Optional Clue Banner */}
        {showClue && (
          <div className="bg-amber-50/95 border-2 border-amber-300 text-amber-950 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-black text-center shadow-xs">
            💡 Clue: {currentPuzzle.clue}
          </div>
        )}

        {/* Answer Prompt + Choices */}
        <div className="space-y-3">
          <p className="text-center text-xs sm:text-sm font-black text-[#263650]">
            {status === 'won'
              ? `Choo Choo! ${currentPuzzle.answer.spoken} completes the train! 🎉`
              : 'Tap the missing car to finish the train!'}
          </p>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
            {shuffledChoices.map((choice) => {
              const isSelected = selectedChoice === choice.display;
              const isRight = status === 'won' && choice.display === currentPuzzle.answer.display;
              const isWrong = status === 'wrong' && isSelected;
              return (
                <button
                  key={choice.display}
                  disabled={status === 'won'}
                  onClick={(e) => handleChoiceTap(choice, e)}
                  className={`cartoon-btn-3d relative overflow-hidden min-h-[84px] sm:min-h-[94px] rounded-[24px] border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    isRight
                      ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-200 border-b-4 border-b-emerald-800 text-white shadow-[0_8px_18px_-6px_rgba(5,150,105,0.45)] scale-105'
                      : isWrong
                      ? 'bg-rose-100 border-rose-500 border-b-4 border-b-rose-600 text-rose-900 shadow-sm'
                      : 'bg-gradient-to-b from-white via-cyan-50/70 to-sky-100/80 border-cyan-300 border-b-4 border-b-cyan-600 text-cyan-950 shadow-[0_8px_16px_-8px_rgba(8,145,178,0.4)] hover:to-cyan-100'
                  }`}
                >
                  <span className="text-3xl sm:text-4xl font-bold font-['Fredoka',sans-serif] leading-none">
                    {choice.display}
                  </span>
                  <span className="text-[11px] font-extrabold opacity-85 truncate max-w-full px-1.5">
                    {choice.spoken}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={() => {
              sounds.playChime();
              setShowClue(true);
              speakText(currentPuzzle.clue);
            }}
            className={`cartoon-btn-3d min-h-[46px] rounded-[18px] border border-b-[3px] font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              consecutiveMisses >= 2
                ? 'bg-amber-400 text-amber-950 border-amber-500 border-b-amber-700 ring-4 ring-amber-200 animate-pulse'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-200 border-b-amber-400'
            }`}
          >
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>Logic Clue</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              setPuzzleIdx((prev) => (prev + 1) % pool.length);
            }}
            className="cartoon-btn-3d min-h-[46px] rounded-[18px] bg-gradient-to-b from-cyan-400 to-sky-600 hover:from-cyan-300 hover:to-sky-500 text-white border border-cyan-200 border-b-[3px] border-b-sky-800 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Next Train</span>
          </button>
        </div>
      </div>
      <AdMobBanner className="mt-2" />
      </div>
    </div>
  );
};
