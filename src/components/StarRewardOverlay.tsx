import React, { useEffect, useRef, useState } from 'react';
import { sounds } from '../services/soundEffects';

export interface StarFlightPayload {
  amount: number;
  originX?: number;
  originY?: number;
  sourceElement?: HTMLElement | null;
  label?: string;
}

interface FloatingBadge {
  id: number;
  x: number;
  y: number;
  amount: number;
  label?: string;
}

interface FlyingStarParticle {
  id: number;
  startX: number;
  startY: number;
  burstX: number;
  burstY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  color: string;
  strokeColor: string;
  createdAt: number;
  delay: number;
  burstDuration: number;
  flightDuration: number;
  trail: { x: number; y: number; alpha: number }[];
  arrived: boolean;
  isFirstInWave: boolean;
  waveAmount: number;
}

interface ImpactSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const STAR_PALETTE = [
  { fill: '#FFD65A', stroke: '#D97706' },
  { fill: '#FDE047', stroke: '#CA8A04' },
  { fill: '#FBBF24', stroke: '#B45309' },
  { fill: '#FFF3B0', stroke: '#F59E0B' },
];

let lastTapCoords: { x: number; y: number; timestamp: number } | null = null;
let badgeCounter = 0;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('#app-header')) {
        return;
      }
      lastTapCoords = {
        x: e.clientX,
        y: e.clientY,
        timestamp: performance.now(),
      };
    },
    { capture: true, passive: true }
  );
}

