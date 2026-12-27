import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import musicStageBg from '../assets/images/game_arena_music_stage_8d_1798360146134.jpg';

type GamePhase = 'ready' | 'playing' | 'done';

interface FallingTile {
  id: number;
  lane: number; // 0..3
  y: number; // 0..1 normalized
  h: number; // normalized height
  noteIdx: number;
  hit: boolean;
  isStar: boolean;
}

interface HitSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

interface NotePopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const LANE_META = [
  { label: 'SA', color: '#FF4D6D', glow: '#FFB3C1', freq: 261.63, key: 'a' }, // C4
  { label: 'RE', color: '#38BDF8', glow: '#BAE6FD', freq: 293.66, key: 's' }, // D4
  { label: 'GA', color: '#FACC15', glow: '#FEF08A', freq: 329.63, key: 'd' }, // E4
  { label: 'MA', color: '#4ADE80', glow: '#BBF7D0', freq: 392.0, key: 'f' }, // G4
];

// Cheerful nursery melody sequence (lane indices: Twinkle + Happy bounce)
const MELODY_PATTERN = [0, 0, 3, 3, 2, 2, 1, 0, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 2, 1, 3, 0];

const HIGH_SCORE_KEY = 'kids_magic_tile_piano_high_v1';
const ROUND_SEC = 40;

