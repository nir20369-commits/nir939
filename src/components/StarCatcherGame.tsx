import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Shield, Sparkles, Trophy, Volume2, ArrowUp, ArrowDown } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import rocketArenaBg from '../assets/images/game_arena_rocket_sky_8d_1798359493855.jpg';
import dinoRocketSprite from '../assets/images/game_sprite_dino_rocket_8d_1798359494923.jpg';

type GamePhase = 'ready' | 'playing' | 'done';

type SkyObjectKind = 'star' | 'gem' | 'crown' | 'shield' | 'magnet' | 'cloud';

interface SkyObject {
  id: number;
  x: number;
  y: number;
  vx: number;
  r: number;
  kind: SkyObjectKind;
  wobble: number;
}

interface ExhaustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  life: number;
  text: string;
  color: string;
}

const HIGH_SCORE_KEY = 'kids_rocket_dino_runner_high_v1';

const KIND_META: Record<SkyObjectKind, { emoji: string; points: number; label: string; color: string }> = {
  star: { emoji: '⭐', points: 2, label: '+2', color: '#FDE047' },
  gem: { emoji: '💎', points: 5, label: '+5', color: '#67E8F9' },
  crown: { emoji: '👑', points: 8, label: '+8', color: '#FACC15' },
  shield: { emoji: '🛡️', points: 3, label: 'Shield!', color: '#86EFAC' },
  magnet: { emoji: '🧲', points: 3, label: 'Magnet!', color: '#F9A8D4' },
  cloud: { emoji: '⛈️', points: 0, label: 'Bonk!', color: '#FCA5A5' },
};

interface StarCatcherGameProps {
  onStarEarned: (count: number) => void;
}

