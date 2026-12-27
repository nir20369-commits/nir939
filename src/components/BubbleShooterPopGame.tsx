import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import bubbleCastleBg from '../assets/images/game_arena_bubble_castle_8d_1798360145945.jpg';

type GamePhase = 'ready' | 'playing' | 'done';

interface GridBubble {
  row: number;
  col: number;
  colorIdx: number;
  x: number;
  y: number;
}

interface FlyingBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  colorIdx: number; // -1 = golden rainbow wildcard
}

interface PopParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const BUBBLE_PALETTE = [
  { fill: '#FF4D6D', light: '#FFB3C1', dark: '#C9184A', label: 'Berry' },
  { fill: '#38BDF8', light: '#BAE6FD', dark: '#0284C7', label: 'Sky' },
  { fill: '#FACC15', light: '#FEF08A', dark: '#CA8A04', label: 'Sun' },
  { fill: '#4ADE80', light: '#BBF7D0', dark: '#16A34A', label: 'Mint' },
  { fill: '#C084FC', light: '#E9D5FF', dark: '#7E22CE', label: 'Grape' },
];

const COLS = 8;
const MAX_ROWS = 7;
const HIGH_SCORE_KEY = 'kids_bubble_shooter_pop_high_v1';
const ROUND_SEC = 45;

