import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { CalendarDays, ChevronLeft, ChevronRight, Flame, Check, Lock, Sparkles, Gift } from 'lucide-react';
import { UserProgress } from '../types';
import {
  STREAK_BONUS_MILESTONES,
  StreakBonusMilestone,
  claimDailyCheckInReward,
  claimStreakMilestoneBonus,
  getClaimedStreakMilestones,
  getLocalDateKey,
  getLoginCalendarDates,
} from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { triggerStarFlight } from './StarRewardOverlay';
import { triggerCelebration } from './ConfettiExplosion';

interface DailyStreakCalendarProps {
  progress: UserProgress;
  onUpdateProgress: (updated: UserProgress) => void;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const DailyStreakCalendar: React.FC<DailyStreakCalendarProps> = ({
  progress,
  onUpdateProgress,
}) => {
  const todayDate = useMemo(() => new Date(), []);
  const todayKey = getLocalDateKey(todayDate);

  const [viewYear, setViewYear] = useState<number>(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(todayDate.getMonth());
  const [claimedMilestones, setClaimedMilestones] = useState<number[]>(() =>
    getClaimedStreakMilestones()
  );
  const [selectedDayTip, setSelectedDayTip] = useState<string | null>(null);

  const activeStreak = Math.max(
    progress.dailyStreak || 1,
    progress.dailyCheckIn?.streakDays || 0
  );
  const claimedToday = Boolean(
    progress.dailyCheckIn?.claimedToday || progress.dailyCheckIn?.lastClaimDate === todayKey
  );

  // Merge all known login and check-in dates so the calendar is always faithful
  const { loginSet, claimedDateSet, totalActiveDays } = useMemo(() => {
    const logins = new Set<string>(getLoginCalendarDates());
    const claimed = new Set<string>(progress.dailyCheckIn?.history || []);
    (progress.dailyHistory || []).forEach((h) => {
      if (h.date) logins.add(h.date);
    });
    if (progress.lastActiveDate) logins.add(progress.lastActiveDate);
    logins.add(todayKey);
    claimed.forEach((d) => logins.add(d));
    return {
      loginSet: logins,
      claimedDateSet: claimed,
      totalActiveDays: logins.size,
    };
  }, [progress.dailyCheckIn?.history, progress.dailyHistory, progress.lastActiveDate, todayKey]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: { dayNumber: number | null; dateKey: string | null }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ dayNumber: null, dateKey: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(viewMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      cells.push({ dayNumber: d, dateKey: `${viewYear}-${mStr}-${dStr}` });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ dayNumber: null, dateKey: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    sounds.playTap();
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    sounds.playTap();
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleTodayClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (claimedToday) {
      sounds.playTap();
      setSelectedDayTip('Today is checked in and your streak flame is glowing!');
      return;
    }
    const res = claimDailyCheckInReward();
    onUpdateProgress(res.progress);
    if (res.rewardStars > 0) {
      sounds.playMissionCompleteCheer();
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      triggerStarFlight({
        amount: res.rewardStars,
        sourceElement: e.currentTarget,
        label: `Day ${res.streak} Streak!`,
      });
      triggerCelebration({
        title: `Day ${res.streak} Check-In Complete!`,
        subtitle: `You logged in consecutively and won +${res.rewardStars} stars! Pop balloons for bonus stars!`,
        icon: '🔥',
        stars: res.rewardStars,
        duration: 5000,
      });
      speakText(`Awesome! Day ${res.streak} login bonus claimed! You won ${res.rewardStars} stars!`);
    }
  };

  const handleClaimMilestone = (
    milestone: StreakBonusMilestone,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const isClaimed = claimedMilestones.includes(milestone.days);
    if (isClaimed) {
      sounds.playTap();
      speakText(`${milestone.title} bonus already collected!`);
      return;
    }
    if (activeStreak < milestone.days) {
      sounds.playBoing();
      const left = milestone.days - activeStreak;
      setSelectedDayTip(`Log in ${left} more consecutive ${left === 1 ? 'day' : 'days'} to unlock ${milestone.title}!`);
      speakText(`Keep playing for ${left} more days to unlock ${milestone.title}!`);
      return;
    }

    const res = claimStreakMilestoneBonus(milestone.days);
    setClaimedMilestones(res.claimedMilestones);
    if (res.bonusStars > 0) {
      onUpdateProgress(res.progress);
      sounds.playMissionCompleteCheer();
      confetti({ particleCount: 90, spread: 95, origin: { y: 0.6 } });
      triggerStarFlight({
        amount: res.bonusStars,
        sourceElement: e.currentTarget,
        label: milestone.title,
      });
      triggerCelebration({
        title: `${milestone.title} Unlocked!`,
        subtitle: `${milestone.description}! +${res.bonusStars} Bonus Stars awarded!`,
        icon: milestone.badgeEmoji,
        stars: res.bonusStars,
        duration: 5200,
      });
      speakText(`Hooray! You earned the ${milestone.title} streak bonus of ${res.bonusStars} stars!`);
    }
  };

  const nextMilestone = STREAK_BONUS_MILESTONES.find((m) => !claimedMilestones.includes(m.days));

  return (
    <section className="bg-white rounded-3xl p-4 border-2 border-amber-200 shadow-sm space-y-4">
      {/* Header & Clean Typographic Streak Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
              Daily Login Streak Calendar
            </h3>
            <p className="text-xs font-semibold text-slate-500 tabular-nums">
              {activeStreak}-day streak · {totalActiveDays} active {totalActiveDays === 1 ? 'day' : 'days'} logged
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTodayClick}
          className={`min-h-[40px] px-4 py-2 rounded-2xl font-black text-xs transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 ${
            claimedToday
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
              : 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
          }`}
        >
          {claimedToday ? <Check className="w-4 h-4" /> : <Gift className="w-4 h-4" />}
          <span className="whitespace-nowrap">
            {claimedToday ? 'Checked In Today' : 'Check In Today'}
          </span>
        </button>
      </div>

      {/* Month Navigator */}
      <div className="flex items-center justify-between bg-slate-50 rounded-2xl px-3 py-2 border border-slate-200">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="w-10 h-10 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <span className="text-sm font-black text-slate-800 tabular-nums">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>

        <button
          type="button"
          onClick={handleNextMonth}
          className="w-10 h-10 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          aria-label="Next month"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAY_LABELS.map((wd) => (
            <div key={wd} className="text-[11px] font-bold text-slate-500 py-1">
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell.dayNumber || !cell.dateKey) {
              return <div key={`empty_${idx}`} className="h-11 rounded-xl bg-slate-50/50" />;
            }

            const isToday = cell.dateKey === todayKey;
            const isClaimedDay = claimedDateSet.has(cell.dateKey);
            const isLoggedIn = loginSet.has(cell.dateKey);
            const isFuture = cell.dateKey > todayKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  if (isToday) {
                    setSelectedDayTip(
                      claimedToday
                        ? 'Today: Reward claimed and streak flame saved!'
                        : 'Today: Tap "Check In Today" above to collect today’s bonus stars!'
                    );
                  } else if (isClaimedDay) {
                    setSelectedDayTip(`${cell.dateKey}: Consecutive login reward claimed!`);
                  } else if (isLoggedIn) {
                    setSelectedDayTip(`${cell.dateKey}: Visited & practiced!`);
                  } else if (isFuture) {
                    setSelectedDayTip(`${cell.dateKey}: Come back on this day to extend your streak!`);
                  } else {
                    setSelectedDayTip(`${cell.dateKey}: Missed check-in day.`);
                  }
                }}
                className={`h-11 rounded-xl border flex flex-col items-center justify-center text-center transition-transform active:scale-95 cursor-pointer tabular-nums ${
                  isToday
                    ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300 text-amber-950 font-black'
                    : isClaimedDay
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                    : isLoggedIn
                    ? 'bg-orange-50 border-orange-200 text-orange-900 font-bold'
                    : isFuture
                    ? 'bg-slate-50/70 border-slate-100 text-slate-400'
                    : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                <span className="text-[11px] leading-none">{cell.dayNumber}</span>
                <span className="text-[11px] leading-none mt-1">
                  {isClaimedDay ? '✓' : isLoggedIn ? '🔥' : isToday ? '🎁' : isFuture ? '·' : ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Unboxed Legend */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-[11px] font-semibold text-slate-600">
          <span>✓ Claimed Bonus</span>
          <span>🔥 Login Day</span>
          <span>🎁 Today</span>
        </div>

        {selectedDayTip && (
          <p className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
            {selectedDayTip}
          </p>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-slate-100" />

      {/* Consecutive Login Streak Bonus Milestones */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>Consecutive Login Bonus Milestones</span>
            </h4>
            <p className="text-xs font-semibold text-slate-500">
              {nextMilestone
                ? `Next chest: ${nextMilestone.title} at ${nextMilestone.days} consecutive days`
                : 'Every milestone bonus chest unlocked!'}
            </p>
          </div>
          <span className="text-xs font-black text-amber-800 tabular-nums shrink-0">
            {claimedMilestones.length}/{STREAK_BONUS_MILESTONES.length} Claimed
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {STREAK_BONUS_MILESTONES.map((ms) => {
            const isClaimed = claimedMilestones.includes(ms.days);
            const isReady = activeStreak >= ms.days && !isClaimed;
            const progressPct = Math.min(100, Math.round((activeStreak / ms.days) * 100));

            return (
              <div
                key={ms.days}
                className={`rounded-2xl p-3 border flex items-center justify-between gap-3 ${
                  isClaimed
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : isReady
                    ? 'bg-amber-50 border-amber-400 shadow-xs'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shrink-0">
                    {ms.badgeEmoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black text-slate-900 truncate">
                      {ms.title}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 tabular-nums">
                      {Math.min(activeStreak, ms.days)}/{ms.days} days · +{ms.bonusStars} ⭐
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white border border-slate-200 overflow-hidden mt-1">
                      <div
                        className={`h-full rounded-full ${
                          isClaimed ? 'bg-emerald-500' : isReady ? 'bg-amber-500' : 'bg-sky-400'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleClaimMilestone(ms, e)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl font-black text-xs shrink-0 whitespace-nowrap cursor-pointer flex items-center gap-1 transition-transform active:scale-95 ${
                    isClaimed
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : isReady
                      ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isClaimed ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Claimed</span>
                    </>
                  ) : isReady ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Claim +{ms.bonusStars} ⭐</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>{ms.days}d Goal</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
