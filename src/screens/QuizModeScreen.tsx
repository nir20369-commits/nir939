import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Sparkles, Flame, HelpCircle, ChevronRight } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { getStoredProgress, recordMissionProgress } from '../services/storage';
import { getActiveWandChimeId } from '../data/magicianWands';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import quizOwlHero from '../assets/images/quiz_owl_star_stage_1797507937319.jpg';

interface QuizModeScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

type QuizTopic = 'mixed' | 'abc' | 'numbers' | 'colors';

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

function buildQuestion(topic: QuizTopic): QuizQuestion {
  const chosenTopic: Exclude<QuizTopic, 'mixed'> =
    topic === 'mixed'
      ? (['abc', 'numbers', 'colors'] as const)[Math.floor(Math.random() * 3)]
      : topic;

  const uid = `${chosenTopic}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  if (chosenTopic === 'abc') {
    const pool = [...ABC_ITEMS].sort(() => Math.random() - 0.5).slice(0, 4);
    const target = pool[0];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return {
      id: uid,
      topic: 'abc',
      prompt: `Find letter ${target.id} for ${target.word}!`,
      spokenPrompt: `Can you find the letter ${target.id}? ${target.id} is for ${target.word}!`,
      hint: `Listen to the sound ${target.phonics} as in ${target.word}!`,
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
    const isCounting = Math.random() > 0.45;
    if (isCounting) {
      const count = Math.floor(Math.random() * 9) + 2; // 2..10
      const distractors = new Set<number>([count]);
      while (distractors.size < 4) {
        distractors.add(Math.floor(Math.random() * 10) + 1);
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
        prompt: `Count the stars! How many?`,
        spokenPrompt: `Count the stars carefully! How many stars do you see?`,
        hint: `Try pointing to each star: 1, 2, 3... up to ${count}!`,
        targetId: String(count),
        visualCenter: '⭐'.repeat(count),
        choices,
      };
    }

    const nums = Array.from({ length: 20 }, (_, i) => i + 1)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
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
      prompt: `Tap number ${target} (${NUMBER_WORDS[target]})!`,
      spokenPrompt: `Where is number ${NUMBER_WORDS[target]}?`,
      hint: `Look for the number ${target}!`,
      targetId: String(target),
      visualCenter: '🔢',
      choices,
    };
  }

  // colors & shapes
  const pool = [...COLOR_SHAPE_ITEMS].sort(() => Math.random() - 0.5).slice(0, 4);
  const target = pool[0];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return {
    id: uid,
    topic: 'colors',
    prompt: `Find ${target.label}!`,
    spokenPrompt: `Can you tap ${target.label}?`,
    hint: `Look for ${target.label} like ${target.emoji}!`,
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
  const [question, setQuestion] = useState<QuizQuestion>(() => buildQuestion('mixed'));
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadQuestion = useCallback((nextTopic: QuizTopic) => {
    const q = buildQuestion(nextTopic);
    setQuestion(q);
    setWrongId(null);
    setAnsweredCorrect(false);
    setFeedback(null);
  }, []);

  useEffect(() => {
    speakText(question.spokenPrompt);
  }, [question.id, question.spokenPrompt]);

  const handleTopicChange = (next: QuizTopic) => {
    sounds.playPop();
    setTopic(next);
    loadQuestion(next);
  };

  const handleSelectChoice = (
    choice: QuizChoice,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (answeredCorrect) return;
    const sourceEl = e.currentTarget;

    if (choice.id === question.targetId) {
      setAnsweredCorrect(true);
      setWrongId(null);
      const nextScore = score + 1;
      const nextStreak = streak + 1;
      setScore(nextScore);
      setStreak(nextStreak);

      const isStreakBonus = nextStreak > 0 && nextStreak % 3 === 0;
      const starsAwarded = isStreakBonus ? 5 : 2;
      const stored = getStoredProgress();
      triggerMagicBurstFromElement(sourceEl, 'card');
      fireWandConfetti({
        particleCount: isStreakBonus ? 72 : 30,
        spread: isStreakBonus ? 82 : 58,
        origin: { y: 0.62 },
      });
      if (!isStreakBonus) {
        sounds.playWandWinChime(getActiveWandChimeId(stored));
      }
      onStarEarned(starsAwarded);
      recordMissionProgress('abc_lesson', 1);
      triggerStarFlight({
        amount: starsAwarded,
        sourceElement: sourceEl,
        label: isStreakBonus ? `${nextStreak} Streak!` : 'Correct!',
      });

      if (isStreakBonus) {
        setFeedback(`Amazing ${nextStreak}-in-a-row streak! +${starsAwarded} ⭐`);
        speakText(`Awesome! ${nextStreak} in a row! You won ${starsAwarded} bonus stars!`);
        triggerCelebration({
          title: `${nextStreak} Quiz Streak!`,
          subtitle: `You answered ${nextStreak} voice quiz questions in a row!`,
          icon: '🏆',
          stars: starsAwarded,
        });
      } else {
        setFeedback(`Great job! That's ${choice.label}! +${starsAwarded} ⭐`);
        speakText(`Yay! Correct! ${choice.label}!`);
      }

      setTimeout(() => {
        loadQuestion(topic);
      }, 1350);
    } else {
      sounds.playBoing();
      setStreak(0);
      setWrongId(choice.id);
      setFeedback(`Oops, that's ${choice.label}. Try again!`);
      speakText(`Oops! That is ${choice.label}. ${question.hint}`);
      setTimeout(() => {
        setWrongId((curr) => (curr === choice.id ? null : curr));
      }, 750);
    }
  };

  return (
    <div className="flex-1 w-full text-[#24324D] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none gap-3">
      {/* 3D Cartoon Hero Banner */}
      <div className="max-w-3xl w-full mx-auto">
        <GameHeroBanner
          compact
          imageSrc={quizOwlHero}
          imageAlt="Friendly 3D cartoon owl on a glowing star quiz stage"
          kicker="VOICE QUIZ ARENA"
          title="Smart Star Quiz"
          subtitle="Listen closely, pick the right answer, and build a winning streak!"
          voiceGuide={question.spokenPrompt}
          borderClassName="border-indigo-200"
          bgClassName="bg-gradient-to-br from-indigo-100 to-purple-200"
          rightSlot={
            <div className="min-h-[44px] px-3 rounded-[16px] bg-amber-300/95 border-b-[3px] border-amber-500 text-amber-950 font-black text-xs flex items-center gap-1.5 shadow-md tabular-nums">
              <Flame className="w-4 h-4 text-orange-600 fill-orange-500" />
              <span>{streak}</span>
            </div>
          }
        />
      </div>

      {/* Frosted 8D Topic Selector (Compact 2-column grid on mobile) */}
      <div className="max-w-3xl w-full mx-auto ks-home-section-glass rounded-[26px] p-2.5 sm:p-3">
        <div
          role="tablist"
          aria-label="Quiz Topics"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {[
            { id: 'mixed' as QuizTopic, emoji: '🌟', label: 'Mix All' },
            { id: 'abc' as QuizTopic, emoji: '🔤', label: 'ABCs' },
            { id: 'numbers' as QuizTopic, emoji: '🔢', label: 'Numbers' },
            { id: 'colors' as QuizTopic, emoji: '🎨', label: 'Colors & Shapes' },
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
                className={`ui-option-tile min-h-[50px] px-2.5 py-2 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer border-2 border-b-4 ${
                  active
                    ? 'ui-option-tile-active bg-gradient-to-b from-indigo-400 to-purple-600 text-white border-indigo-800 shadow-[0_6px_14px_-4px_rgba(99,102,241,0.45)]'
                    : 'bg-white/90 text-slate-700 border-indigo-200 hover:bg-indigo-50'
                }`}
              >
                <span className="ui-option-icon text-base leading-none" aria-hidden="true">{item.emoji}</span>
                <span className="whitespace-nowrap">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Frosted 8D Score, Streak & Hint Header */}
      <div className="max-w-3xl w-full mx-auto ks-home-section-glass rounded-[24px] p-2.5 sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="min-h-[42px] flex items-center gap-1.5 bg-white/92 px-3 py-1.5 rounded-2xl border-2 border-amber-200 shadow-2xs text-xs font-black text-amber-900 tabular-nums">
            <span>🎯 Score:</span>
            <span className="text-amber-600">{score}</span>
          </div>

          <div className="min-h-[42px] flex items-center gap-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white px-3 py-1.5 rounded-2xl shadow-2xs text-xs font-black tabular-nums">
            <Flame className="w-3.5 h-3.5 fill-yellow-200" />
            <span>Streak: {streak}</span>
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playPop();
            speakText(question.hint);
          }}
          className="min-h-[44px] flex items-center gap-1.5 bg-sky-100 hover:bg-sky-200 text-sky-900 px-3.5 py-1.5 rounded-2xl border-2 border-b-3 border-sky-300 text-xs font-black cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Hint</span>
        </motion.button>
      </div>

      {/* Frosted 8D Main Question Card */}
      <div className="max-w-3xl w-full mx-auto flex-1 ui-8d-card-spring bg-white/82 backdrop-blur-md rounded-[30px] p-4 sm:p-6 border-2 border-white/95 shadow-[0_18px_36px_-14px_rgba(37,59,105,0.22)] flex flex-col justify-between gap-4">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 bg-indigo-50/95 text-indigo-800 px-3 py-1 rounded-full border border-indigo-200 text-[11px] font-black uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Voice Quiz Challenge</span>
          </div>

          <h2 className="font-['Fredoka'] text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
            {question.prompt}
          </h2>

          {question.visualCenter && (
            <div className="py-1.5 text-4xl sm:text-5xl tracking-wider leading-relaxed break-words drop-shadow-xs">
              {question.visualCenter}
            </div>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              speakText(question.spokenPrompt);
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 px-4 py-2 rounded-2xl border-2 border-b-4 border-amber-300 text-xs font-black cursor-pointer shadow-2xs"
          >
            <Volume2 className="w-4 h-4 text-amber-700" />
            <span>Hear Question Again</span>
          </motion.button>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={BOUNCY_CARD_SPRING}
            className={`p-2.5 rounded-2xl text-center text-xs sm:text-sm font-black border-2 ${
              answeredCorrect
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-rose-50 text-rose-800 border-rose-300'
            }`}
          >
            {feedback}
          </motion.div>
        )}

        {/* 2x2 Tactile Spring Answer Grid */}
        <div className="grid grid-cols-2 gap-3">
          {question.choices.map((choice) => {
            const isWrong = wrongId === choice.id;
            const isTargetAndWon = answeredCorrect && choice.id === question.targetId;
            return (
              <motion.button
                key={choice.id}
                type="button"
                whileHover={!answeredCorrect ? { y: -2, scale: 1.02 } : undefined}
                whileTap={!answeredCorrect ? { scale: 0.93 } : undefined}
                transition={BOUNCY_CARD_SPRING}
                onClick={(e) => handleSelectChoice(choice, e)}
                className={`min-h-[100px] rounded-[26px] p-3 flex flex-col items-center justify-center gap-1 border-2 border-b-4 cursor-pointer ${
                  isTargetAndWon
                    ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-emerald-800 scale-104 shadow-lg'
                    : isWrong
                    ? 'bg-rose-100 text-rose-800 border-rose-400 animate-wiggle'
                    : 'bg-gradient-to-b from-white to-indigo-50/60 text-slate-800 border-indigo-200 hover:border-indigo-400 shadow-[0_6px_14px_-6px_rgba(79,70,229,0.22)]'
                }`}
              >
                {choice.swatchHex ? (
                  <div
                    className="w-11 h-11 rounded-2xl border-2 border-white shadow-sm flex items-center justify-center text-xl"
                    style={{ backgroundColor: choice.swatchHex }}
                  >
                    {choice.emoji}
                  </div>
                ) : (
                  choice.emoji && <span className="text-3xl">{choice.emoji}</span>
                )}
                <span className="font-['Fredoka'] text-lg sm:text-xl font-bold leading-tight">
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

        {/* Compact 2-Column Mobile Bottom Action Thumb Bar */}
        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/80">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              loadQuestion(topic);
            }}
            className="min-h-[48px] px-4 py-2 rounded-2xl bg-gradient-to-b from-indigo-500 to-indigo-700 hover:brightness-105 text-white text-xs sm:text-sm font-black border-2 border-b-4 border-indigo-900 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>Next Question</span>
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
            <span>Next Topic</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </motion.button>
        </div>
      </div>
      <AdMobBanner className="mt-1" />
    </div>
  );
};
