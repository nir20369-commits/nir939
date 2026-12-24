import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Lock, Volume2, Sparkles, Clock } from 'lucide-react';
import { formatHourLabel } from '../services/profiles';
import { sounds, speakText } from '../services/soundEffects';
import { BOUNCY_TAP_SPRING } from './SpringMotion';

interface BedtimeLockOverlayProps {
  isOpen: boolean;
  childName: string;
  childAvatarEmoji: string;
  bedtimeEndHour: number;
  minutesPlayedToday: number;
  screenTimeLimitMinutes: number;
  reason: 'bedtime' | 'timer';
  onParentUnlock: () => void;
}

export const BedtimeLockOverlay: React.FC<BedtimeLockOverlayProps> = ({
  isOpen,
  childName,
  childAvatarEmoji,
  bedtimeEndHour,
  minutesPlayedToday,
  screenTimeLimitMinutes,
  reason,
  onParentUnlock,
}) => {
  const [lullabyPlaying, setLullabyPlaying] = useState(false);

  if (!isOpen) return null;

  const wakeTimeLabel = formatHourLabel(bedtimeEndHour);

  const handleGoodnightVoice = () => {
    setLullabyPlaying(true);
    sounds.playMusicalNote(261.63, 'sine');
    window.setTimeout(() => sounds.playMusicalNote(329.63, 'sine'), 280);
    window.setTimeout(() => sounds.playMusicalNote(392.0, 'sine'), 560);
    window.setTimeout(() => sounds.playMusicalNote(523.25, 'sine'), 880);
    speakText(
      reason === 'bedtime'
        ? `Goodnight ${childName}! Ab sone ka time ho gaya. Kal ${wakeTimeLabel} par phir milenge!`
        : `Great job today ${childName}! Tumhara ${screenTimeLimitMinutes} minute ka time complete ho gaya. Ab aaram karo!`,
      { rate: 0.88, pitch: 1.0 }
    );
    window.setTimeout(() => setLullabyPlaying(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900 text-white flex items-center justify-center p-5 select-none overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Friendly Bedtime Lock"
    >
      {/* Twinkling background stars */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '12%', top: '14%', size: 'text-xl', delay: '0s' },
          { left: '84%', top: '18%', size: 'text-2xl', delay: '0.6s' },
          { left: '22%', top: '76%', size: 'text-lg', delay: '1.1s' },
          { left: '78%', top: '72%', size: 'text-xl', delay: '0.3s' },
          { left: '50%', top: '10%', size: 'text-sm', delay: '0.9s' },
          { left: '9%', top: '46%', size: 'text-base', delay: '1.4s' },
          { left: '90%', top: '48%', size: 'text-base', delay: '0.4s' },
        ].map((s, idx) => (
          <span
            key={idx}
            className={`absolute ${s.size} text-amber-200/70 animate-pulse`}
            style={{ left: s.left, top: s.top, animationDelay: s.delay }}
          >
            ✦
          </span>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={BOUNCY_TAP_SPRING}
        className="relative max-w-md w-full rounded-[32px] bg-indigo-950/80 backdrop-blur-md border-2 border-indigo-400/40 shadow-2xl p-6 sm:p-7 text-center space-y-5"
      >
        {/* Sleepy Moon + Child Buddy */}
        <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-200 via-amber-300 to-yellow-400 shadow-[0_0_45px_rgba(253,224,71,0.45)] flex items-center justify-center text-5xl">
            {reason === 'bedtime' ? '🌙' : '😴'}
          </div>
          <span className="absolute -bottom-1 -right-1 w-12 h-12 rounded-2xl bg-indigo-900 border-2 border-indigo-300/60 flex items-center justify-center text-2xl shadow-lg">
            {childAvatarEmoji}
          </span>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-300/40 text-amber-200 text-xs font-black">
            {reason === 'bedtime' ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Bedtime Mode</span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5" />
                <span>Daily Goal Complete</span>
              </>
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {reason === 'bedtime' ? `Goodnight, ${childName}!` : `Great Job Today, ${childName}!`}
          </h2>

          <p className="text-sm font-bold text-indigo-100 leading-relaxed">
            {reason === 'bedtime'
              ? `Shh! Sone ka time ho gaya hai. Rest your eyes — we will play again at ${wakeTimeLabel}!`
              : `You learned for ${minutesPlayedToday} minutes today! Time to stretch, drink water, and rest your eyes.`}
          </p>
        </div>

        {/* Today summary strip */}
        <div className="grid grid-cols-2 gap-2.5 text-left">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] font-bold text-indigo-200">Played Today</div>
            <div className="text-lg font-black text-amber-300 tabular-nums">
              {minutesPlayedToday} min
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] font-bold text-indigo-200">
              {reason === 'bedtime' ? 'Play Again At' : 'Daily Limit'}
            </div>
            <div className="text-lg font-black text-emerald-300 tabular-nums">
              {reason === 'bedtime'
                ? wakeTimeLabel
                : screenTimeLimitMinutes > 0
                ? `${screenTimeLimitMinutes} min`
                : 'Done'}
            </div>
          </div>
        </div>

        {/* Friendly Goodnight Lullaby Button */}
        <div className="flex flex-col gap-2.5 pt-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleGoodnightVoice}
            className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-indigo-950 font-black text-sm border-b-4 border-amber-700 flex items-center justify-center gap-2 cursor-pointer"
          >
            {lullabyPlaying ? (
              <Sparkles className="w-4 h-4 animate-spin" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>{lullabyPlaying ? 'Sweet Dreams...' : 'Play Goodnight Lullaby'}</span>
          </motion.button>

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onParentUnlock();
            }}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/20 text-indigo-100 border border-white/20 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Parent Unlock (Give 15 Min / Open Controls)</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
