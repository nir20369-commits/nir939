import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Trophy, Volume2, Zap, Star } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import colorCatchHeroImg from '../assets/images/games_color_catch_hero_1797766652540.jpg';

interface ColorBubbleCatchGameProps {
  onStarEarned: (count: number) => void;
}

interface ColorBubbleDef {
  id: string;
  name: string;
  fill: string;
  border: string;
  text: string;
  emoji: string;
}

const COLOR_POOL: ColorBubbleDef[] = [
  { id: 'red', name: 'Red', fill: 'bg-rose-400', border: 'border-rose-600', text: 'text-rose-900', emoji: '🍎' },
  { id: 'blue', name: 'Blue', fill: 'bg-sky-400', border: 'border-sky-600', text: 'text-sky-900', emoji: '💧' },
  { id: 'yellow', name: 'Yellow', fill: 'bg-amber-300', border: 'border-amber-500', text: 'text-amber-900', emoji: '⭐' },
  { id: 'green', name: 'Green', fill: 'bg-emerald-400', border: 'border-emerald-600', text: 'text-emerald-900', emoji: '🍀' },
  { id: 'purple', name: 'Purple', fill: 'bg-purple-400', border: 'border-purple-600', text: 'text-purple-900', emoji: '🍇' },
  { id: 'orange', name: 'Orange', fill: 'bg-orange-400', border: 'border-orange-600', text: 'text-orange-900', emoji: '🍊' },
];

const HIGH_SCORE_KEY = 'kids_color_bubble_catch_high_v1';

interface RoundBubble {
  uid: string;
  color: ColorBubbleDef;
  isTarget: boolean;
  popped: boolean;
}

function buildBubbleWave(difficulty: 'easy' | 'explorer'): {
  target: ColorBubbleDef;
  bubbles: RoundBubble[];
} {
  const poolSize = difficulty === 'easy' ? 4 : 6;
  const activeColors = COLOR_POOL.slice(0, poolSize);
  const target = activeColors[Math.floor(Math.random() * activeColors.length)];
  const totalBubbles = difficulty === 'easy' ? 6 : 9;
  const targetCount = difficulty === 'easy' ? 2 : 3;

  const list: RoundBubble[] = [];
  for (let i = 0; i < targetCount; i += 1) {
    list.push({
      uid: `t_${Date.now()}_${i}_${Math.random()}`,
      color: target,
      isTarget: true,
      popped: false,
    });
  }
  const distractors = activeColors.filter((c) => c.id !== target.id);
  while (list.length < totalBubbles) {
    const col = distractors[Math.floor(Math.random() * distractors.length)];
    list.push({
      uid: `d_${Date.now()}_${list.length}_${Math.random()}`,
      color: col,
      isTarget: false,
      popped: false,
    });
  }
  list.sort(() => Math.random() - 0.5);
  return { target, bubbles: list };
}

