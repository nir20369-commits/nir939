import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import orchardArenaBg from '../assets/images/game_arena_fruit_orchard_8d_1798359493830.jpg';

type GamePhase = 'ready' | 'playing' | 'done';

interface FruitDef {
  emoji: string;
  name: string;
  juice: string;
  points: number;
  isBomb?: boolean;
  isGolden?: boolean;
}

const FRUITS: FruitDef[] = [
  { emoji: '🥭', name: 'Mango', juice: '#FACC15', points: 2 },
  { emoji: '🍉', name: 'Watermelon', juice: '#F43F5E', points: 2 },
  { emoji: '🍓', name: 'Strawberry', juice: '#EC4899', points: 2 },
  { emoji: '🍎', name: 'Apple', juice: '#EF4444', points: 2 },
  { emoji: '🍊', name: 'Orange', juice: '#FB923C', points: 2 },
  { emoji: '🍍', name: 'Pineapple', juice: '#F59E0B', points: 3 },
  { emoji: '🌟', name: 'Star Fruit', juice: '#FEF08A', points: 6, isGolden: true },
];

interface FlyingFruit {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  def: FruitDef;
  r: number;
  sliced: boolean;
}

interface SlicedHalf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  emoji: string;
  side: -1 | 1;
  life: number;
}

interface JuiceDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface PopLabel {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const HIGH_SCORE_KEY = 'kids_fruit_splash_ninja_high_v1';

interface ShapeFlashRushGameProps {
  onStarEarned: (count: number) => void;
}

export const ShapeFlashRushGame: React.FC<ShapeFlashRushGameProps> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [combo, setCombo] = useState(0);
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
  const comboRef = useRef(0);
  const comboTimerRef = useRef(0);
  const timeRef = useRef(35);
  const spawnTimerRef = useRef(0.35);
  const nextIdRef = useRef(1);
  const pointerDownRef = useRef(false);

