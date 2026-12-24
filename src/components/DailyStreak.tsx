import React from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles } from 'lucide-react';
import { sounds } from '../services/soundEffects';
import { DAILY_STREAK_REWARDS } from '../services/storage';

interface DailyStreakProps {
  streakDays: number;
  claimedToday: boolean;
  isAnimated?: boolean;
  onClaimReward?: () => void;
}

export const DailyStreak: React.FC<DailyStreakProps> = ({
  streakDays = 1,
  claimedToday = false,
  isAnimated = true,
  onClaimReward,
}) => {
  const totalDays = DAILY_STREAK_REWARDS.length;
  const currentDayInCycle = ((Math.max(1, streakDays) - 1) % totalDays) + 1;
  const activeRewardStars = DAILY_STREAK_REWARDS[currentDayInCycle - 1]?.stars || 50;

  return (
    <motion.div
      initial={isAnimated ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className="bg-gradient-to-br from-amber-300 via-orange-400 to-amber-500 rounded-[26px] p-3.5 border-2 border-amber-200 border-b-4 border-b-orange-600 shadow-[0_12px_24px_-6px_rgba(234,88,12,0.3),inset_0_2px_0_rgba(255,255,255,0.75)] text-amber-950 flex flex-col gap-2.5 shrink-0"
    >
      {/* Header Info Row */}
      <div className="flex items-center justify-between px-1 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.div
            animate={isAnimated ? { rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] } : undefined}
            transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
            className="w-10 h-10 rounded-2xl bg-white/40 border-2 border-white/70 flex items-center justify-center text-xl shadow-inner shrink-0"
          >
            🔥
          </motion.div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black tracking-tight leading-none text-amber-950">
                {streakDays}-Day Learning Streak!
              </h3>
              <span className="text-[11px] font-black text-emerald-950 bg-emerald-200/90 px-2 py-0.5 rounded-lg border border-emerald-400/60">
                {claimedToday ? 'Claimed ✓' : 'Gift Ready!'}
              </span>
            </div>
            <p className="text-[11px] font-bold text-amber-950/85 mt-0.5 truncate">
              Play daily for glowing stars &amp; magic prizes!
            </p>
          </div>
        </div>

        {onClaimReward && !claimedToday && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              sounds.playFanfare();
              onClaimReward();
            }}
            className="cartoon-btn-3d min-h-[40px] px-3.5 py-1.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-teal-600 text-white font-black text-xs border-2 border-emerald-200 border-b-4 border-b-emerald-800 cursor-pointer shrink-0 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-200" />
            <span>Claim +{activeRewardStars} ⭐</span>
          </motion.button>
        )}
      </div>

      {/* 7-Day Tactile Jewel Progress Grid */}
      <div className="grid grid-cols-7 gap-1.5 bg-white/35 backdrop-blur-sm p-2 rounded-2xl border border-white/60 shadow-inner">
        {Array.from({ length: totalDays }).map((_, idx) => {
          const dayNum = idx + 1;
          const isCompleted = dayNum < currentDayInCycle || (dayNum === currentDayInCycle && claimedToday);
          const isCurrentActive = dayNum === currentDayInCycle && !claimedToday;

          return (
            <motion.div
              key={dayNum}
              animate={isCurrentActive && isAnimated ? { y: [0, -3, 0] } : undefined}
              transition={{ repeat: Infinity, duration: 1.9, ease: 'easeInOut' }}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl border-2 text-center ${
                isCompleted
                  ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-emerald-950 border-emerald-200 shadow-xs'
                  : isCurrentActive
                  ? 'bg-gradient-to-b from-white to-amber-50 text-amber-950 border-white ring-2 ring-amber-600/40 shadow-md'
                  : 'bg-white/25 text-amber-950/65 border-white/40'
              }`}
            >
              <span className="text-[9px] font-black uppercase">D{dayNum}</span>
              <div className="my-0.5">
                {isCompleted ? (
                  <Star className="w-4 h-4 fill-amber-300 text-amber-700 stroke-[2.5]" />
                ) : isCurrentActive ? (
                  <Sparkles className="w-4 h-4 text-amber-500" />
                ) : (
                  <Star className="w-3.5 h-3.5 text-amber-900/40" />
                )}
              </div>
              <span className="text-[9px] font-black">
                {isCompleted ? '✓' : `+${DAILY_STREAK_REWARDS[idx]?.stars || (dayNum * 25)}`}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