export function triggerStarFlight(payload: StarFlightPayload) {
  if (typeof window === 'undefined' || !payload.amount || payload.amount <= 0) return;

  let originX = payload.originX;
  let originY = payload.originY;

  if (payload.sourceElement) {
    const rect = payload.sourceElement.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }

  window.dispatchEvent(
    new CustomEvent('kids-star-flight', {
      detail: {
        amount: payload.amount,
        originX,
        originY,
        label: payload.label,
      },
    })
  );
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  rotation: number,
  fill: string,
  stroke: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.shadowColor = 'rgba(245, 158, 11, 0.55)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = stroke;
  ctx.stroke();

  // Subtle center shine dot
  ctx.beginPath();
  ctx.arc(-outerRadius * 0.16, -outerRadius * 0.16, Math.max(1.2, outerRadius * 0.18), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
  ctx.restore();
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export const StarRewardOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<FlyingStarParticle[]>([]);
  const sparksRef = useRef<ImpactSpark[]>([]);
  const rafRef = useRef<number | null>(null);
  const [badges, setBadges] = useState<FloatingBadge[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };

    resize();
    window.addEventListener('resize', resize);

    const resolveOriginAndTarget = (detail: StarFlightPayload) => {
      const mainEl = document.getElementById('game-area-main');
      const mainRect = mainEl?.getBoundingClientRect();
      const targetEl = document.getElementById('header-star-counter');
      const targetRect = targetEl?.getBoundingClientRect();

      const targetX = targetRect
        ? targetRect.left + targetRect.width / 2
        : mainRect
          ? mainRect.right - 110
          : window.innerWidth * 0.72;
      const targetY = targetRect
        ? targetRect.top + targetRect.height / 2
        : mainRect
          ? mainRect.top + 28
          : 44;

      let startX = detail.originX;
      let startY = detail.originY;

      if (startX === undefined || startY === undefined) {
        const now = performance.now();
        if (lastTapCoords && now - lastTapCoords.timestamp < 2400) {
          startX = lastTapCoords.x;
          startY = lastTapCoords.y;
        }
      }

      if (startX === undefined || startY === undefined) {
        if (mainRect) {
          startX = mainRect.left + mainRect.width * 0.5;
          startY = mainRect.top + mainRect.height * 0.54;
        } else {
          startX = window.innerWidth * 0.5;
          startY = window.innerHeight * 0.55;
        }
      }

      // Clamp origin cleanly inside the game area so particles always start from gameplay space
      if (mainRect) {
        const minX = mainRect.left + 28;
        const maxX = mainRect.right - 28;
        const minY = Math.max(targetY + 56, mainRect.top + 64);
        const maxY = mainRect.bottom - 36;
        startX = Math.max(minX, Math.min(maxX, startX));
        startY = Math.max(minY, Math.min(maxY, startY));
      }

      return { startX, startY, targetX, targetY };
    };

    const runAnimationLoop = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const now = performance.now();
      const targetEl = document.getElementById('header-star-counter');
      const liveTargetRect = targetEl?.getBoundingClientRect();

      const activeParticles: FlyingStarParticle[] = [];

      for (const p of particlesRef.current) {
        const elapsed = now - p.createdAt - p.delay;
        if (elapsed < 0) {
          activeParticles.push(p);
          continue;
        }

        if (liveTargetRect) {
          p.targetX = liveTargetRect.left + liveTargetRect.width / 2;
          p.targetY = liveTargetRect.top + liveTargetRect.height / 2;
        }

        const totalTime = p.burstDuration + p.flightDuration;
        if (elapsed >= totalTime) {
          if (!p.arrived) {
            p.arrived = true;
            if (p.isFirstInWave) {
              sounds.playChime(0.45);
              window.dispatchEvent(
                new CustomEvent('kids-star-arrived', { detail: { amount: p.waveAmount } })
              );
            }
            for (let s = 0; s < 5; s++) {
              const ang = (Math.PI * 2 * s) / 5 + Math.random() * 0.5;
              const spd = 1.4 + Math.random() * 2.2;
              sparksRef.current.push({
                x: p.targetX,
                y: p.targetY,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0,
                maxLife: 240 + Math.random() * 140,
                size: 2.5 + Math.random() * 2.5,
                color: s % 2 === 0 ? '#FFD65A' : '#FB923C',
              });
            }
          }
          continue;
        }

        let currentSize = p.size;
        let alpha = 1;

        if (elapsed < p.burstDuration) {
          const t = easeOutCubic(elapsed / p.burstDuration);
          p.x = p.startX + (p.burstX - p.startX) * t;
          p.y = p.startY + (p.burstY - p.startY) * t;
          currentSize = p.size * (0.4 + 0.75 * t);
        } else {
          const t = easeInOutQuad((elapsed - p.burstDuration) / p.flightDuration);
          const oneMinusT = 1 - t;
          p.x =
            oneMinusT * oneMinusT * p.burstX +
            2 * oneMinusT * t * p.ctrlX +
            t * t * p.targetX;
          p.y =
            oneMinusT * oneMinusT * p.burstY +
            2 * oneMinusT * t * p.ctrlY +
            t * t * p.targetY;
          currentSize = p.size * (1.15 - 0.52 * t);
          alpha = t > 0.88 ? 1 - (t - 0.88) / 0.12 : 1;
        }

        p.rotation += p.rotSpeed;
        p.trail.push({ x: p.x, y: p.y, alpha: 0.75 });
        if (p.trail.length > 7) {
          p.trail.shift();
        }

        // Draw golden stardust trail
        for (let i = 0; i < p.trail.length; i++) {
          const pt = p.trail[i];
          const ratio = (i + 1) / p.trail.length;
          ctx.save();
          ctx.globalAlpha = ratio * 0.45 * alpha;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(1.5, currentSize * 0.25 * ratio), 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        drawFivePointStar(
          ctx,
          p.x,
          p.y,
          currentSize,
          currentSize * 0.46,
          p.rotation,
          p.color,
          p.strokeColor
        );
        ctx.restore();

        activeParticles.push(p);
      }

      particlesRef.current = activeParticles;

      const activeSparks: ImpactSpark[] = [];
      for (const sp of sparksRef.current) {
        sp.life += 16.6;
        if (sp.life >= sp.maxLife) continue;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        const opacity = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (0.5 + 0.5 * opacity), 0, Math.PI * 2);
        ctx.fillStyle = sp.color;
        ctx.fill();
        ctx.restore();
        activeSparks.push(sp);
      }
      sparksRef.current = activeSparks;

      if (particlesRef.current.length > 0 || sparksRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(runAnimationLoop);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafRef.current = null;
      }
    };

    const handleStarFlight = (e: Event) => {
      const detail = (e as CustomEvent<StarFlightPayload>).detail;
      if (!detail || !detail.amount || detail.amount <= 0) return;

      const { startX, startY, targetX, targetY } = resolveOriginAndTarget(detail);
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Spawn lightweight non-blocking floating "+X ⭐" badge
      const badgeId = ++badgeCounter;
      setBadges((prev) => [
        ...prev.slice(-3),
        {
          id: badgeId,
          x: startX,
          y: startY,
          amount: detail.amount,
          label: detail.label,
        },
      ]);
      window.setTimeout(() => {
        setBadges((prev) => prev.filter((b) => b.id !== badgeId));
      }, 1050);

      if (reducedMotion) {
        window.dispatchEvent(
          new CustomEvent('kids-star-arrived', { detail: { amount: detail.amount } })
        );
        return;
      }

      const starCount =
        detail.amount === 1
          ? 4
          : Math.min(16, Math.max(6, Math.round(detail.amount * 1.15)));
      const now = performance.now();

      for (let i = 0; i < starCount; i++) {
        const angle = (Math.PI * 2 * i) / starCount + (Math.random() - 0.5) * 0.45;
        const spreadRadius = (detail.amount === 1 ? 26 : 42) + Math.random() * 44;
        const burstX = startX + Math.cos(angle) * spreadRadius;
        const burstY = startY + Math.sin(angle) * spreadRadius - 12;

        // Curve control point sweeping gracefully upward/outward toward the header star counter
        const arcSpreadX = (Math.random() - 0.5) * 150;
        const ctrlX = (burstX + targetX) * 0.5 + arcSpreadX;
        const ctrlY = Math.min(burstY, targetY) + (burstY - targetY) * 0.28 - 40 - Math.random() * 55;

        const palette = STAR_PALETTE[i % STAR_PALETTE.length];
        particlesRef.current.push({
          id: badgeId * 100 + i,
          startX,
          startY,
          burstX,
          burstY,
          ctrlX,
          ctrlY,
          targetX,
          targetY,
          x: startX,
          y: startY,
          size: 9 + Math.random() * 5.5,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.08 + Math.random() * 0.08),
          color: palette.fill,
          strokeColor: palette.stroke,
          createdAt: now,
          delay: i * 32,
          burstDuration: 190 + Math.random() * 70,
          flightDuration: 520 + Math.random() * 190,
          trail: [],
          arrived: false,
          isFirstInWave: i === 0,
          waveAmount: detail.amount,
        });
      }

      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(runAnimationLoop);
      }
    };

    window.addEventListener('kids-star-flight', handleStarFlight);
    return () => {
      window.removeEventListener('kids-star-flight', handleStarFlight);
      window.removeEventListener('resize', resize);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      {badges.map((b) => (
        <div
          key={b.id}
          style={{
            left: `${b.x}px`,
            top: `${b.y}px`,
            transform: 'translate(-50%, -100%)',
          }}
          className="absolute animate-pop-in"
        >
          <div className="px-3 py-1 rounded-2xl bg-[#FFFBEB]/95 border-2 border-amber-400 shadow-lg flex items-center gap-1.5 text-amber-950 font-black text-sm whitespace-nowrap">
            <span>⭐</span>
            <span>+{b.amount}</span>
            {b.label && <span className="text-xs font-extrabold text-amber-800">{b.label}</span>}
          </div>
        </div>
      ))}
    </div>
  );
};
