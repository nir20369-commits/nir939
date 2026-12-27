import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import gardenArenaBg from '../assets/images/game_arena_garden_burrows_8d_1798359495163.jpg';

type GamePhase = 'ready' | 'playing' | 'done';

type CritterKind = 'bunny' | 'fox' | 'frog' | 'owl' | 'golden' | 'sleepy';

interface CritterSlot {
  holeIdx: number;
  kind: CritterKind;
  popped: boolean;
  hit: boolean;
  expiresAt: number;
}

const CRITTER_META: Record<CritterKind, { emoji: string; label: string; points: number; bg: string; isBad?: boolean }> = {
  bunny: { emoji: '🐰', label: 'Bunny!', points: 2, bg: 'from-pink-200 to-rose-300' },
  fox: { emoji: '🦊', label: 'Fox!', points: 3, bg: 'from-orange-200 to-amber-300' },
  frog: { emoji: '🐸', label: 'Frog!', points: 2, bg: 'from-emerald-200 to-lime-300' },
  owl: { emoji: '🦉', label: 'Owl!', points: 4, bg: 'from-indigo-200 to-purple-300' },
  golden: { emoji: '👑', label: 'GOLD!', points: 8, bg: 'from-yellow-200 to-amber-400' },
  sleepy: { emoji: '😴', label: 'Oops!', points: 0, bg: 'from-slate-300 to-slate-400', isBad: true },
};

const HIGH_SCORE_KEY = 'kids_whack_critter_high_v1';
const TOTAL_HOLES = 9;

interface ColorBubbleCatchGameProps {
  onStarEarned: (count: number) => void;
}

