import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Star, Volume2, Sparkles } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import tracingStudioHeroPromax from '../assets/images/tracing_studio_hero_promax_1797763056458.jpg';

interface GuidedTracingPadProps {
  glyph: string;
  accentColor?: string;
  promptHint: string;
  praiseSpeech: string;
  phonicsSpeech?: string;
  rewardStars?: number;
  onComplete: (starsAwarded: number) => void;
  onNextAction?: () => void;
  nextButtonLabel?: string;
  fontFamily?: string;
  speechLang?: string;
  offPathHint?: string;
}

interface Pt {
  x: number;
  y: number;
}

const CANVAS_W = 320;
const CANVAS_H = 280;
const BUCKET_SIZE = 14;

export const GuidedTracingPad: React.FC<GuidedTracingPadProps> = ({
  glyph,
  accentColor = '#0EA5E9',
  promptHint,
  praiseSpeech,
  phonicsSpeech,
  rewardStars = 3,
  onComplete,
  onNextAction,
  nextButtonLabel = 'Next',
  fontFamily = '"Nunito", "Comic Sans MS", sans-serif',
  speechLang,
  offPathHint = 'Dotted line par ungli chalao — follow the green 1!',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const guideDotRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<Pt | null>(null);
  const maskGridRef = useRef<Set<string>>(new Set());
  const coveredGridRef = useRef<Set<string>>(new Set());
  const guidePathRef = useRef<Pt[]>([]);
  const guideAnimRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const offPathCounterRef = useRef(0);

  const [coveragePct, setCoveragePct] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [isAnimatingGuide, setIsAnimatingGuide] = useState(false);
  const [offPathCue, setOffPathCue] = useState(false);
  const [startAnchor, setStartAnchor] = useState<Pt>({ x: 160, y: 65 });

  // Build spatial target mask & ordered guide waypoints for current glyph
  const buildGlyphMask = useCallback(() => {
    const off = document.createElement('canvas');
    off.width = CANVAS_W;
    off.height = CANVAS_H;
    const octx = off.getContext('2d');
    if (!octx) return;

    const fontSize = glyph.length >= 3 ? 116 : glyph.length === 2 ? 148 : 182;
    octx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    octx.font = `900 ${fontSize}px ${fontFamily}`;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';

    // Thick stroke gives a generous forgiving finger-tracing corridor
    octx.lineWidth = 30;
    octx.lineJoin = 'round';
    octx.lineCap = 'round';
    octx.strokeStyle = '#000000';
    octx.fillStyle = '#000000';
    octx.strokeText(glyph, CANVAS_W / 2, CANVAS_H / 2 + 6);
    octx.fillText(glyph, CANVAS_W / 2, CANVAS_H / 2 + 6);

    const img = octx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    const buckets = new Set<string>();
    const pts: Pt[] = [];

    for (let y = 0; y < CANVAS_H; y += BUCKET_SIZE) {
      for (let x = 0; x < CANVAS_W; x += BUCKET_SIZE) {
        const cx = Math.min(CANVAS_W - 1, x + Math.floor(BUCKET_SIZE / 2));
        const cy = Math.min(CANVAS_H - 1, y + Math.floor(BUCKET_SIZE / 2));
        const alpha = img[(cy * CANVAS_W + cx) * 4 + 3];
        if (alpha > 40) {
          const bx = Math.floor(cx / BUCKET_SIZE);
          const by = Math.floor(cy / BUCKET_SIZE);
          buckets.add(`${bx},${by}`);
          pts.push({ x: cx, y: cy });
        }
      }
    }

    maskGridRef.current = buckets;

    // Order guide waypoints top-to-bottom nearest-neighbor so the guide star walks smoothly
    if (pts.length > 0) {
      const remaining = [...pts];
      // Start near top-leftmost point of glyph
      remaining.sort((a, b) => a.y - b.y || a.x - b.x);
      const ordered: Pt[] = [remaining.shift()!];
      while (remaining.length > 0) {
        const prev = ordered[ordered.length - 1];
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < remaining.length; i++) {
          const dx = remaining[i].x - prev.x;
          const dy = remaining[i].y - prev.y;
          const d = dx * dx + dy * dy;
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        ordered.push(remaining.splice(bestIdx, 1)[0]);
      }
      guidePathRef.current = ordered;
      setStartAnchor(ordered[0]);
    } else {
      guidePathRef.current = [];
      setStartAnchor({ x: 160, y: 65 });
    }
  }, [glyph, fontFamily]);

  const drawGuideCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle lined writing paper guides
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    [CANVAS_H * 0.25, CANVAS_H * 0.52, CANVAS_H * 0.79].forEach((lineY) => {
      ctx.beginPath();
      ctx.moveTo(16, lineY);
      ctx.lineTo(CANVAS_W - 16, lineY);
      ctx.stroke();
    });
    ctx.restore();

    const fontSize = glyph.length >= 3 ? 116 : glyph.length === 2 ? 148 : 182;
    ctx.save();
    ctx.font = `900 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Soft filled silhouette
    ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
    ctx.fillText(glyph, CANVAS_W / 2, CANVAS_H / 2 + 6);

    // Clear dashed border guide
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([9, 8]);
    ctx.strokeText(glyph, CANVAS_W / 2, CANVAS_H / 2 + 6);
    ctx.restore();
  }, [glyph, fontFamily]);

  const stopGuideAnimation = useCallback(() => {
    if (guideAnimRef.current) {
      cancelAnimationFrame(guideAnimRef.current);
      guideAnimRef.current = null;
    }
    setIsAnimatingGuide(false);
  }, []);

  const playGuideAnimation = useCallback(() => {
    stopGuideAnimation();
    const path = guidePathRef.current;
    if (!path.length) return;
    setIsAnimatingGuide(true);
    let idx = 0;
    const step = () => {
      if (idx >= path.length) {
        setIsAnimatingGuide(false);
        guideAnimRef.current = null;
        return;
      }
      const p = path[Math.floor(idx)];
      if (guideDotRef.current && p) {
        guideDotRef.current.style.left = `${(p.x / CANVAS_W) * 100}%`;
        guideDotRef.current.style.top = `${(p.y / CANVAS_H) * 100}%`;
      }
      idx += Math.max(1, path.length / 75);
      guideAnimRef.current = requestAnimationFrame(step);
    };
    guideAnimRef.current = requestAnimationFrame(step);
  }, [stopGuideAnimation]);

  const resetPad = useCallback(() => {
    stopGuideAnimation();
    coveredGridRef.current.clear();
    completedRef.current = false;
    offPathCounterRef.current = 0;
    setCoveragePct(0);
    setIsDone(false);
    setOffPathCue(false);
    lastPtRef.current = null;
    buildGlyphMask();
    drawGuideCanvas();
  }, [buildGlyphMask, drawGuideCanvas, stopGuideAnimation]);

  useEffect(() => {
    resetPad();
    const t = window.setTimeout(() => {
      playGuideAnimation();
    }, 280);
    return () => {
      window.clearTimeout(t);
      stopGuideAnimation();
    };
  }, [glyph, resetPad, playGuideAnimation, stopGuideAnimation]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Pt => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const paintStrokeAndCheckMask = (from: Pt, to: Pt) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / 4));
    let hitOnPath = false;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sx = from.x + (to.x - from.x) * t;
      const sy = from.y + (to.y - from.y) * t;
      const bx = Math.floor(sx / BUCKET_SIZE);
      const by = Math.floor(sy / BUCKET_SIZE);

      // Check 3x3 bucket neighborhood around finger so tracing feels smooth & encouraging
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const key = `${bx + dx},${by + dy}`;
          if (maskGridRef.current.has(key)) {
            coveredGridRef.current.add(key);
            hitOnPath = true;
          }
        }
      }
    }

    if (hitOnPath) {
      offPathCounterRef.current = 0;
      setOffPathCue(false);
    } else {
      offPathCounterRef.current += 1;
      if (offPathCounterRef.current > 10) {
        setOffPathCue(true);
      }
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 0;
    if (hitOnPath) {
      ctx.globalAlpha = 0.24;
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 22;
    } else {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 12;
    }
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    const total = Math.max(1, maskGridRef.current.size);
    const pct = Math.min(100, Math.round((coveredGridRef.current.size / (total * 0.72)) * 100));
    setCoveragePct((prev) => (pct === 100 || pct - prev >= 2 ? pct : prev));

    if (pct >= 100 && !completedRef.current) {
      completedRef.current = true;
      setIsDone(true);
      setOffPathCue(false);
      sounds.playFanfare();
      sounds.playStarPopBurst(1.15);
      try {
        confetti({ particleCount: 55, spread: 68, origin: { y: 0.6 } });
      } catch {}
      speakText(praiseSpeech, speechLang ? { lang: speechLang } : undefined);
      onComplete(rewardStars);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stopGuideAnimation();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPtRef.current = pt;
    paintStrokeAndCheckMask(pt, pt);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPtRef.current) return;
    const pt = getCanvasPoint(e);
    paintStrokeAndCheckMask(lastPtRef.current, pt);
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  return (
    <div className="w-full flex flex-col items-center gap-3 select-none">
      {/* Compact Pro Max Magic Tracing Banner */}
      <div className="relative w-full rounded-[18px] overflow-hidden border border-[#DCE6F7] bg-[#EFE9FF] h-16 flex items-center px-3.5 shadow-xs">
        <img
          src={tracingStudioHeroPromax}
          alt="Magic 3D Stylus Tracing Studio"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F5F8FF]/95 via-[#F5F8FF]/80 to-transparent" />
        <div className="relative z-10 flex items-center justify-between w-full gap-2">
          <div className="text-left min-w-0">
            <span className="block text-xs font-extrabold text-[#263650] truncate">
              Magic Trace Pad
            </span>
            <span className="block text-[11px] font-semibold text-[#77859A] truncate">
              Follow the glowing dotted path from 1!
            </span>
          </div>
          <span className="text-xs font-extrabold text-[#5A3FB5] bg-white/90 border border-[#D4C5FA] px-2.5 py-1 rounded-full tabular-nums shrink-0">
            {coveragePct}%
          </span>
        </div>
      </div>

      {/* Top Helper Action Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              playGuideAnimation();
              if (phonicsSpeech) speakText(phonicsSpeech, speechLang ? { lang: speechLang } : undefined);
            }}
            className="min-h-[44px] px-3.5 py-1.5 rounded-[14px] bg-[#DCEEFF] hover:bg-[#CBE3FF] text-[#2459A6] border border-[#B8D8FF] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-[#4C91E8] text-[#4C91E8]" />
            <span>Show Guide</span>
          </button>

          {phonicsSpeech && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                speakText(phonicsSpeech, speechLang ? { lang: speechLang } : undefined);
              }}
              className="min-h-[44px] px-3.5 py-1.5 rounded-[14px] bg-[#EFE9FF] hover:bg-[#E2D6FF] text-[#5A3FB5] border border-[#D4C5FA] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#9274E8]" />
              <span>Phonics</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            resetPad();
          }}
          className="min-h-[44px] px-3.5 py-1.5 rounded-[14px] bg-[#F5F8FF] hover:bg-[#DCEEFF]/60 text-[#263650] border border-[#DCE6F7] text-xs font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>

      {/* Interactive Dotted Canvas with Animated Guide Star */}
      <div className="relative w-full max-w-[320px] aspect-[320/280] rounded-[24px] bg-white border-2 border-dashed border-[#4C91E8]/60 shadow-[inset_0_4px_14px_rgba(38,54,80,0.06)] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="absolute inset-0 w-full h-full touch-none cursor-crosshair z-10"
        />

        {/* Start Anchor Badge ('1') before tracing begins */}
        {coveragePct === 0 && !isAnimatingGuide && (
          <div
            style={{
              left: `${(startAnchor.x / CANVAS_W) * 100}%`,
              top: `${(startAnchor.y / CANVAS_H) * 100}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#34A853] text-white font-extrabold text-xs flex items-center justify-center shadow-md ring-4 ring-[#E3F6E8] pointer-events-none z-20 animate-bounce"
          >
            1
          </div>
        )}

        {/* Animated Moving Guide Finger/Star when 'Show Guide' runs */}
        {isAnimatingGuide && (
          <div
            ref={guideDotRef}
            style={{
              left: `${(startAnchor.x / CANVAS_W) * 100}%`,
              top: `${(startAnchor.y / CANVAS_H) * 100}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FFE5A5] border-2 border-white shadow-lg flex items-center justify-center text-sm pointer-events-none z-20"
          >
            ✨
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-[320px] flex items-center gap-2.5">
        <div className="flex-1 h-3 rounded-full bg-[#DCEEFF] overflow-hidden p-0.5 border border-[#B8D8FF]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4C91E8] via-[#9274E8] to-[#34A853] transition-all duration-150"
            style={{ width: `${coveragePct}%` }}
          />
        </div>
        <span className="text-xs font-extrabold text-[#263650] tabular-nums w-10 text-right">
          {coveragePct}%
        </span>
      </div>

      {/* Voice Praise / Off-Path Cue / Next Action */}
      {isDone ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full rounded-[18px] bg-[#E3F6E8] border-2 border-[#34A853]/60 p-3 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-[#1B5E34] font-extrabold text-xs sm:text-sm">
            <Star className="w-5 h-5 text-[#F59E0B] fill-[#FDE047] shrink-0" />
            <span>Shabash! +{rewardStars} Stars!</span>
          </div>
          {onNextAction && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={onNextAction}
              className="cartoon-btn-3d min-h-[44px] px-4 py-1.5 rounded-[14px] bg-[#34A853] hover:bg-[#2C9448] text-white font-extrabold text-xs border-b-[3px] border-b-[#227A3A] cursor-pointer whitespace-nowrap"
            >
              {nextButtonLabel} →
            </motion.button>
          )}
        </motion.div>
      ) : (
        <p className={`text-xs font-bold flex items-center gap-1.5 ${offPathCue ? 'text-[#C26A1B]' : 'text-[#77859A]'}`}>
          <Sparkles className="w-3.5 h-3.5 text-[#DDA027] shrink-0" />
          <span>
            {offPathCue
              ? offPathHint
              : promptHint}
          </span>
        </p>
      )}
    </div>
  );
};