export const StarCatcherGame: React.FC<StarCatcherGameProps> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [combo, setCombo] = useState(0);
  const [hasShield, setHasShield] = useState(false);
  const [magnetSec, setMagnetSec] = useState(0);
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
  const spriteImgRef = useRef<HTMLImageElement | null>(null);

  const phaseRef = useRef<GamePhase>('ready');
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const timeRef = useRef(35);
  const scrollXRef = useRef(0);
  const playerYRef = useRef(0.5);
  const targetYRef = useRef(0.5);
  const shieldRef = useRef(false);
  const magnetRef = useRef(0);
  const bonkFlashRef = useRef(0);
  const objectsRef = useRef<SkyObject[]>([]);
  const particlesRef = useRef<ExhaustParticle[]>([]);
  const floatsRef = useRef<FloatingText[]>([]);
  const spawnTimerRef = useRef(0);
  const nextIdRef = useRef(1);
  const keysRef = useRef<{ up: boolean; down: boolean }>({ up: false, down: false });

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Preload 3D cartoon background & dino rocket sprite once
  useEffect(() => {
    const bg = new Image();
    bg.src = rocketArenaBg;
    bg.onload = () => {
      bgImgRef.current = bg;
    };
    const sp = new Image();
    sp.src = dinoRocketSprite;
    sp.onload = () => {
      spriteImgRef.current = sp;
    };
  }, []);

  const finishRound = useCallback(
    (finalScore: number) => {
      phaseRef.current = 'done';
      setPhase('done');
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.45)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_rocket_dino', 'minigames', 'Live Game: Sky Rocket Dino');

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
          origin: { y: 0.56 },
          colors: ['#FACC15', '#38BDF8', '#A78BFA', '#FB7185', '#34D399'],
        });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Rocket Dino: ${finalScore} pts!`,
        subtitle: `Shabash Pilot! Tumne +${starsReward} Stars jeete!`,
        icon: '🚀',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Wah! Rocket Dino ne ${finalScore} points banaye aur ${starsReward} stars jeete!`);
    },
    [onStarEarned]
  );

  const startGame = useCallback(
    (isReplay = false) => {
      sounds.playPop();
      scoreRef.current = 0;
      comboRef.current = 0;
      timeRef.current = 35;
      playerYRef.current = 0.5;
      targetYRef.current = 0.5;
      shieldRef.current = false;
      magnetRef.current = 0;
      bonkFlashRef.current = 0;
      objectsRef.current = [];
      particlesRef.current = [];
      floatsRef.current = [];
      spawnTimerRef.current = 0.25;

      setScore(0);
      setCombo(0);
      setTimeLeft(35);
      setHasShield(false);
      setMagnetSec(0);
      if (isReplay) {
        setReplayCount((c) => c + 1);
        onStarEarned(5);
      }
      phaseRef.current = 'playing';
      setPhase('playing');
      speakText(
        isReplay
          ? 'Replay Bonus! Plus 5 stars! Dino rocket udaao aur stars pakdo!'
          : 'Dino rocket udaao! Up down drag karo, stars aur gems pakdo, storms se bacho!'
      );
    },
    [onStarEarned]
  );

  // Keyboard support
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  // Main 60fps canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastDisplayedSec = 35;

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

      // 1. Parallax scrolling 3D sky arena
      const scrollSpeed = phaseRef.current === 'playing' ? 145 : 40;
      scrollXRef.current = (scrollXRef.current + scrollSpeed * dt) % w;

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
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#0EA5E9');
        grad.addColorStop(1, '#6366F1');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Soft speed shimmer lines while playing
      if (phaseRef.current === 'playing') {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const ly = ((i * 67 + 25) % h);
          const lx = w - (((now * 0.42 + i * 190) % (w + 120)) - 60);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 46, ly);
          ctx.stroke();
        }
      }

      // Player coords
      const px = Math.max(66, w * 0.16);
      if (phaseRef.current === 'playing') {
        if (keysRef.current.up) targetYRef.current = Math.max(0.14, targetYRef.current - 1.1 * dt);
        if (keysRef.current.down) targetYRef.current = Math.min(0.86, targetYRef.current + 1.1 * dt);

        // Countdown timer
        timeRef.current = Math.max(0, timeRef.current - dt);
        const secNow = Math.ceil(timeRef.current);
        if (secNow !== lastDisplayedSec) {
          lastDisplayedSec = secNow;
          setTimeLeft(secNow);
        }
        if (magnetRef.current > 0) {
          magnetRef.current = Math.max(0, magnetRef.current - dt);
          setMagnetSec(Math.ceil(magnetRef.current));
        }
        if (bonkFlashRef.current > 0) bonkFlashRef.current = Math.max(0, bonkFlashRef.current - dt);

        if (timeRef.current <= 0) {
          finishRound(scoreRef.current);
        }

        // Spawn collectibles & storm clouds
        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0) {
          spawnTimerRef.current = 0.56 + Math.random() * 0.28;
          const roll = Math.random();
          let kind: SkyObjectKind = 'star';
          if (roll < 0.42) kind = 'star';
          else if (roll < 0.62) kind = 'gem';
          else if (roll < 0.72) kind = 'crown';
          else if (roll < 0.78) kind = 'shield';
          else if (roll < 0.84) kind = 'magnet';
          else kind = 'cloud';

          objectsRef.current.push({
            id: nextIdRef.current++,
            x: w + 40,
            y: h * (0.14 + Math.random() * 0.72),
            vx: 195 + Math.random() * 90 + (kind === 'cloud' ? 20 : 0),
            r: kind === 'cloud' ? 26 : 22,
            kind,
            wobble: Math.random() * Math.PI * 2,
          });
        }
      } else {
        targetYRef.current = 0.5 + Math.sin(now * 0.0025) * 0.08;
      }

      // Smooth spring lerp player position
      playerYRef.current += (targetYRef.current - playerYRef.current) * Math.min(1, dt * 11);
      const py = playerYRef.current * h;

      // Rocket golden flame exhaust trail
      if (Math.random() < 0.85) {
        particlesRef.current.push({
          x: px - 32,
          y: py + (Math.random() * 14 - 7),
          vx: -120 - Math.random() * 90,
          vy: (Math.random() - 0.5) * 45,
          life: 0.45,
          maxLife: 0.45,
          size: 5 + Math.random() * 7,
          color: Math.random() > 0.4 ? '#FDE047' : '#FB923C',
        });
      }

      // Update & draw particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Update & draw sky objects + collisions
      const playerRadius = 34;
      for (let i = objectsRef.current.length - 1; i >= 0; i--) {
        const obj = objectsRef.current[i];
        obj.wobble += dt * 4.5;
        obj.x -= obj.vx * dt;
        obj.y += Math.sin(obj.wobble) * 18 * dt;

        // Magnet pulls good collectibles toward dino!
        if (phaseRef.current === 'playing' && magnetRef.current > 0 && obj.kind !== 'cloud') {
          const dx = px - obj.x;
          const dy = py - obj.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 220 && dist > 1) {
            obj.x += (dx / dist) * 320 * dt;
            obj.y += (dy / dist) * 320 * dt;
          }
        }

        if (obj.x < -60) {
          objectsRef.current.splice(i, 1);
          continue;
        }

        // Glow halo behind collectibles
        const meta = KIND_META[obj.kind];
        ctx.save();
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, obj.r + 5, 0, Math.PI * 2);
        ctx.fillStyle = obj.kind === 'cloud' ? 'rgba(51,65,85,0.45)' : 'rgba(255,255,255,0.38)';
        ctx.fill();
        ctx.font = `${obj.kind === 'cloud' ? 38 : 34}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(meta.emoji, obj.x, obj.y + 1);
        ctx.restore();

        // Collision check
        if (phaseRef.current === 'playing') {
          const hit = Math.hypot(obj.x - px, obj.y - py) < playerRadius + obj.r - 4;
          if (hit) {
            objectsRef.current.splice(i, 1);
            if (obj.kind === 'cloud') {
              if (shieldRef.current) {
                shieldRef.current = false;
                setHasShield(false);
                sounds.playChime();
                floatsRef.current.push({ x: obj.x, y: obj.y, vy: -55, life: 0.9, text: 'Shield Saved!', color: '#86EFAC' });
              } else {
                comboRef.current = 0;
                setCombo(0);
                bonkFlashRef.current = 0.35;
                sounds.playBoing();
                floatsRef.current.push({ x: obj.x, y: obj.y, vy: -55, life: 0.9, text: 'Oops!', color: '#FCA5A5' });
              }
            } else {
              const nextCombo = comboRef.current + 1;
              comboRef.current = nextCombo;
              setCombo(nextCombo);
              const mult = nextCombo >= 5 ? 2 : 1;
              const gained = meta.points * mult;
              scoreRef.current += gained;
              setScore(scoreRef.current);
              sounds.playStarPopBurst(1 + Math.min(0.4, nextCombo * 0.04));

              if (obj.kind === 'shield') {
                shieldRef.current = true;
                setHasShield(true);
                speakText('Shield ready!');
              } else if (obj.kind === 'magnet') {
                magnetRef.current = 6;
                setMagnetSec(6);
                speakText('Magnet ON!');
              }

              floatsRef.current.push({
                x: obj.x,
                y: obj.y,
                vy: -65,
                life: 0.85,
                text: mult > 1 ? `${meta.label} x2!` : meta.label,
                color: meta.color,
              });
              for (let p = 0; p < 8; p++) {
                const ang = (Math.PI * 2 * p) / 8;
                particlesRef.current.push({
                  x: obj.x,
                  y: obj.y,
                  vx: Math.cos(ang) * 110,
                  vy: Math.sin(ang) * 110,
                  life: 0.45,
                  maxLife: 0.45,
                  size: 6,
                  color: meta.color,
                });
              }
            }
          }
        }
      }

      // Draw circular 3D Baby Dino Rocket Pilot sprite (flipped right!)
      ctx.save();
      ctx.translate(px, py);
      const tilt = Math.max(-0.28, Math.min(0.28, (targetYRef.current - playerYRef.current) * 2.2));
      ctx.rotate(tilt);

      // Shield glow ring
      if (shieldRef.current) {
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(134, 239, 172, 0.25)';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#86EFAC';
        ctx.stroke();
      }
      // Magnet ring
      if (magnetRef.current > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, 50 + Math.sin(now * 0.015) * 4, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = '#F9A8D4';
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Crisp 3D medallion clip for sprite
      ctx.beginPath();
      ctx.arc(0, 0, 35, 0, Math.PI * 2);
      ctx.fillStyle = bonkFlashRef.current > 0 ? '#FCA5A5' : '#38BDF8';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      const sp = spriteImgRef.current;
      if (sp && sp.complete && sp.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 33, 0, Math.PI * 2);
        ctx.clip();
        ctx.scale(-1, 1);
        ctx.drawImage(sp, -35, -35, 70, 70);
        ctx.restore();
      } else {
        ctx.font = '38px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🦖', 0, 2);
      }
      ctx.restore();

      // Draw floating pop texts
      for (let i = floatsRef.current.length - 1; i >= 0; i--) {
        const fl = floatsRef.current[i];
        fl.y += fl.vy * dt;
        fl.life -= dt;
        if (fl.life <= 0) {
          floatsRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, fl.life / 0.85);
        ctx.font = '900 18px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0F172A';
        ctx.strokeText(fl.text, fl.x, fl.y);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x, fl.y);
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

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.height) return;
    const relY = (e.clientY - rect.top) / rect.height;
    targetYRef.current = Math.max(0.14, Math.min(0.86, relY));
  };

  return (
    <div className="w-full space-y-3 select-none">
      {/* Live HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 border-2 border-sky-200 shadow-sm">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-black tabular-nums">
          <span className="text-indigo-950">Score: {score}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-amber-700">Best: {highScore}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={timeLeft <= 7 ? 'text-rose-600' : 'text-sky-700'}>
            {timeLeft}s
          </span>
          {combo >= 3 && (
            <span className="text-emerald-700">{combo}x Combo</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {hasShield && (
            <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700">
              <Shield className="w-4 h-4" /> Shield
            </span>
          )}
          {magnetSec > 0 && (
            <span className="text-xs font-black text-pink-700">Magnet {magnetSec}s</span>
          )}
          <button
            type="button"
            onClick={() => speakText('Drag karke Dino Rocket ko upar neeche udaao aur stars pakdo!')}
            className="min-h-[36px] px-2.5 rounded-xl bg-sky-100 text-sky-900 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Help</span>
          </button>
        </div>
      </div>

      {/* Live 60fps Canvas Arena */}
      <div className="relative w-full h-[340px] sm:h-[400px] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-sky-500">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerMove}
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'touch') handlePointerMove(e);
          }}
          className="w-full h-full block touch-none cursor-ns-resize"
        />

        {/* Ready Overlay */}
        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <div className="w-20 h-20 rounded-full overflow-hidden mx-auto border-4 border-sky-300 shadow-md">
                <img
                  src={dinoRocketSprite}
                  alt="Smiling baby dino astronaut riding a rocket"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
              <h3 className="text-xl font-black text-slate-900">Sky Rocket Dino Runner</h3>
              <p className="text-xs font-bold text-slate-600">
                Upar-neeche drag karo! ⭐ Stars, 💎 Gems aur 🧲 Magnet pakdo, ⛈️ storms se bacho!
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
                <span>Start Live Game!</span>
              </motion.button>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full border-4 border-amber-300 text-center space-y-3 shadow-2xl">
              <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
              <h3 className="text-xl font-black text-slate-900">Shabash Pilot!</h3>
              <p className="text-sm font-black text-indigo-900 tabular-nums">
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

        {/* On-Screen Thumb Up/Down Controls while Playing */}
        {phase === 'playing' && (
          <div className="absolute bottom-3 right-3 flex flex-col gap-2">
            <button
              type="button"
              onPointerDown={() => (keysRef.current.up = true)}
              onPointerUp={() => (keysRef.current.up = false)}
              onPointerLeave={() => (keysRef.current.up = false)}
              className="w-12 h-12 rounded-2xl bg-white/90 text-sky-900 border-2 border-sky-300 shadow-md flex items-center justify-center active:scale-90 cursor-pointer"
              aria-label="Fly Up"
            >
              <ArrowUp className="w-6 h-6" />
            </button>
            <button
              type="button"
              onPointerDown={() => (keysRef.current.down = true)}
              onPointerUp={() => (keysRef.current.down = false)}
              onPointerLeave={() => (keysRef.current.down = false)}
              className="w-12 h-12 rounded-2xl bg-white/90 text-sky-900 border-2 border-sky-300 shadow-md flex items-center justify-center active:scale-90 cursor-pointer"
              aria-label="Fly Down"
            >
              <ArrowDown className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs font-bold text-slate-600 flex items-center justify-center gap-1">
        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        <span>Tip: 5 lagataar stars pakadne par 2x Combo Points milenge!</span>
      </p>
    </div>
  );
};

export const RocketDinoRunnerGame = StarCatcherGame;
