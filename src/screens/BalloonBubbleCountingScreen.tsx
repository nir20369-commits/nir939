import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { RotateCcw, Sparkles, Trophy, Volume2, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { sounds, speakText, speakKidCount } from '../services/soundEffects';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { recordMissionProgress } from '../services/storage';
import balloonPopHero from '../assets/images/live_balloon_monkey_8d_1798358837337.jpg';

interface BalloonBubbleCountingScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

type GameMode = 'order' | 'target_count' | 'bounce_party';

interface FloatingItem {
  id: number;
  kind: 'balloon' | 'bubble';
  isGolden: boolean;
  numberLabel: number;
  xPct: number;
  yPct: number;
  vx: number;
  vy: number;
  squashX: number;
  squashY: number;
  phase: number;
  radiusPx: number;
  color: string;
  highlight: string;
  popped: boolean;
}

interface PopSpark {
  id: number;
  xPct: number;
  yPct: number;
  label: string;
  color: string;
  isGolden: boolean;
}

const BALLOON_COLORS = [
  { color: '#FF5964', highlight: '#FFB3B8' },
  { color: '#3B82F6', highlight: '#93C5FD' },
  { color: '#10B981', highlight: '#6EE7B7' },
  { color: '#A855F7', highlight: '#D8B4FE' },
  { color: '#EC4899', highlight: '#F9A8D4' },
  { color: '#06B6D4', highlight: '#A5F3FC' },
];

const GOLDEN_THEME = { color: '#F59E0B', highlight: '#FEF08A' };

const NUMBER_WORDS: Record<number, string> = {
  1: 'One',
  2: 'Two',
  3: 'Three',
  4: 'Four',
  5: 'Five',
  6: 'Six',
  7: 'Seven',
  8: 'Eight',
  9: 'Nine',
  10: 'Ten',
};

export const BalloonBubbleCountingScreen: React.FC<BalloonBubbleCountingScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [mode, setMode] = useState<GameMode>('order');
  const [maxNumber, setMaxNumber] = useState<number>(8);
  const [nextExpected, setNextExpected] = useState<number>(1);
  const [targetGoal, setTargetGoal] = useState<number>(5);
  const [poppedInRound, setPoppedInRound] = useState<number>(0);
  const [poppedNumbers, setPoppedNumbers] = useState<number[]>([]);
  const [combo, setCombo] = useState<number>(0);
  const [starsEarnedRound, setStarsEarnedRound] = useState<number>(0);
  const [roundWon, setRoundWon] = useState<boolean>(false);
  const [wrongId, setWrongId] = useState<number | null>(null);
  const [hintBanner, setHintBanner] = useState<string>(
    'Ginti se balloons aur bubbles phodo: 1, 2, 3...'
  );
  const [replayCount, setReplayCount] = useState<number>(0);
  const [pulseHint, setPulseHint] = useState<boolean>(false);
  const [items, setItems] = useState<FloatingItem[]>([]);
  const [sparks, setSparks] = useState<PopSpark[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastBounceSoundRef = useRef<number>(0);

  const buildRoundItems = useCallback(
    (selectedMode: GameMode, limit: number): { list: FloatingItem[]; goal: number } => {
      const count = selectedMode === 'order' ? limit : Math.min(10, limit + 2);
      const goal =
        selectedMode === 'order'
          ? limit
          : selectedMode === 'bounce_party'
          ? limit + 2
          : Math.max(3, Math.min(limit, 3 + Math.floor(Math.random() * Math.max(2, limit - 2))));

      const goldenIndex = Math.max(1, count - 1);

      const list: FloatingItem[] = Array.from({ length: count }, (_, idx) => {
        const isGolden = selectedMode !== 'order' ? idx === goldenIndex : idx === count - 1;
        const theme = isGolden ? GOLDEN_THEME : BALLOON_COLORS[idx % BALLOON_COLORS.length];
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const speedBoost = selectedMode === 'bounce_party' ? 1.45 : 1.0;

        return {
          id: Date.now() + idx * 17,
          kind: idx % 2 === 0 ? 'balloon' : 'bubble',
          isGolden,
          numberLabel: idx + 1,
          xPct: 16 + col * 22 + (Math.random() * 6 - 3),
          yPct: 24 + row * 24 + (Math.random() * 8 - 4),
          vx: (Math.random() > 0.5 ? 1 : -1) * (0.14 + Math.random() * 0.1) * speedBoost,
          vy: (Math.random() > 0.5 ? 1 : -1) * (0.12 + Math.random() * 0.09) * speedBoost,
          squashX: 1,
          squashY: 1,
          phase: idx * 0.75,
          radiusPx: isGolden ? 64 : 54 + (idx % 3) * 5,
          color: theme.color,
          highlight: theme.highlight,
          popped: false,
        };
      });

      return { list, goal };
    },
    []
  );

  const startRound = useCallback(
    (nextMode: GameMode = mode, nextLimit: number = maxNumber) => {
      const { list, goal } = buildRoundItems(nextMode, nextLimit);
      setItems(list);
      setNextExpected(1);
      setTargetGoal(goal);
      setPoppedInRound(0);
      setPoppedNumbers([]);
      setStarsEarnedRound(0);
      setCombo(0);
      setRoundWon(false);
      setWrongId(null);

      if (nextMode === 'order') {
        const msg = `1 se ${nextLimit} tak order mein phodo! Pehle number 1 dabao!`;
        setHintBanner(msg);
        speakText(msg, { pitch: 1.24, rate: 0.98 });
      } else if (nextMode === 'bounce_party') {
        const msg = `Bounce Party! ${goal} balloons phodo aur Golden Star pakdo!`;
        setHintBanner(msg);
        speakText(msg, { pitch: 1.24, rate: 0.98 });
      } else {
        const msg = `Ginti karo aur ${goal} balloons ya bubbles phodo!`;
        setHintBanner(msg);
        speakText(msg, { pitch: 1.24, rate: 0.98 });
      }
    },
    [buildRoundItems, mode, maxNumber]
  );

  useEffect(() => {
    startRound('order', 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bouncy cartoon physics engine: buoyancy + wall bounce + elastic item collisions + squash & stretch
  useEffect(() => {
    let lastTime = performance.now();
    const tick = (now: number) => {
      if (now - lastTime < 28) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(48, now - lastTime) / 16.67;
      lastTime = now;

      setItems((prev) => {
        const next = prev.map((it) => ({ ...it }));
        let bouncedThisFrame = false;

        // 1. Move + spring squash recovery + wall bounce
        for (let i = 0; i < next.length; i++) {
          const item = next[i];
          if (item.popped) continue;

          item.phase += 0.05 * dt;
          // Subtle buoyant upward float + gentle sinusoidal air drift
          item.vy -= 0.0022 * dt;
          item.vx += Math.sin(item.phase) * 0.0025 * dt;

          // Clamp max speed so kids can always tap comfortably
          const maxSpd = 0.42;
          item.vx = Math.max(-maxSpd, Math.min(maxSpd, item.vx));
          item.vy = Math.max(-maxSpd, Math.min(maxSpd, item.vy));

          item.xPct += item.vx * dt;
          item.yPct += item.vy * dt;

          // Spring squash & stretch smoothly back toward 1.0
          item.squashX += (1 - item.squashX) * Math.min(1, 0.16 * dt);
          item.squashY += (1 - item.squashY) * Math.min(1, 0.16 * dt);

          if (item.xPct < 10) {
            item.xPct = 10;
            item.vx = Math.abs(item.vx) * 0.96 + 0.04;
            item.squashX = 0.82;
            item.squashY = 1.18;
            bouncedThisFrame = true;
          } else if (item.xPct > 90) {
            item.xPct = 90;
            item.vx = -(Math.abs(item.vx) * 0.96 + 0.04);
            item.squashX = 0.82;
            item.squashY = 1.18;
            bouncedThisFrame = true;
          }

          if (item.yPct < 15) {
            item.yPct = 15;
            item.vy = Math.abs(item.vy) * 0.94 + 0.06;
            item.squashX = 1.18;
            item.squashY = 0.82;
            bouncedThisFrame = true;
          } else if (item.yPct > 84) {
            item.yPct = 84;
            item.vy = -(Math.abs(item.vy) * 0.94 + 0.08);
            item.squashX = 1.18;
            item.squashY = 0.82;
            bouncedThisFrame = true;
          }
        }

        // 2. Elastic circle-to-circle collisions between active items
        const minDistPct = 13.5;
        for (let i = 0; i < next.length; i++) {
          const a = next[i];
          if (a.popped) continue;
          for (let j = i + 1; j < next.length; j++) {
            const b = next[j];
            if (b.popped) continue;

            const dx = b.xPct - a.xPct;
            const dy = b.yPct - a.yPct;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.001 && distSq < minDistPct * minDistPct) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDistPct - dist) * 0.5;

              a.xPct -= nx * overlap;
              a.yPct -= ny * overlap;
              b.xPct += nx * overlap;
              b.yPct += ny * overlap;

              const dvx = a.vx - b.vx;
              const dvy = a.vy - b.vy;
              const relVel = dvx * nx + dvy * ny;
              if (relVel > 0) {
                const impulse = relVel * 1.02;
                a.vx -= impulse * nx;
                a.vy -= impulse * ny;
                b.vx += impulse * nx;
                b.vy += impulse * ny;

                a.squashX = 1.15;
                a.squashY = 0.86;
                b.squashX = 1.15;
                b.squashY = 0.86;
                bouncedThisFrame = true;
              }
            }
          }
        }

        if (bouncedThisFrame && now - lastBounceSoundRef.current > 420) {
          lastBounceSoundRef.current = now;
          sounds.playBalloonBounce(0.14);
        }

        return next;
      });

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePopItem = (item: FloatingItem) => {
    if (item.popped || roundWon) return;

    if (mode === 'order' && item.numberLabel !== nextExpected) {
      sounds.playCartoonBoing();
      setCombo(0);
      setWrongId(item.id);
      setPulseHint(true);
      setHintBanner(`Ab number ${nextExpected} (${NUMBER_WORDS[nextExpected] || nextExpected}) dhoondho!`);
      speakText(`Arre nahi! Ab number ${nextExpected} par tap karo!`, { pitch: 1.24, rate: 1.0 });
      window.setTimeout(() => setWrongId(null), 500);
      return;
    }

    const nextCount = poppedInRound + 1;
    const spokenNum = mode === 'order' ? item.numberLabel : nextCount;
    const starGain = item.isGolden ? 3 : 1;

    sounds.playBalloonPopCartoon(spokenNum, item.isGolden);
    onStarEarned(starGain);
    recordMissionProgress('games', 1);

    setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, popped: true } : it)));
    setPoppedInRound(nextCount);
    setPoppedNumbers((prev) => [...prev, spokenNum]);
    const nextCombo = combo + 1;
    const isStreakBonus = nextCombo > 0 && nextCombo % 5 === 0;
    const totalGain = starGain + (isStreakBonus ? 3 : 0);
    setStarsEarnedRound((s) => s + totalGain);
    setCombo(nextCombo);
    setPulseHint(false);
    if (isStreakBonus) {
      onStarEarned(3);
      speakText(`Wah! ${nextCombo} combo streak! Plus 3 bonus stars!`, { pitch: 1.25, rate: 1.0 });
    }

    const sparkId = Date.now() + item.id;
    setSparks((prev) => [
      ...prev,
      {
        id: sparkId,
        xPct: item.xPct,
        yPct: item.yPct,
        label: item.isGolden
          ? `🌟 ${NUMBER_WORDS[spokenNum] || spokenNum}! +3 ⭐`
          : `${NUMBER_WORDS[spokenNum] || spokenNum}! +1 ⭐`,
        color: item.color,
        isGolden: item.isGolden,
      },
    ]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== sparkId));
    }, 850);

    try {
      confetti({
        particleCount: item.isGolden ? 30 : 16,
        spread: item.isGolden ? 75 : 55,
        origin: { x: item.xPct / 100, y: 0.45 },
        colors: item.isGolden
          ? ['#FACC15', '#F59E0B', '#FEF08A', '#FFFFFF']
          : [item.color, '#FDE047', '#38BDF8', '#FFFFFF'],
      });
    } catch {
      // ignore
    }

    const isCompleted =
      mode === 'order' ? item.numberLabel >= maxNumber : nextCount >= targetGoal;

    if (isCompleted) {
      speakKidCount(spokenNum, 'Amazing job!');
      setRoundWon(true);
      onStarEarned(8);
      setStarsEarnedRound((s) => s + 8);
      sounds.playMissionCompleteCheer();
      const winTitle =
        mode === 'order'
          ? `Counted 1 to ${maxNumber}!`
          : `Popped ${targetGoal} Balloons & Bubbles!`;
      setHintBanner(`🎉 ${winTitle} +8 Bonus ⭐!`);
      triggerCelebration({
        title: winTitle,
        subtitle: 'Super counting & bouncy popping reflexes!',
        icon: '🎈',
        stars: 8,
      });
    } else {
      speakKidCount(spokenNum);
      if (mode === 'order') {
        const upcoming = nextExpected + 1;
        setNextExpected(upcoming);
        setHintBanner(`Shabash! Ab number ${upcoming} phodo!`);
      } else {
        setHintBanner(`Ginti: ${nextCount} / ${targetGoal} done!`);
      }
    }
  };

  return (
    <div className="flex-1 w-full bg-gradient-to-b from-sky-100 via-cyan-50 to-indigo-100 text-[#29354A] p-3 sm:p-5 flex flex-col overflow-hidden select-none">
      <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col gap-2.5 overflow-hidden">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={balloonPopHero}
        imageAlt="3D smiling balloons and shiny bubbles floating in a sunny sky"
        kicker="COUNT & POP WORLD"
        title="Balloon Pop & Bubble Counting"
        subtitle={
          mode === 'order'
            ? `Next: #${nextExpected} · Streak ${combo}x · +${starsEarnedRound} stars`
            : `Popped ${poppedInRound} / ${targetGoal} · +${starsEarnedRound} stars`
        }
        voiceGuide={hintBanner}
        borderClassName="border-sky-200"
        bgClassName="bg-gradient-to-br from-sky-200 to-cyan-100"
        rightSlot={
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              startRound(mode, maxNumber);
            }}
            className="min-h-[44px] px-3.5 rounded-[16px] bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs flex items-center gap-1.5 border-b-[3px] border-amber-600 shadow-md cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New</span>
          </button>
        }
      />

      {/* Mode & Difficulty Controls */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 bg-white/90 p-1.5 rounded-2xl border-2 border-sky-200 shrink-0">
        <div className="flex items-center gap-1 flex-1 min-w-[200px]">
          <button
            onClick={() => {
              sounds.playPop();
              setMode('order');
              startRound('order', maxNumber);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-black cursor-pointer transition-all whitespace-nowrap ${
              mode === 'order'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-sky-50'
            }`}
          >
            🔢 Order 1–{maxNumber}
          </button>
          <button
            onClick={() => {
              sounds.playPop();
              setMode('target_count');
              startRound('target_count', maxNumber);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-black cursor-pointer transition-all whitespace-nowrap ${
              mode === 'target_count'
                ? 'bg-pink-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-pink-50'
            }`}
          >
            🫧 Pop &amp; Count
          </button>
          <button
            onClick={() => {
              sounds.playPop();
              setMode('bounce_party');
              startRound('bounce_party', maxNumber);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-black cursor-pointer transition-all whitespace-nowrap ${
              mode === 'bounce_party'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-amber-50'
            }`}
          >
            ⚡ Bounce Party
          </button>
        </div>

        <div className="flex items-center gap-1">
          {[5, 8, 10].map((limit) => (
            <button
              key={limit}
              onClick={() => {
                sounds.playPop();
                setMaxNumber(limit);
                startRound(mode, limit);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black cursor-pointer border tabular-nums ${
                maxNumber === limit
                  ? 'bg-amber-400 text-amber-950 border-amber-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {limit}
            </button>
          ))}
        </div>
      </div>

      {/* Instruction Prompt Bar + Visual Counting Strip */}
      <div className="bg-white/95 rounded-2xl px-3 py-2 border-2 border-amber-300 space-y-1.5 shadow-xs shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-black text-slate-800">{hintBanner}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            {mode === 'order' && !roundWon && (
              <button
                type="button"
                onClick={() => {
                  sounds.playChime();
                  setPulseHint(true);
                  speakText(`Hint! Glowing number ${nextExpected} (${NUMBER_WORDS[nextExpected] || nextExpected}) par tap karo!`, { pitch: 1.24, rate: 0.98 });
                }}
                className={`h-8 px-2.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer border transition-colors ${
                  pulseHint
                    ? 'bg-amber-400 text-amber-950 border-amber-600 animate-pulse'
                    : 'bg-amber-100 text-amber-900 border-amber-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hint</span>
              </button>
            )}
            <button
              onClick={() => speakText(hintBanner, { pitch: 1.24, rate: 0.98 })}
              className="w-8 h-8 rounded-xl bg-sky-100 text-sky-900 flex items-center justify-center shrink-0 cursor-pointer border border-sky-200"
              aria-label="Speak prompt"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Number Counting Track */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {Array.from({ length: mode === 'order' ? maxNumber : targetGoal }, (_, i) => i + 1).map(
            (num) => {
              const done = poppedNumbers.includes(num);
              const isCurrent = mode === 'order' ? num === nextExpected : num === poppedInRound + 1;
              return (
                <div
                  key={num}
                  className={`flex-1 min-w-[26px] h-7 rounded-xl font-black text-xs flex items-center justify-center border transition-all tabular-nums ${
                    done
                      ? 'bg-emerald-500 text-white border-emerald-600 scale-105 shadow-2xs'
                      : isCurrent
                      ? 'bg-amber-300 text-amber-950 border-amber-500 animate-pulse'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {done ? '⭐' : num}
                </div>
              );
            }
          )}
        </div>
      </div>

      {/* Interactive Sky & Bubble Playfield */}
      <div className="relative flex-1 min-h-[300px] rounded-3xl bg-sky-100 border-4 border-white shadow-inner overflow-hidden">
        <img
          src={balloonPopHero}
          alt="Sunny live cartoon balloon meadow backdrop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200/55 via-cyan-100/35 to-emerald-100/55 pointer-events-none" />

        {/* Floating Bouncy Balloons & Soap Bubbles */}
        {items.map((item) => {
          if (item.popped) return null;
          const isShaking = wrongId === item.id;
          const isNextTarget = mode === 'order' && item.numberLabel === nextExpected;

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => handlePopItem(item)}
              animate={
                isShaking
                  ? { x: [-7, 7, -5, 5, 0] }
                  : { scale: isNextTarget ? [1, 1.08, 1] : 1 }
              }
              transition={
                isShaking
                  ? { duration: 0.32 }
                  : { duration: 1.2, repeat: isNextTarget ? Infinity : 0 }
              }
              style={{
                left: `${item.xPct}%`,
                top: `${item.yPct}%`,
                width: `${item.radiusPx}px`,
                height: `${item.kind === 'balloon' ? Math.round(item.radiusPx * 1.18) : item.radiusPx}px`,
                transform: `translate(-50%, -50%) scale(${item.squashX}, ${item.squashY})`,
              }}
              className="absolute flex flex-col items-center justify-center cursor-pointer active:scale-125 focus:outline-none"
            >
              {item.kind === 'balloon' ? (
                <div className="relative w-full h-full flex flex-col items-center">
                  <div
                    style={{
                      background: `radial-gradient(circle at 30% 28%, ${item.highlight}, ${item.color})`,
                    }}
                    className={`w-full flex-1 rounded-[50%_50%_46%_46%] border-2 shadow-lg flex flex-col items-center justify-center relative ${
                      item.isGolden
                        ? 'border-yellow-100 ring-3 ring-amber-300'
                        : isNextTarget
                        ? 'border-yellow-200 ring-2 ring-amber-300'
                        : 'border-white/85'
                    }`}
                  >
                    <div className="w-2.5 h-4 rounded-full bg-white/50 absolute top-2 left-2.5 rotate-[-20deg]" />
                    {item.isGolden && (
                      <Star className="w-3.5 h-3.5 text-yellow-100 fill-yellow-100 -mb-0.5" />
                    )}
                    <span className="text-white font-black text-lg sm:text-xl drop-shadow tabular-nums">
                      {mode === 'order' ? item.numberLabel : item.isGolden ? '+3' : '🎈'}
                    </span>
                  </div>
                  <div
                    className="w-2 h-1.5 -mt-0.5 rotate-180"
                    style={{
                      clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                      backgroundColor: item.color,
                    }}
                  />
                  <div className="w-0.5 h-4 bg-white/85 rounded-full" />
                </div>
              ) : (
                <div
                  style={{
                    background: item.isGolden
                      ? 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95), rgba(253,224,71,0.72) 55%, rgba(245,158,11,0.55))'
                      : 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.92), rgba(125,211,252,0.45) 55%, rgba(244,114,182,0.35))',
                  }}
                  className={`w-full h-full rounded-full border-2 shadow-md flex flex-col items-center justify-center relative ${
                    item.isGolden
                      ? 'border-amber-200 ring-3 ring-amber-300'
                      : isNextTarget
                      ? 'border-amber-300 ring-2 ring-amber-200'
                      : 'border-white'
                  }`}
                >
                  <div className="w-3 h-2 rounded-full bg-white/90 absolute top-2 left-3 -rotate-25" />
                  <span className="font-black text-lg sm:text-xl text-sky-950 drop-shadow-xs tabular-nums">
                    {mode === 'order' ? item.numberLabel : item.isGolden ? '🌟' : '🫧'}
                  </span>
                </div>
              )}
            </motion.button>
          );
        })}

        {/* Pop Sparkle Bursts */}
        {sparks.map((sp) => (
          <motion.div
            key={sp.id}
            initial={{ scale: 0.5, y: 0, opacity: 1 }}
            animate={{ scale: 1.35, y: -42, opacity: 0 }}
            transition={{ duration: 0.75 }}
            style={{ left: `${sp.xPct}%`, top: `${sp.yPct}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none px-2.5 py-1 rounded-full font-black text-xs border border-white shadow-md whitespace-nowrap ${
              sp.isGolden ? 'bg-yellow-300 text-amber-950' : 'bg-amber-300 text-amber-950'
            }`}
          >
            {sp.label}
          </motion.div>
        ))}

        {/* Round Victory Overlay Card */}
        {roundWon && (
          <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center p-4 z-20">
            <div className="bg-white rounded-3xl p-5 max-w-xs w-full border-4 border-amber-300 shadow-2xl text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 mx-auto flex items-center justify-center text-4xl">
                <Trophy className="w-9 h-9 text-amber-500" />
              </div>
              <h2 className="text-lg font-black text-slate-800">Shabash Counting Superstar!</h2>
              <p className="text-xs font-bold text-slate-600">
                Saare bouncy balloons phod diye! +{starsEarnedRound} stars mile!
              </p>
              <button
                onClick={() => {
                  sounds.playPop();
                  const nextReplay = replayCount + 1;
                  setReplayCount(nextReplay);
                  onStarEarned(5);
                  speakText('Replay bonus! Plus 5 stars! Chalo naya round khelte hain!', { pitch: 1.24, rate: 1.0 });
                  startRound(mode, maxNumber);
                }}
                className="cartoon-btn-3d w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm border-b-3 border-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Next Round (+5 ★ Bonus)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Bottom Prev / Next Mode & Round Bar */}
      <div className="bg-white/95 p-2 rounded-3xl border-2 border-sky-300 shadow-xs flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            const order: GameMode[] = ['order', 'target_count', 'bounce_party'];
            const prev = order[(order.indexOf(mode) - 1 + order.length) % order.length];
            sounds.playPop();
            setMode(prev);
            startRound(prev, maxNumber);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-950 font-black text-xs border-b-2 border-sky-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Mode</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            startRound(mode, maxNumber);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black text-xs border-b-2 border-emerald-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next Round</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            const order: GameMode[] = ['order', 'target_count', 'bounce_party'];
            const next = order[(order.indexOf(mode) + 1) % order.length];
            sounds.playPop();
            setMode(next);
            startRound(next, maxNumber);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-black text-xs border-b-2 border-indigo-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next Mode</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
      <AdMobBanner className="mt-2" />
      </div>
    </div>
  );
};
