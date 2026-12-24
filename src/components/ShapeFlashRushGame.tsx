import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Trophy, Volume2, Zap, Star } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';

interface ShapeFlashRushGameProps {
  onStarEarned: (count: number) => void;
}

interface TargetDef {
  id: string;
  label: string;
  speakLabel: string;
  colorName: string;
  bgHex: string;
  borderHex: string;
  shape: 'circle' | 'star' | 'heart' | 'square' | 'triangle' | 'diamond';
  emoji: string;
}

const TARGET_POOL: TargetDef[] = [
  { id: 'red_heart', label: 'Red Heart', speakLabel: 'Red Heart', colorName: 'Red', bgHex: '#FFE4E6', borderHex: '#F43F5E', shape: 'heart', emoji: '❤️' },
  { id: 'blue_star', label: 'Blue Diamond', speakLabel: 'Blue Diamond', colorName: 'Blue', bgHex: '#DCEEFF', borderHex: '#4C91E8', shape: 'diamond', emoji: '🔷' },
  { id: 'yellow_star', label: 'Yellow Star', speakLabel: 'Yellow Star', colorName: 'Yellow', bgHex: '#FFF6CC', borderHex: '#EAB308', shape: 'star', emoji: '⭐' },
  { id: 'green_circle', label: 'Green Circle', speakLabel: 'Green Circle', colorName: 'Green', bgHex: '#E3F6E8', borderHex: '#34A853', shape: 'circle', emoji: '🟢' },
  { id: 'purple_square', label: 'Purple Square', speakLabel: 'Purple Square', colorName: 'Purple', bgHex: '#EFE9FF', borderHex: '#9274E8', shape: 'square', emoji: '🟪' },
  { id: 'orange_triangle', label: 'Orange Triangle', speakLabel: 'Orange Triangle', colorName: 'Orange', bgHex: '#FCE8DE', borderHex: '#F97316', shape: 'triangle', emoji: '🔺' },
  { id: 'blue_circle', label: 'Blue Circle', speakLabel: 'Blue Circle', colorName: 'Blue', bgHex: '#DCEEFF', borderHex: '#3B82F6', shape: 'circle', emoji: '🔵' },
  { id: 'yellow_moon', label: 'Yellow Moon', speakLabel: 'Yellow Moon', colorName: 'Yellow', bgHex: '#FFF6CC', borderHex: '#F59E0B', shape: 'star', emoji: '🌙' },
  { id: 'pink_flower', label: 'Pink Flower', speakLabel: 'Pink Flower', colorName: 'Pink', bgHex: '#FCE7F3', borderHex: '#EC4899', shape: 'heart', emoji: '🌸' },
];

const HIGH_SCORE_KEY = 'kids_shape_flash_rush_highscore_v1';

function buildRound(optionCount: number): { target: TargetDef; options: TargetDef[] } {
  const shuffled = [...TARGET_POOL].sort(() => Math.random() - 0.5);
  const options = shuffled.slice(0, optionCount);
  const target = options[Math.floor(Math.random() * options.length)];
  return { target, options };
}

