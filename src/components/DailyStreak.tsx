import React from 'react';
import { Star, Sparkles, Flame } from 'lucide-react';
import { sounds } from '../services/soundEffects';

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
  const totalDays = 7;
  const currentDayInCycle = ((streakDays - 1) % totalDays) + 1;

  return (
    <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 rounded-3xl p-3.5 border-3 border-amber-300 shadow-md text-amber-950 flex flex-col gap-2.5 shrink-0 cartoon-card">
      {/* Header Info Row */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className={`w-9 h-9 rounded-2xl bg-white/30 border border-white/50 flex items-center justify-center text-xl shadow-inner shrink-0 ${isAnimated ? 'animate-bounce' : ''}`}>
            🔥
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-black tracking-tight leading-none text-amber-950">
                {streakDays}-Day Learning Streak!
              </h3>
              <span className="bg-emerald-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
                {claimedToday ? 'CLAIMED ✓' : 'READY!'}
              </span>
            </div>
            <p className="text-[11px] font-bold text-amber-900 mt-0.5">
              Play every day to keep your streak glowing & earn bonus stars!
            </p>
          </div>
        </div>

        {onClaimReward && !claimedToday && (
          <button
            onClick={() => {
              sounds.playFanfare();
              onClaimReward();
            }}
            className={`cartoon-btn-3d px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-white font-black text-xs border-b-2 border-emerald-700 shadow-sm cursor-pointer shrink-0 flex items-center gap-1 ${isAnimated ? 'animate-pulse' : ''}`}
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Claim +15 ⭐</span>
          </button>
        )}
      </div>

      {/* 7-Day Animated Star Progress Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 bg-white/30 backdrop-blur-xs p-2 rounded-2xl border border-white/40">
        {Array.from({ length: totalDays }).map((_, idx) => {
          const dayNum = idx + 1;
          const isCompleted = dayNum < currentDayInCycle || (dayNum === currentDayInCycle && claimedToday);
          const isCurrentActive = dayNum === currentDayInCycle && !claimedToday;

          return (
            <div
              key={dayNum}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl border transition-all text-center ${
                isCompleted
                  ? 'bg-emerald-400 text-emerald-950 border-emerald-500 shadow-xs'
                  : isCurrentActive
                  ? `bg-white text-amber-950 border-amber-500 ring-2 ring-amber-300 scale-105 shadow-md ${isAnimated ? 'animate-pulse' : ''}`
                  : 'bg-white/20 text-amber-900/60 border-white/30'
              }`}
            >
              <span className="text-[9px] font-extrabold uppercase">Day {dayNum}</span>
              <div className="my-0.5">
                {isCompleted ? (
                  <Star className="w-4 h-4 fill-amber-300 text-amber-600 stroke-[2.5]" />
                ) : isCurrentActive ? (
                  <Sparkles className={`w-4 h-4 text-amber-500 ${isAnimated ? 'animate-spin' : ''}`} />
                ) : (
                  <Star className="w-3.5 h-3.5 text-amber-900/40" />
                )}
              </div>
              <span className="text-[8px] font-black">
                {isCompleted ? '✓' : `+${dayNum * 5}⭐`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
