import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Check, Flame, Gift } from 'lucide-react';
import { UserProgress } from '../types';
import { claimDailyCheckInReward, DAILY_STREAK_REWARDS, getCurrentDailyStreakSlot } from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { triggerStarFlight } from './StarRewardOverlay';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING } from './SpringMotion';
import confetti from 'canvas-confetti';

interface DailyCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  onProgressUpdate: (updated: UserProgress) => void;
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  isOpen,
  onClose,
  progress,
  onProgressUpdate,
}) => {
  const [isFlipping, setIsFlipping] = useState(false);
  const [coinAngle, setCoinAngle] = useState(0);
  const [rewardClaimed, setRewardClaimed] = useState<{ stars: number; streak: number } | null>(null);

  const {
    claimedToday: isAlreadyClaimedToday,
    streakCount: currentStreak,
    cycleDay,
    rewardConfig,
  } = getCurrentDailyStreakSlot(progress);
  const todayRewardStars = rewardConfig.stars;

  const handleFlipCoin = () => {
    if (isFlipping || isAlreadyClaimedToday) return;

    sounds.playPop();
    setIsFlipping(true);

    // 3D rotation angle (3 full 3D flips = 1080deg)
    setCoinAngle((prev) => prev + 1080);

    setTimeout(() => {
      sounds.playFanfare();
      const res = claimDailyCheckInReward();
      setRewardClaimed({ stars: res.rewardStars, streak: res.streak });
      onProgressUpdate(res.progress);
      setIsFlipping(false);
      if (res.rewardStars > 0) {
        triggerStarFlight({ amount: res.rewardStars, label: 'Daily Bonus!' });
      }

      speakText(`Hooray! You flipped the magic coin and won ${res.rewardStars} bonus stars!`);

      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.5 },
        });
      } catch {
        // Fallback
      }
    }, 1200);
  };

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="relative w-full max-w-sm sm:max-w-md bg-gradient-to-b from-amber-50 via-orange-50 to-pink-50 rounded-3xl p-5 border-4 border-amber-300 shadow-2xl flex flex-col items-center text-center">
        {/* Close Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playPop();
            onClose();
          }}
          className="cartoon-btn-3d absolute top-3 right-3 w-9 h-9 rounded-2xl bg-white text-slate-600 hover:text-slate-900 border-2 border-amber-200 flex items-center justify-center cursor-pointer shadow-xs"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </motion.button>

        {/* Modal Header */}
        <div className="flex items-center gap-2 mb-1">
          <Gift className="w-6 h-6 text-amber-600 animate-bounce" />
          <h2 className="text-xl sm:text-2xl font-black text-amber-950 tracking-tight">
            Daily Check-In Reward
          </h2>
        </div>
        <p className="text-xs font-bold text-slate-600 mb-4">
          Open the app every 24 hours to flip the lucky coin &amp; collect stars! 🌟
        </p>

        {/* 3D ANIMATED COIN FLIP CONTAINER */}
        <div className="relative w-36 h-36 sm:w-40 sm:h-40 my-2 perspective-1000 flex items-center justify-center">
          <div
            className="w-full h-full relative transition-transform duration-[1200ms] ease-out transform-style-3d cursor-pointer"
            style={{
              transform: `rotateY(${coinAngle}deg)`,
              transformStyle: 'preserve-3d',
            }}
            onClick={handleFlipCoin}
          >
            {/* Front of Coin (Shiny Golden Coin) */}
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 border-4 border-amber-200 shadow-xl flex flex-col items-center justify-center p-2 backface-hidden"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="w-24 h-24 rounded-full bg-gradient-to-b from-amber-200 to-yellow-300 border-2 border-amber-100 flex flex-col items-center justify-center shadow-inner">
                <span className="text-4xl sm:text-5xl filter drop-shadow-md animate-pulse">🪙</span>
                <span className="text-[10px] font-black uppercase text-amber-950 tracking-wider mt-0.5">
                  24h Bonus
                </span>
              </div>
            </div>

            {/* Back of Coin (Winning Stars) */}
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 border-4 border-emerald-200 shadow-xl flex flex-col items-center justify-center p-2 backface-hidden"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div className="w-24 h-24 rounded-full bg-white/30 border-2 border-white/50 flex flex-col items-center justify-center shadow-inner text-white">
                <span className="text-3xl">⭐</span>
                <span className="text-base font-black tracking-tight">
                  +{rewardClaimed?.stars || todayRewardStars} Stars
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Flip CTA Button or Claimed Banner */}
        {!isAlreadyClaimedToday && !rewardClaimed ? (
          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.94, y: 2 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleFlipCoin}
            disabled={isFlipping}
            className="cartoon-btn-3d w-full mt-4 py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-amber-950 font-black text-sm sm:text-base border-b-4 border-amber-600 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-amber-900 animate-spin" />
            <span>{isFlipping ? 'Flipping Lucky Coin...' : 'FLIP 3D COIN NOW! 🪙'}</span>
          </motion.button>
        ) : (
          <div className="w-full mt-4 p-3 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs">
            <Check className="w-5 h-5 text-emerald-600 stroke-[3]" />
            <span>Today&apos;s Daily Bonus Claimed! Come back tomorrow! ⭐</span>
          </div>
        )}

        {/* 7-Day Streak Calendar Progress */}
        <div className="w-full mt-4 pt-3 border-t-2 border-dashed border-amber-200/90">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-slate-700 flex items-center gap-1">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
              <span>{currentStreak}-Day Streak Progress</span>
            </span>
            <span className="text-[10px] font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
              Day {cycleDay} of 7
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {DAILY_STREAK_REWARDS.map((rew) => {
              const isPassed = rew.day < cycleDay || (rew.day === cycleDay && isAlreadyClaimedToday);
              const isCurrent = rew.day === cycleDay && !isAlreadyClaimedToday;

              return (
                <div
                  key={rew.day}
                  className={`p-1.5 rounded-xl border flex flex-col items-center text-center transition-all ${
                    isPassed
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : isCurrent
                      ? 'bg-amber-300 border-amber-500 text-amber-950 ring-2 ring-amber-400 animate-pulse'
                      : 'bg-white/80 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="text-[9px] font-black uppercase">D{rew.day}</span>
                  <span className="text-xs my-0.5">{isPassed ? '✓' : rew.day === 7 ? '👑' : '⭐'}</span>
                  <span className="text-[8px] font-extrabold">+{rew.stars}</span>
                </div>
              );
            })}
          </div>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