  const fruitsRef = useRef<FlyingFruit[]>([]);
  const halvesRef = useRef<SlicedHalf[]>([]);
  const dropsRef = useRef<JuiceDrop[]>([]);
  const trailRef = useRef<TrailPoint[]>([]);
  const labelsRef = useRef<PopLabel[]>([]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const bg = new Image();
    bg.src = orchardArenaBg;
    bg.onload = () => {
      bgImgRef.current = bg;
    };
  }, []);

  const finishRound = useCallback(
    (finalScore: number) => {
      phaseRef.current = 'done';
      setPhase('done');
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.5)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_fruit_splash', 'minigames', 'Live Game: Fruit Splash Ninja');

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
        confetti({
          particleCount: 85,
          spread: 110,
          origin: { y: 0.58 },
          colors: ['#FACC15', '#FB923C', '#F43F5E', '#34D399', '#A78BFA'],
        });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Fruit Splash: ${finalScore} pts!`,
        subtitle: `Wah Chef! Tumne +${starsReward} Stars jeete!`,
        icon: '🍉',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Shabash! Fruit Splash mein ${finalScore} points aur ${starsReward} stars mile!`);
    },
    [onStarEarned]
  );

  const startGame = useCallback(
    (isReplay = false) => {
      sounds.playPop();
      scoreRef.current = 0;
      comboRef.current = 0;
      comboTimerRef.current = 0;
      timeRef.current = 35;
      spawnTimerRef.current = 0.25;
      fruitsRef.current = [];
      halvesRef.current = [];
      dropsRef.current = [];
      trailRef.current = [];
      labelsRef.current = [];

      setScore(0);
      setCombo(0);
      setTimeLeft(35);
      if (isReplay) {
        setReplayCount((c) => c + 1);
        onStarEarned(5);
      }
      phaseRef.current = 'playing';
      setPhase('playing');
      speakText(
        isReplay
          ? 'Replay Bonus! Plus 5 stars! Swipe karke fruits slice karo!'
          : 'Fruits ko swipe ya tap karke slice karo! Bomb se bachna!'
      );
    },
    [onStarEarned]
  );

  const sliceAt = useCallback((x: number, y: number) => {
    if (phaseRef.current !== 'playing') return;
    trailRef.current.push({ x, y, life: 0.24 });

    for (let i = fruitsRef.current.length - 1; i >= 0; i--) {
      const f = fruitsRef.current[i];
      if (f.sliced) continue;
      if (Math.hypot(x - f.x, y - f.y) <= f.r + 16) {
        f.sliced = true;

        if (f.def.isBomb) {
          sounds.playBoing();
          comboRef.current = 0;
          setCombo(0);
          labelsRef.current.push({ x: f.x, y: f.y, text: 'Boom! Oops!', color: '#FCA5A5', life: 0.9 });
          for (let d = 0; d < 16; d++) {
            const ang = (Math.PI * 2 * d) / 16;
            dropsRef.current.push({
              x: f.x,
              y: f.y,
              vx: Math.cos(ang) * (90 + Math.random() * 140),
              vy: Math.sin(ang) * (90 + Math.random() * 140),
              size: 7 + Math.random() * 6,
              color: d % 2 === 0 ? '#475569' : '#FB923C',
              life: 0.65,
            });
          }
          continue;
        }

        // Juicy fruit slice!
        comboRef.current += 1;
        comboTimerRef.current = 1.1;
        setCombo(comboRef.current);

        const bonus = comboRef.current >= 3 ? 2 : 1;
        const gained = f.def.points * bonus;
        scoreRef.current += gained;
        setScore(scoreRef.current);

        sounds.playStarPopBurst(1 + Math.min(0.45, comboRef.current * 0.06));
        if (comboRef.current === 4) {
          speakText('Mega Splash combo!');
        }

        labelsRef.current.push({
          x: f.x,
          y: f.y,
          text: comboRef.current >= 3 ? `${f.def.name}! +${gained}` : `+${gained}`,
          color: f.def.isGolden ? '#FEF08A' : '#FFFFFF',
          life: 0.8,
        });

        // Two flying halves
        halvesRef.current.push(
          { x: f.x - 10, y: f.y, vx: f.vx - 90, vy: f.vy - 40, rot: f.rot, vRot: -5, emoji: f.def.emoji, side: -1, life: 1.0 },
          { x: f.x + 10, y: f.y, vx: f.vx + 90, vy: f.vy - 40, rot: f.rot, vRot: 5, emoji: f.def.emoji, side: 1, life: 1.0 }
        );

        // Splash droplets
        for (let d = 0; d < 12; d++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 80 + Math.random() * 170;
          dropsRef.current.push({
            x: f.x,
            y: f.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            size: 5 + Math.random() * 7,
            color: f.def.juice,
            life: 0.6,
          });
        }
      }
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastSec = 35;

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

      // Draw tropical orchard stage
      const bg = bgImgRef.current;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, w, h);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#38BDF8');
        g.addColorStop(1, '#FDE68A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      if (phaseRef.current === 'playing') {
        timeRef.current = Math.max(0, timeRef.current - dt);
        const secNow = Math.ceil(timeRef.current);
        if (secNow !== lastSec) {
          lastSec = secNow;
          setTimeLeft(secNow);
        }
        if (comboTimerRef.current > 0) {
          comboTimerRef.current -= dt;
          if (comboTimerRef.current <= 0) {
            comboRef.current = 0;
            setCombo(0);
          }
        }
        if (timeRef.current <= 0) {
          finishRound(scoreRef.current);
        }

        // Launch wave of juicy fruits from bottom
        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0) {
          spawnTimerRef.current = 0.85 + Math.random() * 0.45;
          const burst = Math.random() > 0.45 ? 2 : 1;
          for (let b = 0; b < burst; b++) {
            const isBomb = Math.random() < 0.14;
            const def: FruitDef = isBomb
              ? { emoji: '💣', name: 'Bomb', juice: '#334155', points: 0, isBomb: true }
              : FRUITS[Math.floor(Math.random() * FRUITS.length)];
            const startX = w * (0.18 + Math.random() * 0.64);
            const targetCenter = (w * 0.5 - startX) * 0.35;
            fruitsRef.current.push({
              id: nextIdRef.current++,
              x: startX,
              y: h + 38,
              vx: targetCenter + (Math.random() - 0.5) * 90,
              vy: -(h * 1.18 + Math.random() * 90),
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 4,
              def,
              r: def.isGolden ? 34 : 30,
              sliced: false,
            });
          }
        }
      }

      const gravity = h * 1.55;

      // Update & draw whole fruits
      for (let i = fruitsRef.current.length - 1; i >= 0; i--) {
        const f = fruitsRef.current[i];
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += gravity * dt;
        f.rot += f.vRot * dt;
        if (f.sliced || f.y > h + 90) {
          fruitsRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        // Glossy halo for golden star fruit
        if (f.def.isGolden) {
          ctx.beginPath();
          ctx.arc(0, 0, f.r + 8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
          ctx.fill();
        }
        ctx.font = `${f.r * 1.85}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(f.def.emoji, 0, 2);
        ctx.restore();
      }

      // Sliced fruit halves
      for (let i = halvesRef.current.length - 1; i >= 0; i--) {
        const hf = halvesRef.current[i];
        hf.x += hf.vx * dt;
        hf.y += hf.vy * dt;
        hf.vy += gravity * dt;
        hf.rot += hf.vRot * dt;
        hf.life -= dt;
        if (hf.life <= 0) {
          halvesRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, hf.life);
        ctx.translate(hf.x, hf.y);
        ctx.rotate(hf.rot);
        ctx.beginPath();
        ctx.rect(hf.side < 0 ? -36 : 0, -36, 36, 72);
        ctx.clip();
        ctx.font = '50px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hf.emoji, 0, 2);
        ctx.restore();
      }

      // Juice drops
      for (let i = dropsRef.current.length - 1; i >= 0; i--) {
        const dr = dropsRef.current[i];
        dr.x += dr.vx * dt;
        dr.y += dr.vy * dt;
        dr.vy += gravity * 0.45 * dt;
        dr.life -= dt;
        if (dr.life <= 0) {
          dropsRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, dr.life / 0.6);
        ctx.fillStyle = dr.color;
        ctx.beginPath();
        ctx.arc(dr.x, dr.y, dr.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Glowing magic blade trail
      if (trailRef.current.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trailRef.current.length; i++) {
          const p0 = trailRef.current[i - 1];
          const p1 = trailRef.current[i];
          const alpha = Math.max(0, p1.life / 0.24);
          ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
          ctx.lineWidth = 10 * alpha;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(250,204,21,${alpha * 0.8})`;
          ctx.lineWidth = 4 * alpha;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }
      for (let i = trailRef.current.length - 1; i >= 0; i--) {
        trailRef.current[i].life -= dt;
        if (trailRef.current[i].life <= 0) trailRef.current.splice(i, 1);
      }

      // Floating score labels
      for (let i = labelsRef.current.length - 1; i >= 0; i--) {
        const lb = labelsRef.current[i];
        lb.y -= 55 * dt;
        lb.life -= dt;
        if (lb.life <= 0) {
          labelsRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, lb.life / 0.8);
        ctx.font = '900 18px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0F172A';
        ctx.strokeText(lb.text, lb.x, lb.y);
        ctx.fillStyle = lb.color;
        ctx.fillText(lb.text, lb.x, lb.y);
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

  const toLocal = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div className="w-full space-y-3 select-none">
      {/* Live HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 border-2 border-amber-200 shadow-sm">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-black tabular-nums">
          <span className="text-amber-950">Score: {score}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-emerald-700">Best: {highScore}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={timeLeft <= 7 ? 'text-rose-600' : 'text-sky-700'}>{timeLeft}s</span>
          {combo >= 2 && <span className="text-pink-600">{combo}x Splash!</span>}
        </div>
        <button
          type="button"
          onClick={() => speakText('Swipe karke juicy fruits slice karo! Bomb par touch mat karna!')}
          className="min-h-[36px] px-2.5 rounded-xl bg-amber-100 text-amber-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Help</span>
        </button>
      </div>

      {/* Live Slicing Canvas Arena */}
      <div className="relative w-full h-[340px] sm:h-[400px] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-amber-200">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            pointerDownRef.current = true;
            const pt = toLocal(e);
            sliceAt(pt.x, pt.y);
          }}
          onPointerMove={(e) => {
            if (!pointerDownRef.current && e.pointerType !== 'touch') return;
            const pt = toLocal(e);
            sliceAt(pt.x, pt.y);
          }}
          onPointerUp={() => {
            pointerDownRef.current = false;
          }}
          onPointerLeave={() => {
            pointerDownRef.current = false;
          }}
          className="w-full h-full block touch-none cursor-crosshair"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <div className="text-5xl">🍉⚔️🥭</div>
              <h3 className="text-xl font-black text-slate-900">Fruit Splash Ninja Live</h3>
              <p className="text-xs font-bold text-slate-600">
                Swipe ya tap karke udte hue fruits slice karo! 🌟 Star Fruit se +6 points, 💣 bomb se bacho!
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => startGame(false)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-black text-base border-b-4 border-rose-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Slicing!</span>
              </motion.button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-xl font-black text-slate-900">Juicy Chef Winner!</h3>
              <p className="text-sm font-black text-amber-900 tabular-nums">
                Score: {score} · Best: {highScore} {replayCount > 0 ? `· Run #${replayCount + 1}` : ''}
              </p>
              <button
                type="button"
                onClick={() => startGame(true)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm border-b-4 border-emerald-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again (+5 ★ Bonus)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
        <Sparkles className="w-3.5 h-3.5 text-orange-500" />
        <span>Tip: Ek saath 3 fruits slice karo aur Mega Splash x2 bonus pao!</span>
      </p>
    </div>
  );
};

export const FruitSplashNinjaGame = ShapeFlashRushGame;