export const ColorBubbleCatchGame: React.FC<ColorBubbleCatchGameProps> = ({ onStarEarned }) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'explorer'>('easy');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [wave, setWave] = useState(() => buildBubbleWave('easy'));
  const [wrongUid, setWrongUid] = useState<string | null>(null);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });
  const scoreRef = useRef(0);

  const finishRound = useCallback(
    (finalScore: number) => {
      setPhase('done');
      const starsReward = Math.max(5, Math.min(30, finalScore * 2));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_color_catch', 'minigames', 'Mini Game: Color Bubble Catch');

      if (finalScore > highScore) {
        setHighScore(finalScore);
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
        } catch {
          // Storage fallback
        }
      }
      sounds.playMissionCompleteCheer();
      triggerCelebration({
        title: 'Bubble Catch Hero!',
        subtitle: `You earned +${starsReward} Stars!`,
        icon: '🫧',
        stars: starsReward,
      });
      try {
        confetti({ particleCount: 70, spread: 85, origin: { y: 0.6 } });
      } catch {
        // Confetti fallback
      }
      speakText(`Shabash! You popped ${finalScore} bubbles and earned ${starsReward} stars!`);
    },
    [highScore, onStarEarned]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishRound(scoreRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, finishRound]);

  const startGame = (nextDiff: 'easy' | 'explorer' = difficulty) => {
    sounds.playCartoonChime();
    setDifficulty(nextDiff);
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    setTimeLeft(30);
    setWrongUid(null);
    const nextWave = buildBubbleWave(nextDiff);
    setWave(nextWave);
    setPhase('playing');
    speakText(`Pop all the ${nextWave.target.name} bubbles!`);
  };

  const handlePopBubble = (bubble: RoundBubble) => {
    if (phase !== 'playing' || bubble.popped) return;
    if (bubble.isTarget) {
      sounds.playStarPopBurst(1 + Math.min(combo, 5) * 0.08);
      const nextScore = score + 1;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setCombo((c) => c + 1);

      const updated = wave.bubbles.map((b) =>
        b.uid === bubble.uid ? { ...b, popped: true } : b
      );
      const remainingTargets = updated.filter((b) => b.isTarget && !b.popped).length;
      if (remainingTargets === 0) {
        window.setTimeout(() => {
          const nextWave = buildBubbleWave(difficulty);
          setWave(nextWave);
          speakText(`Pop all the ${nextWave.target.name} bubbles!`);
        }, 260);
      }
      setWave((prev) => ({ ...prev, bubbles: updated }));
    } else {
      sounds.playBoing();
      setCombo(0);
      setWrongUid(bubble.uid);
      speakText(`Oops! Find ${wave.target.name}!`);
      window.setTimeout(() => setWrongUid(null), 400);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-[28px] bg-white border-2 border-[#DCE6F7] shadow-[0_14px_30px_-14px_rgba(38,54,80,0.18)] overflow-hidden">
      {/* Fresh 3D Cartoon Hero Banner */}
      <div className="relative h-36 sm:h-44 overflow-hidden bg-gradient-to-br from-[#DCEEFF] to-[#E3F6E8]">
        <img
          src={colorCatchHeroImg}
          alt="Cute 3D puppy and kitten popping colorful soap bubbles"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2438]/75 via-[#1A2438]/20 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end p-4 sm:p-5 text-white">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                Color Bubble Catch
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-white/90">
                Pop only the matching color bubbles before time runs out!
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-xs font-extrabold flex items-center gap-1.5 shrink-0 tabular-nums">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span>Best {highScore}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-4">
        {phase === 'ready' && (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 bg-[#F5F8FF] p-1.5 rounded-2xl border border-[#DCE6F7] max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setDifficulty('easy');
                }}
                className={`flex-1 min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  difficulty === 'easy'
                    ? 'bg-[#4C91E8] text-white shadow-xs'
                    : 'text-[#77859A] hover:text-[#263650]'
                }`}
              >
                Easy (4 Colors)
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setDifficulty('explorer');
                }}
                className={`flex-1 min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  difficulty === 'explorer'
                    ? 'bg-[#9274E8] text-white shadow-xs'
                    : 'text-[#77859A] hover:text-[#263650]'
                }`}
              >
                Explorer (6 Colors)
              </button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startGame(difficulty)}
              className="cartoon-btn-3d min-h-[52px] px-8 py-3 rounded-[18px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white font-black text-base border-b-[4px] border-b-[#2B64B0] inline-flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Start Bubble Catch</span>
            </motion.button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="space-y-4">
            {/* Live HUD */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F5F8FF] border border-[#DCE6F7] rounded-2xl p-3">
              <div className="flex items-center gap-2">
                <span className={`w-9 h-9 rounded-full ${wave.target.fill} border-2 ${wave.target.border} shadow-sm flex items-center justify-center text-lg`}>
                  {wave.target.emoji}
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#77859A]">
                    Pop Color
                  </div>
                  <div className={`text-base font-black ${wave.target.text} leading-none`}>
                    {wave.target.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(`Pop all the ${wave.target.name} bubbles!`)}
                  aria-label="Hear target color"
                  className="w-10 h-10 rounded-xl bg-[#DCEEFF] hover:bg-[#CDE4FF] text-[#2459A6] flex items-center justify-center cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs font-extrabold tabular-nums">
                {combo >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FFF5D6] text-[#92400E] border border-[#F4D885]">
                    <Zap className="w-3.5 h-3.5 fill-[#F59E0B]" />
                    {combo}×
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-xl bg-white border border-[#DCE6F7] text-[#263650]">
                  Score: {score}
                </span>
                <span className={`px-2.5 py-1 rounded-xl border ${timeLeft <= 7 ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-white border-[#DCE6F7] text-[#4C91E8]'}`}>
                  {timeLeft}s
                </span>
              </div>
            </div>

            {/* Interactive Floating Bubble Grid */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 p-4 rounded-3xl bg-gradient-to-b from-[#EAF5FF] via-[#F5FAFF] to-[#E9F9EE] border-2 border-[#CFE5FF] min-h-[250px] items-center justify-items-center">
              {wave.bubbles.map((b, i) => (
                <motion.button
                  key={b.uid}
                  type="button"
                  disabled={b.popped}
                  animate={
                    b.popped
                      ? { scale: 0, opacity: 0 }
                      : wrongUid === b.uid
                      ? { x: [-6, 6, -4, 0], scale: 0.94 }
                      : { y: [0, i % 2 === 0 ? -6 : 6, 0], scale: 1 }
                  }
                  transition={
                    b.popped
                      ? { duration: 0.22 }
                      : wrongUid === b.uid
                      ? { type: 'tween', duration: 0.28 }
                      : { duration: 2.2 + (i % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }
                  }
                  whileTap={{ scale: 0.88 }}
                  onClick={() => handlePopBubble(b)}
                  aria-label={`${b.color.name} bubble`}
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full ${b.color.fill} border-4 ${b.color.border} shadow-[inset_0_8px_12px_rgba(255,255,255,0.55),0_8px_18px_-6px_rgba(38,54,80,0.3)] flex items-center justify-center text-3xl sm:text-4xl relative ${
                    b.popped ? 'pointer-events-none' : 'cursor-pointer hover:brightness-105'
                  }`}
                >
                  <span className="absolute top-2.5 left-3.5 w-4 h-2.5 rounded-full bg-white/60 -rotate-25 pointer-events-none" />
                  <span>{b.color.emoji}</span>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="text-center space-y-4 py-2">
            <div className="w-16 h-16 rounded-2xl bg-[#FFF5D6] border-2 border-[#F4C86A] mx-auto flex items-center justify-center">
              <Star className="w-9 h-9 text-[#EAB308] fill-[#FACC15]" />
            </div>
            <div>
              <h4 className="text-2xl font-black text-[#263650]">Bubble Hero!</h4>
              <p className="text-sm font-bold text-[#77859A] mt-1 tabular-nums">
                You popped <span className="text-[#4C91E8] font-black">{score}</span> matching bubbles · Earned{' '}
                <span className="text-[#D97706] font-black">+{Math.max(5, Math.min(30, score * 2))} ★</span>
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startGame(difficulty)}
              className="cartoon-btn-3d min-h-[50px] px-7 py-3 rounded-[18px] bg-[#34A853] hover:bg-[#2C9448] text-white font-black text-sm border-b-[4px] border-b-[#227A3A] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};
