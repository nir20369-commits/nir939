import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Lightbulb, ArrowRight, RotateCcw, Trophy, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { AgeGroup } from '../types';
import { sounds, speakText } from '../services/soundEffects';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { recordMissionProgress } from '../services/storage';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { SoundWaveVisualizer } from '../components/SoundWaveVisualizer';
import { CartoonAnimalArt, CartoonAnimalId } from '../components/CartoonAnimalArt';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import { SoundPreviewModal, SoundPreviewItem } from '../components/SoundPreviewModal';
import animalSoundQuizHero from '../assets/images/live_animal_jungle_stage_8d_1798358837368.jpg';

interface AnimalSoundQuizScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
  ageGroup?: AgeGroup;
}

interface AnimalQuizEntry {
  id: CartoonAnimalId;
  name: string;
  hindiName: string;
  soundWord: string;
  hinglishHint: string;
  funFact: string;
  cardBg: string;
  borderAccent: string;
  easyTier: boolean;
}

const ANIMAL_BANK: AnimalQuizEntry[] = [
  {
    id: 'lion',
    name: 'Lion',
    hindiName: 'Sher',
    soundWord: 'ROAR!',
    hinglishHint: 'Jungle ka raja! Bahut tez garajta hai!',
    funFact: 'Lion is the king of the jungle with a mighty golden mane!',
    cardBg: 'from-amber-50 to-orange-100/90',
    borderAccent: 'border-amber-300 border-b-amber-500 hover:border-amber-400',
    easyTier: true,
  },
  {
    id: 'dog',
    name: 'Puppy',
    hindiName: 'Kutta',
    soundWord: 'WOOF! WOOF!',
    hinglishHint: 'Pyaara dost jo bhaukta hai aur poonch hilata hai!',
    funFact: 'Puppies love playing fetch and wagging their tails!',
    cardBg: 'from-sky-50 to-blue-100/90',
    borderAccent: 'border-sky-300 border-b-sky-500 hover:border-sky-400',
    easyTier: true,
  },
  {
    id: 'cat',
    name: 'Kitty Cat',
    hindiName: 'Billi',
    soundWord: 'MEOW!',
    hinglishHint: 'Doodh pasand hai aur Meow Meow karti hai!',
    funFact: 'Kittens purr softly when they feel cozy and happy!',
    cardBg: 'from-rose-50 to-pink-100/90',
    borderAccent: 'border-rose-300 border-b-rose-500 hover:border-rose-400',
    easyTier: true,
  },
  {
    id: 'duck',
    name: 'Duck',
    hindiName: 'Batakh',
    soundWord: 'QUACK! QUACK!',
    hinglishHint: 'Paani mein tairti hai aur Quack bolti hai!',
    funFact: 'Ducks have waterproof feathers that keep them dry in ponds!',
    cardBg: 'from-yellow-50 to-amber-100/90',
    borderAccent: 'border-yellow-300 border-b-yellow-500 hover:border-yellow-400',
    easyTier: true,
  },
  {
    id: 'frog',
    name: 'Frog',
    hindiName: 'Mendhak',
    soundWord: 'RIBBIT! RIBBIT!',
    hinglishHint: 'Hara rang ka hai aur ooncha koodta hai!',
    funFact: 'Frogs can leap twenty times farther than their own body length!',
    cardBg: 'from-emerald-50 to-green-100/90',
    borderAccent: 'border-emerald-300 border-b-emerald-500 hover:border-emerald-400',
    easyTier: true,
  },
  {
    id: 'cow',
    name: 'Cow',
    hindiName: 'Gaay',
    soundWord: 'MOOO!',
    hinglishHint: 'Meetha doodh deti hai aur Mooo karti hai!',
    funFact: 'Cows munch fresh green grass on sunny farms!',
    cardBg: 'from-teal-50 to-emerald-100/90',
    borderAccent: 'border-teal-300 border-b-teal-500 hover:border-teal-400',
    easyTier: true,
  },
  {
    id: 'elephant',
    name: 'Elephant',
    hindiName: 'Haathi',
    soundWord: 'TRUMPET!',
    hinglishHint: 'Badi soond aur bade kaan wala haathi!',
    funFact: 'Elephants use their long trunks to drink water and say hello!',
    cardBg: 'from-indigo-50 to-sky-100/90',
    borderAccent: 'border-indigo-300 border-b-indigo-500 hover:border-indigo-400',
    easyTier: true,
  },
  {
    id: 'bird',
    name: 'Songbird',
    hindiName: 'Chidiya',
    soundWord: 'CHIRP! TWEET!',
    hinglishHint: 'Subah-subah ped par meetha gaana gaati hai!',
    funFact: 'Songbirds sing happy melodies every sunny morning!',
    cardBg: 'from-cyan-50 to-sky-100/90',
    borderAccent: 'border-cyan-300 border-b-cyan-500 hover:border-cyan-400',
    easyTier: true,
  },
  {
    id: 'sheep',
    name: 'Sheep',
    hindiName: 'Bhed',
    soundWord: 'BAAA!',
    hinglishHint: 'Rui jaisi mulayam oon aur Baaa awaaz!',
    funFact: 'Sheep have soft, fluffy wool that keeps them warm!',
    cardBg: 'from-slate-50 to-amber-50/90',
    borderAccent: 'border-amber-200 border-b-amber-400 hover:border-amber-400',
    easyTier: false,
  },
  {
    id: 'rooster',
    name: 'Rooster',
    hindiName: 'Murga',
    soundWord: 'COCK-A-DOODLE-DOO!',
    hinglishHint: 'Subah sabko Kukdu-Koo bolke jagata hai!',
    funFact: 'Roosters crow loudly as soon as the sun rises!',
    cardBg: 'from-red-50 to-orange-100/90',
    borderAccent: 'border-red-300 border-b-red-500 hover:border-red-400',
    easyTier: false,
  },
  {
    id: 'owl',
    name: 'Owl',
    hindiName: 'Ullu',
    soundWord: 'HOO! HOOO!',
    hinglishHint: 'Raat ko jaagta hai aur Hooo Hooo bolta hai!',
    funFact: 'Owls have huge eyes that help them see clearly at night!',
    cardBg: 'from-purple-50 to-violet-100/90',
    borderAccent: 'border-purple-300 border-b-purple-500 hover:border-purple-400',
    easyTier: false,
  },
  {
    id: 'pig',
    name: 'Piggy',
    hindiName: 'Suar',
    soundWord: 'OINK! OINK!',
    hinglishHint: 'Gulabi naak aur Oink Oink awaaz!',
    funFact: 'Pigs are super smart and love cooling off in mud puddles!',
    cardBg: 'from-pink-50 to-fuchsia-100/90',
    borderAccent: 'border-pink-300 border-b-pink-500 hover:border-pink-400',
    easyTier: false,
  },
  {
    id: 'horse',
    name: 'Horse',
    hindiName: 'Ghoda',
    soundWord: 'NEIGH!',
    hinglishHint: 'Bahut tez daudta hai aur Hinhinaata hai!',
    funFact: 'Horses can gallop faster than almost any farm animal!',
    cardBg: 'from-orange-50 to-amber-100/90',
    borderAccent: 'border-orange-300 border-b-orange-500 hover:border-orange-400',
    easyTier: false,
  },
  {
    id: 'monkey',
    name: 'Monkey',
    hindiName: 'Bandar',
    soundWord: 'OOH! AAH!',
    hinglishHint: 'Ped par koodta hai aur kela khaata hai!',
    funFact: 'Monkeys swing from tree branches using their hands and tails!',
    cardBg: 'from-amber-50 to-lime-100/90',
    borderAccent: 'border-lime-300 border-b-lime-500 hover:border-lime-400',
    easyTier: false,
  },
];