export const ShapeFlashRushGame: React.FC<ShapeFlashRushGameProps> = ({ onStarEarned }) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'explorer'>('easy');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [feedbackId, setFeedbackId] = useState<{ id: string; ok: boolean } | null>(null);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });
  const optionCount = difficulty === 'easy' ? 4 : 6;
  const [round, setRound] = useState(() => buildRound(4));
  const scoreRef = useRef(0);
  const comboRef = useRef(0);

  const finishRound = useCallback(
    (finalScore: number) => {
      setPhase('done');
      const starsReward = Math.max(4, Math.min(30, finalScore * 2));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_shape_rush', 'minigames', 'Mini Game: Shape Flash Rush');

      if (finalScore > highScore) {
        setHighScore(finalScore);
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
        } catch {
          // Storage fallback
        }
      }

      sounds.playFanfare();
      try {
        confetti({
          particleCount: 80,
          spread: 100,
          origin: { y: 0.6 },
          colors: ['#4C91E8', '#9274E8', '#FFE5A5', '#34A853', '#FCE8DE'],
        });
      } catch {
        // Fallback
      }
      triggerCelebration({
        title: `Shape Rush Score: ${finalScore}!`,
        subtitle: `Super quick eyes! You earned +${starsReward} Stars!`,
        icon: '⚡',
        stars: starsReward,
        duration: 4200,
      });
      speakText(`Awesome! You matched ${finalScore} shapes and earned ${starsReward} stars!`);
    },
    [highScore, onStarEarned]
  );

  const startGame = (nextDiff: 'easy' | 'explorer' = difficulty) => {
    sounds.playPop();
    setDifficulty(nextDiff);
    scoreRef.current = 0;
    comboRef.current = 0;
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setTimeLeft(30);
    setFeedbackId(null);
    const nextRound = buildRound(nextDiff === 'easy' ? 4 : 6);
    setRound(nextRound);
    setPhase('playing');
    speakText(`Tap the ${nextRound.target.speakLabel}!`);
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          window.setTimeout(() => finishRound(scoreRef.current), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, finishRound]);

  const handleTapOption = (opt: TargetDef) => {
    if (phase !== 'playing') return;
    if (opt.id === round.target.id) {
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      const nextScore = scoreRef.current + (nextCombo >= 3 ? 2 : 1);
      scoreRef.current = nextScore;
      setScore(nextScore);
      setFeedbackId({ id: opt.id, ok: true });
      sounds.playStarPopBurst(Math.min(1.5, 0.95 + nextCombo * 0.08));

      window.setTimeout(() => {
        const nextRound = buildRound(optionCount);
        setRound(nextRound);
        setFeedbackId(null);
        speakText(nextRound.target.speakLabel);
      }, 220);
    } else {
      comboRef.current = 0;
      setCombo(0);
      setFeedbackId({ id: opt.id, ok: false });
      sounds.playBoing();
      speakText(`Oops! Find the ${round.target.speakLabel}!`);
      window.setTimeout(() => setFeedbackId(null), 420);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-[28px] p-4 sm:p-6 border border-[#DCE6F7] shadow-[0_14px_32px_-14px_rgba(38,54,80,0.14)] flex flex-col items-center text-center gap-4">
      {/* Top Status Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-[14px] bg-[#EFE9FF] border border-[#D4C5FA] flex items-center justify-center text-[#9274E8]">
            <Zap className="w-5 h-5 fill-[#9274E8]" />
          </div>
          <div className="text-left">
            <h3 className="text-base sm:text-lg font-extrabold text-[#263650] leading-tight">
              Shape Flash Rush
            </h3>
            <p className="text-xs font-semibold text-[#77859A]">
              Spot &amp; tap shapes before time runs out!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF8E3] border border-[#F4C86A] text-[#263650]">
            <Trophy className="w-3.5 h-3.5 text-[#DDA027]" />
            Best: {highScore}
          </span>
          {phase === 'playing' && (
            <>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#DCEEFF] border border-[#B8D8FF] text-[#2459A6]">
                ⏱ {timeLeft}s
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E3F6E8] border border-[#BBE8C7] text-[#2E8B57]">
                <Star className="w-3.5 h-3.5 fill-[#2E8B57]" />
                {score}
              </span>
            </>
          )}
        </div>
      </div>

      {phase === 'ready' && (
        <div className="w-full py-6 px-4 rounded-[22px] bg-[#F5F8FF] border border-[#DCE6F7] flex flex-col items-center gap-4">
          <div className="flex items-center justify-center gap-3 text-4xl sm:text-5xl">
            <span className="animate-float">⭐</span>
            <span className="animate-float" style={{ animationDelay: '0.2s' }}>🔷</span>
            <span className="animate-float" style={{ animationDelay: '0.4s' }}>❤️</span>
            <span className="animate-float" style={{ animationDelay: '0.6s' }}>🟢</span>
          </div>
          <p className="text-sm font-bold text-[#263650] max-w-md">
            Choose your age mode and race for 30 seconds! Hit a 3× combo to earn double points per tap.
          </p>

          <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startGame('easy')}
              className="cartoon-btn-3d min-h-[54px] px-4 py-3 rounded-[16px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white font-extrabold text-sm border-b-[4px] border-b-[#2B64B0] cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Easy (Ages 2–4)</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startGame('explorer')}
              className="cartoon-btn-3d min-h-[54px] px-4 py-3 rounded-[16px] bg-gradient-to-b from-[#9274E8] to-[#7B5CD6] text-white font-extrabold text-sm border-b-[4px] border-b-[#5A3FB5] cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Explorer (5–8)</span>
            </motion.button>
          </div>
        </div>
      )}

      {phase === 'playing' && (
        <div className="w-full space-y-4">
          {/* Timer bar */}
          <div className="w-full h-3 rounded-full bg-[#DCEEFF] overflow-hidden border border-[#B8D8FF]">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                timeLeft <= 6
                  ? 'bg-gradient-to-r from-[#F97316] to-[#EF4444]'
                  : 'bg-gradient-to-r from-[#4C91E8] to-[#9274E8]'
              }`}
              style={{ width: `${(timeLeft / 30) * 100}%` }}
            />
          </div>

          {/* Target Prompt */}
          <div className="w-full p-3.5 sm:p-4 rounded-[22px] bg-[#F5F8FF] border border-[#DCE6F7] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-left">
              <span className="text-xs font-extrabold uppercase tracking-wide text-[#77859A]">
                Tap the
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-[#263650]">
                {round.target.label}!
              </span>
              {combo >= 3 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFE5A5] text-[#263650] text-[11px] font-extrabold">
                  🔥 {combo}× Combo!
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => speakText(`Tap the ${round.target.speakLabel}!`)}
              className="min-h-[44px] px-3 rounded-[14px] bg-white hover:bg-[#DCEEFF] border border-[#DCE6F7] text-[#4C91E8] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Hear</span>
            </button>
          </div>

          {/* Option Grid */}
          <div
            className={`grid gap-3 w-full ${
              optionCount === 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {round.options.map((opt) => {
              const isFeedback = feedbackId?.id === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => handleTapOption(opt)}
                  style={{
                    backgroundColor: opt.bgHex,
                    borderColor: isFeedback
                      ? feedbackId.ok
                        ? '#34A853'
                        : '#EF4444'
                      : opt.borderHex,
                  }}
                  className={`min-h-[108px] sm:min-h-[124px] p-4 rounded-[22px] border-2 border-b-[5px] flex flex-col items-center justify-center gap-2 cursor-pointer shadow-sm transition-transform ${
                    isFeedback && !feedbackId.ok ? 'animate-shake' : ''
                  } ${isFeedback && feedbackId.ok ? 'scale-105 ring-4 ring-[#34A853]/30' : ''}`}
                >
                  <span className="text-4xl sm:text-5xl drop-shadow-sm leading-none">
                    {opt.emoji}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#263650]">
                    {opt.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="w-full py-6 px-4 rounded-[22px] bg-[#F5F8FF] border border-[#DCE6F7] flex flex-col items-center gap-3">
          <div className="text-5xl">🏆</div>
          <h4 className="text-2xl font-extrabold text-[#263650]">
            Score: {score} Points!
          </h4>
          <p className="text-xs sm:text-sm font-bold text-[#77859A]">
            Best Combo: <span className="text-[#9274E8] font-extrabold">{bestCombo}×</span> · High Score:{' '}
            <span className="text-[#4C91E8] font-extrabold">{highScore}</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startGame(difficulty)}
              className="cartoon-btn-3d min-h-[48px] px-5 py-2.5 rounded-[16px] bg-[#4C91E8] hover:bg-[#3A7FD6] text-white font-extrabold text-sm border-b-[4px] border-b-[#2B64B0] cursor-pointer inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </motion.button>
            <button
              type="button"
              onClick={() => setPhase('ready')}
              className="min-h-[48px] px-4 py-2.5 rounded-[16px] bg-white hover:bg-[#DCEEFF] text-[#263650] border border-[#DCE6F7] font-extrabold text-sm cursor-pointer"
            >
              Switch Mode
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
