import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { UserProgress, ScreenType } from '../types';
import { sounds } from '../services/soundEffects';
import { claimDailyCheckInReward } from '../services/storage';
import { ArrowLeft, Gift, Sparkles, Check, Flame, Trophy, Play, Star } from 'lucide-react';
import { AdMobBanner } from '../components/AdMobBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { triggerStarFlight } from '../components/StarRewardOverlay';

interface DailyRewardsScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onUpdateProgress: (updated: UserProgress) => void;
  onNavigateToStore?: () => void;
}

export const DAILY_CALENDAR_REWARDS = [
  { day: 1, title: 'Day 1 Gift', stars: 50, surprise: '🦕 Spiky Stego Sticker', emoji: '🦕', color: 'from-emerald-400 to-teal-500' },
  { day: 2, title: 'Day 2 Gift', stars: 75, surprise: '🚀 Super Rocket Sticker', emoji: '🚀', color: 'from-sky-400 to-blue-500' },
  { day: 3, title: 'Day 3 Gift', stars: 100, surprise: '🔊 "Super Champion!" Voice Sound Effect', emoji: '🔊', color: 'from-purple-400 to-indigo-500' },
  { day: 4, title: 'Day 4 Gift', stars: 125, surprise: '🦄 Sparkle Unicorn Sticker', emoji: '🦄', color: 'from-pink-400 to-rose-500' },
  { day: 5, title: 'Day 5 Gift', stars: 150, surprise: '👑 Diamond Crown Sticker', emoji: '👑', color: 'from-amber-400 to-yellow-500' },
  { day: 6, title: 'Day 6 Gift', stars: 200, surprise: '🐉 Baby Dragon Sticker', emoji: '🐉', color: 'from-orange-400 to-red-500' },
  { day: 7, title: 'Day 7 Grand Chest', stars: 300, surprise: '🎁 Mystery Grand Chest (300 Stars + Sparky Mascot Crown)', emoji: '🎁', color: 'from-yellow-400 via-amber-500 to-red-500' },
];

