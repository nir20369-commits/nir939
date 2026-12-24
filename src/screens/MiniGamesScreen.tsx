import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
  Trophy,
  Volume2,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { markActivityCompleted } from '../services/progressDatabase';
import { recordMissionProgress } from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { StarCatcherGame } from '../components/StarCatcherGame';
import { ShapeFlashRushGame } from '../components/ShapeFlashRushGame';
import { ColorBubbleCatchGame } from '../components/ColorBubbleCatchGame';
import { NumberHopRaceGame } from '../components/NumberHopRaceGame';
import { AdMobBanner } from '../components/AdMobBanner';
import { NativeAdCard } from '../components/NativeAdCard';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { adMobService } from '../services/adMobService';
import arcadeHeroPromax from '../assets/images/arcade_hero_promax_1797762058465.jpg';
import dailyBoostChestImg from '../assets/images/daily_boost_chest_promax_1797762060319.jpg';

interface MiniGamesScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  onOpenBalloonCounting?: () => void;
  onOpenVoiceAnimalGuess?: () => void;
  onOpenVoiceStudio?: () => void;
}

export type MiniGameId =
  | 'starcatcher'
  | 'shaperush'
  | 'colorcatch'
  | 'numberhop'
  | 'balloon'
  | 'dots'
  | 'counting'
  | 'math'
  | 'sorting'
  | 'oddone'
  | 'pattern'
  | 'habits';

const MINI_GAME_ORDER: MiniGameId[] = [
  'starcatcher',
  'shaperush',
  'colorcatch',
  'numberhop',
  'balloon',
  'dots',
  'counting',
  'math',
  'sorting',
  'oddone',
  'pattern',
  'habits',
];

const MINI_GAME_LABELS: Record<MiniGameId, { emoji: string; name: string; full: string }> = {
  starcatcher: { emoji: '🌟', name: 'Star Catch', full: '🌟 Star Catcher' },
  shaperush: { emoji: '⚡', name: 'Shape Rush', full: '⚡ Shape Flash Rush' },
  colorcatch: { emoji: '🫧', name: 'Color Pop', full: '🫧 Color Bubble Catch' },
  numberhop: { emoji: '🐰', name: 'Number Hop', full: '🐰 Number Hop Race' },
  balloon: { emoji: '🎈', name: 'Balloon Pop', full: '🎈 Balloon Pop' },
  dots: { emoji: '✨', name: 'Join Dots', full: '✨ Connect Dots' },
  counting: { emoji: '🍎', name: 'Counting', full: '🍎 Counting' },
  math: { emoji: '➕', name: 'Math', full: '➕ Simple Math' },
  sorting: { emoji: '🧺', name: 'Sorting', full: '🧺 Sorting' },
  oddone: { emoji: '🔍', name: 'Odd One', full: '🔍 Odd One Out' },
  pattern: { emoji: '🧩', name: 'Patterns', full: '🧩 Patterns' },
  habits: { emoji: '🧼', name: 'Habits', full: '🧼 Healthy Habits' },
};

interface Balloon {
  id: number;
  x: number;
  baseX: number;
  y: number;
  speed: number;
  phase: number;
  color: string;
  char: string;
  popped: boolean;
}

interface BalloonBurst {
  id: number;
  x: number;
  y: number;
  color: string;
  countNum: number;
}

const BALLOON_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];

