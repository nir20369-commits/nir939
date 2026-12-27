import React, { useState, useEffect, useMemo } from 'react';
import { Volume2, Lightbulb, RotateCcw, Sparkles, Flame, Shuffle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import arcadeWordParrotBuddy from '../assets/images/arcade_word_parrot_buddy_1798357024100.jpg';

interface WordBuilderScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

interface WordEntry {
  word: string;
  emoji: string;
  clue: string;
  phonics: string;
  tier: 'easy' | 'explorer';
  bg: string;
}

const WORD_BANK: WordEntry[] = [
  // Easy 3-letter words
  { word: 'CAT', emoji: '🐱', clue: 'Soft furry pet that says meow!', phonics: 'Cuh - Ah - Tuh', tier: 'easy', bg: 'from-rose-100 to-pink-200' },
  { word: 'DOG', emoji: '🐶', clue: 'Friendly puppy that wags its tail!', phonics: 'Duh - Aw - Guh', tier: 'easy', bg: 'from-sky-100 to-blue-200' },
  { word: 'SUN', emoji: '☀️', clue: 'Bright warm star shining in the sky!', phonics: 'Sss - Uh - Nnn', tier: 'easy', bg: 'from-amber-100 to-yellow-200' },
  { word: 'BUS', emoji: '🚌', clue: 'Big yellow vehicle that takes kids to school!', phonics: 'Buh - Uh - Sss', tier: 'easy', bg: 'from-yellow-100 to-orange-200' },
  { word: 'HAT', emoji: '👒', clue: 'You wear this on top of your head!', phonics: 'Huh - Ah - Tuh', tier: 'easy', bg: 'from-emerald-100 to-teal-200' },
  { word: 'FOX', emoji: '🦊', clue: 'Clever orange forest animal with a fluffy tail!', phonics: 'Fff - Aw - Ks', tier: 'easy', bg: 'from-orange-100 to-amber-200' },
  { word: 'BEE', emoji: '🐝', clue: 'Buzzy yellow insect that makes sweet honey!', phonics: 'Buh - Eee', tier: 'easy', bg: 'from-lime-100 to-yellow-200' },
  { word: 'CAR', emoji: '🚗', clue: 'Four-wheel ride that goes zoom zoom!', phonics: 'Kuh - Ar', tier: 'easy', bg: 'from-cyan-100 to-sky-200' },
  { word: 'CUP', emoji: '🥤', clue: 'Hold water or juice in this!', phonics: 'Kuh - Uh - Puh', tier: 'easy', bg: 'from-violet-100 to-purple-200' },
  { word: 'PIG', emoji: '🐷', clue: 'Pink farm animal that says oink oink!', phonics: 'Puh - Ih - Guh', tier: 'easy', bg: 'from-pink-100 to-rose-200' },

  // Explorer 4-5 letter words
  { word: 'STAR', emoji: '⭐', clue: 'Twinkles high up in the night sky!', phonics: 'Sss - Tuh - Ar', tier: 'explorer', bg: 'from-amber-100 to-yellow-200' },
  { word: 'FROG', emoji: '🐸', clue: 'Green pond jumper that goes ribbit!', phonics: 'Fff - Rrr - Aw - Guh', tier: 'explorer', bg: 'from-emerald-100 to-lime-200' },
  { word: 'FISH', emoji: '🐠', clue: 'Swims happily in the deep blue ocean!', phonics: 'Fff - Ih - Shh', tier: 'explorer', bg: 'from-cyan-100 to-blue-200' },
  { word: 'CAKE', emoji: '🎂', clue: 'Sweet birthday treat with candles on top!', phonics: 'Kuh - Ay - Kuh', tier: 'explorer', bg: 'from-pink-100 to-fuchsia-200' },
  { word: 'MOON', emoji: '🌙', clue: 'Glows softly next to the stars at night!', phonics: 'Mmm - Ooo - Nnn', tier: 'explorer', bg: 'from-indigo-100 to-violet-200' },
  { word: 'LION', emoji: '🦁', clue: 'Brave savanna king with a big roar!', phonics: 'Lll - Eye - On', tier: 'explorer', bg: 'from-orange-100 to-yellow-200' },
  { word: 'DUCK', emoji: '🦆', clue: 'Swims in the pond and says quack quack!', phonics: 'Duh - Uh - Kuh', tier: 'explorer', bg: 'from-teal-100 to-emerald-200' },
  { word: 'BOOK', emoji: '📖', clue: 'Open its pages to read fun stories!', phonics: 'Buh - Oo - Kuh', tier: 'explorer', bg: 'from-sky-100 to-indigo-200' },
  { word: 'TREE', emoji: '🌳', clue: 'Tall green plant with leaves and branches!', phonics: 'Tuh - Rrr - Eee', tier: 'explorer', bg: 'from-green-100 to-emerald-200' },
  { word: 'APPLE', emoji: '🍎', clue: 'Crunchy red fruit that starts with A!', phonics: 'Ah - Puh - Lll', tier: 'explorer', bg: 'from-red-100 to-rose-200' },
];

const EXTRA_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface TrayTile {
  uid: string;
  char: string;
  used: boolean;
}

export const WordBuilderScreen: React.FC<WordBuilderScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [tier, setTier] = useState<'easy' | 'explorer'>('easy');
  const [wordIndex, setWordIndex] = useState(0);
  const [placedSlots, setPlacedSlots] = useState<(TrayTile | null)[]>([]);
  const [trayTiles, setTrayTiles] = useState<TrayTile[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [consecutiveMisses, setConsecutiveMisses] = useState(0);
  const [feedback, setFeedback] = useState<string>('Sahi order mein letters dabao aur word banao!');
  const [status, setStatus] = useState<'playing' | 'won' | 'wrong'>('playing');

  const pool = useMemo(() => WORD_BANK.filter((w) => w.tier === tier), [tier]);
  const currentWord = pool[wordIndex % pool.length];

  const setupRound = (entry: WordEntry, speakPrompt = true) => {
    const chars = entry.word.split('');
    const distractors: string[] = [];
    while (distractors.length < 2) {
      const candidate = EXTRA_LETTERS[Math.floor(Math.random() * EXTRA_LETTERS.length)];
      if (!chars.includes(candidate) && !distractors.includes(candidate)) {
        distractors.push(candidate);
      }
    }
    const allChars = [...chars, ...distractors].sort(() => Math.random() - 0.5);
    setTrayTiles(
      allChars.map((ch, idx) => ({
        uid: `${entry.word}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        char: ch,
        used: false,
      }))
    );
    setPlacedSlots(Array(chars.length).fill(null));
    setStatus('playing');
    setConsecutiveMisses(0);
    setFeedback(`Chalo "${entry.word}" ki spelling banate hain!`);
    if (speakPrompt) {
      speakText(`Chalo word banayein! Kya tum ${entry.word} spell kar sakte ho? ${entry.clue}`);
    }
  };

  const handleShuffleTray = () => {
    sounds.playPop();
    setTrayTiles((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    speakText('Letters mix ho gaye! Ab dhoondho!');
  };

  useEffect(() => {
    setupRound(currentWord, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier, wordIndex]);

  const handleTileTap = (tile: TrayTile, e: React.MouseEvent<HTMLButtonElement>) => {
    if (tile.used || status === 'won') return;
    const nextSlotIdx = placedSlots.findIndex((s) => s === null);
    if (nextSlotIdx === -1) return;

    const nextSlots = [...placedSlots];
    nextSlots[nextSlotIdx] = tile;
    setPlacedSlots(nextSlots);
    setTrayTiles((prev) => prev.map((t) => (t.uid === tile.uid ? { ...t, used: true } : t)));
    sounds.playPop();
    speakText(tile.char.toLowerCase());

    // Check completion if all slots are filled
    if (nextSlots.every((s) => s !== null)) {
      const spelled = nextSlots.map((s) => s!.char).join('');
      if (spelled === currentWord.word) {
        setStatus('won');
        setConsecutiveMisses(0);
        const nextStreak = streak + 1;
        const nextScore = score + 1;
        setStreak(nextStreak);
        setScore(nextScore);
        const isBonus = nextStreak % 3 === 0 || nextScore % 3 === 0;
        const reward = isBonus ? 5 : 3;
        sounds.playFanfare();
        confetti({ particleCount: isBonus ? 75 : 45, spread: 70, origin: { y: 0.62 } });
        onStarEarned(reward);
        recordMissionProgress('abc', 1);
        triggerStarFlight({
          amount: reward,
          sourceElement: e.currentTarget,
          label: nextScore % 3 === 0 ? 'Replay Bonus!' : isBonus ? 'Word Streak!' : 'Shabash!',
        });
        setFeedback(
          isBonus
            ? `Wah! ${nextStreak} Word Streak / Bonus! "${currentWord.word}" +${reward} ⭐`
            : `Shabash! Bilkul sahi: ${currentWord.word}! +${reward} ⭐`
        );
        speakText(
          isBonus
            ? `Wah champion! ${currentWord.word}! Streak bonus stars mile!`
            : `Shabash! Tumne ${currentWord.word} bilkul sahi spell kiya!`
        );
        setTimeout(() => {
          setWordIndex((prev) => (prev + 1) % pool.length);
        }, 1650);
      } else {
        setStatus('wrong');
        setStreak(0);
        const nextMiss = consecutiveMisses + 1;
        setConsecutiveMisses(nextMiss);
        sounds.playBoing();
        if (nextMiss >= 2) {
          setFeedback(`Hint: "${currentWord.word}" ka pehla letter "${currentWord.word[0]}" hai! Hint dabao!`);
          speakText(`Ek aur try karo! Pehla letter ${currentWord.word[0]} hai!`);
        } else {
          setFeedback('Ek aur try karo! Letter tap karke badlo ya Reset dabao!');
          speakText(`Ek aur try karo! Ye ${spelled.toLowerCase()} ban gaya. Chalo ${currentWord.word} banate hain!`);
        }
        setTimeout(() => {
          setStatus('playing');
        }, 700);
      }
    }
  };

  const handleSlotTap = (slotIdx: number) => {
    if (status === 'won') return;
    const tile = placedSlots[slotIdx];
    if (!tile) return;
    sounds.playTap();
    const nextSlots = [...placedSlots];
    nextSlots[slotIdx] = null;
    setPlacedSlots(nextSlots);
    setTrayTiles((prev) => prev.map((t) => (t.uid === tile.uid ? { ...t, used: false } : t)));
    setStatus('playing');
  };

  const handleHint = () => {
    if (status === 'won') return;
    const nextSlotIdx = placedSlots.findIndex(
      (s, idx) => s === null || s.char !== currentWord.word[idx]
    );
    if (nextSlotIdx === -1) return;
    const neededChar = currentWord.word[nextSlotIdx];
    const availableTile = trayTiles.find((t) => !t.used && t.char === neededChar);
    if (!availableTile) {
      // Clear wrong slot first
      const wrongTile = placedSlots[nextSlotIdx];
      if (wrongTile) handleSlotTap(nextSlotIdx);
      return;
    }
    sounds.playChime();
    const nextSlots = [...placedSlots];
    nextSlots[nextSlotIdx] = availableTile;
    setPlacedSlots(nextSlots);
    setTrayTiles((prev) => prev.map((t) => (t.uid === availableTile.uid ? { ...t, used: true } : t)));
    setConsecutiveMisses(0);
    setFeedback(`Hint: Number ${nextSlotIdx + 1} letter "${neededChar}" hai!`);
    speakText(`Hint! Number ${nextSlotIdx + 1} par ${neededChar} aayega!`);

    if (nextSlots.every((s) => s !== null)) {
      const spelled = nextSlots.map((s) => s!.char).join('');
      if (spelled === currentWord.word) {
        setStatus('won');
        setScore((prev) => prev + 1);
        sounds.playFanfare();
        confetti({ particleCount: 45, spread: 65, origin: { y: 0.62 } });
        onStarEarned(2);
        recordMissionProgress('abc', 1);
        setFeedback(`Shabash! Tumne ${currentWord.word} bana diya! +2 ⭐`);
        speakText(`Wah! ${currentWord.word}! Bahut badiya!`);
        setTimeout(() => {
          setWordIndex((prev) => (prev + 1) % pool.length);
        }, 1500);
      }
    }
  };

  return (
    <div className="flex-1 w-full bg-transparent text-[#263650] p-3 sm:p-5 flex flex-col overflow-y-auto select-none">
      <div className="max-w-5xl w-full mx-auto space-y-3.5 pb-4">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={arcadeWordParrotBuddy}
        imageAlt="3D emerald green baby parrot wearing golden glasses on a fluffy cloud"
        kicker="PHONICS & SPELLING"
        title="Word Builder"
        subtitle={`Words Spelled: ${score} · Mix, Hint aur streak bonus ke saath spelling seekho!`}
        voiceGuide={`Chalo word banayein! Kya tum ${currentWord.word} spell kar sakte ho? ${currentWord.clue}`}
        borderClassName="border-white"
        bgClassName="bg-gradient-to-br from-orange-100 to-amber-200"
        rightSlot={
          <div className="min-h-[44px] px-3.5 rounded-[16px] bg-gradient-to-b from-amber-200 to-amber-400 border border-amber-300 border-b-[3px] border-b-amber-600 text-amber-950 font-black text-xs flex items-center gap-1.5 shadow-md tabular-nums">
            <Flame className="w-4 h-4 text-orange-600 fill-orange-500" />
            <span>{streak}</span>
          </div>
        }
      />

      {/* Solid High-Contrast Mode Switcher: Easy (3 Letters) vs Explorer (4-5 Letters) */}
      <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-[22px] border-2 border-orange-100 shadow-[0_8px_20px_-10px_rgba(38,54,80,0.16)] shrink-0">
        <button
          onClick={() => {
            sounds.playPop();
            setTier('easy');
            setWordIndex(0);
          }}
          className={`min-h-[44px] rounded-[16px] text-xs sm:text-sm font-black transition-all cursor-pointer ${
            tier === 'easy'
              ? 'bg-gradient-to-b from-emerald-400 to-teal-600 text-white border-b-[3px] border-teal-800 shadow-sm'
              : 'text-[#263650] hover:bg-orange-50/80'
          }`}
        >
          🐣 3-Letter Words
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            setTier('explorer');
            setWordIndex(0);
          }}
          className={`min-h-[44px] rounded-[16px] text-xs sm:text-sm font-black transition-all cursor-pointer ${
            tier === 'explorer'
              ? 'bg-gradient-to-b from-orange-400 to-rose-500 text-white border-b-[3px] border-rose-700 shadow-sm'
              : 'text-[#263650] hover:bg-orange-50/80'
          }`}
        >
          🚀 Explorer Words
        </button>
      </div>

      {/* Main Frosted 8D Word Board */}
      <div className="ks-home-section-glass rounded-[30px] p-4 sm:p-6 border-2 border-white/95 shadow-[0_16px_34px_-16px_rgba(38,54,80,0.2)] flex-1 flex flex-col items-center justify-between gap-4">
        {/* Visual Picture Showcase */}
        <div
          onClick={() => {
            sounds.playPop();
            speakText(`${currentWord.word}. ${currentWord.clue}`);
          }}
          className={`relative overflow-hidden w-full rounded-[26px] bg-gradient-to-br ${currentWord.bg} border-2 border-white/95 shadow-[inset_0_2px_10px_rgba(255,255,255,0.7),0_10px_22px_-12px_rgba(38,54,80,0.16)] p-4 sm:p-5 flex flex-col items-center text-center cursor-pointer transition-transform active:scale-[0.98]`}
        >
          <div className="absolute inset-0 ui-8d-gloss pointer-events-none opacity-65" />
          <span className="relative z-10 text-6xl sm:text-7xl drop-shadow-[0_8px_12px_rgba(0,0,0,0.14)] animate-float">
            {currentWord.emoji}
          </span>
          <p className="relative z-10 text-sm sm:text-base font-black text-slate-800 mt-2 max-w-md leading-snug">
            {currentWord.clue}
          </p>
          <div className="relative z-10 mt-2 inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-slate-700 bg-white px-3 py-1 rounded-full border border-white shadow-xs">
            <Volume2 className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span>Phonics: {currentWord.phonics}</span>
          </div>
        </div>

        {/* Letter Drop Slots */}
        <div className={`flex items-center justify-center gap-2 sm:gap-3 flex-wrap ${status === 'wrong' ? 'animate-shake' : ''}`}>
          {currentWord.word.split('').map((expectedChar, idx) => {
            const placed = placedSlots[idx];
            const isNextEmpty = !placed && placedSlots.findIndex((s) => s === null) === idx;
            return (
              <button
                key={idx}
                onClick={() => handleSlotTap(idx)}
                className={`relative overflow-hidden min-w-[50px] min-h-[58px] sm:w-16 sm:h-[72px] rounded-[20px] border-2 flex items-center justify-center text-2xl sm:text-3xl font-bold font-['Fredoka',sans-serif] transition-all cursor-pointer ${
                  status === 'won'
                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-200 border-b-4 border-b-emerald-800 text-white shadow-[0_8px_18px_-6px_rgba(5,150,105,0.45)] scale-105'
                    : placed
                    ? 'bg-gradient-to-b from-amber-300 to-amber-400 border-amber-200 border-b-4 border-b-amber-600 text-amber-950 shadow-[0_6px_14px_-6px_rgba(217,119,6,0.4)]'
                    : isNextEmpty
                    ? 'bg-white/95 border-orange-400 border-dashed text-orange-400 ring-2 ring-orange-200/80'
                    : 'bg-white/75 border-slate-300 border-dashed text-slate-300'
                }`}
                aria-label={`Letter slot ${idx + 1}: ${placed ? placed.char : 'empty'}`}
              >
                <span className="relative z-10">{placed ? placed.char : '_'}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        <div
          className={`w-full text-center text-xs sm:text-sm font-black px-4 py-2.5 rounded-2xl border transition-colors ${
            status === 'won'
              ? 'bg-emerald-100/95 text-emerald-900 border-emerald-300'
              : status === 'wrong'
              ? 'bg-rose-100/95 text-rose-900 border-rose-300'
              : 'bg-amber-50/90 text-amber-950 border-amber-200'
          }`}
        >
          {feedback}
        </div>

        {/* Tactile Glossy Letter Tiles Tray */}
        <div className="w-full flex flex-wrap items-center justify-center gap-2.5 pt-0.5">
          {trayTiles.map((tile) => (
            <button
              key={tile.uid}
              disabled={tile.used || status === 'won'}
              onClick={(e) => handleTileTap(tile, e)}
              className={`cartoon-btn-3d relative overflow-hidden min-w-[54px] min-h-[54px] sm:min-w-[60px] sm:min-h-[60px] px-3 rounded-[20px] text-2xl font-bold font-['Fredoka',sans-serif] border-2 transition-all ${
                tile.used
                  ? 'bg-slate-100/80 border-slate-200 text-slate-300 cursor-default shadow-none translate-y-1'
                  : 'bg-gradient-to-b from-white via-sky-50 to-sky-100 border-sky-300 border-b-4 border-b-sky-600 text-sky-950 shadow-[0_8px_16px_-8px_rgba(2,132,199,0.45)] hover:from-white hover:to-sky-200 cursor-pointer'
              }`}
            >
              {tile.char}
            </button>
          ))}
        </div>

        {/* Helper Controls */}
        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            onClick={() => {
              sounds.playPop();
              speakText(`${currentWord.word}. ${currentWord.phonics}`);
            }}
            className="cartoon-btn-3d min-h-[46px] rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-950 border border-sky-200 border-b-[3px] border-b-sky-400 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Hear Word</span>
          </button>

          <button
            onClick={handleHint}
            className={`cartoon-btn-3d min-h-[46px] rounded-2xl border border-b-[3px] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              consecutiveMisses >= 2
                ? 'bg-amber-400 text-amber-950 border-amber-500 border-b-amber-700 ring-4 ring-amber-200 animate-pulse'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-200 border-b-amber-400'
            }`}
          >
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>Hint</span>
          </button>

          <button
            onClick={handleShuffleTray}
            className="cartoon-btn-3d min-h-[46px] rounded-2xl bg-violet-100 hover:bg-violet-200 text-violet-950 border border-violet-200 border-b-[3px] border-b-violet-400 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-4 h-4 shrink-0" />
            <span>Mix</span>
          </button>

          <button
            onClick={() => {
              sounds.playTap();
              setupRound(currentWord, false);
            }}
            className="cartoon-btn-3d min-h-[46px] rounded-2xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 border-b-[3px] border-b-slate-300 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Next Word Button */}
      <button
        onClick={() => {
          sounds.playPop();
          setWordIndex((prev) => (prev + 1) % pool.length);
        }}
        className="cartoon-btn-3d w-full min-h-[48px] rounded-[20px] bg-gradient-to-b from-orange-400 to-amber-500 hover:from-orange-300 hover:to-amber-400 text-white font-black text-sm border border-orange-300 border-b-4 border-b-orange-700 shadow-md flex items-center justify-center gap-2 cursor-pointer shrink-0"
      >
        <Sparkles className="w-4 h-4" />
        <span>Next Word Challenge</span>
      </button>
      <AdMobBanner className="mt-2" />
      </div>
    </div>
  );
};