export const DailyRewardsScreen: React.FC<DailyRewardsScreenProps> = ({
  onBack,
  progress,
  onUpdateProgress,
  onNavigateToStore,
}) => {
  const [claimedNotice, setClaimedNotice] = useState<{ stars: number; surprise: string } | null>(null);
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [is3DChestOpen, setIs3DChestOpen] = useState(false);

  const streakDays = progress.dailyCheckIn?.streakDays || 1;
  const claimedToday = progress.dailyCheckIn?.claimedToday || false;

  // Trigger magical chime + fireworks confetti celebration
  const triggerFireworksCelebration = () => {
    sounds.playFanfare();
    sounds.playChime();

    // Trigger canvas-confetti fireworks burst
    try {
      confetti({
        particleCount: 100,
        spread: 120,
        origin: { y: 0.6 },
        colors: ['#FFD54F', '#EF4444', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6'],
      });

      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 80,
          origin: { x: 0 },
          colors: ['#FBBF24', '#F59E0B', '#FDE047'],
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 80,
          origin: { x: 1 },
          colors: ['#FBBF24', '#F59E0B', '#FDE047'],
        });
      }, 300);
    } catch {
      // Confetti fallback
    }
  };

  const handleClaimToday = () => {
    setIs3DChestOpen(true);
    triggerFireworksCelebration();
    const res = claimDailyCheckInReward();
    onUpdateProgress(res.progress);
    if (res.rewardStars > 0) {
      triggerStarFlight({ amount: res.rewardStars, label: 'Daily Gift!' });
    }

    const rewardInfo = DAILY_CALENDAR_REWARDS[Math.min(6, (res.streak || 1) - 1)];
    setClaimedNotice({
      stars: rewardInfo.stars,
      surprise: rewardInfo.surprise,
    });
  };

  const handleRewardedAdClaim = (bonusStars: number) => {
    triggerFireworksCelebration();
    const updated: UserProgress = {
      ...progress,
      totalStars: progress.totalStars + bonusStars,
    };
    onUpdateProgress(updated);
    triggerStarFlight({ amount: bonusStars, label: 'Bonus Stars!' });
  };

  return (
    <div className="flex-1 w-full bg-[#FFFDF5] text-[#29354A] p-3 sm:p-4 flex flex-col justify-between overflow-y-auto select-none space-y-3">
      <RewardedAdModal
        isOpen={isRewardedAdOpen}
        onClose={() => setIsRewardedAdOpen(false)}
        onRewardEarned={handleRewardedAdClaim}
        rewardTitle="100 Bonus Stars"
        rewardStars={100}
      />

      {/* Top Header */}
      <div className="flex items-center justify-between bg-white p-2.5 rounded-3xl border-2 border-amber-200 shadow-xs shrink-0">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 flex items-center justify-center cursor-pointer border-b-2 border-amber-300"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <h1 className="text-base sm:text-lg font-black text-amber-950 leading-tight flex items-center justify-center gap-1.5">
            <span>🎁</span> Daily Rewards Calendar
          </h1>
          <p className="text-[10px] sm:text-xs font-bold text-amber-700">
            Open daily for surprise stickers & star bonuses!
          </p>
        </div>

        <div className="flex items-center gap-1 bg-amber-100 px-2.5 py-1 rounded-2xl border border-amber-300 font-black text-xs text-amber-900">
          <Flame className="w-4 h-4 text-orange-500 fill-orange-400 animate-bounce" />
          <span>{streakDays}d Streak</span>
        </div>
      </div>

      {/* Main 3D Treasure Chest Claim Banner */}
      {!claimedToday ? (
        <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 rounded-3xl p-5 border-4 border-amber-500 shadow-md text-amber-950 text-center space-y-3 relative overflow-hidden">
          {/* Light Rays Background Effect */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-200/40 via-transparent to-transparent animate-spin-slow pointer-events-none" />

          {/* Interactive 3D Chest Container */}
          <div
            onClick={handleClaimToday}
            className="relative w-28 h-24 mx-auto cursor-pointer group perspective-500"
          >
            {/* Chest Body */}
            <div className="absolute bottom-0 w-full h-16 bg-[#8D4E2A] rounded-b-2xl border-3 border-amber-600 shadow-lg flex items-center justify-center text-white font-black text-xs">
              <span>✨ 50 ⭐</span>
            </div>

            {/* 3D Opening Lid */}
            <div
              className={`absolute top-0 w-full h-10 bg-[#A0522D] rounded-t-2xl border-3 border-amber-400 shadow-md flex items-center justify-center transition-all duration-700 origin-top ${
                is3DChestOpen ? '-rotate-x-110 -translate-y-4' : 'group-hover:-rotate-x-12'
              }`}
            >
              <span className="text-xl">👑</span>
            </div>
          </div>

          <h2 className="text-base sm:text-lg font-black relative z-10">
            Day {streakDays} 3D Treasure Chest Ready!
          </h2>
          <p className="text-xs font-bold text-amber-900 relative z-10">
            Tap the 3D Chest or button to claim your daily bonus stars & surprise gift!
          </p>

          <button
            onClick={handleClaimToday}
            className="cartoon-btn-3d w-full py-3 rounded-2xl bg-white hover:bg-amber-50 text-amber-950 font-black text-sm border-b-4 border-amber-300 shadow-md cursor-pointer flex items-center justify-center gap-2 relative z-10"
          >
            <Sparkles className="w-5 h-5 text-amber-500 animate-spin" />
            <span>OPEN 3D CHEST & CLAIM (+50 ⭐)!</span>
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-3xl p-3 border-2 border-emerald-300 shadow-xs text-emerald-950 text-center space-y-1">
          <div className="flex items-center justify-center gap-2">
            <Check className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-black">Today's Reward Claimed!</h3>
          </div>
          <p className="text-xs font-bold text-emerald-800">
            Come back in 24 hours to claim your next surprise gift!
          </p>
        </div>
      )}

      {/* Reward Claim Notice Modal / Box */}
      {claimedNotice && (
        <div className="p-3 bg-gradient-to-r from-pink-100 via-purple-100 to-indigo-100 rounded-3xl border-3 border-pink-300 shadow-md text-center space-y-2 animate-in zoom-in-95 duration-200">
          <div className="text-3xl">🎉</div>
          <h3 className="text-sm font-black text-slate-800">Surprise Gift Unlocked!</h3>
          <p className="text-xs font-black text-pink-900 bg-white/80 p-2 rounded-2xl border border-pink-200">
            +{claimedNotice.stars} Stars & {claimedNotice.surprise}
          </p>
          <button
            onClick={() => setClaimedNotice(null)}
            className="cartoon-btn-3d px-4 py-1.5 bg-emerald-500 text-white font-black text-xs rounded-xl shadow-xs cursor-pointer"
          >
            AWESOME!
          </button>
        </div>
      )}

      {/* 7-Day Calendar Grid */}
      <div className="space-y-2">
        <h2 className="text-xs font-black uppercase tracking-wider text-amber-950 px-1 flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>7-Day Progression Calendar</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DAILY_CALENDAR_REWARDS.map((item) => {
            const isPast = item.day < streakDays || (item.day === streakDays && claimedToday);
            const isCurrent = item.day === streakDays && !claimedToday;

            return (
              <div
                key={item.day}
                onClick={() => {
                  if (isCurrent && !claimedToday) {
                    handleClaimToday();
                  }
                }}
                className={`p-3 rounded-2xl border-3 shadow-xs flex flex-col justify-between text-center relative overflow-hidden transition-all ${
                  isCurrent
                    ? 'bg-gradient-to-b from-amber-100 to-yellow-200 border-amber-400 scale-105 shadow-md ring-2 ring-amber-300 cursor-pointer'
                    : isPast
                    ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                    : 'bg-white/80 border-slate-200 opacity-80'
                }`}
              >
                {/* Day Badge */}
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      isPast
                        ? 'bg-emerald-200 text-emerald-900'
                        : isCurrent
                        ? 'bg-amber-400 text-amber-950'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    Day {item.day}
                  </span>
                  {isPast && (
                    <span className="text-[10px] font-black text-emerald-700 flex items-center gap-0.5">
                      ✓ Claimed
                    </span>
                  )}
                </div>

                {/* Emoji Icon */}
                <div className="w-12 h-12 rounded-2xl bg-white/90 border border-amber-200 mx-auto flex items-center justify-center text-2xl my-1 shadow-xs">
                  {item.emoji}
                </div>

                {/* Reward info */}
                <div className="space-y-0.5 mt-1">
                  <span className="text-xs font-black text-amber-900 block">
                    +{item.stars} ⭐
                  </span>
                  <span className="text-[10px] font-bold text-slate-600 line-clamp-1">
                    {item.surprise}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rewarded Video Ad Bonus Banner */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-3xl p-3 text-white shadow-md flex items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-xl shrink-0">
            🎬
          </div>
          <div>
            <h4 className="text-xs font-black leading-tight flex items-center gap-1">
              <span>Watch Short Ad Clip</span>
              <span className="bg-yellow-400 text-slate-950 text-[9px] font-black px-1.5 py-0.2 rounded-full">
                BONUS!
              </span>
            </h4>
            <p className="text-[10px] text-purple-100 font-bold">
              Watch 5s ad to get +100 Bonus Stars!
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            sounds.playPop();
            setIsRewardedAdOpen(true);
          }}
          className="cartoon-btn-3d px-3 py-2 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs shrink-0 border-b-2 border-yellow-600 cursor-pointer flex items-center gap-1 shadow-xs"
        >
          <Play className="w-3.5 h-3.5 fill-slate-950" />
          <span>WATCH AD</span>
        </button>
      </div>

      {/* Policy Compliant AdMob Banner */}
      <AdMobBanner className="shrink-0" />
    </div>
  );
};