export const MiniGamesScreen: React.FC<MiniGamesScreenProps> = ({
  onStarEarned,
  onOpenBalloonCounting,
  onOpenVoiceAnimalGuess,
  onOpenVoiceStudio,
}) => {
  const [activeGame, setActiveGame] = useState<MiniGameId>('starcatcher');
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());

  useEffect(() => {
    const unsubAds = adMobService.subscribeAdsEnabled(setAdsEnabled);
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      unsubAds();
      unsubBoost();
    };
  }, []);

  // 1. BALLOON POP & BUBBLE COUNTING WITH PHYSICS
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [poppedCount, setPoppedCount] = useState(0);
  const [balloonBursts, setBalloonBursts] = useState<BalloonBurst[]>([]);

  const startBalloons = () => {
    const chars = ['1', '2', '3', '4', '5', '6', '7', '8'];
    const newBalloons: Balloon[] = Array.from({ length: 8 }, (_, i) => {
      const bx = 10 + (i % 4) * 23 + (Math.random() * 4 - 2);
      return {
        id: i,
        x: bx,
        baseX: bx,
        y: 22 + Math.floor(i / 4) * 42 + Math.random() * 14,
        speed: 0.12 + (i % 3) * 0.04,
        phase: i * 0.85,
        color: BALLOON_COLORS[i % BALLOON_COLORS.length],
        char: chars[i % chars.length],
        popped: false,
      };
    });
    setBalloons(newBalloons);
    setPoppedCount(0);
    setBalloonBursts([]);
    speakText('Pop and count all the floating balloons from 1 to 8!');
  };

  useEffect(() => {
    if (activeGame !== 'balloon') return;
    let rafId = 0;
    let t = 0;
    const animate = () => {
      t += 0.04;
      setBalloons((prev) =>
        prev.map((b) => {
          if (b.popped) return b;
          let nextY = b.y - b.speed;
          if (nextY < -10) nextY = 92;
          const nextX = Math.max(8, Math.min(88, b.baseX + Math.sin(t + b.phase) * 4.5));
          return { ...b, x: nextX, y: nextY };
        })
      );
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [activeGame]);

  const popBalloon = (balloon: Balloon) => {
    if (balloon.popped) return;
    const newCount = poppedCount + 1;
    sounds.playStarPopBurst(0.95 + newCount * 0.07);
    setBalloons((prev) => prev.map((b) => (b.id === balloon.id ? { ...b, popped: true } : b)));
    setPoppedCount(newCount);
    recordMissionProgress('pop_balloons', 1);
    onStarEarned(1);

    const burstId = Date.now() + balloon.id;
    setBalloonBursts((prev) => [
      ...prev,
      { id: burstId, x: balloon.x, y: balloon.y, color: balloon.color, countNum: newCount },
    ]);
    window.setTimeout(() => {
      setBalloonBursts((prev) => prev.filter((p) => p.id !== burstId));
    }, 750);

    if (newCount === balloons.length) {
      sounds.playFanfare();
      markActivityCompleted(`minigame_${activeGame}`, 'minigames', `Mini Game: ${activeGame}`);
      onStarEarned(5);
      triggerCelebration({
        title: `All 8 Balloons Popped!`,
        subtitle: `Super counting & popping reflexes! 1 to 8 complete!`,
        icon: '🎈',
        stars: 5,
        duration: 5000,
      });
      speakText(`${newCount}! All balloons popped! Super star!`);
    } else {
      speakText(`${newCount}!`);
    }
  };

  // 2. CONNECT THE DOTS
  const [dotsConnected, setDotsConnected] = useState<number[]>([]);
  const [wrongDot, setWrongDot] = useState<number | null>(null);
  const STAR_DOTS = [
    { num: 1, x: 50, y: 15 },
    { num: 2, x: 62, y: 38 },
    { num: 3, x: 88, y: 42 },
    { num: 4, x: 68, y: 60 },
    { num: 5, x: 74, y: 88 },
    { num: 6, x: 50, y: 72 },
    { num: 7, x: 26, y: 88 },
    { num: 8, x: 32, y: 60 },
    { num: 9, x: 12, y: 42 },
    { num: 10, x: 38, y: 38 },
  ];

  const handleDotClick = (num: number) => {
    const nextExpected = dotsConnected.length + 1;
    if (num === nextExpected) {
      sounds.playTap();
      setWrongDot(null);
      const updated = [...dotsConnected, num];
      setDotsConnected(updated);
      speakText(num.toString());

      if (updated.length === STAR_DOTS.length) {
        sounds.playFanfare();
        onStarEarned(5);
        speakText('Magnificent! You drew a shining star!');
        try {
          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
        } catch {
          // Fallback
        }
      }
    } else {
      // Wrong dot clicked: shake red feedback and helpful guidance
      sounds.playBoing();
      setWrongDot(num);
      speakText(`Oops! Tap number ${nextExpected} next!`);
      setTimeout(() => setWrongDot(null), 900);
    }
  };

  // 3. NUMBER COUNTING
  const [countTarget, setCountTarget] = useState(5);
  const [countOptions, setCountOptions] = useState<number[]>([]);
  const [countWon, setCountWon] = useState(false);
  const [wrongCountOpt, setWrongCountOpt] = useState<number | null>(null);

  const startCountingRound = () => {
    const target = Math.floor(Math.random() * 9) + 2; // 2 to 10
    setCountTarget(target);
    const opts = [target];
    while (opts.length < 3) {
      const r = Math.floor(Math.random() * 9) + 2;
      if (!opts.includes(r)) opts.push(r);
    }
    setCountOptions(opts.sort(() => Math.random() - 0.5));
    setCountWon(false);
    setWrongCountOpt(null);
    speakText(`How many juicy apples can you count?`);
  };

  const handleCountChoice = (opt: number) => {
    if (opt === countTarget) {
      sounds.playFanfare();
      onStarEarned(3);
      setCountWon(true);
      setWrongCountOpt(null);
      speakText(`Awesome! There are ${opt} apples!`);
      setTimeout(startCountingRound, 1800);
    } else {
      // Wrong choice: shake, sound, speak, and DO NOT advance
      sounds.playBoing();
      setWrongCountOpt(opt);
      speakText(`Oops, that is ${opt}! Count each apple carefully and try again!`);
      setTimeout(() => setWrongCountOpt(null), 1200);
    }
  };

  // 4. ADDITION & SUBTRACTION
  const [mathA, setMathA] = useState(2);
  const [mathB, setMathB] = useState(3);
  const [mathOp, setMathOp] = useState<'+' | '-'>('+');
  const [mathOptions, setMathOptions] = useState<number[]>([]);
  const [mathWon, setMathWon] = useState(false);
  const [wrongMathOpt, setWrongMathOpt] = useState<number | null>(null);

  const startMathRound = () => {
    const op = Math.random() > 0.5 ? '+' : '-';
    let a = Math.floor(Math.random() * 5) + 1;
    let b = Math.floor(Math.random() * 4) + 1;
    if (op === '-' && a < b) {
      const temp = a; a = b; b = temp;
    }
    setMathOp(op);
    setMathA(a);
    setMathB(b);
    const ans = op === '+' ? a + b : a - b;
    const opts = [ans];
    while (opts.length < 3) {
      const r = Math.max(0, ans + Math.floor(Math.random() * 5 - 2));
      if (!opts.includes(r)) opts.push(r);
    }
    setMathOptions(opts.sort(() => Math.random() - 0.5));
    setMathWon(false);
    setWrongMathOpt(null);
    speakText(`What is ${a} ${op === '+' ? 'plus' : 'minus'} ${b}?`);
  };

  const handleMathChoice = (opt: number) => {
    const ans = mathOp === '+' ? mathA + mathB : mathA - mathB;
    if (opt === ans) {
      sounds.playFanfare();
      onStarEarned(3);
      setMathWon(true);
      setWrongMathOpt(null);
      speakText(`Correct! The answer is ${opt}! Super math star!`);
      setTimeout(startMathRound, 1800);
    } else {
      // Wrong choice: shake, sound, speak, DO NOT advance
      sounds.playBoing();
      setWrongMathOpt(opt);
      speakText(`Oops! Not ${opt}. Try again!`);
      setTimeout(() => setWrongMathOpt(null), 1200);
    }
  };

  // 5. FRUIT & VEGETABLE SORTING (100% FIXED LOGIC)
  interface SortItem {
    id: string;
    name: string;
    icon: string;
    type: 'fruit' | 'veggie';
  }
  const SORT_ITEMS: SortItem[] = [
    { id: '1', name: 'Apple', icon: '🍎', type: 'fruit' },
    { id: '2', name: 'Carrot', icon: '🥕', type: 'veggie' },
    { id: '3', name: 'Banana', icon: '🍌', type: 'fruit' },
    { id: '4', name: 'Broccoli', icon: '🥦', type: 'veggie' },
    { id: '5', name: 'Strawberry', icon: '🍓', type: 'fruit' },
    { id: '6', name: 'Corn', icon: '🌽', type: 'veggie' },
    { id: '7', name: 'Watermelon', icon: '🍉', type: 'fruit' },
    { id: '8', name: 'Tomato', icon: '🍅', type: 'veggie' },
  ];
  const [currentSortIdx, setCurrentSortIdx] = useState(0);
  const [sortWrongBasket, setSortWrongBasket] = useState<'fruit' | 'veggie' | null>(null);
  const [sortHint, setSortHint] = useState<string | null>(null);
  const [sortCelebration, setSortCelebration] = useState(false);

  const handleSortItem = (basket: 'fruit' | 'veggie') => {
    const item = SORT_ITEMS[currentSortIdx];

    if (item.type === basket) {
      // CORRECT CHOICE!
      sounds.playChime();
      setSortWrongBasket(null);
      setSortHint(null);
      setSortCelebration(true);
      onStarEarned(2);

      if (item.name === 'Tomato') {
        speakText('Yes! In our kitchen, fresh red Tomato belongs in the vegetable basket! Yummy and healthy!');
      } else {
        const basketLabel = item.type === 'veggie' ? 'vegetable' : 'fruit';
        speakText(`Yes! ${item.name} belongs in the ${basketLabel} basket!`);
      }

      setTimeout(() => {
        setSortCelebration(false);
        if (currentSortIdx < SORT_ITEMS.length - 1) {
          setCurrentSortIdx(i => i + 1);
        } else {
          // Completed all items correctly!
          sounds.playFanfare();
          onStarEarned(5);
          speakText('Super! You sorted all the fruits and vegetables correctly!');
          try {
            confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
          } catch {
            // Fallback
          }
          setTimeout(() => setCurrentSortIdx(0), 2000);
        }
      }, 900);
    } else {
      // WRONG CHOICE: DO NOT ADVANCE! Shake card, play boing, educate!
      sounds.playBoing();
      setSortWrongBasket(basket);

      const hintMsg = item.name === 'Tomato'
        ? 'In culinary cooking and salads, Tomato is a fresh vegetable! Put it into the Veggie Basket!'
        : `Oops! ${item.name} is a ${item.type === 'veggie' ? 'vegetable' : 'fruit'}, not a ${basket === 'veggie' ? 'vegetable' : 'fruit'}! Put it in the ${item.type === 'veggie' ? 'vegetable' : 'fruit'} basket!`;

      setSortHint(hintMsg);
      speakText(hintMsg);

      setTimeout(() => {
        setSortWrongBasket(null);
      }, 1500);
    }
  };

  // 6. ODD ONE OUT (100% FIXED LOGIC)
  const ODD_ROUNDS = [
    { items: ['🐶 Dog', '🐱 Cat', '🚗 Car', '🐰 Bunny'], oddIdx: 2, reason: 'Car is a vehicle, others are animals!' },
    { items: ['🍎 Apple', '🍌 Banana', '🥕 Carrot', '🍓 Strawberry'], oddIdx: 2, reason: 'Carrot is a vegetable, others are fruits!' },
    { items: ['✈️ Plane', '🚀 Rocket', '🚁 Helicopter', '🐠 Fish'], oddIdx: 3, reason: 'Fish swims in water, others fly in the air!' },
    { items: ['⚽ Football', '🏀 Basketball', '🍕 Pizza', '⚾ Baseball'], oddIdx: 2, reason: 'Pizza is delicious food, others are sports balls!' },
    { items: ['🪥 Toothbrush', '🧼 Soap', '💧 Clean Water', '🍫 Chocolate'], oddIdx: 3, reason: 'Chocolate is sweet candy, others keep you clean!' },
  ];
  const [oddRoundIdx, setOddRoundIdx] = useState(0);
  const [oddFeedback, setOddFeedback] = useState<string | null>(null);
  const [wrongOddIdx, setWrongOddIdx] = useState<number | null>(null);

  const handleOddChoice = (idx: number) => {
    const currentRound = ODD_ROUNDS[oddRoundIdx];
    if (idx === currentRound.oddIdx) {
      // CORRECT!
      sounds.playFanfare();
      onStarEarned(3);
      setWrongOddIdx(null);
      setOddFeedback(currentRound.reason);
      speakText(`Awesome! ${currentRound.reason}`);

      setTimeout(() => {
        setOddRoundIdx((oddRoundIdx + 1) % ODD_ROUNDS.length);
        setOddFeedback(null);
      }, 2200);
    } else {
      // WRONG! DO NOT ADVANCE!
      sounds.playBoing();
      setWrongOddIdx(idx);
      speakText('Oops! That one belongs in the group! Look for the one that does not belong!');
      setTimeout(() => setWrongOddIdx(null), 1200);
    }
  };

  // 7. PATTERN COMPLETION (100% FIXED LOGIC)
  const PATTERNS = [
    { seq: ['🔴', '🔵', '🔴', '🔵', '🔴'], answer: '🔵', options: ['🔵', '🟢', '🟡'] },
    { seq: ['⭐', '💖', '⭐', '💖', '⭐'], answer: '💖', options: ['💖', '🌙', '⭐'] },
    { seq: ['🍎', '🍌', '🍎', '🍌', '🍎'], answer: '🍌', options: ['🍌', '🍇', '🍎'] },
    { seq: ['🚗', '✈️', '🚗', '✈️', '🚗'], answer: '✈️', options: ['✈️', '⛵', '🚂'] },
  ];
  const [patRoundIdx, setPatRoundIdx] = useState(0);
  const [patFeedback, setPatFeedback] = useState<string | null>(null);
  const [wrongPatOption, setWrongPatOption] = useState<string | null>(null);

  const handlePatternChoice = (opt: string) => {
    const currentPat = PATTERNS[patRoundIdx];
    if (opt === currentPat.answer) {
      // CORRECT!
      sounds.playFanfare();
      onStarEarned(3);
      setWrongPatOption(null);
      setPatFeedback('Super pattern master!');
      speakText('Super! You solved the pattern!');

      setTimeout(() => {
        setPatRoundIdx((patRoundIdx + 1) % PATTERNS.length);
        setPatFeedback(null);
      }, 1600);
    } else {
      // WRONG! DO NOT ADVANCE!
      sounds.playBoing();
      setWrongPatOption(opt);
      speakText('Oops, that does not match the pattern! Try another shape!');
      setTimeout(() => setWrongPatOption(null), 1200);
    }
  };

  // 8. HEALTHY HABITS QUIZ (100% FIXED LOGIC WITH BOTH HEALTHY & UNHEALTHY HABITS)
  interface HabitItem {
    id: string;
    habit: string;
    isHealthy: boolean;
    icon: string;
    explanation: string;
  }
  const HABITS_ITEMS: HabitItem[] = [
    {
      id: '1',
      habit: 'Brushing teeth twice every day',
      isHealthy: true,
      icon: '🪥',
      explanation: 'Brushing teeth keeps your smile clean and healthy!'
    },
    {
      id: '2',
      habit: 'Eating candy picked up from the floor',
      isHealthy: false,
      icon: '🍬',
      explanation: 'Food from the floor has germs and is not healthy to eat!'
    },
    {
      id: '3',
      habit: 'Washing hands with soap before eating',
      isHealthy: true,
      icon: '🧼',
      explanation: 'Washing hands washes away harmful germs!'
    },
    {
      id: '4',
      habit: 'Staying up very late watching screens in bed',
      isHealthy: false,
      icon: '📱',
      explanation: 'Going to sleep late makes you tired! Kids need good rest!'
    },
    {
      id: '5',
      habit: 'Drinking plenty of fresh, clean water',
      isHealthy: true,
      icon: '💧',
      explanation: 'Clean water hydrates your body and brain!'
    },
    {
      id: '6',
      habit: 'Skipping breakfast and not eating anything',
      isHealthy: false,
      icon: '🚫',
      explanation: 'Breakfast gives you energy for learning and play!'
    },
    {
      id: '7',
      habit: 'Eating fresh colorful fruits and vegetables',
      isHealthy: true,
      icon: '🥗',
      explanation: 'Fruits and veggies give you vitamins and minerals!'
    },
    {
      id: '8',
      habit: 'Playing active games outside in fresh air',
      isHealthy: true,
      icon: '🏃',
      explanation: 'Playing outside makes your muscles and heart strong!'
    },
  ];
  const [habitIdx, setHabitIdx] = useState(0);
  const [habitFeedback, setHabitFeedback] = useState<string | null>(null);
  const [wrongHabitChoice, setWrongHabitChoice] = useState<'yes' | 'no' | null>(null);

  const handleHabitChoice = (userChoice: boolean) => {
    const item = HABITS_ITEMS[habitIdx];
    const isCorrect = userChoice === item.isHealthy;

    if (isCorrect) {
      // CORRECT!
      sounds.playFanfare();
      onStarEarned(2);
      setWrongHabitChoice(null);
      const msg = item.isHealthy
        ? `Yes! ${item.explanation}`
        : `Smart! That is unhealthy, so we avoid it! ${item.explanation}`;
      setHabitFeedback(msg);
      speakText(msg);

      setTimeout(() => {
        setHabitIdx((habitIdx + 1) % HABITS_ITEMS.length);
        setHabitFeedback(null);
      }, 2200);
    } else {
      // WRONG! DO NOT ADVANCE!
      sounds.playBoing();
      setWrongHabitChoice(userChoice ? 'yes' : 'no');
      const errorMsg = item.isHealthy
        ? `Oops! Actually, "${item.habit}" IS healthy for you! Try again!`
        : `Oops! "${item.habit}" is NOT healthy for you! Try again!`;
      setHabitFeedback(errorMsg);
      speakText(errorMsg);

      setTimeout(() => {
        setWrongHabitChoice(null);
      }, 1500);
    }
  };

  useEffect(() => {
    if (activeGame === 'balloon') startBalloons();
    if (activeGame === 'counting') startCountingRound();
    if (activeGame === 'math') startMathRound();
  }, [activeGame]);

  const formatBoostTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 w-full ui-8d-canvas p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none gap-3">
      {/* Ultra-HD Pro Max Arcade Hero Banner + 2x Star Booster */}
      <div className="w-full max-w-6xl mx-auto">
        <GameHeroBanner
          compact
          imageSrc={arcadeHeroPromax}
          imageAlt="Kids Studio 3D Cartoon Toy Arcade"
          kicker="FUN & BRAIN ARCADE"
          title="Kids Arcade World"
          subtitle="12 playable learning games with high scores, combos & star rewards!"
          voiceGuide="Welcome to Kids Arcade World! Pick any of our 12 fun mini games and win golden stars!"
          borderClassName="border-sky-200"
          bgClassName="bg-gradient-to-br from-sky-200 to-indigo-100"
          rightSlot={
            (adsEnabled || boostRemainingSec > 0) ? (
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  if (adsEnabled) setIsBoostModalOpen(true);
                }}
                className={`min-h-[44px] px-3 py-1.5 rounded-[16px] border flex items-center gap-2 cursor-pointer shrink-0 shadow-md ${
                  boostRemainingSec > 0
                    ? 'bg-gradient-to-r from-[#9274E8] to-[#4C91E8] text-white border-white/70 ks-boost-glow'
                    : 'bg-white/95 hover:bg-white text-[#263650] border-[#F4C86A] border-b-[3px] border-b-[#DDA027]'
                }`}
              >
                <img
                  src={dailyBoostChestImg}
                  alt="Star Booster Chest"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-[9px] object-cover shrink-0 border border-white/70"
                />
                <div className="text-left leading-tight">
                  <span className="block text-[11px] font-extrabold whitespace-nowrap">
                    {boostRemainingSec > 0 ? '2× Stars!' : '2× Boost'}
                  </span>
                  <span className={`block text-[10px] font-bold tabular-nums whitespace-nowrap ${boostRemainingSec > 0 ? 'text-white/90' : 'text-[#77859A]'}`}>
                    {boostRemainingSec > 0 ? `${formatBoostTimer(boostRemainingSec)}` : '+30 ★ Ad'}
                  </span>
                </div>
              </button>
            ) : undefined
          }
        />
      </div>

      {/* All 12 Mini-Games Always Visible Together in a Symmetrical Grid */}
      <div
        role="tablist"
        aria-label="Mini Games"
        className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 max-w-6xl w-full mx-auto"
      >
        {MINI_GAME_ORDER.map((id) => {
          const tab = MINI_GAME_LABELS[id];
          const isActive = activeGame === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                sounds.playTap();
                setActiveGame(id);
              }}
              className={`ui-option-tile min-h-[58px] px-2 py-2 rounded-[18px] font-extrabold text-[11px] flex flex-col items-center justify-center gap-0.5 cursor-pointer border border-b-[3px] ${
                isActive
                  ? 'ui-option-tile-active bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white border-[#3A7FD6] border-b-[#2B64B0]'
                  : 'bg-white text-[#263650] border-[#DCE6F7] border-b-[#C4D5F0] hover:bg-[#DCEEFF]/45'
              }`}
            >
              <span className="ui-option-icon text-lg leading-none" aria-hidden="true">{tab.emoji}</span>
              <span className="leading-tight whitespace-nowrap truncate max-w-full">{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Dedicated Mini-Game Cycling Navigation Bar */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between gap-2 bg-white/95 p-2 rounded-[22px] border border-[#DCE6F7] shadow-xs">
        <button
          type="button"
          onClick={() => {
            const idx = MINI_GAME_ORDER.indexOf(activeGame);
            const prev = MINI_GAME_ORDER[idx > 0 ? idx - 1 : MINI_GAME_ORDER.length - 1];
            sounds.playTap();
            setActiveGame(prev);
          }}
          className="cartoon-btn-3d min-h-[44px] flex items-center gap-1 px-3.5 py-2 rounded-[14px] bg-[#F5F8FF] hover:bg-[#DCEEFF] text-[#263650] text-xs font-extrabold border border-[#DCE6F7] cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Game</span>
        </button>

        <span className="text-xs sm:text-sm font-extrabold text-[#263650] truncate px-1">
          {MINI_GAME_LABELS[activeGame].full}
        </span>

        <button
          type="button"
          onClick={() => {
            const idx = MINI_GAME_ORDER.indexOf(activeGame);
            const next = MINI_GAME_ORDER[(idx + 1) % MINI_GAME_ORDER.length];
            sounds.playTap();
            setActiveGame(next);
          }}
          className="cartoon-btn-3d min-h-[44px] flex items-center gap-1 px-3.5 py-2 rounded-[14px] bg-gradient-to-b from-[#9274E8] to-[#7B5CD6] text-white text-xs font-extrabold border border-[#7B5CD6] border-b-[3px] border-b-[#5A3FB5] cursor-pointer whitespace-nowrap"
        >
          <span>Next Game</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {(onOpenBalloonCounting || onOpenVoiceAnimalGuess || onOpenVoiceStudio) && (
        <div className="w-full max-w-5xl mx-auto mb-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {onOpenBalloonCounting && (
            <button
              onClick={() => {
                sounds.playBalloonPopCartoon(1);
                onOpenBalloonCounting();
              }}
              className="p-2 px-3 rounded-2xl bg-gradient-to-r from-sky-100 via-cyan-100 to-indigo-100 border-2 border-sky-300 shadow-xs flex items-center justify-between gap-2 cursor-pointer hover:border-sky-400 transition-all"
            >
              <div className="flex items-center gap-2 text-left min-w-0">
                <span className="text-xl shrink-0">🎈</span>
                <div className="min-w-0">
                  <span className="text-xs font-black text-sky-950 block truncate">
                    Balloon &amp; Bubble Count
                  </span>
                  <span className="text-[10px] font-bold text-sky-700 block truncate">
                    Bouncy physics &amp; stars
                  </span>
                </div>
              </div>
              <span className="px-2 py-1 rounded-xl bg-sky-600 text-white text-[11px] font-black shrink-0 shadow-xs whitespace-nowrap">
                Play ▶
              </span>
            </button>
          )}

          {onOpenVoiceAnimalGuess && (
            <button
              onClick={() => {
                sounds.playPop();
                onOpenVoiceAnimalGuess();
              }}
              className="p-2 px-3 rounded-2xl bg-gradient-to-r from-amber-100 via-orange-100 to-yellow-100 border-2 border-amber-300 shadow-xs flex items-center justify-between gap-2 cursor-pointer hover:border-amber-400 transition-all"
            >
              <div className="flex items-center gap-2 text-left min-w-0">
                <span className="text-xl shrink-0">🦁</span>
                <div className="min-w-0">
                  <span className="text-xs font-black text-amber-950 block truncate">
                    Voice Animal Guess
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 block truncate">
                    Roar, moo &amp; funny voices
                  </span>
                </div>
              </div>
              <span className="px-2 py-1 rounded-xl bg-amber-600 text-white text-[11px] font-black shrink-0 shadow-xs whitespace-nowrap">
                Mic ▶
              </span>
            </button>
          )}

          {onOpenVoiceStudio && (
            <button
              onClick={() => {
                sounds.playPop();
                onOpenVoiceStudio();
              }}
              className="p-2 px-3 rounded-2xl bg-gradient-to-r from-violet-100 via-purple-100 to-fuchsia-100 border-2 border-purple-300 shadow-xs flex items-center justify-between gap-2 cursor-pointer hover:border-purple-400 transition-all"
            >
              <div className="flex items-center gap-2 text-left min-w-0">
                <span className="text-xl shrink-0">🎙️</span>
                <div className="min-w-0">
                  <span className="text-xs font-black text-purple-950 block truncate">
                    Voice Studio
                  </span>
                  <span className="text-[10px] font-bold text-purple-800 block truncate">
                    Record stories &amp; songs
                  </span>
                </div>
              </div>
              <span className="px-2 py-1 rounded-xl bg-purple-600 text-white text-[11px] font-black shrink-0 shadow-xs whitespace-nowrap">
                Rec ▶
              </span>
            </button>
          )}
        </div>
      )}

      {/* Main Game Stage Card */}
      <div className="flex-1 max-w-3xl w-full mx-auto flex flex-col justify-center my-1.5">
        {/* 0. STAR CATCHER ARCADE */}
        {activeGame === 'starcatcher' && (
          <StarCatcherGame onStarEarned={onStarEarned} />
        )}

        {/* 0B. SHAPE FLASH RUSH */}
        {activeGame === 'shaperush' && (
          <ShapeFlashRushGame onStarEarned={onStarEarned} />
        )}

        {/* 0C. COLOR BUBBLE CATCH (NEW) */}
        {activeGame === 'colorcatch' && (
          <ColorBubbleCatchGame onStarEarned={onStarEarned} />
        )}

        {/* 0D. NUMBER HOP RACE (NEW) */}
        {activeGame === 'numberhop' && (
          <NumberHopRaceGame onStarEarned={onStarEarned} />
        )}

        {/* 1. BALLOON POP */}
        {activeGame === 'balloon' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-rose-300 shadow-xl flex flex-col items-center text-center space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between w-full gap-1.5">
              <span className="font-black text-xs text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                Popped: {poppedCount} / 8 🎈
              </span>
              <div className="flex items-center gap-1.5">
                {onOpenBalloonCounting && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      onOpenBalloonCounting();
                    }}
                    className="cartoon-btn-3d px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 text-white cursor-pointer text-[11px] font-black border-b-2 border-indigo-700"
                  >
                    🫧 Bubble Mode
                  </button>
                )}
                <button
                  onClick={startBalloons}
                  className="cartoon-btn-3d p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer flex items-center gap-1 text-xs font-bold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart</span>
                </button>
              </div>
            </div>

            <div className="w-full h-68 sm:h-72 bg-gradient-to-b from-sky-200/80 via-sky-50 to-amber-50 rounded-2xl relative overflow-hidden border-2 border-sky-200 shadow-inner">
              {balloons.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => !b.popped && popBalloon(b)}
                  style={{
                    left: `${b.x}%`,
                    top: `${b.y}%`,
                    background: `radial-gradient(circle at 30% 25%, #ffffffaa, ${b.color})`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-16 rounded-[50%_50%_46%_46%] border-2 border-white/80 flex items-center justify-center text-white font-black text-lg shadow-lg cursor-pointer transition-transform ${
                    b.popped ? 'scale-150 opacity-0 pointer-events-none duration-200' : 'hover:scale-110 active:scale-90'
                  }`}
                >
                  <div className="w-2.5 h-4 rounded-full bg-white/45 absolute top-2 left-2 rotate-[-20deg]" />
                  <span className="drop-shadow-xs">{b.char}</span>
                  <div className="absolute -bottom-3 w-0.5 h-4 bg-slate-400/80" />
                </button>
              ))}

              {/* Pop Particle Splash Bursts */}
              {balloonBursts.map((burst) => (
                <div
                  key={burst.id}
                  style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
                >
                  <div className="px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 text-[11px] font-black border border-white shadow-md animate-bounce whitespace-nowrap">
                    {burst.countNum}! +1 ⭐
                  </div>
                  {Array.from({ length: 8 }, (_, idx) => {
                    const rad = (idx / 8) * Math.PI * 2;
                    return (
                      <span
                        key={idx}
                        style={{
                          transform: `translate(${Math.cos(rad) * 28}px, ${Math.sin(rad) * 28}px)`,
                          backgroundColor: burst.color,
                        }}
                        className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full border border-white animate-ping"
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 font-bold">Tap &amp; count each floating balloon from 1 to 8! 🎈</p>
          </div>
        )}

        {/* 2. CONNECT THE DOTS */}
        {activeGame === 'dots' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-amber-300 shadow-xl flex flex-col items-center text-center space-y-2">
            <h3 className="font-black text-base text-slate-800">
              Connect Dots 1 to 10 in Order! ✨
            </h3>
            <div className="relative w-64 h-64 bg-amber-50 rounded-2xl border-2 border-amber-200 overflow-hidden shadow-inner">
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {dotsConnected.map((dotNum, i) => {
                  if (i === 0) return null;
                  const p1 = STAR_DOTS.find(d => d.num === dotsConnected[i - 1])!;
                  const p2 = STAR_DOTS.find(d => d.num === dotNum)!;
                  return (
                    <line
                      key={i}
                      x1={`${p1.x}%`}
                      y1={`${p1.y}%`}
                      x2={`${p2.x}%`}
                      y2={`${p2.y}%`}
                      stroke="#f59e0b"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
              {STAR_DOTS.map((dot) => {
                const isHit = dotsConnected.includes(dot.num);
                const isNext = dotsConnected.length + 1 === dot.num;
                const isWrong = wrongDot === dot.num;
                return (
                  <button
                    key={dot.num}
                    onClick={() => handleDotClick(dot.num)}
                    style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-black text-xs flex items-center justify-center transition-all cursor-pointer ${
                      isWrong
                        ? 'bg-rose-500 text-white animate-shake ring-4 ring-rose-300'
                        : isHit
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : isNext
                        ? 'bg-amber-400 text-amber-950 scale-125 ring-3 ring-amber-300 animate-pulse'
                        : 'bg-white text-slate-700 border-2 border-slate-300'
                    }`}
                  >
                    {dot.num}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between w-full pt-1">
              <span className="text-xs font-bold text-slate-500">
                {dotsConnected.length < 10
                  ? `Next Dot: ${dotsConnected.length + 1}`
                  : 'Star Complete! ⭐'}
              </span>
              <button
                onClick={() => setDotsConnected([])}
                className="cartoon-btn-3d p-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}

        {/* 3. NUMBER COUNTING */}
        {activeGame === 'counting' && (
          <div className="w-full bg-white rounded-3xl p-5 border-4 border-indigo-300 shadow-xl flex flex-col items-center text-center space-y-3">
            <h3 className="font-black text-lg text-slate-800">
              Count the Apples! 🍎
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-2 p-3 bg-amber-50 rounded-2xl border border-amber-200 min-h-[90px] w-full shadow-inner">
              {Array.from({ length: countTarget }).map((_, i) => (
                <span key={i} className="text-3xl animate-in zoom-in duration-150 drop-shadow-xs">🍎</span>
              ))}
            </div>

            <p className="text-xs font-bold text-slate-500">Tap the matching number button:</p>

            <div className="flex items-center justify-center gap-3 pt-1 w-full">
              {countOptions.map((opt) => {
                const isWrong = wrongCountOpt === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleCountChoice(opt)}
                    className={`cartoon-btn-3d w-14 h-14 rounded-2xl font-black text-2xl shadow-md border-b-4 cursor-pointer transition-all ${
                      isWrong
                        ? 'bg-rose-500 text-white border-rose-700 animate-shake ring-4 ring-rose-200'
                        : 'bg-indigo-500 hover:bg-indigo-600 text-white border-indigo-700'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {countWon && (
              <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 animate-bounce">
                Super Count! Correct! ⭐ +3 Stars
              </span>
            )}
            {wrongCountOpt !== null && (
              <span className="text-xs font-black text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200 animate-shake">
                Not quite! Count each apple again! 🍎
              </span>
            )}
          </div>
        )}

        {/* 4. SIMPLE MATH */}
        {activeGame === 'math' && (
          <div className="w-full bg-white rounded-3xl p-5 border-4 border-sky-300 shadow-xl flex flex-col items-center text-center space-y-3">
            <h3 className="font-black text-lg text-slate-800">
              Solve the Puzzle! ➕➖
            </h3>
            <div className="flex items-center justify-center gap-3 p-3 bg-sky-50 rounded-2xl border-2 border-sky-200 text-3xl font-black text-slate-800 w-full shadow-inner">
              <span className="text-rose-600">{mathA}</span>
              <span className="text-slate-600">{mathOp}</span>
              <span className="text-blue-600">{mathB}</span>
              <span>=</span>
              <span className="w-12 h-12 rounded-xl border-3 border-dashed border-sky-400 bg-white flex items-center justify-center text-indigo-600 shadow-sm">
                ?
              </span>
            </div>

            <p className="text-xs font-bold text-slate-500">Pick the correct answer:</p>

            <div className="flex items-center justify-center gap-3 pt-1 w-full">
              {mathOptions.map((opt) => {
                const isWrong = wrongMathOpt === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleMathChoice(opt)}
                    className={`cartoon-btn-3d w-14 h-14 rounded-2xl font-black text-2xl shadow-md border-b-4 cursor-pointer transition-all ${
                      isWrong
                        ? 'bg-rose-500 text-white border-rose-700 animate-shake ring-4 ring-rose-200'
                        : 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-amber-600'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {mathWon && (
              <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 animate-bounce">
                Math Champion! Great job! ⭐ +3 Stars
              </span>
            )}
            {wrongMathOpt !== null && (
              <span className="text-xs font-black text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200 animate-shake">
                Try again! You can solve it!
              </span>
            )}
          </div>
        )}

        {/* 5. FRUIT & VEGGIE SORTING (COMPLETELY FIXED & EDUCATIONAL) */}
        {activeGame === 'sorting' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-emerald-300 shadow-xl flex flex-col items-center text-center space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Item {currentSortIdx + 1} of {SORT_ITEMS.length}
              </span>
              <span className="text-xs font-bold text-slate-500">
                Sort into Fruit or Veggie
              </span>
            </div>

            <h3 className="font-black text-lg text-slate-800">
              Which Basket Does It Belong To?
            </h3>

            {/* Current Item Display */}
            <div
              className={`w-32 h-32 rounded-3xl bg-amber-50 border-4 border-amber-200 flex flex-col items-center justify-center shadow-inner transition-all ${
                sortWrongBasket ? 'animate-shake border-rose-400 bg-rose-50 ring-4 ring-rose-200' : ''
              } ${sortCelebration ? 'scale-105 border-emerald-400 bg-emerald-50 ring-4 ring-emerald-200' : ''}`}
            >
              <span className="text-5xl drop-shadow-sm">{SORT_ITEMS[currentSortIdx].icon}</span>
              <span className="font-black text-sm text-slate-800 mt-1">
                {SORT_ITEMS[currentSortIdx].name}
              </span>
              {SORT_ITEMS[currentSortIdx].name === 'Tomato' && (
                <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full mt-1">
                  Salad Veggie 🥗
                </span>
              )}
            </div>

            {/* Basket Options: Fruit vs Veggie */}
            <div className="grid grid-cols-2 gap-3 w-full pt-1">
              <button
                onClick={() => handleSortItem('fruit')}
                className={`cartoon-btn-3d p-3.5 rounded-2xl font-black text-sm text-white shadow-md border-b-4 cursor-pointer flex flex-col items-center gap-1 transition-all ${
                  sortWrongBasket === 'fruit'
                    ? 'bg-rose-600 border-rose-800 animate-shake ring-4 ring-rose-300'
                    : 'bg-rose-500 hover:bg-rose-600 border-rose-700'
                }`}
              >
                <span className="text-3xl">🍎</span>
                <span>Fruit Basket</span>
                <span className="text-[10px] opacity-90 font-medium">Sweet Fruits</span>
              </button>

              <button
                onClick={() => handleSortItem('veggie')}
                className={`cartoon-btn-3d p-3.5 rounded-2xl font-black text-sm text-white shadow-md border-b-4 cursor-pointer flex flex-col items-center gap-1 transition-all ${
                  sortWrongBasket === 'veggie'
                    ? 'bg-rose-600 border-rose-800 animate-shake ring-4 ring-rose-300'
                    : 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700'
                }`}
              >
                <span className="text-3xl">🥦</span>
                <span>Veggie Basket</span>
                <span className="text-[10px] opacity-90 font-medium">Veggies & Tomato</span>
              </button>
            </div>

            {/* Feedback / Educational Hint */}
            {sortHint ? (
              <div className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 p-2 rounded-xl w-full animate-shake">
                {sortHint}
              </div>
            ) : sortCelebration ? (
              <div className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-xl w-full animate-bounce">
                ✓ Correct! {SORT_ITEMS[currentSortIdx].name} is a {SORT_ITEMS[currentSortIdx].type}! ⭐ +2 Stars
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-bold">
                Tap the correct basket to sort {SORT_ITEMS[currentSortIdx].name}!
              </p>
            )}
          </div>
        )}

        {/* 6. ODD ONE OUT */}
        {activeGame === 'oddone' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-purple-300 shadow-xl flex flex-col items-center text-center space-y-3">
            <h3 className="font-black text-base sm:text-lg text-slate-800">
              Which One Does Not Belong? 🔍
            </h3>
            <p className="text-xs font-bold text-slate-500">Tap the odd one out:</p>

            <div className="grid grid-cols-2 gap-2.5 w-full">
              {ODD_ROUNDS[oddRoundIdx].items.map((item, idx) => {
                const isWrong = wrongOddIdx === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => handleOddChoice(idx)}
                    className={`cartoon-btn-3d p-3.5 rounded-2xl border-2 font-black text-sm cursor-pointer transition-all ${
                      isWrong
                        ? 'bg-rose-100 border-rose-500 text-rose-700 animate-shake ring-2 ring-rose-300'
                        : 'bg-slate-50 hover:bg-purple-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {oddFeedback && (
              <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl w-full animate-bounce">
                🎉 {oddFeedback} ⭐ +3 Stars!
              </div>
            )}
            {wrongOddIdx !== null && (
              <div className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 p-2 rounded-xl w-full animate-shake">
                Not this one! That belongs in the group! Look closely!
              </div>
            )}
          </div>
        )}

        {/* 7. PATTERNS */}
        {activeGame === 'pattern' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-pink-300 shadow-xl flex flex-col items-center text-center space-y-3">
            <h3 className="font-black text-base sm:text-lg text-slate-800">
              What Comes Next in the Pattern? 🧩
            </h3>
            <div className="flex items-center justify-center gap-2 p-3 bg-amber-50 rounded-2xl border-2 border-amber-200 text-2xl w-full shadow-inner">
              {PATTERNS[patRoundIdx].seq.map((s, i) => (
                <span key={i} className="drop-shadow-xs">{s}</span>
              ))}
              <span className="w-10 h-10 rounded-xl border-3 border-dashed border-pink-400 bg-white flex items-center justify-center text-sm font-black text-pink-500 shadow-xs">
                ?
              </span>
            </div>

            <p className="text-xs font-bold text-slate-500">Pick the shape that completes the pattern:</p>

            <div className="flex items-center justify-center gap-3 pt-1 w-full">
              {PATTERNS[patRoundIdx].options.map((opt) => {
                const isWrong = wrongPatOption === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handlePatternChoice(opt)}
                    className={`cartoon-btn-3d w-14 h-14 rounded-2xl text-2xl flex items-center justify-center shadow-md border-b-4 cursor-pointer transition-all ${
                      isWrong
                        ? 'bg-rose-500 text-white border-rose-700 animate-shake ring-4 ring-rose-200'
                        : 'bg-purple-500 hover:bg-purple-600 text-white border-purple-700'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {patFeedback && (
              <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 animate-bounce">
                Pattern Master! Correct! ⭐ +3 Stars
              </span>
            )}
            {wrongPatOption !== null && (
              <span className="text-xs font-black text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200 animate-shake">
                Doesn't match the pattern! Try another shape!
              </span>
            )}
          </div>
        )}

        {/* 8. HEALTHY HABITS (COMPLETELY FIXED & EDUCATIONAL) */}
        {activeGame === 'habits' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-teal-300 shadow-xl flex flex-col items-center text-center space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-black text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                Habit {habitIdx + 1} of {HABITS_ITEMS.length}
              </span>
              <span className="text-xs font-bold text-slate-500">
                Health & Wellness
              </span>
            </div>

            <h3 className="font-black text-base sm:text-lg text-slate-800">
              Is this a Healthy Habit? 🧼💧
            </h3>

            {/* Icon Display */}
            <div className="w-24 h-24 rounded-3xl bg-teal-50 border-4 border-teal-200 flex flex-col items-center justify-center shadow-inner">
              <span className="text-5xl drop-shadow-sm">{HABITS_ITEMS[habitIdx].icon}</span>
            </div>

            {/* Habit Statement */}
            <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 w-full">
              <p className="text-sm font-black text-slate-800">
                "{HABITS_ITEMS[habitIdx].habit}"
              </p>
            </div>

            {/* Action Buttons: Yes Healthy vs Not Healthy */}
            <div className="grid grid-cols-2 gap-3 w-full pt-1">
              <button
                onClick={() => handleHabitChoice(true)}
                className={`cartoon-btn-3d py-3 rounded-2xl font-black text-xs sm:text-sm shadow-md border-b-4 cursor-pointer transition-all ${
                  wrongHabitChoice === 'yes'
                    ? 'bg-rose-500 border-rose-700 text-white animate-shake ring-4 ring-rose-200'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
                }`}
              >
                Yes, Healthy! 👍
              </button>

              <button
                onClick={() => handleHabitChoice(false)}
                className={`cartoon-btn-3d py-3 rounded-2xl font-black text-xs sm:text-sm shadow-md border-b-4 cursor-pointer transition-all ${
                  wrongHabitChoice === 'no'
                    ? 'bg-rose-500 border-rose-700 text-white animate-shake ring-4 ring-rose-200'
                    : 'bg-rose-500 hover:bg-rose-600 text-white border-rose-700'
                }`}
              >
                Not Healthy 👎
              </button>
            </div>

            {/* Educational Feedback */}
            {habitFeedback && (
              <div
                className={`text-xs font-bold p-2.5 rounded-xl border w-full ${
                  wrongHabitChoice
                    ? 'bg-rose-50 border-rose-200 text-rose-700 animate-shake'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800 animate-bounce'
                }`}
              >
                {habitFeedback}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Prev / Next Mini-Game Bar */}
      <div className="w-full max-w-5xl mx-auto mt-1 bg-white/95 p-2 rounded-[22px] border border-[#DCE6F7] shadow-sm flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            const idx = MINI_GAME_ORDER.indexOf(activeGame);
            const prev = MINI_GAME_ORDER[idx > 0 ? idx - 1 : MINI_GAME_ORDER.length - 1];
            sounds.playTap();
            setActiveGame(prev);
          }}
          className="cartoon-btn-3d min-h-[48px] flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-[16px] bg-[#F5F8FF] hover:bg-[#DCEEFF] text-[#263650] text-xs font-extrabold border border-[#DCE6F7] cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Game</span>
        </button>

        <span className="text-xs font-extrabold text-[#263650] px-2 truncate whitespace-nowrap tabular-nums">
          {MINI_GAME_ORDER.indexOf(activeGame) + 1} / {MINI_GAME_ORDER.length}
        </span>

        <button
          type="button"
          onClick={() => {
            const idx = MINI_GAME_ORDER.indexOf(activeGame);
            const next = MINI_GAME_ORDER[(idx + 1) % MINI_GAME_ORDER.length];
            sounds.playTap();
            setActiveGame(next);
          }}
          className="cartoon-btn-3d min-h-[48px] flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-[16px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white text-xs font-extrabold border-b-[3px] border-b-[#2B64B0] cursor-pointer whitespace-nowrap"
        >
          <span>Next Game</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* COPPA-Safe Family Native & Banner Ads */}
      <NativeAdCard className="mt-1" />
      <AdMobBanner className="mt-1" />

      {/* 2x Star Booster Rewarded Clip Modal */}
      <RewardedAdModal
        isOpen={isBoostModalOpen}
        onClose={() => setIsBoostModalOpen(false)}
        onRewardEarned={(stars) => {
          onStarEarned(stars);
          speakText(`Yay! You unlocked 2x stars for 10 minutes and ${stars} bonus stars!`);
        }}
        rewardTitle="30 Stars + 10m 2× Booster"
        rewardStars={30}
        boostMinutes={10}
      />
    </div>
  );
};