export const BubbleShooterPopGame: React.FC<{ onStarEarned: (count: number) => void }> = ({ onStarEarned }) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [poppedTotal, setPoppedTotal] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SEC);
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
  const poppedRef = useRef(0);
  const comboRef = useRef(0);
  const timeRef = useRef(ROUND_SEC);
  const aimAngleRef = useRef(-Math.PI / 2);
  const currentColorRef = useRef(0);
  const nextColorRef = useRef(1);
  const gridRef = useRef<GridBubble[]>([]);
  const flyingRef = useRef<FlyingBubble | null>(null);
  const particlesRef = useRef<PopParticle[]>([]);
  const textsRef = useRef<FloatingText[]>([]);
  const isAimingRef = useRef(false);
  const shotCountRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const img = new Image();
    img.src = bubbleCastleBg;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const getGeometry = (w: number, h: number) => {
    const radius = Math.min(w / (COLS * 2.15), h / 16.5, 25);
    const stepX = radius * 2.02;
    const stepY = radius * 1.76;
    const boardWidth = stepX * COLS;
    const startX = (w - boardWidth) / 2 + radius;
    const startY = Math.max(46, radius * 2.2);
    const shooterX = w / 2;
    const shooterY = h - Math.max(42, radius * 2.1);
    return { radius, stepX, stepY, startX, startY, shooterX, shooterY };
  };

  const cellPos = (row: number, col: number, w: number, h: number) => {
    const g = getGeometry(w, h);
    const offsetX = row % 2 === 1 ? g.stepX * 0.48 : 0;
    const maxCol = row % 2 === 1 ? COLS - 2 : COLS - 1;
    const clampedCol = Math.min(Math.max(col, 0), maxCol);
    return {
      x: g.startX + clampedCol * g.stepX + offsetX,
      y: g.startY + row * g.stepY,
      col: clampedCol,
    };
  };

  const seedGrid = useCallback((w: number, h: number) => {
    const bubbles: GridBubble[] = [];
    for (let row = 0; row < 4; row++) {
      const colsInRow = row % 2 === 1 ? COLS - 1 : COLS;
      for (let col = 0; col < colsInRow; col++) {
        // Cluster adjacent colors gently so kids always get rewarding pops
        const prev = bubbles[bubbles.length - 1];
        const colorIdx =
          prev && Math.random() < 0.42
            ? prev.colorIdx
            : Math.floor(Math.random() * BUBBLE_PALETTE.length);
        const pos = cellPos(row, col, w, h);
        bubbles.push({ row, col, colorIdx, x: pos.x, y: pos.y });
      }
    }
    gridRef.current = bubbles;
  }, []);

  const pickNextBubble = useCallback(() => {
    const activeColors = Array.from(new Set(gridRef.current.map((b) => b.colorIdx)));
    const pool = activeColors.length > 0 ? activeColors : [0, 1, 2, 3, 4];
    currentColorRef.current = nextColorRef.current;
    // Every 5th shot gives a magical Golden Rainbow Wildcard bubble!
    if (shotCountRef.current > 0 && shotCountRef.current % 5 === 0) {
      nextColorRef.current = -1;
    } else {
      nextColorRef.current = pool[Math.floor(Math.random() * pool.length)];
    }
  }, []);

  const spawnBurst = (x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 140;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        life: 0.55 + Math.random() * 0.25,
        size: 4 + Math.random() * 5,
      });
    }
  };

  const finishRound = useCallback(
    (finalScore: number) => {
      phaseRef.current = 'done';
      setPhase('done');
      const starsReward = Math.max(6, Math.min(30, Math.round(finalScore * 0.35)));
      onStarEarned(starsReward);
      markActivityCompleted('minigame_bubble_shooter', 'minigames', 'Live Game: Bubble Pop Castle');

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
        confetti({ particleCount: 90, spread: 110, origin: { y: 0.55 } });
      } catch {
        // ignore
      }
      triggerCelebration({
        title: `Bubble Pop: ${finalScore} pts!`,
        subtitle: `Wah Superstar! ${poppedRef.current} bubbles phode aur +${starsReward} Stars jeete!`,
        icon: '🫧',
        stars: starsReward,
        duration: 4000,
      });
      speakText(`Shabash! Tumne ${poppedRef.current} bubbles phode aur ${starsReward} stars jeete!`);
    },
    [onStarEarned]
  );

  const startGame = useCallback(() => {
    const isReplay = phaseRef.current === 'done';
    if (isReplay) {
      setReplayCount((c) => c + 1);
      onStarEarned(5);
      speakText('Replay bonus! +5 Stars mile! Chalo rainbow bubbles phodein!');
    } else {
      speakText('Bubble Pop Castle! Aim karo aur same colour ke bubbles phodo!');
    }

    sounds.playTap();
    scoreRef.current = 0;
    poppedRef.current = 0;
    comboRef.current = 0;
    timeRef.current = ROUND_SEC;
    shotCountRef.current = 0;
    flyingRef.current = null;
    particlesRef.current = [];
    textsRef.current = [];
    aimAngleRef.current = -Math.PI / 2;
    currentColorRef.current = Math.floor(Math.random() * BUBBLE_PALETTE.length);
    nextColorRef.current = Math.floor(Math.random() * BUBBLE_PALETTE.length);

    setScore(0);
    setPoppedTotal(0);
    setCombo(0);
    setTimeLeft(ROUND_SEC);

    const canvas = canvasRef.current;
    if (canvas) {
      seedGrid(canvas.clientWidth || 720, canvas.clientHeight || 420);
    }
    phaseRef.current = 'playing';
    setPhase('playing');
  }, [onStarEarned, seedGrid]);

  const fireBubble = useCallback(() => {
    if (phaseRef.current !== 'playing' || flyingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 420;
    const g = getGeometry(w, h);
    const speed = Math.max(540, h * 1.42);
    flyingRef.current = {
      x: g.shooterX,
      y: g.shooterY,
      vx: Math.cos(aimAngleRef.current) * speed,
      vy: Math.sin(aimAngleRef.current) * speed,
      colorIdx: currentColorRef.current,
    };
    shotCountRef.current += 1;
    pickNextBubble();
    sounds.playPop();
  }, [pickNextBubble]);

  const updateAimFromClient = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const g = getGeometry(rect.width, rect.height);
    const dx = clientX - rect.left - g.shooterX;
    const dy = clientY - rect.top - g.shooterY;
    let angle = Math.atan2(dy, dx);
    if (angle > -0.22) angle = -0.22;
    if (angle < -Math.PI + 0.22) angle = -Math.PI + 0.22;
    aimAngleRef.current = angle;
  };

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

      // Re-project grid bubble positions cleanly
      gridRef.current.forEach((b) => {
        const pos = cellPos(b.row, b.col, w, h);
        b.x = pos.x;
        b.y = pos.y;
      });
    };

    resize();
    if (gridRef.current.length === 0) {
      seedGrid(canvas.clientWidth || 720, canvas.clientHeight || 420);
    }
    window.addEventListener('resize', resize);

    const drawGlossBubble = (x: number, y: number, r: number, colorIdx: number) => {
      if (colorIdx === -1) {
        // Magical Rainbow Wildcard Bubble
        const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, '#FDE047');
        grad.addColorStop(0.68, '#F472B6');
        grad.addColorStop(1, '#38BDF8');
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `${Math.round(r * 0.95)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', x, y + 1);
        return;
      }

      const pal = BUBBLE_PALETTE[colorIdx] || BUBBLE_PALETTE[0];
      const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.12, x, y, r);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, pal.light);
      grad.addColorStop(0.75, pal.fill);
      grad.addColorStop(1, pal.dark);

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.stroke();

      // Specular candy gloss pill
      ctx.beginPath();
      ctx.ellipse(x - r * 0.3, y - r * 0.34, r * 0.28, r * 0.14, -0.55, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fill();
    };

    const resolveSnapAndPop = (fx: number, fy: number, colorIdx: number, w: number, h: number) => {
      const g = getGeometry(w, h);
      const approxRow = Math.max(0, Math.min(MAX_ROWS - 1, Math.round((fy - g.startY) / g.stepY)));
      const offsetX = approxRow % 2 === 1 ? g.stepX * 0.48 : 0;
      const maxCol = approxRow % 2 === 1 ? COLS - 2 : COLS - 1;
      const approxCol = Math.max(0, Math.min(maxCol, Math.round((fx - g.startX - offsetX) / g.stepX)));
      const pos = cellPos(approxRow, approxCol, w, h);

      // Avoid overlapping an occupied cell by finding nearest empty neighbor
      let targetRow = approxRow;
      let targetCol = pos.col;
      let targetX = pos.x;
      let targetY = pos.y;
      if (gridRef.current.some((b) => b.row === targetRow && b.col === targetCol)) {
        const candidates = [
          [targetRow + 1, targetCol],
          [targetRow + 1, Math.max(0, targetCol - 1)],
          [targetRow, Math.min(maxCol, targetCol + 1)],
          [targetRow, Math.max(0, targetCol - 1)],
          [Math.max(0, targetRow - 1), targetCol],
        ];
        for (const [nr, nc] of candidates) {
          const safeRow = Math.min(MAX_ROWS - 1, nr);
          const safeMax = safeRow % 2 === 1 ? COLS - 2 : COLS - 1;
          const safeCol = Math.min(safeMax, Math.max(0, nc));
          if (!gridRef.current.some((b) => b.row === safeRow && b.col === safeCol)) {
            const np = cellPos(safeRow, safeCol, w, h);
            targetRow = safeRow;
            targetCol = np.col;
            targetX = np.x;
            targetY = np.y;
            break;
          }
        }
      }

      // Rainbow wildcard clears all nearby bubbles!
      if (colorIdx === -1) {
        const victims = gridRef.current.filter((b) => Math.hypot(b.x - targetX, b.y - targetY) <= g.radius * 3.1);
        gridRef.current = gridRef.current.filter((b) => !victims.includes(b));
        victims.forEach((v) => spawnBurst(v.x, v.y, BUBBLE_PALETTE[v.colorIdx].fill, 10));
        spawnBurst(targetX, targetY, '#FDE047', 16);
        const pts = Math.max(10, victims.length * 4);
        scoreRef.current += pts;
        poppedRef.current += victims.length;
        comboRef.current += 1;
        setScore(scoreRef.current);
        setPoppedTotal(poppedRef.current);
        setCombo(comboRef.current);
        textsRef.current.push({ x: targetX, y: targetY, text: `RAINBOW +${pts}!`, color: '#FEF08A', life: 1.0 });
        sounds.playCartoonChime();
      } else {
        const snapped: GridBubble = { row: targetRow, col: targetCol, colorIdx, x: targetX, y: targetY };
        gridRef.current.push(snapped);

        // Flood-fill matching color cluster (3+ pops, or 2+ for generous toddler joy if rainbow combo)
        const cluster: GridBubble[] = [snapped];
        const visited = new Set<GridBubble>([snapped]);
        const queue: GridBubble[] = [snapped];
        while (queue.length > 0) {
          const cur = queue.shift()!;
          for (const other of gridRef.current) {
            if (!visited.has(other) && other.colorIdx === colorIdx) {
              const dist = Math.hypot(other.x - cur.x, other.y - cur.y);
              if (dist <= g.radius * 2.45) {
                visited.add(other);
                cluster.push(other);
                queue.push(other);
              }
            }
          }
        }

        if (cluster.length >= 2) {
          // Generous kid-friendly match (2+ pops for big smiles!)
          gridRef.current = gridRef.current.filter((b) => !visited.has(b));
          cluster.forEach((b) => spawnBurst(b.x, b.y, BUBBLE_PALETTE[b.colorIdx].fill, 9));
          comboRef.current += 1;
          const bonus = comboRef.current >= 3 ? 2 : 1;
          const pts = cluster.length * 3 * bonus;
          scoreRef.current += pts;
          poppedRef.current += cluster.length;
          setScore(scoreRef.current);
          setPoppedTotal(poppedRef.current);
          setCombo(comboRef.current);
          textsRef.current.push({
            x: targetX,
            y: targetY,
            text: cluster.length >= 4 ? `BOOM +${pts}!` : `+${pts}`,
            color: bonus > 1 ? '#FDE047' : '#FFFFFF',
            life: 0.9,
          });
          sounds.playCartoonChime();
          if (comboRef.current === 3) {
            speakText('Super combo! Keep popping!');
          }
        } else {
          comboRef.current = 0;
          setCombo(0);
          sounds.playTap();
        }
      }

      // If board gets cleared or very low, spawn a fresh joyful wave!
      if (gridRef.current.length <= 4) {
        scoreRef.current += 15;
        setScore(scoreRef.current);
        textsRef.current.push({ x: w / 2, y: h * 0.35, text: 'NEW WAVE +15!', color: '#FDE047', life: 1.2 });
        speakText('Wah! Saare bubbles clear! Naya rainbow wave!');
        seedGrid(w, h);
      } else if (gridRef.current.some((b) => b.row >= MAX_ROWS - 1)) {
        // Gentle safety reset so kids never feel stuck
        gridRef.current = gridRef.current.filter((b) => b.row < MAX_ROWS - 2);
      }
    };

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.clientWidth || 720;
      const h = canvas.clientHeight || 420;
      const g = getGeometry(w, h);

      // Background arena
      if (bgImgRef.current) {
        const img = bgImgRef.current;
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#38BDF8');
        grad.addColorStop(1, '#F9A8D4');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Light top scrim for crisp bubble contrast
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.fillRect(0, 0, w, h);

      if (phaseRef.current === 'playing') {
        timeRef.current = Math.max(0, timeRef.current - dt);
        setTimeLeft(Math.ceil(timeRef.current));
        if (timeRef.current <= 0) {
          finishRound(scoreRef.current);
        }

        // Update flying bubble
        const fb = flyingRef.current;
        if (fb) {
          fb.x += fb.vx * dt;
          fb.y += fb.vy * dt;
          if (fb.x - g.radius < 12) {
            fb.x = 12 + g.radius;
            fb.vx = Math.abs(fb.vx);
          } else if (fb.x + g.radius > w - 12) {
            fb.x = w - 12 - g.radius;
            fb.vx = -Math.abs(fb.vx);
          }

          let hit = fb.y - g.radius <= g.startY - g.radius * 0.35;
          if (!hit) {
            for (const b of gridRef.current) {
              if (Math.hypot(b.x - fb.x, b.y - fb.y) <= g.radius * 1.92) {
                hit = true;
                break;
              }
            }
          }
          if (hit) {
            flyingRef.current = null;
            resolveSnapAndPop(fb.x, fb.y, fb.colorIdx, w, h);
          }
        }
      }

      // Draw grid bubbles
      const bob = Math.sin(now * 0.0028) * 1.6;
      for (const b of gridRef.current) {
        drawGlossBubble(b.x, b.y + bob, g.radius * 0.96, b.colorIdx);
      }

      // Draw dotted aim guide line when playing
      if (phaseRef.current === 'playing' && !flyingRef.current) {
        let px = g.shooterX;
        let py = g.shooterY;
        let vx = Math.cos(aimAngleRef.current);
        let vy = Math.sin(aimAngleRef.current);
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        for (let i = 1; i <= 14; i++) {
          px += vx * 18;
          py += vy * 18;
          if (px < 18 || px > w - 18) vx *= -1;
          if (py < g.startY) break;
          ctx.beginPath();
          ctx.arc(px, py, i % 2 === 0 ? 4.5 : 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw flying bubble
      if (flyingRef.current) {
        drawGlossBubble(flyingRef.current.x, flyingRef.current.y, g.radius * 0.96, flyingRef.current.colorIdx);
      }

      // Draw shooter cannon pedestal
      ctx.save();
      ctx.beginPath();
      ctx.arc(g.shooterX, g.shooterY, g.radius * 1.42, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();

      // Next preview bubble beside cannon
      drawGlossBubble(g.shooterX - g.radius * 2.15, g.shooterY + 6, g.radius * 0.62, nextColorRef.current);
      ctx.fillStyle = '#0F172A';
      ctx.font = '800 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NEXT', g.shooterX - g.radius * 2.15, g.shooterY + g.radius * 1.08);

      // Active loaded bubble
      drawGlossBubble(g.shooterX, g.shooterY, g.radius * 0.98, currentColorRef.current);
      ctx.restore();

      // Particles
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
        if (p.life <= 0) return false;
        ctx.globalAlpha = Math.max(0, p.life * 1.4);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return true;
      });

      // Floating score texts
      textsRef.current = textsRef.current.filter((t) => {
        t.life -= dt;
        t.y -= 42 * dt;
        if (t.life <= 0) return false;
        ctx.globalAlpha = Math.min(1, t.life * 1.6);
        ctx.font = '900 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15,23,42,0.75)';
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
  }, [finishRound, seedGrid]);

  return (
    <div className="bg-white rounded-[28px] border-4 border-pink-200 shadow-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-pink-50 via-sky-50 to-amber-50 border-b border-pink-100">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🫧</span>
          <div>
            <h3 className="font-black text-slate-900 text-base sm:text-lg leading-tight">Bubble Pop Castle Live</h3>
            <p className="text-[11px] font-bold text-pink-600">Aim karo &amp; rainbow bubbles phodo!</p>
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
              {combo >= 2 && (
                <span className="px-2.5 py-1 rounded-full bg-pink-500 text-white animate-pulse">
                  🔥 {combo}×
                </span>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => speakText('Bubble Pop Castle! Ungli se aim karo aur tap karke bubble shoot karo!')}
            className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-pink-50 cursor-pointer"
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
            isAimingRef.current = true;
            updateAimFromClient(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (phase !== 'playing') return;
            updateAimFromClient(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (phase !== 'playing' || !isAimingRef.current) return;
            isAimingRef.current = false;
            updateAimFromClient(e.clientX, e.clientY);
            fireBubble();
          }}
          className="block w-full h-full cursor-crosshair"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-900/35 flex flex-col items-center justify-center p-4 text-center">
            <div className="bg-white/95 rounded-[28px] px-6 py-5 border-4 border-pink-300 shadow-xl max-w-sm">
              <div className="text-5xl mb-2">🫧👑</div>
              <h4 className="font-black text-2xl text-slate-900 mb-1">Bubble Pop Castle!</h4>
              <p className="text-sm font-bold text-slate-600 mb-4">
                Drag karke aim karo aur release karke bubbles shoot karo! Har 5th bubble hai magical <span className="text-pink-600">Rainbow ★ Bomb</span>!
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={startGame}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-sky-500 text-white font-black text-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" /> Play Live Game!
              </motion.button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="absolute inset-0 bg-slate-900/40 flex flex-col items-center justify-center p-4 text-center">
            <div className="bg-white/95 rounded-[28px] px-6 py-5 border-4 border-amber-300 shadow-xl max-w-sm">
              <div className="text-5xl mb-1">🎉🫧</div>
              <h4 className="font-black text-2xl text-slate-900">Score: {score} pts!</h4>
              <p className="text-sm font-bold text-emerald-700 mt-1 mb-4">
                {poppedTotal} bubbles popped! {replayCount > 0 ? `+5 ★ Replay Bonus Active!` : `Best Score: ${Math.max(highScore, score)}`}
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={startGame}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 text-white font-black text-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" /> Play Again (+5 ★ Bonus)
              </motion.button>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 bg-pink-50/80 border-t border-pink-100 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-pink-800">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" /> Touch/Drag to aim &amp; lift to fire!
        </span>
        <span>Every 5th shot = Golden Rainbow Wildcard ★</span>
      </div>
    </div>
  );
};