const TOTAL_ROUNDS = 8;

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface QuizRound {
  target: AnimalQuizEntry;
  options: AnimalQuizEntry[];
}

function buildQuizDeck(choiceCount: 3 | 4): QuizRound[] {
  const pool = choiceCount === 3 ? ANIMAL_BANK.filter((a) => a.easyTier) : ANIMAL_BANK;
  const targets = shuffleArray(pool).slice(0, TOTAL_ROUNDS);
  return targets.map((target) => {
    const distractors = shuffleArray(ANIMAL_BANK.filter((a) => a.id !== target.id)).slice(
      0,
      choiceCount - 1
    );
    return {
      target,
      options: shuffleArray([target, ...distractors]),
    };
  });
}

export const AnimalSoundQuizScreen: React.FC<AnimalSoundQuizScreenProps> = ({
  onStarEarned,
  ageGroup = 'preschool',
}) => {
  const [difficultyMode, setDifficultyMode] = useState<'auto' | 3 | 4>('auto');
  const [choiceCount, setChoiceCount] = useState<3 | 4>(ageGroup === 'toddler' ? 3 : 4);
  const [deck, setDeck] = useState<QuizRound[]>(() => buildQuizDeck(ageGroup === 'toddler' ? 3 : 4));
  const [roundIdx, setRoundIdx] = useState(0);
  const [wrongIds, setWrongIds] = useState<CartoonAnimalId[]>([]);
  const [hintEliminatedIds, setHintEliminatedIds] = useState<CartoonAnimalId[]>([]);
  const [solved, setSolved] = useState(false);
  const [isPlayingWave, setIsPlayingWave] = useState(false);
  const [scoreStars, setScoreStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('🔊 Listen & tap!');
  const [lastWrongAnimal, setLastWrongAnimal] = useState<AnimalQuizEntry | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [isSoundPreviewOpen, setIsSoundPreviewOpen] = useState(false);

  const waveTimerRef = useRef<number | null>(null);

  const animalPreviewItems = useMemo<SoundPreviewItem[]>(() => {
    const emojiMap: Record<CartoonAnimalId, string> = {
      lion: '🦁',
      dog: '🐶',
      cat: '🐱',
      duck: '🦆',
      frog: '🐸',
      cow: '🐮',
      elephant: '🐘',
      bird: '🐦',
      sheep: '🐑',
      rooster: '🐓',
      owl: '🦉',
      pig: '🐷',
      horse: '🐴',
      monkey: '🐵',
    };
    const gradientMap: Record<CartoonAnimalId, string> = {
      lion: 'from-amber-500 via-orange-500 to-amber-600',
      dog: 'from-sky-500 via-blue-500 to-indigo-500',
      cat: 'from-rose-500 via-pink-500 to-fuchsia-500',
      duck: 'from-amber-500 via-yellow-500 to-orange-500',
      frog: 'from-emerald-500 via-green-500 to-teal-600',
      cow: 'from-teal-500 via-emerald-500 to-cyan-600',
      elephant: 'from-indigo-500 via-sky-500 to-blue-600',
      bird: 'from-cyan-500 via-sky-500 to-blue-500',
      sheep: 'from-amber-500 via-orange-400 to-amber-600',
      rooster: 'from-red-500 via-orange-500 to-rose-600',
      owl: 'from-purple-600 via-violet-500 to-indigo-600',
      pig: 'from-pink-500 via-fuchsia-500 to-rose-500',
      horse: 'from-orange-500 via-amber-600 to-orange-700',
      monkey: 'from-lime-600 via-emerald-500 to-amber-600',
    };
    return ANIMAL_BANK.map((a) => ({
      id: a.id,
      title: a.name,
      subtitle: a.hindiName,
      categoryLabel: 'Real Animal Sound',
      emoji: emojiMap[a.id] ?? '🐾',
      soundWord: a.soundWord,
      funFact: a.funFact,
      gradient: gradientMap[a.id] ?? 'from-indigo-500 via-purple-500 to-pink-500',
      playSound: () => {
        sounds.playAnimalSynth(a.id);
      },
      speechText: `${a.name}, also called ${a.hindiName}. ${a.funFact}`,
    }));
  }, []);

  const currentRound = deck[roundIdx] || deck[0];

  const playTargetAnimalSound = useCallback((animalId: CartoonAnimalId) => {
    if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    setIsPlayingWave(true);
    sounds.playAnimalSynth(animalId);
    waveTimerRef.current = window.setTimeout(() => {
      setIsPlayingWave(false);
    }, 1500);
  }, []);

  useEffect(() => {
    sounds.preloadRealSounds('animals');
    return () => {
      sounds.stopActiveRealSound();
    };
  }, []);

  // Auto-play the sound each time a new round begins
  useEffect(() => {
    if (quizFinished || !currentRound) return;
    const timer = window.setTimeout(() => {
      playTargetAnimalSound(currentRound.target.id);
    }, 450);
    return () => {
      window.clearTimeout(timer);
    };
  }, [roundIdx, quizFinished, currentRound, playTargetAnimalSound]);

  useEffect(() => {
    return () => {
      if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    };
  }, []);

  const startFreshGame = (nextMode: 'auto' | 3 | 4 = difficultyMode, isReplay = false) => {
    sounds.playPop();
    setDifficultyMode(nextMode);
    const nextCount: 3 | 4 = nextMode === 'auto' ? (ageGroup === 'toddler' ? 3 : 4) : nextMode;
    setChoiceCount(nextCount);
    setDeck(buildQuizDeck(nextCount));
    setRoundIdx(0);
    setWrongIds([]);
    setHintEliminatedIds([]);
    setSolved(false);
    setScoreStars(0);
    setStreak(0);
    setBestStreak(0);
    setFirstTryCount(0);
    setHintShown(false);
    setLastWrongAnimal(null);
    setQuizFinished(false);
    if (isReplay) {
      setReplayCount((c) => c + 1);
      onStarEarned(5);
      speakText('Wah! Dobara khelne ka +5 bonus stars! Suno aur pehchano!');
      setFeedbackMsg('🎁 +5 Replay Bonus! Suno aur tap karo!');
    } else {
      setFeedbackMsg('🔊 Suno aur tap karo!');
    }
  };

  const revealCheerfulHint = () => {
    if (solved || quizFinished) return;
    sounds.playCartoonChime();
    setHintShown(true);
    speakText(currentRound.target.hinglishHint);
    const wrongPool = currentRound.options
      .filter((a) => a.id !== currentRound.target.id && !hintEliminatedIds.includes(a.id))
      .map((a) => a.id);
    if (wrongPool.length > 0) {
      setHintEliminatedIds((prev) => [...prev, wrongPool[0]]);
    }
  };

  const handleSelectOption = (
    animal: AnimalQuizEntry,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (solved || quizFinished || hintEliminatedIds.includes(animal.id)) return;

    if (animal.id === currentRound.target.id) {
      const isFirstTry = wrongIds.length === 0;
      const earned = isFirstTry ? 5 : 3;
      const nextStreak = isFirstTry ? streak + 1 : 0;

      // Adaptive difficulty: step up from 3->4 after 3 consecutive first-try streaks
      if (difficultyMode === 'auto' && isFirstTry && nextStreak >= 3 && choiceCount === 3) {
        setChoiceCount(4);
      }

      setSolved(true);
      setLastWrongAnimal(null);
      setScoreStars((prev) => prev + earned);
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      if (isFirstTry) setFirstTryCount((prev) => prev + 1);

      setFeedbackMsg(`✨ ${animal.name}! ${animal.soundWord}`);
      sounds.playFanfare();
      triggerCelebration();
      triggerStarFlight({
        amount: earned,
        sourceElement: e.currentTarget,
        label: `+${earned} ★`,
      });
      onStarEarned(earned);
      recordMissionProgress('games', 1);

      speakText(
        `Sahi jawab! ${animal.name} goes ${animal.soundWord.replace(/!/g, '')}. ${animal.funFact}`
      );
    } else {
      const updatedWrong = wrongIds.includes(animal.id) ? wrongIds : [...wrongIds, animal.id];
      setWrongIds(updatedWrong);
      setLastWrongAnimal(animal);
      setStreak(0);
      sounds.playBoing();

      // Gentle adaptive hint after 1st or 2nd miss
      if (updatedWrong.length >= 1) {
        setHintShown(true);
        setFeedbackMsg(`💡 Ye toh ${animal.name} (${animal.hindiName}) tha!`);
        speakText(`Arre nahi, woh ${animal.name} hai! Hint dekho: ${currentRound.target.hinglishHint}`);
      }
      if (difficultyMode === 'auto' && updatedWrong.length >= 2 && choiceCount === 4) {
        setChoiceCount(3);
      }
    }
  };

  const handleNextRound = () => {
    sounds.playPop();
    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      setQuizFinished(true);
      sounds.playMissionCompleteCheer();
      triggerCelebration();
      speakText(
        `Shabash! Tumne sabhi ${TOTAL_ROUNDS} jaanwaron ki awaaz pehchan li aur ${scoreStars} stars jeete!`
      );
      return;
    }
    setRoundIdx((prev) => prev + 1);
    setWrongIds([]);
    setHintEliminatedIds([]);
    setSolved(false);
    setHintShown(false);
    setLastWrongAnimal(null);
    setFeedbackMsg('🔊 Suno aur tap karo!');
  };

  if (quizFinished) {
    return (
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-6 sm:py-10 flex items-center justify-center select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={BOUNCY_CARD_SPRING}
          className="ui-8d-surface w-full rounded-[32px] p-6 sm:p-8 border-2 border-amber-300 text-center space-y-6"
        >
          <div className="relative w-24 h-24 rounded-3xl overflow-hidden border-4 border-amber-300 mx-auto shadow-lg">
            <img
              src={animalSoundQuizHero}
              alt="Cheerful 3D cartoon jungle animals singing on stage celebrating quiz victory"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-0 right-0 w-8 h-8 rounded-tl-xl bg-amber-400 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-amber-950" />
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Shabash, Animal Sound Star!
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Tumne sabhi {TOTAL_ROUNDS} awaazein pehchan li! {replayCount > 0 ? `Replay #${replayCount}` : 'Dobara khelo +5 ★ Bonus pao!'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
              <div className="text-xs font-bold text-slate-500">Stars Won</div>
              <div className="text-2xl font-black text-amber-700 tabular-nums mt-0.5">
                +{scoreStars} ★
              </div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
              <div className="text-xs font-bold text-slate-500">First Try</div>
              <div className="text-2xl font-black text-emerald-700 tabular-nums mt-0.5">
                {firstTryCount}/{TOTAL_ROUNDS}
              </div>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3">
              <div className="text-xs font-bold text-slate-500">Best Streak</div>
              <div className="text-2xl font-black text-sky-700 tabular-nums mt-0.5">
                {bestStreak} 🔥
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.94, y: 2 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startFreshGame(choiceCount, true)}
              className="cartoon-btn-3d min-h-[48px] px-7 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-base border-2 border-emerald-200 border-b-4 border-b-emerald-800 flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Play Again (+5 ★)</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.94, y: 2 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startFreshGame(choiceCount === 3 ? 4 : 3)}
              className="cartoon-btn-3d min-h-[48px] px-5 py-2.5 rounded-2xl bg-white hover:bg-amber-50 text-slate-800 font-black text-sm border-2 border-amber-300 border-b-4 border-b-amber-500 cursor-pointer whitespace-nowrap"
            >
              Switch to {choiceCount === 3 ? '4 Animals' : '3 Animals (Easy)'}
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-3.5 py-4 sm:px-6 sm:py-6 flex flex-col gap-4 select-none">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={animalSoundQuizHero}
        imageAlt="3D baby lion, elephant, and bunny singing on a live jungle concert stage"
        kicker="LIVE 8D SOUND QUIZ"
        title="Animal Sound Quiz"
        subtitle={`Round ${roundIdx + 1} / ${TOTAL_ROUNDS} · ${scoreStars} stars · Awaaz suno aur sahi dost chuno!`}
        voiceGuide="Animal Sound Quiz mein swagat hai! Awaaz dhyan se suno aur sahi jaanwar par tap karo!"
        borderClassName="border-amber-200"
        bgClassName="bg-gradient-to-br from-amber-100 to-sky-100"
      />

      {/* Top Progress Strip + Segmented Difficulty Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/90 rounded-2xl px-4 py-3 border-2 border-amber-200/80 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
          <span className="font-black text-slate-900">
            Round {roundIdx + 1} / {TOTAL_ROUNDS}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-amber-700 font-black">Earned {scoreStars} ★</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-emerald-700 font-black">Streak {streak}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              setIsSoundPreviewOpen(true);
            }}
            className="min-h-[36px] px-3 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-300 border-b-2 border-b-sky-500 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>Preview Sounds</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => startFreshGame('auto')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-black cursor-pointer whitespace-nowrap transition-colors ${
                difficultyMode === 'auto'
                  ? 'bg-amber-400 text-amber-950 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ✨ Auto
            </button>
            <button
              type="button"
              onClick={() => startFreshGame(3)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-black cursor-pointer whitespace-nowrap transition-colors ${
                difficultyMode === 3
                  ? 'bg-emerald-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🌱 3
            </button>
            <button
              type="button"
              onClick={() => startFreshGame(4)}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-black cursor-pointer whitespace-nowrap transition-colors ${
                difficultyMode === 4
                  ? 'bg-indigo-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🚀 4
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Column Listening Stage & Cartoon Animal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Audio Mystery Stage */}
        <section className="lg:col-span-5 ui-8d-surface rounded-[28px] p-4 sm:p-5 border-2 border-sky-200/90 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Who Says This?
              </h2>
              <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                🔊 Tap &amp; Pick
              </span>
            </div>

            {/* Sound Wave Visualizer Stage */}
            <SoundWaveVisualizer
              isActive={isPlayingWave}
              intensity={isPlayingWave ? 82 : 28}
              colorScheme="amber"
            />

            {/* Main Play Sound Button + Cheerful Hint Button */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-1">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.94, y: 2 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => playTargetAnimalSound(currentRound.target.id)}
                className="sm:col-span-3 cartoon-btn-3d min-h-[54px] px-4 py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-black text-sm sm:text-base border-2 border-amber-200 border-b-4 border-b-amber-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className={`w-5 h-5 shrink-0 ${isPlayingWave ? 'animate-bounce' : ''}`} />
                <span>Play Sound</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.94, y: 2 }}
                animate={wrongIds.length >= 1 && !solved ? { scale: [1, 1.06, 1] } : undefined}
                transition={
                  wrongIds.length >= 1 && !solved
                    ? { repeat: Infinity, duration: 1.05 }
                    : BOUNCY_TAP_SPRING
                }
                onClick={revealCheerfulHint}
                className={`sm:col-span-2 cartoon-btn-3d min-h-[54px] px-4 py-2.5 rounded-2xl font-black text-sm border-2 border-b-4 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  wrongIds.length >= 1 && !solved
                    ? 'bg-amber-300 hover:bg-amber-200 text-amber-950 border-amber-500 border-b-amber-700 ring-2 ring-amber-400'
                    : 'bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-200 border-b-sky-400'
                }`}
              >
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Hint</span>
              </motion.button>
            </div>

            {hintShown && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-amber-50/90 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-amber-950"
              >
                Clue: {currentRound.target.hinglishHint}
              </motion.div>
            )}
          </div>

          {/* Live Feedback & Reveal Box */}
          <div
            className={`rounded-2xl p-4 border-2 transition-colors space-y-3 ${
              solved
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : lastWrongAnimal
                ? 'bg-rose-50 border-rose-200 text-rose-950'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {solved ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : lastWrongAnimal ? (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <Volume2 className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-black leading-snug">{feedbackMsg}</p>
                {solved && (
                  <p className="text-xs font-semibold text-emerald-800">
                    {currentRound.target.funFact}
                  </p>
                )}
              </div>
            </div>

            {solved && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.95, y: 2 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleNextRound}
                className="cartoon-btn-3d w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-sm sm:text-base border-2 border-emerald-200 border-b-4 border-b-emerald-800 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>
                  {roundIdx + 1 >= TOTAL_ROUNDS ? 'See My Score' : 'Next Animal'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            )}
          </div>
        </section>

        {/* Right Column: Cartoon Animal Option Cards */}
        <section className="lg:col-span-7 flex flex-col justify-center">
          <div
            className={`grid gap-3.5 sm:gap-4 h-full ${
              choiceCount === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : 'grid-cols-2'
            }`}
          >
            {currentRound.options.map((animal, idx) => {
              const isWrong = wrongIds.includes(animal.id);
              const isEliminated = hintEliminatedIds.includes(animal.id);
              const isTargetSolved = solved && animal.id === currentRound.target.id;
              const isDimmed = (solved && !isTargetSolved) || isWrong || isEliminated;

              return (
                <motion.button
                  key={`${roundIdx}-${animal.id}`}
                  type="button"
                  disabled={solved || isEliminated}
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={
                    isWrong
                      ? { x: [-6, 6, -4, 4, 0], opacity: 0.5, scale: 0.96 }
                      : isTargetSolved
                      ? { opacity: 1, scale: 1.03, y: -4 }
                      : { opacity: isDimmed ? 0.35 : 1, y: 0, scale: 1 }
                  }
                  transition={
                    isWrong
                      ? { type: 'tween', duration: 0.36, ease: 'easeInOut' }
                      : { ...BOUNCY_CARD_SPRING, delay: idx * 0.04 }
                  }
                  whileHover={!solved && !isWrong && !isEliminated ? { y: -5, scale: 1.03 } : undefined}
                  whileTap={!solved && !isWrong && !isEliminated ? { scale: 0.95, y: 2 } : undefined}
                  onClick={(e) => handleSelectOption(animal, e)}
                  className={`ui-8d-card rounded-[28px] p-4 sm:p-5 bg-gradient-to-br ${animal.cardBg} border-2 border-b-4 ${
                    isTargetSolved
                      ? 'border-emerald-400 border-b-emerald-600 ring-4 ring-emerald-300/70'
                      : isWrong
                      ? 'border-rose-300 border-b-rose-400'
                      : animal.borderAccent
                  } flex flex-col items-center justify-center text-center gap-2.5 min-h-[180px] sm:min-h-[210px] cursor-pointer disabled:cursor-default relative overflow-hidden`}
                >
                  <div className="w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
                    <CartoonAnimalArt
                      animal={animal.id}
                      mood={isTargetSolved ? 'happy' : 'idle'}
                      className={`w-full h-full drop-shadow-sm transition-transform duration-300 ${
                        isTargetSolved ? 'scale-110' : ''
                      }`}
                    />
                  </div>

                  <div className="space-y-0.5">
                    <div className="text-lg sm:text-xl font-black text-slate-900">
                      {animal.name}
                    </div>
                    <div className="text-xs font-bold text-slate-600">
                      {isTargetSolved || isWrong ? animal.soundWord : animal.hindiName}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>
      </div>
      <AdMobBanner className="mt-2" />
      <SoundPreviewModal
        isOpen={isSoundPreviewOpen}
        items={animalPreviewItems}
        initialIndex={Math.max(
          0,
          ANIMAL_BANK.findIndex((a) => a.id === currentRound?.target.id)
        )}
        onClose={() => setIsSoundPreviewOpen(false)}
        headerTitle="Animal Sound Preview"
      />
    </div>
  );
};
