import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Sparkles, Flame, Lightbulb, ChevronRight } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { getStoredProgress, recordMissionProgress } from '../services/storage';
import { getActiveWandChimeId } from '../data/magicianWands';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import quizWizardFoxHero from '../assets/images/studio_quiz_wizard_fox_live_1798357822146.jpg';

interface QuizModeScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

type QuizTopic = 'mixed' | 'abc' | 'numbers' | 'colors';
type QuizLevel = 1 | 2 | 3;

interface QuizChoice {
  id: string;
  label: string;
  subLabel?: string;
  emoji?: string;
  swatchHex?: string;
}

interface QuizQuestion {
  id: string;
  topic: Exclude<QuizTopic, 'mixed'>;
  prompt: string;
  spokenPrompt: string;
  hint: string;
  hintBadge: string;
  targetId: string;
  choices: QuizChoice[];
  visualCenter?: string;
}

const ABC_ITEMS = [
  { id: 'A', word: 'Apple', emoji: '🍎', phonics: '/ah/' },
  { id: 'B', word: 'Ball', emoji: '⚽', phonics: '/buh/' },
  { id: 'C', word: 'Cat', emoji: '🐱', phonics: '/kuh/' },
  { id: 'D', word: 'Dog', emoji: '🐶', phonics: '/duh/' },
  { id: 'E', word: 'Elephant', emoji: '🐘', phonics: '/eh/' },
  { id: 'F', word: 'Fish', emoji: '🐠', phonics: '/fuh/' },
  { id: 'G', word: 'Grapes', emoji: '🍇', phonics: '/guh/' },
  { id: 'H', word: 'Hat', emoji: '👒', phonics: '/huh/' },
  { id: 'I', word: 'Ice Cream', emoji: '🍦', phonics: '/eye/' },
  { id: 'K', word: 'Kite', emoji: '🪁', phonics: '/kuh/' },
  { id: 'L', word: 'Lion', emoji: '🦁', phonics: '/luh/' },
  { id: 'M', word: 'Monkey', emoji: '🐵', phonics: '/muh/' },
  { id: 'O', word: 'Owl', emoji: '🦉', phonics: '/ah/' },
  { id: 'P', word: 'Panda', emoji: '🐼', phonics: '/puh/' },
  { id: 'R', word: 'Rocket', emoji: '🚀', phonics: '/ruh/' },
  { id: 'S', word: 'Sun', emoji: '☀️', phonics: '/sss/' },
  { id: 'T', word: 'Turtle', emoji: '🐢', phonics: '/tuh/' },
  { id: 'U', word: 'Unicorn', emoji: '🦄', phonics: '/yoo/' },
  { id: 'W', word: 'Whale', emoji: '🐳', phonics: '/wuh/' },
  { id: 'Z', word: 'Zebra', emoji: '🦓', phonics: '/zzz/' },
];

const NUMBER_WORDS: Record<number, string> = {
  1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five',
  6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten',
  11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen',
  16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty',
};

const COLOR_SHAPE_ITEMS = [
  { id: 'red', label: 'Red', emoji: '🍓', hex: '#EF4444' },
  { id: 'blue', label: 'Blue', emoji: '🐳', hex: '#3B82F6' },
  { id: 'yellow', label: 'Yellow', emoji: '🌟', hex: '#EAB308' },
  { id: 'green', label: 'Green', emoji: '🐸', hex: '#22C55E' },
  { id: 'purple', label: 'Purple', emoji: '🍇', hex: '#A855F7' },
  { id: 'orange', label: 'Orange', emoji: '🍊', hex: '#F97316' },
  { id: 'pink', label: 'Pink', emoji: '🌸', hex: '#EC4899' },
  { id: 'circle', label: 'Circle', emoji: '⚪', hex: '#0EA5E9' },
  { id: 'triangle', label: 'Triangle', emoji: '🔺', hex: '#F43F5E' },
  { id: 'star_shape', label: 'Star', emoji: '⭐', hex: '#F59E0B' },
  { id: 'heart', label: 'Heart', emoji: '❤️', hex: '#E11D48' },
];

