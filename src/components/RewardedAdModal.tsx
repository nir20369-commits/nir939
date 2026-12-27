import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, X, Sparkles, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import {
  adMobService,
  FAMILY_AD_CREATIVES,
  FamilyAdCreative,
  getChildSafeAdRequestConfig,
} from '../services/adMobService';
import { sounds } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING, BOUNCY_CARD_SPRING } from './SpringMotion';
import dailyBoostChestImg from '../assets/images/daily_boost_chest_promax_1797762060319.jpg';

interface RewardedAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardEarned: (rewardAmount: number) => void;
  rewardTitle?: string;
  rewardStars?: number;
  boostMinutes?: number;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  isOpen,
  onClose,
  onRewardEarned,
  rewardTitle = '50 Bonus Stars',
  rewardStars = 50,
  boostMinutes = 0,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [isCompleted, setIsCompleted] = useState(false);
  const [creative, setCreative] = useState<FamilyAdCreative>(FAMILY_AD_CREATIVES[0]);
  const rewardFiredRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      setCountdown(5);
      setIsCompleted(false);
      rewardFiredRef.current = false;
    } else {
      setCreative(adMobService.getNextCreative());
    }
  }, [isOpen]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isPlaying && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (isPlaying && countdown === 0 && !rewardFiredRef.current) {
      rewardFiredRef.current = true;
      setIsPlaying(false);
      setIsCompleted(true);
      sounds.playMissionCompleteCheer();
      adMobService.recordRewardedClipCompleted(rewardStars);
      if (boostMinutes > 0) {
        adMobService.activateStarBooster(boostMinutes);
      }
      onRewardEarned(rewardStars);
    }
    return () => clearInterval(timer);
  }, [isPlaying, countdown, onRewardEarned, rewardStars, boostMinutes]);

  const handleStartAd = () => {
    sounds.playPop();
    rewardFiredRef.current = false;
    setIsPlaying(true);
    setCountdown(5);
  };

  const slotId = adMobService.getUnitIds().rewardedSlotId;
  const isTestUnit = slotId.includes('3940256099942544');
  const policyFlags = getChildSafeAdRequestConfig();

  return (
    <SpringModalOverlay
      isOpen={isOpen}
      onBackdropClick={!isPlaying ? onClose : undefined}
      backdropClassName="bg-[#1A2438]/72 backdrop-blur-sm"
    >
      <SpringModalPanel
        data-ad-slot={slotId}
        data-ad-format="rewarded"
        data-ad-test-mode={isTestUnit ? 'true' : 'false'}
        data-npa={policyFlags.npa}
        data-tag-for-child-directed-treatment={policyFlags.tag_for_child_directed_treatment}
        data-tag-for-under-age-of-consent={policyFlags.tag_for_under_age_of_consent}
        data-max-rating={policyFlags.max_ad_content_rating}
        data-coppa-compliant="true"
        data-designed-for-families="true"
        className="bg-white rounded-[28px] p-5 sm:p-6 max-w-sm w-full border border-[#DCE6F7] shadow-2xl relative text-center space-y-4"
      >
        <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-[#2E8B57] bg-[#E3F6E8] px-3 py-1 rounded-full border border-[#BBE8C7] w-fit mx-auto">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{isTestUnit ? 'Test Ad · ' : ''}COPPA Safe · Non-Personalized</span>
        </div>

        {/* Close button */}
        {!isPlaying && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            className="absolute top-3 right-3 min-w-[48px] min-h-[48px] rounded-full bg-[#F5F8FF] border border-[#DCE6F7] text-[#263650] flex items-center justify-center cursor-pointer hover:bg-[#DCEEFF]"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </motion.button>
        )}

        {!isPlaying && !isCompleted && (
          <div className="space-y-3">
            <div className="w-24 h-24 rounded-[24px] overflow-hidden bg-[#F5F8FF] border-2 border-[#DCE6F7] mx-auto shadow-md">
              <img
                src={dailyBoostChestImg}
                alt="Golden Star Reward Chest"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <h3 className="text-xl font-extrabold text-[#263650]">Watch &amp; Earn Rewards!</h3>
            <p className="text-xs sm:text-sm text-[#77859A] font-semibold px-1 leading-relaxed">
              Watch a quick 5-second G-rated kids clip to unlock{' '}
              <span className="text-[#263650] font-extrabold">{rewardTitle}</span>!
            </p>

            <div className="p-3 bg-[#FFF8E3] rounded-[16px] border border-[#F4C86A] text-xs font-extrabold text-[#263650] flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-[#DDA027]" />
                +{rewardStars} Bonus Stars
              </span>
              {boostMinutes > 0 && (
                <span className="inline-flex items-center gap-1 text-[#5A3FB5]">
                  <Zap className="w-4 h-4 fill-[#9274E8] text-[#9274E8]" />
                  {boostMinutes}m 2× Stars
                </span>
              )}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.96, y: 1 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleStartAd}
              className="cartoon-btn-3d min-h-[52px] w-full py-3 rounded-[16px] bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white font-extrabold text-sm border-b-[4px] border-b-[#2B64B0] shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Watch Short Clip (5s)</span>
            </motion.button>
          </div>
        )}

        {isPlaying && (
          <div className="space-y-4 py-2">
            <div className="w-full aspect-video rounded-[22px] bg-[#1A2438] border-2 border-[#4C91E8] flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
              <img
                src={creative.image}
                alt={creative.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A2438]/85 via-[#1A2438]/25 to-transparent" />
              <div className="relative z-10 text-center space-y-0.5 p-3 mt-auto">
                <h4 className="text-sm font-extrabold text-white">{creative.title}</h4>
                <p className="text-[11px] text-[#DCEEFF] font-semibold">
                  G-Rated · Zero Behavioral Tracking
                </p>
              </div>
              <div className="absolute top-2.5 right-2.5 bg-[#1A2438]/75 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs font-extrabold border border-white/25 tabular-nums">
                {countdown}s
              </div>
            </div>

            <div className="w-full bg-[#DCEEFF] h-3 rounded-full overflow-hidden border border-[#B8D8FF]">
              <div
                className="bg-gradient-to-r from-[#4C91E8] to-[#9274E8] h-full transition-all duration-1000 ease-linear rounded-full"
                style={{ width: `${((5 - countdown) / 5) * 100}%` }}
              />
            </div>
            <p className="text-xs font-bold text-[#77859A]">
              Playing clip... Reward unlocks in {countdown} seconds!
            </p>
          </div>
        )}

        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={BOUNCY_CARD_SPRING}
            className="space-y-3 py-2"
          >
            <div className="w-16 h-16 rounded-[20px] bg-[#E3F6E8] border-2 border-[#34A853] mx-auto flex items-center justify-center text-[#2E8B57] shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-xl font-extrabold text-[#263650]">Awesome Job!</h3>
            <p className="text-xs sm:text-sm font-bold text-[#77859A]">
              You unlocked <span className="text-[#4C91E8] font-extrabold">{rewardTitle}</span>!
            </p>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.96, y: 1 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                onClose();
              }}
              className="cartoon-btn-3d min-h-[50px] w-full py-3 rounded-[16px] bg-[#34A853] hover:bg-[#2C9448] text-white font-extrabold text-sm border-b-[4px] border-b-[#227A3A] shadow-md cursor-pointer"
            >
              Claim Reward &amp; Close
            </motion.button>
          </motion.div>
        )}
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
