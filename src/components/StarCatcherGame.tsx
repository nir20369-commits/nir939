import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Star, Trophy, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import starCatcherSkyBg from '../assets/images/star_catcher_sky_bg_1797676301156.jpg';

type FallingKind = 'star' | 'gem' | 'crown' | 'cloud';

interface FallingItem {
  id: number;
  x: number; // % 8..92
  y: number; // % -12..108
  speed: number;
  kind: FallingKind;
  wobble: number;
}

interface FloatingPop {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

const HIGH_SCORE_KEY = 'kids_star_catcher_highscore_v1';

const ITEM_CONFIG: Record<FallingKind, { emoji: string; points: number; label: string; color: string }> = {
  star: { emoji: '⭐', points: 1, label: '+1', color: 'text-amber-300' },
  gem: { emoji: '💎', points: 3, label: '+3', color: 'text-sky-200' },
  crown: { emoji: '👑', points: 5, label: '+5', color: 'text-yellow-200' },
  cloud: { emoji: '😴', points: 0, label: 'Oops!', color: 'text-rose-200' },
};

interface StarCatcherGameProps {
  onStarEarned: (count: number) => void;
}

export const StarCatcherGame: React.FC<StarCatcherGameProps> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });
  const [items, setItems] = useState<FallingItem[]>([]);
  const [pops, setPops] = useState<FloatingPop[]>([]);
  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);

  const addPop = useCallback((x: number, y: number, text: string, color: string) => {
    const popId = Date.now() + Math.random();
    setPops((prev) => [...prev.slice(-8), { id: popId, x, y, text, color }]);
    window.setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== popId));
    }, 650);
  }, []);

  const finishRound = useCallback(
    (finalScore: number) => {
      setPhase('done');
      setItems([]);
      const starsReward = Math.max(5, Math.min(25, Math.round(finalScore * 0.6)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_star_catcher', 'minigames', 'Mini Game: Star Catcher');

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
          particleCount: 85,
          spread: 110,
          origin: { y: 0.58 },
          colors: ['#FFD54F', '#38BDF8', '#A78BFA', '#FB7185', '#34D399'],
        });
      } catch {
        // Confetti fallback
      }
      triggerCelebration({
        title: `Star Catcher Score: ${finalScore}!`,
        subtitle: `Shabash! You caught glowing stars and earned +${starsReward} Stars!`,
        icon: '🌟',
        stars: starsReward,
        duration: 4200,
      });
      speakText(`Wah! You scored ${finalScore} points and earned ${starsReward} stars!`);
    },
    [highScore, onStarEarned]
  );

  const startGame = () => {
    sounds.playPop();
    scoreRef.current = 0;
    setScore(0);
    setCombo(0);
    setTimeLeft(30);
    setItems([]);
    setPops([]);
    setPhase('playing');
    speakText('Girti hui stars pakdo! Tap the golden stars, gems, and crowns!');
  };

  // Timer tick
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

  // Spawner
  useEffect(() => {
    if (phase !== 'playing') return;
    const spawner = window.setInterval(() => {
      const roll = Math.random();
      const kind: FallingKind =
        roll < 0.56 ? 'star' : roll < 0.78 ? 'gem' : roll < 0.88 ? 'crown' : 'cloud';
      const newItem: FallingItem = {
        id: nextIdRef.current++,
        x: 10 + Math.random() * 80,
        y: -10,
        speed: kind === 'crown' ? 0.85 : kind === 'gem' ? 0.72 : 0.52 + Math.random() * 0.25,
        kind,
        wobble: Math.random() * Math.PI * 2,
      };
      setItems((prev) => [...prev.slice(-11), newItem]);
    }, 620);
    return () => window.clearInterval(spawner);
  }, [phase]);

  // Falling physics loop
  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;
    let t = 0;
    const step = () => {
      t += 0.05;
      setItems((prev) =>
        prev
          .map((item) => ({
            ...item,
            y: item.y + item.speed,
            x: Math.max(8, Math.min(92, item.x + Math.sin(t + item.wobble) * 0.14)),
          }))
          .filter((item) => item.y < 110)
      );
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  const handleCatch = (item: FallingItem) => {
    const cfg = ITEM_CONFIG[item.kind];
    setItems((prev) => prev.filter((i) => i.id !== item.id));

    if (item.kind === 'cloud') {
      sounds.playBoing();
      setCombo(0);
      addPop(item.x, item.y, 'Sleepy!', cfg.color);
      return;
    }

    const nextCombo = combo + 1;
    const bonus = nextCombo >= 4 ? 1 : 0;
    const earned = cfg.points + bonus;
    const nextScore = scoreRef.current + earned;
    scoreRef.current = nextScore;
    setScore(nextScore);
    setCombo(nextCombo);
    sounds.playStarPopBurst(0.95 + Math.min(nextCombo, 8) * 0.06);
    addPop(item.x, item.y, bonus ? `+${earned} Combo!` : cfg.label, cfg.color);
  };

  return (
    <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border border-amber-200 shadow-lg space-y-3.5">
      {/* Clean Single-Row Scoreboard */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-black tabular-nums">
        <div className="flex items-center gap-3 text-slate-800">
          <span className="inline-flex items-center gap-1 text-amber-700">
            <Star className="w-4 h-4 fill-amber-400 text-amber-600" />
            {score} pts
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-sky-700">{timeLeft}s left</span>
          {combo >= 3 && (
            <>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-rose-600">{combo}x combo</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-slate-500 font-bold text-xs">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            Best: {highScore}
          </span>
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              speakText('Tap falling stars, gems, and crowns before time runs out! Skip the sleepy faces!');
            }}
            aria-label="Hear game instructions"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Playable 3D Sky Arena */}
      <div className="relative w-full h-[320px] sm:h-[360px] rounded-2xl overflow-hidden shadow-inner border border-sky-200 bg-indigo-900 select-none touch-manipulation">
        <img
          src={starCatcherSkyBg}
          alt="Magical twilight sky meadow"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
        <div className="absolute inset-0 bg-slate-950/15 pointer-events-none" />

        {/* Falling Catchable Items */}
        {phase === 'playing' &&
          items.map((item) => {
            const cfg = ITEM_CONFIG[item.kind];
            return (
              <button
                key={item.id}
                type="button"
                onPointerDown={() => handleCatch(item)}
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                aria-label={item.kind === 'cloud' ? 'Sleepy face - skip' : `Catch ${item.kind}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-[2px] border border-white/60 shadow-lg flex items-center justify-center text-3xl sm:text-4xl cursor-pointer active:scale-75 transition-transform"
              >
                <span className="drop-shadow-md">{cfg.emoji}</span>
              </button>
            );
          })}

        {/* Floating Score Pops */}
        {pops.map((pop) => (
          <motion.span
            key={pop.id}
            initial={{ opacity: 1, y: 0, scale: 0.9 }}
            animate={{ opacity: 0, y: -34, scale: 1.25 }}
            transition={{ duration: 0.6 }}
            style={{ left: `${pop.x}%`, top: `${pop.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none font-black text-base drop-shadow-md whitespace-nowrap ${pop.color}`}
          >
            {pop.text}
          </motion.span>
        ))}

        {/* Ready Overlay */}
        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[3px] flex flex-col items-center justify-center text-center p-5 text-white space-y-3">
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
              Star Catcher Arcade
            </h3>
            <p className="text-xs sm:text-sm font-medium text-amber-100 max-w-sm leading-relaxed">
              Tap glowing ⭐ (+1), 💎 (+3), and 👑 (+5) as they fall from the sky! Skip sleepy faces (😴) to keep your combo streak.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={startGame}
              className="min-h-[48px] px-7 py-3 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-black text-sm sm:text-base border-b-4 border-amber-700 shadow-lg cursor-pointer inline-flex items-center gap-2"
            >
              <Play className="w-5 h-5 fill-amber-950" />
              <span>Start Catching</span>
            </motion.button>
          </div>
        )}

        {/* Done Overlay */}
        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm flex flex-col items-center justify-center text-center p-5 text-white space-y-3">
            <div className="text-4xl">🎉</div>
            <h3 className="text-2xl font-black tabular-nums">
              Awesome! {score} Points
            </h3>
            <p className="text-sm font-semibold text-amber-200 tabular-nums">
              Best Score: {highScore} · Rewards added to your Stars!
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={startGame}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-sm border-b-4 border-emerald-800 shadow-lg cursor-pointer inline-flex items-center gap-2"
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
