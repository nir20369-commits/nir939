import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Check, Flame, Gift, Star, Crown } from 'lucide-react';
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

function fireMultiBurstConfetti() {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const colors = ['#FACC15', '#0EA5E9', '#38BDF8', '#FB7185', '#34D399', '#A855F7'];
  try {
    confetti({
      particleCount: 70,
      spread: 80,
      startVelocity: 40,
      origin: { x: 0.5, y: 0.52 },
      colors,
      zIndex: 2000,
    });
    window.setTimeout(() => {
      try {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 60,
          origin: { x: 0.08, y: 0.65 },
          colors,
          zIndex: 2000,
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 60,
          origin: { x: 0.92, y: 0.65 },
          colors,
          zIndex: 2000,
        });
      } catch {
        // Confetti fallback
      }
    }, 180);
  } catch {
    // Confetti fallback
  }
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  isOpen,
  onClose,
  progress,
  onProgressUpdate,
}) => {
  const [isFlipping, setIsFlipping] = useState(false);
  const [coinAngle, setCoinAngle] = useState(0);
  const [rewardClaimed, setRewardClaimed] = useState<{
    stars: number;
    streak: number;
    unlockedStickerId?: string;
  } | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  const {
    claimedToday: isAlreadyClaimedToday,
    streakCount: currentStreak,
    cycleDay,
    rewardConfig,
  } = getCurrentDailyStreakSlot(progress);
  const todayRewardStars = rewardConfig.stars;
  const hasClaimed = isAlreadyClaimedToday || Boolean(rewardClaimed);

  useEffect(() => {
    if (!isOpen) {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = null;
      }
      setIsFlipping(false);
      setRewardClaimed(null);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const handleFlipCoin = () => {
    if (isFlipping || hasClaimed) return;

    sounds.playPop();
    setIsFlipping(true);

    // 3 full 3D flips + land on winning face (1080 + 180 = 1260deg)
    setCoinAngle((prev) => prev + 1260);

    flipTimerRef.current = window.setTimeout(() => {
      flipTimerRef.current = null;
      sounds.playFanfare();
      const res = claimDailyCheckInReward();
      setRewardClaimed({
        stars: res.rewardStars,
        streak: res.streak,
        unlockedStickerId: res.unlockedStickerId,
      });
      onProgressUpdate(res.progress);
      setIsFlipping(false);

      if (res.rewardStars > 0) {
        triggerStarFlight({ amount: res.rewardStars, label: `Day ${res.streak} Bonus!` });
      }

      speakText(
        res.streak >= 7 && ((res.streak - 1) % 7 === 6)
          ? `Superstar! Day ${res.streak} crown bonus! You won ${res.rewardStars} stars!`
          : `Hooray! Day ${res.streak} check-in bonus! You won ${res.rewardStars} stars!`
      );

      fireMultiBurstConfetti();
    }, 1050);
  };

  const displayStreak = rewardClaimed?.streak ?? currentStreak;
  const displayDay = ((Math.max(1, displayStreak) - 1) % DAILY_STREAK_REWARDS.length) + 1;
  const isDay7Bonus = displayDay === 7;

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="relative w-full max-w-sm sm:max-w-md bg-white rounded-[2rem] p-5 border-4 border-[#BAE6FD] shadow-[0_18px_40px_rgba(2,132,199,0.22),0_6px_0_#7DD3FC] flex flex-col items-center text-center">
        {/* Top Sunny Accent Bar */}
        <div className="absolute inset-x-0 top-0 h-2.5 rounded-t-[1.75rem] bg-gradient-to-r from-[#0EA5E9] via-[#FACC15] to-[#0EA5E9]" />

        {/* Close Button */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playPop();
            onClose();
          }}
          aria-label="Close daily check-in"
          className="cartoon-btn-3d absolute top-4 right-4 w-9 h-9 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0284C7] border-2 border-[#7DD3FC] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </motion.button>

        {/* Streak Badge */}
        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9C3] border-2 border-[#FACC15] text-[#854D0E] text-xs font-black tracking-wide shadow-xs">
          <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
          <span>{displayStreak}-Day Streak</span>
          {isDay7Bonus && <Crown className="w-4 h-4 text-amber-500 fill-amber-300 ml-0.5" />}
        </div>

        {/* Modal Header */}
        <div className="flex items-center gap-2 mt-2 mb-1">
          <Gift className="w-6 h-6 text-[#0EA5E9]" />
          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
            Daily Check-In Bonus
          </h2>
        </div>
        <p className="text-xs font-bold text-slate-600 mb-3">
          {hasClaimed
            ? 'Come back tomorrow to keep your streak growing!'
            : isDay7Bonus
            ? 'Today is your Day 7 Grand Crown Bonus!'
            : 'Tap the golden coin to claim today’s star prize!'}
        </p>

        {/* 3D Animated Coin */}
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 my-1 flex items-center justify-center" style={{ perspective: '900px' }}>
          <div
            className="w-full h-full relative cursor-pointer"
            style={{
              transform: `rotateY(${hasClaimed && coinAngle === 0 ? 180 : coinAngle}deg)`,
              transformStyle: 'preserve-3d',
              transition: isFlipping ? 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 400ms ease-out',
            }}
            onClick={handleFlipCoin}
          >
            {/* Front Face: Sunny Golden Coin */}
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-br from-[#FEF08A] via-[#FACC15] to-[#EAB308] border-[5px] border-white shadow-[0_10px_24px_rgba(234,179,8,0.45),0_4px_0_#CA8A04] flex flex-col items-center justify-center p-2"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-b from-[#FEF9C3] to-[#FDE047] border-2 border-[#CA8A04]/40 flex flex-col items-center justify-center">
                {isDay7Bonus ? (
                  <Crown className="w-10 h-10 text-amber-700 fill-amber-300" />
                ) : (
                  <Star className="w-10 h-10 text-amber-700 fill-amber-300" />
                )}
                <span className="text-lg font-black text-amber-950 leading-none mt-1">
                  +{todayRewardStars}
                </span>
                <span className="text-[10px] font-black uppercase text-amber-900 tracking-wider">
                  Day {cycleDay}
                </span>
              </div>
            </div>

            {/* Back Face: Claimed Star Reward */}
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-br from-[#38BDF8] via-[#0EA5E9] to-[#0284C7] border-[5px] border-white shadow-[0_10px_24px_rgba(2,132,199,0.42),0_4px_0_#0369A1] flex flex-col items-center justify-center p-2"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/20 border-2 border-white/60 flex flex-col items-center justify-center text-white">
                <Check className="w-8 h-8 text-[#FACC15] stroke-[3.5]" />
                <span className="text-xl font-black tracking-tight leading-none mt-0.5">
                  +{rewardClaimed?.stars || todayRewardStars}
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-100 mt-0.5">
                  Stars Won!
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Reward Claimed Sticker Callout */}
        {rewardClaimed?.unlockedStickerId && (
          <div className="mt-2 px-3 py-1.5 rounded-xl bg-[#FEF9C3] border-2 border-[#FACC15] text-[#854D0E] text-xs font-black">
            🎉 Bonus sticker unlocked in your Sticker Book!
          </div>
        )}

        {/* Primary CTA */}
        {!hasClaimed ? (
          <motion.button
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.95, y: 2 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleFlipCoin}
            disabled={isFlipping}
            className="cartoon-btn-3d w-full mt-4 py-3.5 px-5 rounded-2xl bg-[#FACC15] hover:bg-[#FDE047] disabled:opacity-75 text-[#0F172A] font-black text-base border-2 border-[#EAB308] border-b-[5px] border-b-[#CA8A04] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-amber-800" />
            <span>{isFlipping ? 'Claiming Stars...' : `Claim +${todayRewardStars} Stars!`}</span>
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.96, y: 2 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            className="cartoon-btn-3d w-full mt-4 py-3.5 px-5 rounded-2xl bg-[#0EA5E9] hover:bg-[#38BDF8] text-white font-black text-base border-2 border-[#0284C7] border-b-[5px] border-b-[#0369A1] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>Awesome! Keep Playing</span>
          </motion.button>
        )}

        {/* 7-Day Streak Prize Calendar */}
        <div className="w-full mt-4 pt-3.5 border-t-2 border-[#E0F2FE]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-[#0F172A] flex items-center gap-1.5">
              <Star className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" />
              <span>7-Day Prize Calendar</span>
            </span>
            <span className="text-[11px] font-black text-[#0284C7] bg-[#E0F2FE] px-2.5 py-0.5 rounded-full border border-[#BAE6FD]">
              Day {displayDay} of 7
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {DAILY_STREAK_REWARDS.map((rew) => {
              const isPassed = rew.day < displayDay || (rew.day === displayDay && hasClaimed);
              const isCurrent = rew.day === displayDay && !hasClaimed;
              const isGrand = rew.day === 7;

              return (
                <div
                  key={rew.day}
                  className={`p-1.5 rounded-xl border-2 flex flex-col items-center text-center transition-colors ${
                    isPassed
                      ? 'bg-[#E0F2FE] border-[#38BDF8] text-[#0284C7]'
                      : isCurrent
                      ? 'bg-[#FEF08A] border-[#EAB308] text-[#0F172A] shadow-sm'
                      : isGrand
                      ? 'bg-[#FFFBEB] border-[#FCD34D] text-amber-800'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="text-[9px] font-black uppercase">D{rew.day}</span>
                  <div className="my-0.5 h-4 flex items-center justify-center">
                    {isPassed ? (
                      <Check className="w-3.5 h-3.5 text-[#0284C7] stroke-[3]" />
                    ) : isGrand ? (
                      <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-300" />
                    ) : (
                      <Star
                        className={`w-3.5 h-3.5 ${
                          isCurrent ? 'text-amber-600 fill-amber-400' : 'text-amber-400 fill-amber-200'
                        }`}
                      />
                    )}
                  </div>
                  <span className="text-[9px] font-black">+{rew.stars}</span>
                </div>
              );
            })}
          </div>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
