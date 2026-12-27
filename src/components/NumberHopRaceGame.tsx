import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Trophy, Volume2, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import highwayArenaBg from '../assets/images/game_arena_turbo_highway_8d_1798359495533.jpg';
import turboCarSprite from '../assets/images/game_sprite_turbo_car_8d_1798359494499.jpg';

type GamePhase = 'ready' | 'playing' | 'done';

type RoadItemKind = 'coin' | 'gem' | 'boost' | 'cone';

interface RoadItem {
  id: number;
  lane: 0 | 1 | 2;
  progress: number; // 0 (horizon) -> 1.15 (past player)
  kind: RoadItemKind;
}

interface PopToast {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const HIGH_SCORE_KEY = 'kids_turbo_coin_race_high_v1';
const RACE_SECONDS = 35;

interface NumberHopRaceGameProps {
  onStarEarned: (count: number) => void;
}

export const NumberHopRaceGame: React.FC<NumberHopRaceGameProps> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(RACE_SECONDS);
  const [turboSec, setTurboSec] = useState(0);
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
  const carImgRef = useRef<HTMLImageElement | null>(null);

  const phaseRef = useRef<GamePhase>('ready');
  const scoreRef = useRef(0);
  const timeRef = useRef(RACE_SECONDS);
  const laneRef = useRef<0 | 1 | 2>(1);
  const visualLaneRef = useRef(1);
  const roadOffsetRef = useRef(0);
  const turboRef = useRef(0);
  const spawnTimerRef = useRef(0.45);
  const itemsRef = useRef<RoadItem[]>([]);
  const toastsRef = useRef<PopToast[]>([]);
  const nextIdRef = useRef(1);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const bg = new Image();
    bg.src = highwayArenaBg;
    bg.onload = () => {
      bgImgRef.current = bg;
    };
    const car = new Image();
    car.src = turboCarSprite;
    car.onload = () => {
      carImgRef.current = car;
    };
  }, []);

  const steer = useCallback((dir: -1 | 1) => {
    const next = Math.max(0, Math.min(2, laneRef.current + dir)) as 0 | 1 | 2;
    if (next !== laneRef.current) {
      laneRef.current = next;
      sounds.playTap();
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') steer(-1);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') steer(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [steer]);

  const finishRace = useCallback(
    (finalScore: number) => {
      phaseRef.current = 'done';
      setPhase('done');
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.45)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_turbo_race', 'minigames', 'Live Game: Turbo Coin Race');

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

      sounds.playMissionCompleteCheer();
      try {
        confetti({ particleCount: 90, spread: 110, origin: { y: 0.56 } });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Turbo Race: ${finalScore} pts!`,
        subtitle: `Checkered Flag! Tumne +${starsReward} Stars jeete!`,
        icon: '🏎️',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Wah Racer! Turbo Race mein ${finalScore} points aur ${starsReward} stars jeete!`);
    },
    [onStarEarned]
  );

  const startRace = useCallback(
    (isReplay = false) => {
      sounds.playPop();
      scoreRef.current = 0;
      timeRef.current = RACE_SECONDS;
      laneRef.current = 1;
      visualLaneRef.current = 1;
      turboRef.current = 0;
      itemsRef.current = [];
      toastsRef.current = [];
      spawnTimerRef.current = 0.3;

      setScore(0);
      setTimeLeft(RACE_SECONDS);
      setTurboSec(0);
      if (isReplay) {
        setReplayCount((c) => c + 1);
        onStarEarned(5);
      }
      phaseRef.current = 'playing';
      setPhase('playing');
      speakText(
        isReplay
          ? 'Replay Bonus! Plus 5 stars! Ready, set, zoom!'
          : 'Left right swipe ya button dabao! Gold coins pakdo aur cones se bacho!'
      );
    },
    [onStarEarned]
  );

  // Live 60fps pseudo-3D highway canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastSec = RACE_SECONDS;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.round(rect.width * dpr));
      canvas.height = Math.max(240, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const laneX = (lane: number, p: number, w: number) => {
      const horizonHalfW = w * 0.14;
      const bottomHalfW = w * 0.44;
      const halfW = horizonHalfW + (bottomHalfW - horizonHalfW) * p;
      const laneOffset = lane - 1; // -1, 0, +1
      return w * 0.5 + laneOffset * halfW * 0.64;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const w = canvas.getBoundingClientRect().width || 640;
      const h = canvas.getBoundingClientRect().height || 360;
      const horizonY = h * 0.36;

      // Sky & scenic coastal vista background
      const bg = bgImgRef.current;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, w, horizonY + 24);
      } else {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(0, 0, w, horizonY + 24);
      }

      // Grassy sunlit shoulders below horizon
      const grassGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      grassGrad.addColorStop(0, '#4ADE80');
      grassGrad.addColorStop(1, '#16A34A');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Perspective asphalt highway
      const topLeft = w * 0.36;
      const topRight = w * 0.64;
      const botLeft = w * 0.06;
      const botRight = w * 0.94;

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(topLeft, horizonY);
      ctx.lineTo(topRight, horizonY);
      ctx.lineTo(botRight, h);
      ctx.lineTo(botLeft, h);
      ctx.closePath();
      ctx.fill();

      // Rainbow curbs
      const isTurbo = turboRef.current > 0;
      const speedMult = phaseRef.current === 'playing' ? (isTurbo ? 1.8 : 1.0) : 0.35;
      roadOffsetRef.current = (roadOffsetRef.current + dt * 2.4 * speedMult) % 1;

      const stripes = 12;
      for (let i = 0; i < stripes; i++) {
        const p0 = ((i + roadOffsetRef.current) % stripes) / stripes;
        const p1 = Math.min(1, p0 + 0.045);
        const y0 = horizonY + (h - horizonY) * (p0 * p0);
        const y1 = horizonY + (h - horizonY) * (p1 * p1);
        const curColor = i % 2 === 0 ? '#EF4444' : '#FACC15';

        // Left & right curb ticks
        const lx0 = topLeft + (botLeft - topLeft) * (p0 * p0);
        const lx1 = topLeft + (botLeft - topLeft) * (p1 * p1);
        const rx0 = topRight + (botRight - topRight) * (p0 * p0);
        const rx1 = topRight + (botRight - topRight) * (p1 * p1);
        const curbW = 8 + 14 * p0;

        ctx.fillStyle = curColor;
        ctx.fillRect(lx0 - curbW * 0.5, y0, curbW, Math.max(4, y1 - y0));
        ctx.fillRect(rx0 - curbW * 0.5, y0, curbW, Math.max(4, y1 - y0));

        // Lane divider dashes
        ctx.strokeStyle = isTurbo ? '#FDE047' : 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(2, 6 * p0);
        for (const divX of [-0.33, 0.33]) {
          const dTop = w * 0.5 + divX * (topRight - topLeft);
          const dBot = w * 0.5 + divX * (botRight - botLeft);
          const x0 = dTop + (dBot - dTop) * (p0 * p0);
          const x1 = dTop + (dBot - dTop) * (p1 * p1);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        void lx1;
        void rx1;
      }

      // Game logic update
      if (phaseRef.current === 'playing') {
        timeRef.current = Math.max(0, timeRef.current - dt);
        const secNow = Math.ceil(timeRef.current);
        if (secNow !== lastSec) {
          lastSec = secNow;
          setTimeLeft(secNow);
        }
        if (turboRef.current > 0) {
          turboRef.current = Math.max(0, turboRef.current - dt);
          setTurboSec(Math.ceil(turboRef.current));
        }
        if (timeRef.current <= 0) {
          finishRace(scoreRef.current);
        }

        // Spawn coins, gems, turbo pads & cones
        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0) {
          spawnTimerRef.current = isTurbo ? 0.38 : 0.62;
          const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          const roll = Math.random();
          let kind: RoadItemKind = 'coin';
          if (roll < 0.52) kind = 'coin';
          else if (roll < 0.72) kind = 'gem';
          else if (roll < 0.84) kind = 'boost';
          else kind = 'cone';

          itemsRef.current.push({ id: nextIdRef.current++, lane, progress: 0.04, kind });
        }
      }

      // Smooth steering lerp
      visualLaneRef.current += (laneRef.current - visualLaneRef.current) * Math.min(1, dt * 14);
      const carY = h * 0.82;
      const carX = laneX(visualLaneRef.current, 0.82, w);

      // Update & draw road items (sorted back to front)
      const items = itemsRef.current;
      items.sort((a, b) => a.progress - b.progress);
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.progress += dt * (isTurbo ? 0.92 : 0.58);
        if (it.progress > 1.12) {
          items.splice(i, 1);
          continue;
        }
        const depth = it.progress * it.progress;
        const ix = laneX(it.lane, depth, w);
        const iy = horizonY + (h - horizonY) * depth;
        const sz = 16 + 34 * it.progress;

        // Draw glow / shadow
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ix, iy + sz * 0.35, sz * 0.45, sz * 0.16, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15,23,42,0.35)';
        ctx.fill();

        const emoji =
          it.kind === 'coin' ? '🪙' : it.kind === 'gem' ? '💎' : it.kind === 'boost' ? '⚡' : '🚧';
        ctx.font = `${Math.round(sz)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, ix, iy);
        ctx.restore();

        // Collision check near player car
        if (phaseRef.current === 'playing' && it.progress >= 0.78 && it.progress <= 0.95) {
          if (Math.abs(it.lane - visualLaneRef.current) < 0.48) {
            items.splice(i, 1);
            if (it.kind === 'cone') {
              if (turboRef.current > 0) {
                sounds.playChime();
                toastsRef.current.push({ x: carX, y: carY - 40, text: 'Smash!', color: '#FDE047', life: 0.7 });
              } else {
                sounds.playBoing();
                toastsRef.current.push({ x: carX, y: carY - 40, text: 'Bump!', color: '#FCA5A5', life: 0.7 });
              }
            } else {
              const mult = turboRef.current > 0 ? 2 : 1;
              const base = it.kind === 'coin' ? 2 : it.kind === 'gem' ? 5 : 4;
              const gained = base * mult;
              scoreRef.current += gained;
              setScore(scoreRef.current);
              sounds.playStarPopBurst(it.kind === 'boost' ? 1.35 : 1.05);
              if (it.kind === 'boost') {
                turboRef.current = 4.5;
                setTurboSec(5);
                speakText('Turbo Boost ON! Double coins!');
              }
              toastsRef.current.push({
                x: carX,
                y: carY - 45,
                text: it.kind === 'boost' ? 'TURBO x2!' : `+${gained}`,
                color: it.kind === 'gem' ? '#67E8F9' : '#FEF08A',
                life: 0.75,
              });
            }
          }
        }
      }

      // Draw Player 3D Red-and-Gold Cartoon Race Car medallion
      ctx.save();
      ctx.translate(carX, carY);
      const tilt = (laneRef.current - visualLaneRef.current) * 0.22;
      ctx.rotate(tilt);

      // Turbo glow aura
      if (isTurbo) {
        ctx.beginPath();
        ctx.arc(0, 0, 50, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(250,204,21,0.38)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fillStyle = '#34D399';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      const car = carImgRef.current;
      if (car && car.complete && car.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(car, -38, -38, 76, 76);
        ctx.restore();
      } else {
        ctx.font = '44px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏎️', 0, 2);
      }
      ctx.restore();

      // Floating score toasts
      for (let i = toastsRef.current.length - 1; i >= 0; i--) {
        const ts = toastsRef.current[i];
        ts.y -= 55 * dt;
        ts.life -= dt;
        if (ts.life <= 0) {
          toastsRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, ts.life / 0.75);
        ctx.font = '900 18px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0F172A';
        ctx.strokeText(ts.text, ts.x, ts.y);
        ctx.fillStyle = ts.color;
        ctx.fillText(ts.text, ts.x, ts.y);
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [finishRace]);

  const progressPct = Math.round(((RACE_SECONDS - timeLeft) / RACE_SECONDS) * 100);

  return (
    <div className="w-full space-y-3 select-none">
      {/* Live HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 border-2 border-rose-200 shadow-sm">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-black tabular-nums">
          <span className="text-rose-950">Score: {score}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-amber-700">Best: {highScore}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-emerald-700">{progressPct}%</span>
          {turboSec > 0 && <span className="text-amber-600">TURBO {turboSec}s</span>}
        </div>
        <button
          type="button"
          onClick={() => speakText('Left aur Right swipe ya arrow button dabao! Gold coins pakdo!')}
          className="min-h-[36px] px-2.5 rounded-xl bg-rose-100 text-rose-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Help</span>
        </button>
      </div>

      {/* Live 3-Lane Highway Canvas */}
      <div className="relative w-full h-[340px] sm:h-[400px] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-sky-400">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            touchStartXRef.current = e.clientX;
            if (phaseRef.current === 'playing') {
              const rect = e.currentTarget.getBoundingClientRect();
              const relX = (e.clientX - rect.left) / rect.width;
              if (relX < 0.36) laneRef.current = 0;
              else if (relX > 0.64) laneRef.current = 2;
              else laneRef.current = 1;
              sounds.playTap();
            }
          }}
          onPointerUp={(e) => {
            if (touchStartXRef.current === null || phaseRef.current !== 'playing') return;
            const dx = e.clientX - touchStartXRef.current;
            if (dx > 40) steer(1);
            else if (dx < -40) steer(-1);
            touchStartXRef.current = null;
          }}
          className="w-full h-full block touch-none cursor-pointer"
        />

        {/* Ready Overlay */}
        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <div className="w-20 h-20 rounded-full overflow-hidden mx-auto border-4 border-emerald-300 shadow-md">
                <img
                  src={turboCarSprite}
                  alt="Smiling glossy red cartoon race car"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-black text-slate-900">Turbo Coin Race Live</h3>
              <p className="text-xs font-bold text-slate-600">
                3-lane highway par race karo! 🪙 Coins, 💎 Gems aur ⚡ Turbo pads pakdo, 🚧 cones se bacho!
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => startRace(false)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 text-white font-black text-base border-b-4 border-rose-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Racing!</span>
              </motion.button>
            </div>
          </div>
        )}

        {/* Finish Overlay */}
        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-xl font-black text-slate-900">Checkered Flag Champion!</h3>
              <p className="text-sm font-black text-rose-900 tabular-nums">
                Score: {score} · Best: {highScore} {replayCount > 0 ? `· Race #${replayCount + 1}` : ''}
              </p>
              <button
                type="button"
                onClick={() => startRace(true)}
                className="cartoon-btn-3d w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm border-b-4 border-emerald-800 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Race Again (+5 ★ Bonus)</span>
              </button>
            </div>
          </div>
        )}

        {/* Big Left / Right Steering Controls while racing */}
        {phase === 'playing' && (
          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onClick={() => steer(-1)}
              className="pointer-events-auto w-14 h-14 rounded-2xl bg-white/95 text-rose-900 border-2 border-rose-300 shadow-lg flex items-center justify-center active:scale-90 cursor-pointer"
              aria-label="Steer Left"
            >
              <ArrowLeft className="w-7 h-7" />
            </button>
            <button
              type="button"
              onClick={() => steer(1)}
              className="pointer-events-auto w-14 h-14 rounded-2xl bg-white/95 text-rose-900 border-2 border-rose-300 shadow-lg flex items-center justify-center active:scale-90 cursor-pointer"
              aria-label="Steer Right"
            >
              <ArrowRight className="w-7 h-7" />
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
        <Sparkles className="w-3.5 h-3.5 text-rose-500" />
        <span>Tip: ⚡ Lightning pad pakadne par car Turbo x2 speed se udti hai!</span>
      </p>
    </div>
  );
};

export const TurboCoinRaceGame = NumberHopRaceGame;