const LEVEL_META: Record<QuizLevel, { emoji: string; label: string; choiceCount: number }> = {
  1: { emoji: '🌱', label: 'Easy', choiceCount: 2 },
  2: { emoji: '🌟', label: 'Explorer', choiceCount: 4 },
  3: { emoji: '🚀', label: 'Super', choiceCount: 6 },
};

function buildQuestion(topic: QuizTopic, level: QuizLevel): QuizQuestion {
  const chosenTopic: Exclude<QuizTopic, 'mixed'> =
    topic === 'mixed'
      ? (['abc', 'numbers', 'colors'] as const)[Math.floor(Math.random() * 3)]
      : topic;

  const choiceCount = LEVEL_META[level].choiceCount;
  const uid = `${chosenTopic}_${level}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  if (chosenTopic === 'abc') {
    const pool = [...ABC_ITEMS].sort(() => Math.random() - 0.5).slice(0, choiceCount);
    const target = pool[0];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return {
      id: uid,
      topic: 'abc',
      prompt: `Find ${target.id}!`,
      spokenPrompt: `Find the letter ${target.id}! ${target.id} is for ${target.word}!`,
      hint: `Sound ${target.phonics} like ${target.word}!`,
      hintBadge: `${target.emoji} ${target.word}`,
      targetId: target.id,
      visualCenter: target.emoji,
      choices: shuffled.map((item) => ({
        id: item.id,
        label: `${item.id} ${item.id.toLowerCase()}`,
        subLabel: item.word,
        emoji: item.emoji,
      })),
    };
  }

  if (chosenTopic === 'numbers') {
    const isCounting = level === 1 || Math.random() > 0.4;
    if (isCounting) {
      const minCount = level === 1 ? 1 : level === 2 ? 2 : 4;
      const maxCount = level === 1 ? 5 : level === 2 ? 9 : 12;
      const count = Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount;
      const distractors = new Set<number>([count]);
      while (distractors.size < choiceCount) {
        const cand = Math.floor(Math.random() * (maxCount + 2)) + 1;
        if (cand <= 20) distractors.add(cand);
      }
      const choices = Array.from(distractors)
        .sort(() => Math.random() - 0.5)
        .map((n) => ({
          id: String(n),
          label: String(n),
          subLabel: NUMBER_WORDS[n],
          emoji: '🔢',
        }));
      return {
        id: uid,
        topic: 'numbers',
        prompt: `How many ⭐?`,
        spokenPrompt: `Count the stars carefully! How many stars do you see?`,
        hint: `Count them one by one up to ${count}!`,
        hintBadge: `Count: ${Array.from({ length: count }, (_, i) => i + 1).slice(0, 5).join(', ')}...`,
        targetId: String(count),
        visualCenter: '⭐'.repeat(count),
        choices,
      };
    }

    const maxNum = level === 2 ? 15 : 20;
    const nums = Array.from({ length: maxNum }, (_, i) => i + 1)
      .sort(() => Math.random() - 0.5)
      .slice(0, choiceCount);
    const target = nums[0];
    const choices = [...nums]
      .sort(() => Math.random() - 0.5)
      .map((n) => ({
        id: String(n),
        label: String(n),
        subLabel: NUMBER_WORDS[n],
        emoji: '🎯',
      }));
    return {
      id: uid,
      topic: 'numbers',
      prompt: `Tap ${target}!`,
      spokenPrompt: `Where is number ${NUMBER_WORDS[target]}?`,
      hint: `Look for ${NUMBER_WORDS[target]} (${target})!`,
      hintBadge: `🎯 ${NUMBER_WORDS[target]}`,
      targetId: String(target),
      visualCenter: '🔢',
      choices,
    };
  }

  // colors & shapes
  const pool = [...COLOR_SHAPE_ITEMS].sort(() => Math.random() - 0.5).slice(0, choiceCount);
  const target = pool[0];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return {
    id: uid,
    topic: 'colors',
    prompt: `Find ${target.label}!`,
    spokenPrompt: `Can you tap ${target.label}?`,
    hint: `Look for ${target.label} like ${target.emoji}!`,
    hintBadge: `${target.emoji} ${target.label}`,
    targetId: target.id,
    visualCenter: target.emoji,
    choices: shuffled.map((item) => ({
      id: item.id,
      label: item.label,
      emoji: item.emoji,
      swatchHex: item.hex,
    })),
  };
}

export const QuizModeScreen: React.FC<QuizModeScreenProps> = ({
  onStarEarned,
}) => {
  const [topic, setTopic] = useState<QuizTopic>('mixed');
  const [adaptiveMode, setAdaptiveMode] = useState<'auto' | QuizLevel>('auto');
  const [level, setLevel] = useState<QuizLevel>(2);
  const [question, setQuestion] = useState<QuizQuestion>(() => buildQuestion('mixed', 2));
  const [score, setScore] = useState(0);
  const [replayWins, setReplayWins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [missStreak, setMissStreak] = useState(0);
  const [roundMisses, setRoundMisses] = useState(0);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [hintEliminatedIds, setHintEliminatedIds] = useState<string[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const loadQuestion = useCallback((nextTopic: QuizTopic, nextLevel: QuizLevel) => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    const q = buildQuestion(nextTopic, nextLevel);
    setQuestion(q);
    setWrongId(null);
    setRoundMisses(0);
    setHintEliminatedIds([]);
    setHintVisible(false);
    setAnsweredCorrect(false);
    setFeedback(null);
  }, []);

  useEffect(() => {
    speakText(question.spokenPrompt);
  }, [question.id, question.spokenPrompt]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const handleTopicChange = (next: QuizTopic) => {
    sounds.playPop();
    setTopic(next);
    loadQuestion(next, level);
  };

  const handleSelectDifficulty = (mode: 'auto' | QuizLevel) => {
    sounds.playPop();
    setAdaptiveMode(mode);
    const nextLvl: QuizLevel = mode === 'auto' ? level : mode;
    setLevel(nextLvl);
    loadQuestion(topic, nextLvl);
  };

  const triggerCheerfulHint = useCallback((autoTriggered = false) => {
    if (answeredCorrect) return;
    sounds.playCartoonChime();
    setHintVisible(true);
    speakText(question.hint);

    const wrongCandidates = question.choices
      .filter((c) => c.id !== question.targetId && !hintEliminatedIds.includes(c.id))
      .map((c) => c.id);

    if (wrongCandidates.length > 0) {
      const removeCount = Math.max(1, Math.floor(wrongCandidates.length / 2));
      setHintEliminatedIds((prev) => [...prev, ...wrongCandidates.slice(0, removeCount)]);
    }

    if (autoTriggered) {
      setFeedback(`💡 ${question.hintBadge}`);
    }
  }, [answeredCorrect, question, hintEliminatedIds]);

  const handleSelectChoice = (
    choice: QuizChoice,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (answeredCorrect || hintEliminatedIds.includes(choice.id)) return;
    const sourceEl = e.currentTarget;

    if (choice.id === question.targetId) {
      setAnsweredCorrect(true);
      setWrongId(null);
      setMissStreak(0);

      const nextScore = score + 1;
      const nextStreak = streak + 1;
      const nextReplayWins = replayWins + 1;
      const isReplayMilestone = nextReplayWins % 5 === 0;
      setScore(nextScore);
      setReplayWins(nextReplayWins);
      setStreak(nextStreak);

      // Adaptive Step-Up on 3-win streaks
      let nextLevel = level;
      let leveledUp = false;
      if (adaptiveMode === 'auto' && nextStreak > 0 && nextStreak % 3 === 0 && level < 3) {
        nextLevel = (level + 1) as QuizLevel;
        setLevel(nextLevel);
        leveledUp = true;
      }

      const isStreakBonus = nextStreak > 0 && nextStreak % 3 === 0;
      const starsAwarded = (isStreakBonus ? 5 : level === 3 ? 3 : 2) + (isReplayMilestone ? 5 : 0);
      const stored = getStoredProgress();
      triggerMagicBurstFromElement(sourceEl, 'card');
      fireWandConfetti({
        particleCount: isStreakBonus || isReplayMilestone ? 76 : 32,
        spread: isStreakBonus || isReplayMilestone ? 84 : 60,
        origin: { y: 0.62 },
      });
      if (!isStreakBonus && !isReplayMilestone) {
        sounds.playWandWinChime(getActiveWandChimeId(stored));
      }
      onStarEarned(starsAwarded);
      recordMissionProgress('abc_lesson', 1);
      triggerStarFlight({
        amount: starsAwarded,
        sourceElement: sourceEl,
        label: isReplayMilestone
          ? '5-Win Bonus!'
          : leveledUp
          ? `Level ${nextLevel}!`
          : isStreakBonus
          ? `${nextStreak} Streak!`
          : `+${starsAwarded} ★`,
      });

      if (leveledUp) {
        setFeedback(`🚀 Wah! Level Up! ${LEVEL_META[nextLevel].label} Mode · +${starsAwarded} ⭐`);
        speakText(`Shabash! Level up ho gaya! Ab ${LEVEL_META[nextLevel].label} mode!`);
      } else if (isReplayMilestone) {
        setFeedback(`🎉 5 Sahi Jawab Bonus! +${starsAwarded} ⭐`);
        speakText(`Wah champion! Paanch sahi jawab! ${starsAwarded} bonus stars mile!`);
        triggerCelebration({
          title: '5-Win Bonus Star!',
          subtitle: `Shabash! Tumne ${nextReplayWins} sahi jawab diye!`,
          icon: '🌟',
          stars: starsAwarded,
        });
      } else if (isStreakBonus) {
        setFeedback(`🔥 ${nextStreak} Streak! Shabash! +${starsAwarded} ⭐`);
        speakText(`Shabash! Lagatar ${nextStreak} bilkul sahi! ${starsAwarded} bonus stars!`);
        triggerCelebration({
          title: `${nextStreak} Quiz Streak!`,
          subtitle: `Wah! Lagatar ${nextStreak} sahi jawab!`,
          icon: '🏆',
          stars: starsAwarded,
        });
      } else {
        setFeedback(`✨ Bilkul sahi! ${choice.label}! +${starsAwarded} ⭐`);
        speakText(`Shabash! Bilkul sahi! ${choice.label}!`);
      }

      advanceTimerRef.current = window.setTimeout(() => {
        loadQuestion(topic, nextLevel);
      }, 1250);
    } else {
      sounds.playBoing();
      setStreak(0);
      const nextRoundMisses = roundMisses + 1;
      const nextMissStreak = missStreak + 1;
      setRoundMisses(nextRoundMisses);
      setMissStreak(nextMissStreak);
      setWrongId(choice.id);

      // Adaptive gentle step-down + auto cheerful hint
      if (adaptiveMode === 'auto' && nextMissStreak >= 2 && level > 1) {
        const softer = (level - 1) as QuizLevel;
        setLevel(softer);
      }

      if (nextRoundMisses >= 1) {
        triggerCheerfulHint(true);
      } else {
        setFeedback(`🙈 Ek aur try karo!`);
        speakText(`Koi baat nahi! Ek aur try karo! ${question.hint}`);
      }

      window.setTimeout(() => {
        setWrongId((curr) => (curr === choice.id ? null : curr));
      }, 700);
    }
  };

  return (
    <div className="flex-1 w-full text-[#24324D] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none gap-3">
      {/* 3D Cartoon Hero Banner */}
      <div className="max-w-3xl w-full mx-auto">
        <GameHeroBanner
          compact
          imageSrc={quizWizardFoxHero}
          imageAlt="Friendly 3D cartoon fox quiz master cheering with golden star buzzers"
          kicker="LIVE 8D STAR QUIZ"
          title="Voice Quiz"
          subtitle={`Suno aur sahi tap karo! ${5 - (replayWins % 5)} aur wins par +5 ⭐ Bonus!`}
          voiceGuide={`Suno! ${question.spokenPrompt}`}
          borderClassName="border-indigo-200"
          bgClassName="bg-gradient-to-br from-indigo-100 to-purple-200"
          rightSlot={
            <div className="min-h-[44px] px-3 rounded-[16px] bg-amber-300 border-b-[3px] border-amber-500 text-amber-950 font-black text-xs flex items-center gap-1.5 shadow-md tabular-nums">
              <Flame className="w-4 h-4 text-orange-600 fill-orange-500" />
              <span>{streak}</span>
            </div>
          }
        />
      </div>

      {/* Icon-First Topic Selector */}
      <div className="max-w-3xl w-full mx-auto ks-home-section-glass rounded-[24px] p-2.5 sm:p-3">
        <div
          role="tablist"
          aria-label="Quiz Topics"
          className="grid grid-cols-4 gap-2"
        >
          {[
            { id: 'mixed' as QuizTopic, emoji: '🌟', label: 'Mix' },
            { id: 'abc' as QuizTopic, emoji: '🔤', label: 'ABC' },
            { id: 'numbers' as QuizTopic, emoji: '🔢', label: '123' },
            { id: 'colors' as QuizTopic, emoji: '🎨', label: 'Colors' },
          ].map((item) => {
            const active = topic === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => {
                  triggerMagicBurstFromElement(e.currentTarget, 'spark');
                  handleTopicChange(item.id);
                }}
                className={`ui-option-tile min-h-[56px] px-2 py-1.5 rounded-2xl text-xs font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer border-2 border-b-4 ${
                  active
                    ? 'ui-option-tile-active bg-gradient-to-b from-indigo-400 to-purple-600 text-white border-indigo-800 shadow-[0_6px_14px_-4px_rgba(99,102,241,0.45)]'
                    : 'bg-white/90 text-slate-700 border-indigo-200 hover:bg-indigo-50'
                }`}
              >
                <span className="ui-option-icon text-xl leading-none" aria-hidden="true">{item.emoji}</span>
                <span className="whitespace-nowrap">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Adaptive Level + Score + Cheerful Hint Bar */}
      <div className="max-w-3xl w-full mx-auto ks-home-section-glass rounded-[22px] p-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 tabular-nums">
          <div className="min-h-[42px] flex items-center gap-1.5 bg-white/92 px-3 py-1.5 rounded-2xl border-2 border-amber-200 text-xs font-black text-amber-900">
            <span>🎯</span>
            <span className="text-amber-600">{score}</span>
          </div>

          <div className="min-h-[42px] flex items-center gap-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-3 py-1.5 rounded-2xl text-xs font-black">
            <span>{LEVEL_META[level].emoji}</span>
            <span>{adaptiveMode === 'auto' ? `Auto · L${level}` : LEVEL_META[level].label}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            {(
              [
                { id: 'auto', label: '✨ Auto' },
                { id: 1, label: '🌱' },
                { id: 2, label: '🌟' },
                { id: 3, label: '🚀' },
              ] as const
            ).map((opt) => (
              <button
                key={String(opt.id)}
                type="button"
                onClick={() => handleSelectDifficulty(opt.id)}
                aria-label={opt.id === 'auto' ? 'Auto adaptive level' : `Level ${opt.id}`}
                className={`min-h-[34px] px-2.5 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                  adaptiveMode === opt.id
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            animate={roundMisses >= 1 && !answeredCorrect ? { scale: [1, 1.07, 1] } : undefined}
            transition={
              roundMisses >= 1 && !answeredCorrect
                ? { repeat: Infinity, duration: 1.1 }
                : BOUNCY_TAP_SPRING
            }
            onClick={() => triggerCheerfulHint(false)}
            className={`min-h-[44px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl border-2 border-b-3 text-xs font-black cursor-pointer ${
              roundMisses >= 1 && !answeredCorrect
                ? 'bg-amber-300 hover:bg-amber-200 text-amber-950 border-amber-500 ring-2 ring-amber-400'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
            }`}
          >
            <Lightbulb className="w-4 h-4 text-amber-700" />
            <span>Hint</span>
          </motion.button>
        </div>
      </div>

      {/* Main Minimal-Text Question Card */}
      <div className="max-w-3xl w-full mx-auto flex-1 ui-8d-card-spring bg-white rounded-[30px] p-4 sm:p-6 border-2 border-indigo-100 shadow-[0_18px_36px_-14px_rgba(37,59,105,0.22)] flex flex-col justify-between gap-4">
        <div className="text-center space-y-2.5">
          {question.visualCenter && (
            <div className="py-1 text-5xl sm:text-6xl tracking-wider leading-relaxed break-words drop-shadow-xs">
              {question.visualCenter}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <h2 className="font-['Fredoka'] text-2xl sm:text-3xl font-bold text-slate-800 leading-tight">
              {question.prompt}
            </h2>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                speakText(question.spokenPrompt);
              }}
              aria-label="Hear question aloud"
              className="w-12 h-12 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-b-4 border-amber-300 flex items-center justify-center cursor-pointer shadow-2xs shrink-0"
            >
              <Volume2 className="w-6 h-6 text-amber-700" />
            </motion.button>
          </div>

          {hintVisible && !answeredCorrect && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-black"
            >
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{question.hintBadge}</span>
            </motion.div>
          )}
        </div>

        {/* Compact Feedback Banner */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={BOUNCY_CARD_SPRING}
            className={`p-2.5 rounded-2xl text-center text-xs sm:text-sm font-black border-2 ${
              answeredCorrect
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-amber-50 text-amber-900 border-amber-300'
            }`}
          >
            {feedback}
          </motion.div>
        )}

        {/* Adaptive Big Icon Answer Grid (2 / 4 / 6) */}
        <div
          className={`grid gap-3 ${
            question.choices.length <= 2
              ? 'grid-cols-2'
              : question.choices.length <= 4
              ? 'grid-cols-2'
              : 'grid-cols-2 sm:grid-cols-3'
          }`}
        >
          {question.choices.map((choice) => {
            const isWrong = wrongId === choice.id;
            const isEliminated = hintEliminatedIds.includes(choice.id);
            const isTargetAndWon = answeredCorrect && choice.id === question.targetId;
            return (
              <motion.button
                key={choice.id}
                type="button"
                disabled={isEliminated || answeredCorrect}
                whileHover={!answeredCorrect && !isEliminated ? { y: -2, scale: 1.02 } : undefined}
                whileTap={!answeredCorrect && !isEliminated ? { scale: 0.93 } : undefined}
                transition={BOUNCY_CARD_SPRING}
                onClick={(e) => handleSelectChoice(choice, e)}
                className={`min-h-[110px] rounded-[26px] p-3 flex flex-col items-center justify-center gap-1.5 border-2 border-b-4 cursor-pointer transition-opacity ${
                  isTargetAndWon
                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-emerald-800 scale-104 shadow-lg'
                    : isEliminated
                    ? 'bg-slate-100/70 text-slate-400 border-slate-200 opacity-35 cursor-default'
                    : isWrong
                    ? 'bg-rose-100 text-rose-800 border-rose-400 animate-wiggle'
                    : 'bg-gradient-to-b from-white to-indigo-50/60 text-slate-800 border-indigo-200 hover:border-indigo-400 shadow-[0_6px_14px_-6px_rgba(79,70,229,0.22)]'
                }`}
              >
                {choice.swatchHex ? (
                  <div
                    className="w-14 h-14 rounded-2xl border-2 border-white shadow-sm flex items-center justify-center text-3xl"
                    style={{ backgroundColor: choice.swatchHex }}
                  >
                    {choice.emoji}
                  </div>
                ) : (
                  choice.emoji && <span className="text-4xl sm:text-5xl leading-none">{choice.emoji}</span>
                )}
                <span className="font-['Fredoka'] text-xl sm:text-2xl font-bold leading-tight">
                  {choice.label}
                </span>
                {choice.subLabel && (
                  <span
                    className={`text-[11px] font-bold ${
                      isTargetAndWon ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {choice.subLabel}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Compact Bottom Action Bar */}
        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/80">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              loadQuestion(topic, level);
            }}
            className="min-h-[48px] px-4 py-2 rounded-2xl bg-gradient-to-b from-indigo-500 to-indigo-700 hover:brightness-105 text-white text-xs sm:text-sm font-black border-2 border-b-4 border-indigo-900 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              const topics: QuizTopic[] = ['mixed', 'abc', 'numbers', 'colors'];
              const next = topics[(topics.indexOf(topic) + 1) % topics.length];
              handleTopicChange(next);
            }}
            className="min-h-[48px] px-4 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 text-amber-950 text-xs sm:text-sm font-black border-2 border-b-4 border-amber-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>Switch Topic</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </motion.button>
        </div>
      </div>
      <AdMobBanner className="mt-1" />
    </div>
  );
};
