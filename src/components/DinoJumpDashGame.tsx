import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import meadowArenaBg from '../assets/images/game_arena_dino_meadow_8d_1798360146381.jpg';

type GamePhase = 'ready' | 'playing' | 'done';

interface RunnerEntity {
  id: number;
  x: number;
  yOffset: number; // height above ground
  kind: 'rock' | 'star' | 'apple' | 'rainbow';
}

interface DashPop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const HIGH_SCORE_KEY = 'kids_dino_jump_dash_high_v1';
const ROUND_SEC = 35;

export const DinoJumpDashGame: React.FC<{ onStarEarned: (count: number) => void }> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SEC);
  const [replayCount, setReplayCount] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const phaseRef = useRef<GamePhase>('ready');
  const scoreRef = useRef(0);
  const timeRef = useRef(ROUND_SEC);
  const scrollXRef = useRef(0);
  const dinoYRef = useRef(0); // above ground
  const dinoVyRef = useRef(0);
  const jumpsLeftRef = useRef(2);
  const spawnRef = useRef(0.6);
  const entitiesRef = useRef<RunnerEntity[]>([]);
  const popsRef = useRef<DashPop[]>([]);
  const nextIdRef = useRef(1);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const img = new Image();
    img.src = meadowArenaBg;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const triggerJump = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    if (jumpsLeftRef.current > 0) {
      dinoVyRef.current = jumpsLeftRef.current === 2 ? 490 : 430;
      jumpsLeftRef.current -= 1;
      sounds.playCartoonBoing();
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          triggerJump();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerJump]);

  const finishRound = useCallback(
    (finalScore: number) => {
      phaseRef.current = 'done';
      setPhase('done');
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.45)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_dino_dash', 'minigames', 'Live Game: Dino Jump Dash');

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
        confetti({ particleCount: 85, spread: 105, origin: { y: 0.56 } });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Dino Dash: ${finalScore} pts!`,
        subtitle: `Shabash Dino! Tumne +${starsReward} Stars jeete!`,
        icon: '🦕',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Wah! Dino Jump Dash mein ${finalScore} points aur ${starsReward} stars jeete!`);
    },
    [onStarEarned]
  );

  const startGame = useCallback(
    (isReplay = false) => {
      sounds.playPop();
      scoreRef.current = 0;
      timeRef.current = ROUND_SEC;
      dinoYRef.current = 0;
      dinoVyRef.current = 0;
      jumpsLeftRef.current = 2;
      entitiesRef.current = [];
      popsRef.current = [];
      spawnRef.current = 0.55;
      setScore(0);
      setTimeLeft(ROUND_SEC);
      if (isReplay) {
        setReplayCount((c) => c + 1);
        onStarEarned(5);
      }
      phaseRef.current = 'playing';
      setPhase('playing');
      speakText('Tap karke baby dino ko koodao! Double jump bhi kar sakte ho!');
    },
    [onStarEarned]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastSec = ROUND_SEC;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.round(rect.width * dpr));
      canvas.height = Math.max(240, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const w = canvas.getBoundingClientRect().width || 640;
      const h = canvas.getBoundingClientRect().height || 360;
      const groundY = h * 0.80;

      const speed = phaseRef.current === 'playing' ? 235 : 45;
      scrollXRef.current = (scrollXRef.current + speed * dt) % w;
      const bg = bgImgRef.current;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        const sx = scrollXRef.current;
        ctx.drawImage(bg, -sx, 0, w + 2, h);
        ctx.save();
        ctx.translate(w * 2 - sx, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(bg, 0, 0, w + 2, h);
        ctx.restore();
      } else {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(0, 0, w, h);
      }

      if (phaseRef.current === 'playing') {
        timeRef.current = Math.max(0, timeRef.current - dt);
        const secNow = Math.ceil(timeRef.current);
        if (secNow !== lastSec) {
          lastSec = secNow;
          setTimeLeft(secNow);
        }
        if (timeRef.current <= 0) {
          finishRound(scoreRef.current);
        }

        // Physics for baby Dino jump
        dinoVyRef.current -= 1280 * dt;
        dinoYRef.current += dinoVyRef.current * dt;
        if (dinoYRef.current <= 0) {
          dinoYRef.current = 0;
          dinoVyRef.current = 0;
          jumpsLeftRef.current = 2;
        }

        spawnRef.current -= dt;
        if (spawnRef.current <= 0) {
          spawnRef.current = 0.82 + Math.random() * 0.45;
          const roll = Math.random();
          if (roll < 0.38) {
            entitiesRef.current.push({ id: nextIdRef.current++, x: w + 40, yOffset: 8, kind: 'rock' });
          } else if (roll < 0.68) {
            entitiesRef.current.push({ id: nextIdRef.current++, x: w + 40, yOffset: 90 + Math.random() * 45, kind: 'star' });
          } else if (roll < 0.88) {
            entitiesRef.current.push({ id: nextIdRef.current++, x: w + 40, yOffset: 45 + Math.random() * 45, kind: 'apple' });
          } else {
            entitiesRef.current.push({ id: nextIdRef.current++, x: w + 40, yOffset: 120, kind: 'rainbow' });
          }
        }
      }

      const dinoX = Math.max(76, w * 0.2);
      const dinoCenterY = groundY - 28 - dinoYRef.current;

      // Update entities
      for (let i = entitiesRef.current.length - 1; i >= 0; i--) {
        const ent = entitiesRef.current[i];
        ent.x -= speed * dt;
        if (ent.x < -50) {
          entitiesRef.current.splice(i, 1);
          continue;
        }
        const ey = groundY - 24 - ent.yOffset;
        const emoji =
          ent.kind === 'rock' ? '🧁' : ent.kind === 'star' ? '⭐' : ent.kind === 'apple' ? '🍎' : '🌈';
        ctx.font = ent.kind === 'rock' ? '40px sans-serif' : '36px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, ent.x, ey);

        if (phaseRef.current === 'playing' && Math.hypot(ent.x - dinoX, ey - dinoCenterY) < 40) {
          entitiesRef.current.splice(i, 1);
          if (ent.kind === 'rock') {
            sounds.playBoing();
            popsRef.current.push({ x: ent.x, y: ey - 26, text: 'Jump!', color: '#FCA5A5', life: 0.7 });
          } else {
            const pts = ent.kind === 'rainbow' ? 8 : ent.kind === 'star' ? 4 : 3;
            scoreRef.current += pts;
            setScore(scoreRef.current);
            sounds.playStarPopBurst(1.1);
            popsRef.current.push({ x: ent.x, y: ey - 26, text: `+${pts}`, color: '#FEF08A', life: 0.75 });
          }
        }
      }

      // Draw Baby Dino Hero (flipped right!)
      ctx.save();
      const bounce = dinoYRef.current === 0 && phaseRef.current === 'playing' ? Math.abs(Math.sin(now * 0.015)) * 7 : 0;
      ctx.translate(dinoX, dinoCenterY - bounce);
      ctx.scale(-1, 1);
      ctx.font = '56px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦖', 0, 0);
      ctx.restore();

      for (let i = popsRef.current.length - 1; i >= 0; i--) {
        const p = popsRef.current[i];
        p.y -= 50 * dt;
        p.life -= dt;
        if (p.life <= 0) {
          popsRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life / 0.75);
        ctx.font = '900 18px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0F172A';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [finishRound]);

  return (
    <div className="w-full space-y-3 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 border-2 border-lime-200 shadow-sm">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-black tabular-nums">
          <span className="text-emerald-950">Score: {score}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-amber-700">Best: {highScore}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={timeLeft <= 7 ? 'text-rose-600' : 'text-sky-700'}>{timeLeft}s</span>
        </div>
        <button
          type="button"
          onClick={() => speakText('Screen par tap karke dino ko upar jump karwao!')}
          className="min-h-[36px] px-2.5 rounded-xl bg-lime-100 text-emerald-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Help</span>
        </button>
      </div>

      <div className="relative w-full h-[340px] sm:h-[400px] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-emerald-300">
        <canvas
          ref={canvasRef}
          onPointerDown={triggerJump}
          className="w-full h-full block touch-none cursor-pointer"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-lime-300 text-center space-y-3 shadow-2xl">
              <div className="text-5xl">🦖🌈⭐</div>
              <h3 className="text-xl font-black text-slate-900">Dino Jump Dash Live</h3>
              <p className="text-xs font-bold text-slate-600">
                Tap karke koodo! Double Jump se 🌈 Rainbow (+8) aur ⭐ Stars pakdo!
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => startGame(false)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-lime-500 to-emerald-600 text-white font-black text-base border-b-4 border-emerald-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Running!</span>
              </motion.button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-xl font-black text-slate-900">Dino Dash Superstar!</h3>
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

        {phase === 'playing' && (
          <button
            type="button"
            onPointerDown={triggerJump}
            className="absolute bottom-3 right-3 px-6 py-3 rounded-2xl bg-amber-400 text-amber-950 font-black text-sm border-2 border-white border-b-4 border-b-amber-600 shadow-lg active:scale-90 cursor-pointer"
          >
            JUMP!
          </button>
        )}
      </div>

      <p className="text-center text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
        <span>Tip: Hawa mein dobara tap karo aur Double Jump lagao!</span>
      </p>
    </div>
  );
};