export const ColorBubbleCatchGame: React.FC<ColorBubbleCatchGameProps> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [combo, setCombo] = useState(0);
  const [replayCount, setReplayCount] = useState(0);
  const [slots, setSlots] = useState<CritterSlot[]>(() =>
    Array.from({ length: TOTAL_HOLES }, (_, i) => ({
      holeIdx: i,
      kind: 'bunny',
      popped: false,
      hit: false,
      expiresAt: 0,
    }))
  );
  const [popNotice, setPopNotice] = useState<{ holeIdx: number; text: string; bad?: boolean } | null>(null);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const feverActive = combo >= 5;

  const finishRound = useCallback(
    (finalScore: number) => {
      setPhase('done');
      setSlots((prev) => prev.map((s) => ({ ...s, popped: false, hit: false })));
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.45)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_whack_critter', 'minigames', 'Live Game: Giggle Critter Pop');

      setHighScore((prev) => {
        if (finalScore > prev) {
          try {
            localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
          } catch {
            // ignore
          }
          return finalScore;
        }
        return prev;
      });

      sounds.playFanfare();
      try {
        confetti({ particleCount: 85, spread: 105, origin: { y: 0.58 } });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Critter Pop: ${finalScore} pts!`,
        subtitle: `Shabash Champion! Tumne +${starsReward} Stars jeete!`,
        icon: '🐰',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Wah! Giggle Critter Pop mein ${finalScore} points aur ${starsReward} stars jeete!`);
    },
    [onStarEarned]
  );

  const startGame = useCallback(
    (isReplay = false) => {
      sounds.playPop();
      scoreRef.current = 0;
      comboRef.current = 0;
      setScore(0);
      setCombo(0);
      setTimeLeft(35);
      setPopNotice(null);
      setSlots(
        Array.from({ length: TOTAL_HOLES }, (_, i) => ({
          holeIdx: i,
          kind: 'bunny',
          popped: false,
          hit: false,
          expiresAt: 0,
        }))
      );
      if (isReplay) {
        setReplayCount((c) => c + 1);
        onStarEarned(5);
      }
      setPhase('playing');
      speakText(
        isReplay
          ? 'Replay Bonus! Plus 5 stars! Happy critters par jaldi tap karo!'
          : 'Garden mein jo bhi cute critter nikle us par tap karo! Sleepy cloud se bachna!'
      );
    },
    [onStarEarned]
  );

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(timer);
          finishRound(scoreRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, finishRound]);

  // Live burrow pop-up spawner
  useEffect(() => {
    if (phase !== 'playing') return;
    const spawn = () => {
      const now = Date.now();
      setSlots((prev) => {
        const next = prev.map((s) =>
          s.popped && now > s.expiresAt ? { ...s, popped: false, hit: false } : s
        );
        const hidden = next.filter((s) => !s.popped);
        const activeCount = next.filter((s) => s.popped && !s.hit).length;
        if (hidden.length > 0 && activeCount < 3) {
          const pick = hidden[Math.floor(Math.random() * hidden.length)];
          const roll = Math.random();
          let kind: CritterKind = 'bunny';
          if (roll < 0.25) kind = 'bunny';
          else if (roll < 0.45) kind = 'frog';
          else if (roll < 0.65) kind = 'fox';
          else if (roll < 0.78) kind = 'owl';
          else if (roll < 0.87) kind = 'golden';
          else kind = 'sleepy';
          next[pick.holeIdx] = {
            holeIdx: pick.holeIdx,
            kind,
            popped: true,
            hit: false,
            expiresAt: now + (kind === 'golden' ? 1450 : 1850 + Math.random() * 550),
          };
        }
        return next;
      });
    };
    spawn();
    const id = window.setInterval(spawn, 620);
    return () => window.clearInterval(id);
  }, [phase]);

  const handleWhack = (slot: CritterSlot) => {
    if (phase !== 'playing' || !slot.popped || slot.hit) return;
    const meta = CRITTER_META[slot.kind];

    setSlots((prev) =>
      prev.map((s) => (s.holeIdx === slot.holeIdx ? { ...s, hit: true, expiresAt: Date.now() + 260 } : s))
    );

    if (meta.isBad) {
      sounds.playBoing();
      comboRef.current = 0;
      setCombo(0);
      setPopNotice({ holeIdx: slot.holeIdx, text: 'Oops!', bad: true });
      window.setTimeout(() => setPopNotice(null), 550);
      return;
    }

    const nextCombo = comboRef.current + 1;
    comboRef.current = nextCombo;
    setCombo(nextCombo);
    const mult = nextCombo >= 5 ? 2 : 1;
    const gained = meta.points * mult;
    scoreRef.current += gained;
    setScore(scoreRef.current);

    sounds.playStarPopBurst(1 + Math.min(0.45, nextCombo * 0.05));
    if (nextCombo === 5) {
      speakText('Fever mode ON! Double points!');
    }
    setPopNotice({
      holeIdx: slot.holeIdx,
      text: mult > 1 ? `+${gained} x2!` : `+${gained}`,
    });
    window.setTimeout(() => setPopNotice(null), 520);
  };

  return (
    <div className="w-full space-y-3 select-none">
      {/* Live HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 border-2 border-emerald-200 shadow-sm">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-black tabular-nums">
          <span className="text-emerald-950">Score: {score}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-amber-700">Best: {highScore}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={timeLeft <= 7 ? 'text-rose-600' : 'text-sky-700'}>{timeLeft}s</span>
          {feverActive && <span className="text-fuchsia-700">FEVER x2!</span>}
        </div>
        <button
          type="button"
          onClick={() => speakText('Garden mein khilte hue critters par tap karo! 5 streak se double points!')}
          className="min-h-[36px] px-2.5 rounded-xl bg-emerald-100 text-emerald-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Help</span>
        </button>
      </div>

      {/* Live 3D Garden Meadow Burrow Arena */}
      <div className="relative w-full min-h-[350px] sm:min-h-[400px] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-emerald-300 p-4 sm:p-6 flex flex-col justify-center">
        <img
          src={gardenArenaBg}
          alt="Sunny 3D cartoon backyard garden meadow"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />

        {/* Fever Progress Bar */}
        {phase === 'playing' && (
          <div className="relative z-10 max-w-md mx-auto w-full mb-4 bg-white/95 rounded-full p-1 border-2 border-emerald-300 shadow-sm flex items-center gap-2">
            <span className="text-[11px] font-black text-emerald-950 pl-2 whitespace-nowrap">
              {feverActive ? 'FEVER x2' : `Combo ${combo}/5`}
            </span>
            <div className="flex-1 h-2.5 bg-emerald-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-pink-500 to-fuchsia-500 transition-all duration-150"
                style={{ width: `${Math.min(100, (combo / 5) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* 3x3 Live Garden Burrows Grid */}
        <div className="relative z-10 grid grid-cols-3 gap-3 sm:gap-5 max-w-lg mx-auto w-full">
          {slots.map((slot) => {
            const meta = CRITTER_META[slot.kind];
            const notice = popNotice?.holeIdx === slot.holeIdx ? popNotice : null;

            return (
              <button
                key={slot.holeIdx}
                type="button"
                onClick={() => handleWhack(slot)}
                className="relative h-24 sm:h-28 flex flex-col items-center justify-end cursor-pointer focus:outline-none active:scale-95 transition-transform"
              >
                {/* Pop Notice */}
                {notice && (
                  <motion.span
                    initial={{ y: 0, opacity: 1, scale: 0.7 }}
                    animate={{ y: -26, opacity: 0, scale: 1.25 }}
                    transition={{ duration: 0.45 }}
                    className={`absolute -top-2 z-20 text-sm font-black px-2 py-0.5 rounded-full border border-white shadow ${
                      notice.bad ? 'bg-rose-500 text-white' : 'bg-amber-300 text-amber-950'
                    }`}
                  >
                    {notice.text}
                  </motion.span>
                )}

                {/* Animated Critter Medallion */}
                <div className="relative w-20 h-20 overflow-hidden flex items-end justify-center z-10 -mb-3">
                  <motion.div
                    initial={false}
                    animate={{
                      y: slot.popped && !slot.hit ? 0 : 78,
                      scale: slot.hit ? 1.22 : slot.popped ? 1 : 0.75,
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className={`w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-gradient-to-b ${meta.bg} border-[3px] border-white shadow-lg flex items-center justify-center text-4xl`}
                  >
                    {slot.hit ? (meta.isBad ? '💨' : '⭐') : meta.emoji}
                  </motion.div>
                </div>

                {/* Earthy Garden Burrow Mound */}
                <div className="w-24 sm:w-28 h-7 rounded-[50%] bg-gradient-to-b from-amber-900 to-stone-950 border-4 border-emerald-600 shadow-inner" />
              </button>
            );
          })}
        </div>

        {/* Ready Overlay */}
        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center p-4 z-20">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <div className="text-5xl">🐰👑🦊</div>
              <h3 className="text-xl font-black text-slate-900">Giggle Critter Pop Live</h3>
              <p className="text-xs font-bold text-slate-600">
                Garden se bahar nikalte cute critters par fast tap karo! 👑 Crown se +8 points, 😴 sleepy se bacho!
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => startGame(false)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-base border-b-4 border-emerald-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Popping!</span>
              </motion.button>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center p-4 z-20">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-xl font-black text-slate-900">Garden Pop Champion!</h3>
              <p className="text-sm font-black text-emerald-900 tabular-nums">
                Score: {score} · Best: {highScore} {replayCount > 0 ? `· Run #${replayCount + 1}` : ''}
              </p>
              <button
                type="button"
                onClick={() => startGame(true)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-amber-950 font-black text-sm border-b-4 border-orange-700 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again (+5 ★ Bonus)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
        <span>Tip: 5 lagataar happy critters tap karo aur Fever x2 Bonus ON karo!</span>
      </p>
    </div>
  );
};

export const WhackCritterGame = ColorBubbleCatchGame;
