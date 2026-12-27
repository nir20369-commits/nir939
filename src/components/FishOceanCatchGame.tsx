import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Sparkles, Trophy, Volume2, ArrowLeft, ArrowRight } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import oceanArenaBg from '../assets/images/game_arena_ocean_reef_8d_1798360144834.jpg';

type GamePhase = 'ready' | 'playing' | 'done';
type SeaKind = 'fish' | 'goldfish' | 'pearl' | 'turtle' | 'urchin';

interface SeaDrop {
  id: number;
  x: number;
  y: number;
  vy: number;
  sway: number;
  kind: SeaKind;
  r: number;
}

interface WaterPop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const SEA_META: Record<SeaKind, { emoji: string; pts: number; color: string }> = {
  fish: { emoji: '🐠', pts: 2, color: '#FDE047' },
  goldfish: { emoji: '🐡', pts: 5, color: '#FACC15' },
  pearl: { emoji: '🦪', pts: 8, color: '#F9A8D4' },
  turtle: { emoji: '🐢', pts: 4, color: '#86EFAC' },
  urchin: { emoji: '🐙', pts: 0, color: '#FCA5A5' },
};

const HIGH_SCORE_KEY = 'kids_ocean_fish_catch_high_v1';
const ROUND_SEC = 35;

export const FishOceanCatchGame: React.FC<{ onStarEarned: (count: number) => void }> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SEC);
  const [caughtCount, setCaughtCount] = useState(0);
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
  const caughtRef = useRef(0);
  const timeRef = useRef(ROUND_SEC);
  const boatXRef = useRef(0.5);
  const targetXRef = useRef(0.5);
  const keysRef = useRef({ left: false, right: false });
  const dropsRef = useRef<SeaDrop[]>([]);
  const popsRef = useRef<WaterPop[]>([]);
  const spawnRef = useRef(0.35);
  const nextIdRef = useRef(1);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const img = new Image();
    img.src = oceanArenaBg;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const finishRound = useCallback(
    (finalScore: number) => {
      phaseRef.current = 'done';
      setPhase('done');
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.45)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_ocean_fish', 'minigames', 'Live Game: Ocean Fish Catch');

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
        confetti({ particleCount: 80, spread: 105, origin: { y: 0.56 } });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Ocean Catch: ${finalScore} pts!`,
        subtitle: `Wah Captain! ${caughtRef.current} sea friends pakde aur +${starsReward} Stars jeete!`,
        icon: '🐠',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Shabash! Tumne ${caughtRef.current} machliyan pakdi aur ${starsReward} stars jeete!`);
    },
    [onStarEarned]
  );

  const startGame = useCallback(
    (isReplay = false) => {
      sounds.playPop();
      scoreRef.current = 0;
      caughtRef.current = 0;
      timeRef.current = ROUND_SEC;
      boatXRef.current = 0.5;
      targetXRef.current = 0.5;
      dropsRef.current = [];
      popsRef.current = [];
      spawnRef.current = 0.25;
      setScore(0);
      setCaughtCount(0);
      setTimeLeft(ROUND_SEC);
      if (isReplay) {
        setReplayCount((c) => c + 1);
        onStarEarned(5);
      }
      phaseRef.current = 'playing';
      setPhase('playing');
      speakText('Drag ya arrow button se apni submarine left right chalao aur shiny fish pakdo!');
    },
    [onStarEarned]
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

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

      const bg = bgImgRef.current;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, w, h);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#06B6D4');
        g.addColorStop(1, '#0284C7');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Gentle rising bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      for (let i = 0; i < 8; i++) {
        const bx = ((i * 97 + Math.sin(now * 0.001 + i) * 20) % w + w) % w;
        const by = h - (((now * 0.05 + i * 63) % (h + 20)));
        ctx.beginPath();
        ctx.arc(bx, by, 4 + (i % 3) * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (phaseRef.current === 'playing') {
        if (keysRef.current.left) targetXRef.current = Math.max(0.1, targetXRef.current - 1.0 * dt);
        if (keysRef.current.right) targetXRef.current = Math.min(0.9, targetXRef.current + 1.0 * dt);

        timeRef.current = Math.max(0, timeRef.current - dt);
        const secNow = Math.ceil(timeRef.current);
        if (secNow !== lastSec) {
          lastSec = secNow;
          setTimeLeft(secNow);
        }
        if (timeRef.current <= 0) {
          finishRound(scoreRef.current);
        }

        spawnRef.current -= dt;
        if (spawnRef.current <= 0) {
          spawnRef.current = 0.52 + Math.random() * 0.25;
          const roll = Math.random();
          let kind: SeaKind = 'fish';
          if (roll < 0.44) kind = 'fish';
          else if (roll < 0.64) kind = 'turtle';
          else if (roll < 0.80) kind = 'goldfish';
          else if (roll < 0.90) kind = 'pearl';
          else kind = 'urchin';
          dropsRef.current.push({
            id: nextIdRef.current++,
            x: w * (0.1 + Math.random() * 0.8),
            y: -30,
            vy: 145 + Math.random() * 85,
            sway: Math.random() * Math.PI * 2,
            kind,
            r: 22,
          });
        }
      }

      boatXRef.current += (targetXRef.current - boatXRef.current) * Math.min(1, dt * 12);
      const bx = boatXRef.current * w;
      const by = h - 46;

      // Update drops
      for (let i = dropsRef.current.length - 1; i >= 0; i--) {
        const d = dropsRef.current[i];
        d.sway += dt * 3.5;
        d.y += d.vy * dt;
        d.x += Math.sin(d.sway) * 28 * dt;
        if (d.y > h + 40) {
          dropsRef.current.splice(i, 1);
          continue;
        }
        const meta = SEA_META[d.kind];
        ctx.save();
        ctx.beginPath();
        ctx.arc(d.x, d.y, 24, 0, Math.PI * 2);
        ctx.fillStyle = d.kind === 'pearl' ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.3)';
        ctx.fill();
        ctx.font = '34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(meta.emoji, d.x, d.y + 1);
        ctx.restore();

        if (phaseRef.current === 'playing' && Math.hypot(d.x - bx, d.y - by) < 56) {
          dropsRef.current.splice(i, 1);
          if (d.kind === 'urchin') {
            sounds.playBoing();
            popsRef.current.push({ x: d.x, y: d.y - 20, text: 'Tickle!', color: '#FCA5A5', life: 0.75 });
          } else {
            scoreRef.current += meta.pts;
            caughtRef.current += 1;
            setScore(scoreRef.current);
            setCaughtCount(caughtRef.current);
            sounds.playStarPopBurst(1.08);
            popsRef.current.push({ x: d.x, y: d.y - 20, text: `+${meta.pts}`, color: meta.color, life: 0.75 });
          }
        }
      }

      // Draw Cute Yellow Submarine Catcher Basket
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-42, -20, 84, 40, 20);
      ctx.fill();
      ctx.stroke();
      ctx.font = '30px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🤿', 0, 1);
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

  const movePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    targetXRef.current = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
  };

  return (
    <div className="w-full space-y-3 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 border-2 border-cyan-200 shadow-sm">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-black tabular-nums">
          <span className="text-cyan-950">Score: {score}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-emerald-700">Fish: {caughtCount}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-amber-700">Best: {highScore}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={timeLeft <= 7 ? 'text-rose-600' : 'text-sky-700'}>{timeLeft}s</span>
        </div>
        <button
          type="button"
          onClick={() => speakText('Apni yellow submarine ko left right le jao aur chamakdar machliyan pakdo!')}
          className="min-h-[36px] px-2.5 rounded-xl bg-cyan-100 text-cyan-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Help</span>
        </button>
      </div>

      <div className="relative w-full h-[340px] sm:h-[400px] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-cyan-500">
        <canvas
          ref={canvasRef}
          onPointerDown={movePointer}
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'touch') movePointer(e);
          }}
          className="w-full h-full block touch-none cursor-ew-resize"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-cyan-300 text-center space-y-3 shadow-2xl">
              <div className="text-5xl">🐠🦪🐢</div>
              <h3 className="text-xl font-black text-slate-900">Ocean Fish Catch Live</h3>
              <p className="text-xs font-bold text-slate-600">
                Submarine ko drag karo! 🐠 Fish, 🐢 Turtles aur 🦪 Pearls pakdo (+8)!
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => startGame(false)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-base border-b-4 border-blue-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Diving!</span>
              </motion.button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-xl font-black text-slate-900">Ocean Captain Winner!</h3>
              <p className="text-sm font-black text-cyan-900 tabular-nums">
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

        {phase === 'playing' && (
          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onPointerDown={() => (keysRef.current.left = true)}
              onPointerUp={() => (keysRef.current.left = false)}
              onPointerLeave={() => (keysRef.current.left = false)}
              className="pointer-events-auto w-13 h-13 rounded-2xl bg-white/90 text-cyan-900 border-2 border-cyan-300 shadow-md flex items-center justify-center cursor-pointer"
              aria-label="Swim Left"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onPointerDown={() => (keysRef.current.right = true)}
              onPointerUp={() => (keysRef.current.right = false)}
              onPointerLeave={() => (keysRef.current.right = false)}
              className="pointer-events-auto w-13 h-13 rounded-2xl bg-white/90 text-cyan-900 border-2 border-cyan-300 shadow-md flex items-center justify-center cursor-pointer"
              aria-label="Swim Right"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
        <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
        <span>Tip: Shiny Oyster Pearl pakadne par +8 points milte hain!</span>
      </p>
    </div>
  );
};