export const MagicTilePianoGame: React.FC<{ onStarEarned: (count: number) => void }> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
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
  const audioCtxRef = useRef<AudioContext | null>(null);
  const phaseRef = useRef<GamePhase>('ready');
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const hitCountRef = useRef(0);
  const timeRef = useRef(ROUND_SEC);
  const tilesRef = useRef<FallingTile[]>([]);
  const sparksRef = useRef<HitSpark[]>([]);
  const popupsRef = useRef<NotePopup[]>([]);
  const laneFlashRef = useRef<number[]>([0, 0, 0, 0]);
  const spawnTimerRef = useRef(0.25);
  const melodyIdxRef = useRef(0);
  const nextIdRef = useRef(1);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const img = new Image();
    img.src = musicStageBg;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const playPianoNote = useCallback((lane: number, bonus = false) => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = bonus ? 'triangle' : 'sine';
      const baseFreq = LANE_META[lane]?.freq || 261.63;
      osc.frequency.setValueAtTime(bonus ? baseFreq * 1.5 : baseFreq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.24, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.44);
    } catch {
      // silent fallback
    }
  }, []);

  const finishRound = useCallback(
    (finalScore: number) => {
      phaseRef.current = 'done';
      setPhase('done');
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.35)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_magic_tiles', 'minigames', 'Live Game: Magic Rhythm Tiles');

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
        confetti({ particleCount: 95, spread: 110, origin: { y: 0.56 } });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Rockstar Score: ${finalScore}!`,
        subtitle: `Wah DJ Kid! ${hitCountRef.current} magical notes bajaye aur +${starsReward} Stars jeete!`,
        icon: '🎹',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Shabash Rockstar! Tumne ${hitCountRef.current} musical tiles bajaye aur ${starsReward} stars jeete!`);
    },
    [onStarEarned]
  );

  const startGame = useCallback(() => {
    const isReplay = phaseRef.current === 'done';
    if (isReplay) {
      setReplayCount((c) => c + 1);
      onStarEarned(5);
      speakText('Replay bonus! +5 Stars mile! Chalo Sa Re Ga Ma bajao!');
    } else {
      speakText('Magic Rhythm Piano! Glowing tiles ko tap karo aur music banao!');
    }
    sounds.playTap();
    scoreRef.current = 0;
    streakRef.current = 0;
    hitCountRef.current = 0;
    timeRef.current = ROUND_SEC;
    tilesRef.current = [];
    sparksRef.current = [];
    popupsRef.current = [];
    laneFlashRef.current = [0, 0, 0, 0];
    spawnTimerRef.current = 0.2;
    melodyIdxRef.current = 0;

    setScore(0);
    setStreak(0);
    setTimeLeft(ROUND_SEC);
    phaseRef.current = 'playing';
    setPhase('playing');
  }, [onStarEarned]);

  const spawnBurst = (x: number, y: number, color: string) => {
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.35;
      const spd = 85 + Math.random() * 150;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        color,
        life: 0.45 + Math.random() * 0.2,
      });
    }
  };

  const triggerLaneHit = useCallback(
    (lane: number) => {
      if (phaseRef.current !== 'playing') return;
      const canvas = canvasRef.current;
      const w = canvas?.clientWidth || 720;
      const h = canvas?.clientHeight || 420;
      const laneW = w / 4;
      const centerX = lane * laneW + laneW / 2;

      laneFlashRef.current[lane] = 1;

      // Find lowest unhit tile in this lane that's inside generous kid-friendly lower zone
      const candidates = tilesRef.current
        .filter((t) => !t.hit && t.lane === lane && t.y + t.h >= 0.36 && t.y <= 1.05)
        .sort((a, b) => b.y - a.y);

      if (candidates.length > 0) {
        const hitTile = candidates[0];
        hitTile.hit = true;
        hitCountRef.current += 1;
        streakRef.current += 1;
        const mult = streakRef.current >= 8 ? 3 : streakRef.current >= 4 ? 2 : 1;
        const basePts = hitTile.isStar ? 6 : 3;
        const pts = basePts * mult;
        scoreRef.current += pts;
        setScore(scoreRef.current);
        setStreak(streakRef.current);

        playPianoNote(lane, hitTile.isStar);
        const tileCenterY = (hitTile.y + hitTile.h / 2) * h;
        spawnBurst(centerX, tileCenterY, hitTile.isStar ? '#FDE047' : LANE_META[lane].color);
        popupsRef.current.push({
          x: centerX,
          y: Math.min(h - 56, tileCenterY),
          text: hitTile.isStar ? `STAR +${pts}!` : mult > 1 ? `${mult}× +${pts}` : `${LANE_META[lane].label} +${pts}`,
          color: hitTile.isStar ? '#FEF08A' : '#FFFFFF',
          life: 0.72,
        });
        if (streakRef.current === 6) {
          speakText('Awesome beat! You are a superstar!');
        }
      } else {
        // Gentle feedback without punishing kids harshly — just play soft note
        playPianoNote(lane, false);
        streakRef.current = 0;
        setStreak(0);
      }
    },
    [playPianoNote]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'playing') return;
      const k = e.key.toLowerCase();
      const idx = LANE_META.findIndex((m) => m.key === k);
      if (idx !== -1) {
        triggerLaneHit(idx);
      } else if (k === '1' || k === '2' || k === '3' || k === '4') {
        triggerLaneHit(Number(k) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerLaneHit]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 720;
      const h = parent ? parent.clientHeight : 420;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.clientWidth || 720;
      const h = canvas.clientHeight || 420;
      const laneW = w / 4;
      const hitZoneY = h * 0.78;
      const hitZoneH = h * 0.16;

      // Concert stage background
      if (bgImgRef.current) {
        const img = bgImgRef.current;
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#4C1D95');
        grad.addColorStop(1, '#1E1B4B');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(0, 0, w, h);

      // Draw 4 glossy runway lanes
      for (let i = 0; i < 4; i++) {
        const x = i * laneW;
        laneFlashRef.current[i] = Math.max(0, laneFlashRef.current[i] - dt * 4.2);

        if (laneFlashRef.current[i] > 0) {
          ctx.fillStyle = `rgba(255,255,255,${laneFlashRef.current[i] * 0.25})`;
          ctx.fillRect(x, 0, laneW, h);
        }

        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();

        // Glowing target pad in hit zone
        const meta = LANE_META[i];
        ctx.fillStyle = laneFlashRef.current[i] > 0.1 ? meta.color : 'rgba(255,255,255,0.16)';
        ctx.strokeStyle = meta.glow;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x + 8, hitZoneY, laneW - 16, hitZoneH, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(meta.label, x + laneW / 2, hitZoneY + hitZoneH / 2);
      }

      if (phaseRef.current === 'playing') {
        timeRef.current = Math.max(0, timeRef.current - dt);
        setTimeLeft(Math.ceil(timeRef.current));
        if (timeRef.current <= 0) {
          finishRound(scoreRef.current);
        }

        // Spawn tiles steadily with playful rising tempo
        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0) {
          const lane = MELODY_PATTERN[melodyIdxRef.current % MELODY_PATTERN.length];
          const isStar = melodyIdxRef.current > 0 && melodyIdxRef.current % 6 === 0;
          melodyIdxRef.current += 1;
          tilesRef.current.push({
            id: nextIdRef.current++,
            lane,
            y: -0.22,
            h: 0.17,
            noteIdx: lane,
            hit: false,
            isStar,
          });
          const progress = 1 - timeRef.current / ROUND_SEC;
          spawnTimerRef.current = Math.max(0.46, 0.72 - progress * 0.22);
        }

        // Move tiles down
        const speed = 0.44 + (1 - timeRef.current / ROUND_SEC) * 0.16;
        tilesRef.current = tilesRef.current.filter((t) => {
          t.y += speed * dt;
          if (t.hit) return false;
          if (t.y > 1.04) {
            streakRef.current = 0;
            setStreak(0);
            return false;
          }
          return true;
        });
      }

      // Draw falling 3D musical tiles
      for (const t of tilesRef.current) {
        const meta = LANE_META[t.lane];
        const x = t.lane * laneW + 10;
        const y = t.y * h;
        const tw = laneW - 20;
        const th = t.h * h;

        const grad = ctx.createLinearGradient(x, y, x, y + th);
        if (t.isStar) {
          grad.addColorStop(0, '#FEF08A');
          grad.addColorStop(0.55, '#FACC15');
          grad.addColorStop(1, '#F97316');
        } else {
          grad.addColorStop(0, meta.glow);
          grad.addColorStop(0.5, meta.color);
          grad.addColorStop(1, meta.color);
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, tw, th, 16);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.stroke();

        // Glossy top sheen
        ctx.fillStyle = 'rgba(255,255,255,0.36)';
        ctx.beginPath();
        ctx.roundRect(x + 8, y + 6, tw - 16, Math.max(8, th * 0.26), 8);
        ctx.fill();

        ctx.fillStyle = '#0F172A';
        ctx.font = '900 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.isStar ? '⭐' : '♪', x + tw / 2, y + th / 2 + 2);
      }

      // Sparks
      sparksRef.current = sparksRef.current.filter((p) => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        if (p.life <= 0) return false;
        ctx.globalAlpha = Math.max(0, p.life * 1.9);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return true;
      });

      // Popups
      popupsRef.current = popupsRef.current.filter((t) => {
        t.life -= dt;
        t.y -= 55 * dt;
        if (t.life <= 0) return false;
        ctx.globalAlpha = Math.min(1, t.life * 1.6);
        ctx.font = '900 19px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15,23,42,0.85)';
        ctx.lineWidth = 4;
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.globalAlpha = 1;
        return true;
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [finishRound]);

  return (
    <div className="bg-white rounded-[28px] border-4 border-violet-200 shadow-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-violet-50 via-fuchsia-50 to-amber-50 border-b border-violet-100">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎹</span>
          <div>
            <h3 className="font-black text-slate-900 text-base sm:text-lg leading-tight">Magic Rhythm Tiles Live</h3>
            <p className="text-[11px] font-bold text-violet-600">Sa-Re-Ga-Ma tiles tap karo aur beat banao!</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-black">
          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Best {highScore}
          </span>
          {phase === 'playing' && (
            <>
              <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                ⏱ {timeLeft}s
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                ⭐ {score}
              </span>
              {streak >= 3 && (
                <span className="px-2.5 py-1 rounded-full bg-fuchsia-600 text-white animate-pulse">
                  🔥 {streak}
                </span>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => speakText('Magic Rhythm Tiles! Girti hui colorful tiles par tap karo aur musical melody bajao!')}
            className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-violet-50 cursor-pointer"
            title="Hear Instructions"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative w-full h-[360px] sm:h-[430px] select-none touch-none overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (phase !== 'playing') return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = e.clientX - rect.left;
            const lane = Math.min(3, Math.max(0, Math.floor((relX / rect.width) * 4)));
            triggerLaneHit(lane);
          }}
          className="block w-full h-full cursor-pointer"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-900/40 flex flex-col items-center justify-center p-4 text-center">
            <div className="bg-white/95 rounded-[28px] px-6 py-5 border-4 border-violet-300 shadow-xl max-w-sm">
              <div className="text-5xl mb-2">🎹🎵</div>
              <h4 className="font-black text-2xl text-slate-900 mb-1">Magic Rhythm Tiles!</h4>
              <p className="text-sm font-bold text-slate-600 mb-4">
                Falling <span className="text-violet-600">Sa · Re · Ga · Ma</span> tiles ko tap karo aur real piano melody bajao!
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={startGame}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 text-white font-black text-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" /> Play Live Game!
              </motion.button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-900/45 flex flex-col items-center justify-center p-4 text-center">
            <div className="bg-white/95 rounded-[28px] px-6 py-5 border-4 border-amber-300 shadow-xl max-w-sm">
              <div className="text-5xl mb-1">🎤🎹</div>
              <h4 className="font-black text-2xl text-slate-900">Rockstar: {score} pts!</h4>
              <p className="text-sm font-bold text-emerald-700 mt-1 mb-4">
                {replayCount > 0 ? `+5 ★ Replay Bonus Active!` : `Best Score: ${Math.max(highScore, score)}`}
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={startGame}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-violet-600 text-white font-black text-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" /> Play Again (+5 ★ Bonus)
              </motion.button>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 bg-violet-50/80 border-t border-violet-100 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-violet-800">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" /> Tap lanes or press keys A · S · D · F (1-4)
        </span>
        <span>Golden Star Tiles = Double Notes!</span>
      </div>
    </div>
  );
};
