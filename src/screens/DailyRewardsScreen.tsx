import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { UserProgress } from '../types';
import { sounds, speakText } from '../services/soundEffects';
import {
  addPlayerStars,
  claimDailyCheckInReward,
  getCurrentDailyStreakSlot,
  getOpenedStreakChestsToday,
  openStreakBonusChest,
  STREAK_BONUS_CHESTS,
  StreakChestConfig,
  StreakChestTier,
} from '../services/storage';
import { adMobService } from '../services/adMobService';
import { ALL_STICKERS } from '../data/stickersCatalog';
import {
  Sparkles,
  Check,
  Flame,
  Trophy,
  Play,
  Star,
  ChevronRight,
  Lock,
  Volume2,
  Gift,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import dailyRewardsTreasureHero from '../assets/images/daily_rewards_treasure_box_1797507938144.jpg';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { DailyStreakCalendar } from '../components/DailyStreakCalendar';
import {
  TreasureChestRevealModal,
  TreasureRevealPayload,
} from '../components/TreasureChestRevealModal';
import { BOUNCY_TAP_SPRING } from '../components/SpringMotion';

import chestBronzeImg from '../assets/images/streak_chest_bronze_1797675882676.jpg';
import chestSilverImg from '../assets/images/streak_chest_silver_1797675880781.jpg';
import chestGoldImg from '../assets/images/streak_chest_gold_1797675884745.jpg';
import rewardsHeroPromax from '../assets/images/rewards_hero_promax_1797763056974.jpg';
import dailyBoostChestImg from '../assets/images/daily_boost_chest_promax_1797762060319.jpg';

const MYSTERY_CHEST_DATE_KEY = 'kids_studio_mystery_chest_date_v1';
function getTodayKeyLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface DailyRewardsScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onUpdateProgress: (updated: UserProgress) => void;
  onNavigateToStore?: () => void;
  onNavigateToAlbum?: () => void;
}

const CHEST_ARTWORK: Record<StreakChestTier, { img: string; accent: string; frameClass: string }> = {
  bronze: {
    img: chestBronzeImg,
    accent: 'text-amber-800',
    frameClass: 'bg-gradient-to-b from-amber-50/90 to-orange-50/70',
  },
  silver: {
    img: chestSilverImg,
    accent: 'text-sky-800',
    frameClass: 'bg-gradient-to-b from-sky-50/90 to-indigo-50/70',
  },
  gold: {
    img: chestGoldImg,
    accent: 'text-amber-900',
    frameClass: 'bg-gradient-to-b from-yellow-50/90 to-amber-100/70',
  },
};

export const DAILY_CALENDAR_REWARDS = [
  { day: 1, title: 'Day 1 Gift', stars: 50, stickerId: 'dino_stego', surprise: 'Spiky Stego Sticker', emoji: '🦕' },
  { day: 2, title: 'Day 2 Gift', stars: 75, stickerId: 'space_rocket', surprise: 'Super Rocket Sticker', emoji: '🚀' },
  { day: 3, title: 'Day 3 Gift', stars: 100, stickerId: 'royal_medal', surprise: 'Gold Star Medal', emoji: '🥇' },
  { day: 4, title: 'Day 4 Gift', stars: 125, stickerId: 'fairy_unicorn', surprise: 'Sparkle Unicorn', emoji: '🦄' },
  { day: 5, title: 'Day 5 Gift', stars: 150, stickerId: 'royal_crown', surprise: 'Diamond Crown', emoji: '👑' },
  { day: 6, title: 'Day 6 Gift', stars: 200, stickerId: 'fairy_dragon', surprise: 'Baby Dragon Sticker', emoji: '🐉' },
  { day: 7, title: 'Day 7 Grand Chest', stars: 300, stickerId: 'royal_trophy', surprise: 'Grand Trophy Chest', emoji: '🏆' },
];

export const DailyRewardsScreen: React.FC<DailyRewardsScreenProps> = ({
  progress,
  onUpdateProgress,
  onNavigateToStore,
  onNavigateToAlbum,
}) => {
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [rewardedAdConfig, setRewardedAdConfig] = useState<{
    rewardTitle: string;
    rewardStars: number;
    boostMinutes: number;
  }>({
    rewardTitle: '50 Bonus Stars',
    rewardStars: 50,
    boostMinutes: 0,
  });
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [openedChestsToday, setOpenedChestsToday] = useState<StreakChestTier[]>(() =>
    getOpenedStreakChestsToday()
  );
  const [rattlingTarget, setRattlingTarget] = useState<'daily' | StreakChestTier | null>(null);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [activeReveal, setActiveReveal] = useState<TreasureRevealPayload | null>(null);
  const [mysteryClaimedToday, setMysteryClaimedToday] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MYSTERY_CHEST_DATE_KEY) === getTodayKeyLocal();
    } catch {
      return false;
    }
  });
  const [mysteryBurstText, setMysteryBurstText] = useState<string | null>(null);

  useEffect(() => {
    const unsubAds = adMobService.subscribeAdsEnabled(setAdsEnabled);
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      unsubAds();
      unsubBoost();
    };
  }, []);

  const formatBoostTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const openRewardedBonusModal = (stars: number, boostMinutes = 0) => {
    sounds.playPop();
    setRewardedAdConfig({
      rewardTitle:
        boostMinutes > 0
          ? `${stars} Bonus Stars + ${boostMinutes}m 2× Stars`
          : `${stars} Bonus Stars`,
      rewardStars: stars,
      boostMinutes,
    });
    setIsRewardedAdOpen(true);
  };

  const handleOpenMysteryChest = () => {
    if (mysteryClaimedToday) {
      sounds.playTap();
      speakText('Aaj ka mystery chest khul chuka hai! Kal phir aana!');
      return;
    }
    const rewardOptions = [20, 25, 30, 40, 50];
    const bonusStars = rewardOptions[Math.floor(Math.random() * rewardOptions.length)];
    try {
      localStorage.setItem(MYSTERY_CHEST_DATE_KEY, getTodayKeyLocal());
    } catch {
      // Storage fallback
    }
    setMysteryClaimedToday(true);
    setMysteryBurstText(`+${bonusStars} Mystery Stars!`);
    triggerFireworksCelebration();
    const updated = addPlayerStars(bonusStars, { skipMultiplier: true });
    onUpdateProgress(updated);
    triggerStarFlight({ amount: bonusStars, label: 'Mystery Gift!' });
    speakText(`Wah! Mystery chest se ${bonusStars} bonus stars nikle!`);
  };

  const { streakCount: streakDays, cycleDay: activeDisplayDay, claimedToday } =
    getCurrentDailyStreakSlot(progress);
  const activeReward = DAILY_CALENDAR_REWARDS[activeDisplayDay - 1] || DAILY_CALENDAR_REWARDS[0];
  const unlockedStickerCount = new Set(progress.unlockedStickers || []).size;

  const triggerFireworksCelebration = () => {
    sounds.playFanfare();
    sounds.playChime();

    try {
      confetti({
        particleCount: 90,
        spread: 110,
        origin: { y: 0.58 },
        colors: ['#FFD54F', '#EF4444', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6'],
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 75,
          origin: { x: 0.05, y: 0.65 },
          colors: ['#FBBF24', '#F59E0B', '#FDE047'],
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 75,
          origin: { x: 0.95, y: 0.65 },
          colors: ['#FBBF24', '#F59E0B', '#FDE047'],
        });
      }, 240);
    } catch {
      // Confetti fallback
    }
  };

  const handleClaimToday = (sourceEl?: HTMLElement | null) => {
    if (claimedToday) {
      sounds.playTap();
      speakText('Today treasure is already open! Kal phir aana naya gift lene!');
      return;
    }

    setRattlingTarget('daily');
    sounds.playPop();

    window.setTimeout(() => {
      const prevUnlocked = new Set(progress.unlockedStickers || []);
      const res = claimDailyCheckInReward();
      onUpdateProgress(res.progress);
      setRattlingTarget(null);

      const cycleSlot = (Math.max(1, res.streak || 1) - 1) % DAILY_CALENDAR_REWARDS.length;
      const rewardInfo = DAILY_CALENDAR_REWARDS[cycleSlot] || DAILY_CALENDAR_REWARDS[0];
      const matchedSticker =
        ALL_STICKERS.find((s) => s.id === (res.unlockedStickerId || rewardInfo.stickerId)) || null;
      const isNewSticker = matchedSticker ? !prevUnlocked.has(matchedSticker.id) : false;

      if (res.rewardStars > 0) {
        triggerFireworksCelebration();
        triggerStarFlight({
          amount: res.rewardStars,
          sourceElement: sourceEl || undefined,
          label: `Day ${res.streak} Chest!`,
        });
        speakText(
          `Wah! Day ${res.streak} treasure chest opened! You won ${res.rewardStars} stars and ${
            matchedSticker ? matchedSticker.name : rewardInfo.surprise
          }!`
        );
      }

      setActiveReveal({
        title: `Day ${res.streak} Chest Unlocked!`,
        subtitle: 'Roz aane ka inaam! Tumhara naya surprise sticker aur stars ready hain.',
        chestLabel: 'Daily Streak Treasure',
        rewardStars: res.rewardStars || rewardInfo.stars,
        sticker: matchedSticker,
        isNewSticker,
      });
    }, 460);
  };

  const handleOpenBonusChest = (
    chest: StreakChestConfig,
    sourceEl?: HTMLElement | null
  ) => {
    const isOpened = openedChestsToday.includes(chest.tier);
    const isUnlocked = streakDays >= chest.requiredStreakDays;

    if (isOpened) {
      sounds.playTap();
      setLockedMessage(`${chest.title} already opened today. Come back tomorrow for a fresh sticker!`);
      speakText('Ye chest aaj khul chuka hai! Kal phir kholna!');
      return;
    }

    if (!isUnlocked) {
      const daysLeft = chest.requiredStreakDays - streakDays;
      sounds.playBoing();
      setRattlingTarget(chest.tier);
      window.setTimeout(() => setRattlingTarget(null), 500);
      setLockedMessage(
        `${chest.title} unlocks at a ${chest.requiredStreakDays}-day streak (${daysLeft} more ${
          daysLeft === 1 ? 'day' : 'days'
        } to go!).`
      );
      speakText(
        `${daysLeft} din aur lagatar aao, phir ${chest.title} khul jayega!`
      );
      return;
    }

    setLockedMessage(null);
    setRattlingTarget(chest.tier);
    sounds.playCartoonChime();

    window.setTimeout(() => {
      const res = openStreakBonusChest(chest.tier);
      setRattlingTarget(null);
      if (!res.opened) return;

      setOpenedChestsToday(res.openedToday);
      onUpdateProgress(res.progress);
      triggerFireworksCelebration();
      triggerStarFlight({
        amount: res.rewardStars,
        sourceElement: sourceEl || undefined,
        label: chest.title,
      });

      speakText(
        res.sticker
          ? `Surprise! You opened the ${chest.title} and won ${res.sticker.name} plus ${res.rewardStars} stars!`
          : `Awesome! You won ${res.rewardStars} stars!`
      );

      setActiveReveal({
        title: `${chest.title} Opened!`,
        subtitle: res.isNewSticker
          ? 'Amazing surprise sticker unlocked and saved to your Sticker Album!'
          : 'You already own this sticker, so we added +20 extra bonus stars!',
        chestLabel: chest.hinglishCue,
        rewardStars: res.rewardStars,
        sticker: res.sticker,
        isNewSticker: res.isNewSticker,
      });
    }, 520);
  };

  const handleRewardedAdClaim = (bonusStars: number) => {
    triggerFireworksCelebration();
    const updated = addPlayerStars(bonusStars, { skipMultiplier: true });
    onUpdateProgress(updated);
    triggerStarFlight({ amount: bonusStars, label: `+${bonusStars} Bonus!` });
    speakText(`Yay! Aapne ${bonusStars} bonus stars instantly jeet liye!`);
  };

  return (
    <div className="flex-1 w-full bg-transparent text-slate-900 select-none overflow-y-auto">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-8 pb-24 lg:pb-12">
        <RewardedAdModal
          isOpen={isRewardedAdOpen}
          onClose={() => setIsRewardedAdOpen(false)}
          onRewardEarned={handleRewardedAdClaim}
          rewardTitle={rewardedAdConfig.rewardTitle}
          rewardStars={rewardedAdConfig.rewardStars}
          boostMinutes={rewardedAdConfig.boostMinutes}
        />

        <TreasureChestRevealModal
          reveal={activeReveal}
          onClose={() => setActiveReveal(null)}
          onViewAlbum={onNavigateToAlbum}
        />

        {/* SECTION 1: 2-Column Hero Banner & Interactive 3D Daily Check-In Chest */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Unified Pro Max 3D Treasure Vault Hero Banner */}
          <GameHeroBanner
            imageSrc={dailyRewardsTreasureHero}
            imageAlt="Glowing 3D cartoon treasure box bursting with stars and stickers"
            kicker={`${streakDays}-Day Streak · ${unlockedStickerCount}/${ALL_STICKERS.length} Stickers`}
            title="Daily Streak Treasure Vault"
            subtitle="Open glowing treasure chests every day to win surprise stickers and bonus stars!"
            voiceGuide={
              claimedToday
                ? `Shabash! You are on a ${streakDays} day streak! Open a bonus chest below or come back tomorrow.`
                : `Day ${activeDisplayDay} treasure chest is ready! Tap the glowing chest to win ${activeReward.stars} stars and ${activeReward.surprise}!`
            }
            borderClassName="border-amber-200"
            bgClassName="bg-gradient-to-br from-amber-300 to-sky-400"
            className="lg:col-span-7 min-h-[240px] sm:min-h-[260px]"
            rightSlot={
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => handleClaimToday(e.currentTarget)}
                className={`min-h-[44px] px-4 rounded-[16px] font-black text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-md transition-colors ${
                  claimedToday
                    ? 'bg-emerald-500/95 text-white border-b-[3px] border-emerald-800'
                    : 'bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-amber-950 border-b-[3px] border-amber-700'
                }`}
              >
                {claimedToday ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.75]" />
                    <span>Day {activeDisplayDay} Done</span>
                  </>
                ) : (
                  <>
                    <Gift className="w-4 h-4 stroke-[2.5]" />
                    <span>Open (+{activeReward.stars})</span>
                  </>
                )}
              </motion.button>
            }
          />

          {/* Right: Interactive 3D Daily Check-In Chest Pedestal */}
          <div className="lg:col-span-5 rounded-[28px] bg-white shadow-[0_12px_28px_-10px_rgba(38,54,80,0.12)] border border-[#DCE6F7] p-5 sm:p-6 flex flex-col items-center justify-between text-center relative overflow-hidden">
            {!claimedToday && (
              <div className="chest-sunbeams absolute inset-0 pointer-events-none opacity-30" />
            )}

            <div className="relative z-10 w-full flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Day {activeDisplayDay} of 7</span>
              <span className={claimedToday ? 'text-emerald-700' : 'text-amber-700'}>
                {claimedToday ? 'Claimed today' : 'Ready to tap'}
              </span>
            </div>

            <motion.button
              type="button"
              onClick={(e) => handleClaimToday(e.currentTarget)}
              whileHover={claimedToday ? { scale: 1.02 } : { scale: 1.05, y: -4, rotateZ: -1.5 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              aria-label={
                claimedToday
                  ? `Day ${activeDisplayDay} treasure chest already opened`
                  : `Tap to open Day ${activeDisplayDay} treasure chest`
              }
              className="relative z-10 my-3 group cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 rounded-3xl"
            >
              <div
                style={{ perspective: 900 }}
                className={`w-44 h-44 sm:w-48 sm:h-48 mx-auto rounded-3xl overflow-hidden shadow-[0_18px_36px_-12px_rgba(180,83,9,0.35)] border-2 ${
                  claimedToday
                    ? 'border-emerald-200 opacity-90'
                    : 'border-amber-300'
                } ${
                  rattlingTarget === 'daily'
                    ? 'chest-rattle-3d'
                    : !claimedToday
                    ? 'chest-float-3d'
                    : ''
                }`}
              >
                <img
                  src={claimedToday ? dailyBoostChestImg : chestGoldImg}
                  alt={`Day ${activeDisplayDay} 3D Golden Treasure Chest`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 ui-8d-gloss pointer-events-none" />
              </div>

              {!claimedToday && (
                <div className="mt-3 text-xs font-extrabold text-[#4C91E8]">
                  Tap chest to burst open
                </div>
              )}
            </motion.button>

            <div className="relative z-10 space-y-1 w-full">
              <h3 className="text-lg font-extrabold text-[#263650]">
                {claimedToday ? 'Reward Collected!' : activeReward.surprise}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-[#77859A] tabular-nums">
                {claimedToday
                  ? 'Come back tomorrow for your next surprise sticker'
                  : `+${activeReward.stars} Stars · Guaranteed surprise sticker`}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 1B: Daily Free Mystery Bonus Chest + Instant +50 Bonus Stars Rewarded Ad */}
        <section className="rounded-[28px] bg-white border border-[#DCE6F7] shadow-[0_12px_28px_-12px_rgba(38,54,80,0.12)] p-4 sm:p-5 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 w-full lg:w-auto">
            <div className={`w-20 h-20 rounded-[20px] overflow-hidden border-2 shrink-0 ${mysteryClaimedToday ? 'border-[#34A853]/50 bg-[#E3F6E8]' : 'border-[#F4C86A] bg-[#FFF8E3] ks-boost-glow'}`}>
              <img
                src={dailyBoostChestImg}
                alt="Daily Mystery Bonus Chest"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="min-w-0 text-left">
              <h3 className="text-base sm:text-lg font-extrabold text-[#263650]">
                Daily Mystery Bonus Chest
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-[#77859A] mt-0.5">
                {mysteryClaimedToday
                  ? mysteryBurstText
                    ? `Claimed ${mysteryBurstText} ${adsEnabled ? 'Watch a short clip for +50 more stars!' : 'Come back tomorrow!'}`
                    : adsEnabled
                    ? 'Free gift opened today! Watch a short clip for +50 bonus stars instantly.'
                    : 'Already opened today! Come back tomorrow for another surprise.'
                  : 'Open your free 20–50 star gift or watch a short clip for +50 bonus stars!'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
            <motion.button
              type="button"
              whileHover={mysteryClaimedToday ? undefined : { scale: 1.03, y: -1 }}
              whileTap={mysteryClaimedToday ? undefined : { scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleOpenMysteryChest}
              disabled={mysteryClaimedToday}
              className={`cartoon-btn-3d min-h-[50px] px-5 py-2.5 rounded-[16px] font-extrabold text-sm whitespace-nowrap flex items-center justify-center gap-2 ${
                mysteryClaimedToday
                  ? 'bg-[#E3F6E8] text-[#1B5E34] border border-[#34A853]/40 cursor-default'
                  : 'bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white border-b-[4px] border-b-[#2B64B0] cursor-pointer shadow-sm'
              }`}
            >
              {mysteryClaimedToday ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Opened Today</span>
                </>
              ) : (
                <>
                  <Gift className="w-4 h-4" />
                  <span>Open Free Surprise</span>
                </>
              )}
            </motion.button>

            {adsEnabled && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => openRewardedBonusModal(50, 0)}
                className="cartoon-btn-3d min-h-[50px] px-5 py-2.5 rounded-[16px] bg-gradient-to-b from-[#FFE5A5] to-[#F5C542] hover:from-[#FFECBA] hover:to-[#FBD05E] text-[#4A2E00] border border-[#EAB308] border-b-[4px] border-b-[#B45309] font-extrabold text-sm whitespace-nowrap flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Play className="w-4 h-4 fill-[#4A2E00] shrink-0" />
                <span>Earn +50 ★ Now</span>
              </motion.button>
            )}
          </div>
        </section>

        {/* SECTION 1C: Extra Opt-In Rewarded Star Chests Vault (COPPA-Safe Family Clips) */}
        {adsEnabled && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-[#182A48] tracking-tight flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
                  <span>Bonus Rewarded Star Chests</span>
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#526582]">
                  Optional short family-safe clips for extra golden stars and 2× boosters
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>100% Optional · COPPA Safe</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-stretch">
              {[
                {
                  id: 'quick',
                  title: 'Bronze Quick Chest',
                  rewardLabel: '+50 Stars',
                  sub: 'Instant star boost',
                  stars: 50,
                  boostMinutes: 0,
                  img: chestBronzeImg,
                  cardBg: 'from-[#FFF9EC] to-white border-amber-200',
                  btnBg: 'from-amber-300 to-amber-500 text-amber-950 border-amber-700',
                },
                {
                  id: 'mega',
                  title: 'Silver Boost Chest',
                  rewardLabel: '+75 Stars + 10m 2×',
                  sub: 'Double stars on every game',
                  stars: 75,
                  boostMinutes: 10,
                  img: chestSilverImg,
                  cardBg: 'from-[#F0F7FF] to-white border-sky-200',
                  btnBg: 'from-sky-400 to-blue-600 text-white border-blue-800',
                },
                {
                  id: 'jackpot',
                  title: 'Gold Super Chest',
                  rewardLabel: '+100 Stars + 15m 2×',
                  sub: 'Biggest bonus reward',
                  stars: 100,
                  boostMinutes: 15,
                  img: chestGoldImg,
                  cardBg: 'from-[#FFF8D8] to-white border-yellow-300',
                  btnBg: 'from-violet-500 to-indigo-600 text-white border-indigo-800',
                },
              ].map((vault) => (
                <motion.div
                  key={vault.id}
                  whileHover={{ y: -3, scale: 1.015 }}
                  transition={BOUNCY_TAP_SPRING}
                  className={`rounded-[24px] bg-gradient-to-b ${vault.cardBg} border-2 p-4 shadow-sm flex flex-col justify-between gap-3`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-xs shrink-0 bg-amber-50 flex items-center justify-center">
                      {vault.img ? (
                        <img
                          src={vault.img}
                          alt={vault.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl">🎁</span>
                      )}
                    </div>
                    <div className="min-w-0 text-left">
                      <h3 className="text-sm font-black text-[#182A48] leading-tight">
                        {vault.title}
                      </h3>
                      <div className="text-xs font-black text-amber-700 mt-0.5 tabular-nums">
                        {vault.rewardLabel}
                      </div>
                      <p className="text-[11px] font-semibold text-[#526582] truncate">
                        {vault.sub}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => openRewardedBonusModal(vault.stars, vault.boostMinutes)}
                    className={`cartoon-btn-3d min-h-[44px] w-full px-3 py-2 rounded-[14px] bg-gradient-to-b ${vault.btnBg} border-b-[3px] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                    <span>Open (+{vault.stars} ★)</span>
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 2: 3 Animated 3D Bonus Treasure Chests */}
        <section className="space-y-4 border-t border-slate-200/80 pt-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                3D Mystery Sticker Chests
              </h2>
              <p className="text-sm font-medium text-slate-600">
                Keep your streak alive to unlock Bronze, Silver, and Gold chests filled with surprise stickers.
              </p>
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-500 tabular-nums">
              {openedChestsToday.length}/{STREAK_BONUS_CHESTS.length} opened today
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {STREAK_BONUS_CHESTS.map((chest) => {
              const artwork = CHEST_ARTWORK[chest.tier];
              const isUnlocked = streakDays >= chest.requiredStreakDays;
              const isOpened = openedChestsToday.includes(chest.tier);
              const isRattling = rattlingTarget === chest.tier;
              const progressPct = Math.min(
                100,
                Math.round((streakDays / chest.requiredStreakDays) * 100)
              );

              return (
                <motion.div
                  key={chest.tier}
                  whileHover={isUnlocked && !isOpened ? { y: -5 } : undefined}
                  transition={BOUNCY_TAP_SPRING}
                  className={`ui-8d-card rounded-3xl ${artwork.frameClass} border ${
                    isOpened
                      ? 'border-emerald-200'
                      : isUnlocked
                      ? 'border-amber-300/90'
                      : 'border-slate-200'
                  } p-5 flex flex-col justify-between gap-4`}
                >
                  {/* 3D Chest Artwork Stage */}
                  <button
                    type="button"
                    onClick={(e) => handleOpenBonusChest(chest, e.currentTarget)}
                    className="w-full cursor-pointer group focus-visible:outline-2 focus-visible:outline-sky-500 rounded-2xl"
                    aria-label={`${chest.title}: ${
                      isOpened ? 'Opened today' : isUnlocked ? 'Tap to open' : `Unlocks at day ${chest.requiredStreakDays}`
                    }`}
                  >
                    <div
                      style={{ perspective: 800 }}
                      className={`relative aspect-square max-w-[200px] mx-auto rounded-2xl overflow-hidden bg-white shadow-[0_14px_26px_-10px_rgba(15,23,42,0.18)] border border-white ${
                        isRattling
                          ? 'chest-rattle-3d'
                          : isUnlocked && !isOpened
                          ? 'chest-float-3d'
                          : ''
                      } ${!isUnlocked ? 'grayscale-[35%] opacity-80' : ''}`}
                    >
                      {artwork.img ? (
                        <img
                          src={artwork.img}
                          alt={chest.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : null}
                      <div className="absolute inset-0 ui-8d-gloss pointer-events-none" />
                      {!isUnlocked && (
                        <div className="absolute inset-0 bg-slate-900/20 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center text-slate-700">
                            <Lock className="w-6 h-6" />
                          </div>
                        </div>
                      )}
                      {isOpened && (
                        <div className="absolute inset-0 bg-emerald-950/15 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white shadow-md flex items-center justify-center">
                            <Check className="w-6 h-6 stroke-[3]" />
                          </div>
                        </div>
                      )}
                    </div>
                  </button>

                  {/* Title & Clean Unboxed Metadata */}
                  <div className="text-center space-y-1.5">
                    <h3 className="text-lg font-black text-slate-900 leading-tight">
                      {chest.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600">
                      {chest.hinglishCue}
                    </p>
                    <p className={`text-xs font-bold tabular-nums ${artwork.accent}`}>
                      +{chest.rewardStars} Stars
                      <span className="mx-1.5 text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span>Surprise Sticker</span>
                    </p>
                  </div>

                  {/* Progress Track (only when locked) */}
                  {!isUnlocked && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 tabular-nums">
                        <span>Streak Progress</span>
                        <span>
                          {streakDays}/{chest.requiredStreakDays} days
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/90 border border-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Action Button (>= 44px touch target) */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={(e) => handleOpenBonusChest(chest, e.currentTarget)}
                    className={`min-h-[46px] w-full px-4 py-2.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors ${
                      isOpened
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : isUnlocked
                        ? 'bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950 border-b-3 border-amber-700 shadow-sm'
                        : 'bg-slate-200/90 hover:bg-slate-300/80 text-slate-700'
                    }`}
                  >
                    {isOpened ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Opened Today</span>
                      </>
                    ) : isUnlocked ? (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Open Chest</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Unlock at Day {chest.requiredStreakDays}</span>
                      </>
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </div>

          {lockedMessage && (
            <p className="text-center text-sm font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
              {lockedMessage}
            </p>
          )}
        </section>

        {/* SECTION 3: 7-Day Surprise Sticker Trail */}
        <section className="space-y-4 border-t border-slate-200/80 pt-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>7-Day Surprise Sticker Trail</span>
            </h2>
            <span className="text-xs sm:text-sm font-semibold text-slate-500 tabular-nums">
              Cycle Day {activeDisplayDay} of 7
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {DAILY_CALENDAR_REWARDS.map((item) => {
              const isPast =
                item.day < activeDisplayDay || (item.day === activeDisplayDay && claimedToday);
              const isCurrent = item.day === activeDisplayDay && !claimedToday;

              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={(e) => {
                    if (isCurrent) {
                      handleClaimToday(e.currentTarget);
                    } else {
                      sounds.playTap();
                      speakText(`Day ${item.day} reward: ${item.stars} stars and ${item.surprise}`);
                    }
                  }}
                  className={`min-h-[144px] p-3.5 rounded-2xl border flex flex-col items-center justify-between text-center transition-all cursor-pointer tabular-nums ${
                    isCurrent
                      ? 'bg-gradient-to-b from-amber-100 to-yellow-100 border-amber-400 shadow-md ring-2 ring-amber-300/70 -translate-y-0.5'
                      : isPast
                      ? 'bg-emerald-50/85 border-emerald-200 text-emerald-950'
                      : 'bg-white border-slate-200/90 hover:border-amber-300'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[11px] font-black">
                    <span className={isPast ? 'text-emerald-800' : isCurrent ? 'text-amber-900' : 'text-slate-500'}>
                      Day {item.day}
                    </span>
                    {isPast && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />}
                  </div>

                  <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-2xl my-1">
                    {item.emoji}
                  </div>

                  <div className="space-y-0.5 w-full">
                    <div className="text-xs font-black text-slate-900 flex items-center justify-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-600 shrink-0" />
                      <span>+{item.stars}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 leading-tight line-clamp-1">
                      {item.surprise}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: Monthly Login Streak Calendar & Milestone Bonuses */}
        <div className="border-t border-slate-200/80 pt-7">
          <DailyStreakCalendar progress={progress} onUpdateProgress={onUpdateProgress} />
        </div>

        {/* Optional Rewarded Bonus Chest + Store Navigation */}
        <section className={`grid grid-cols-1 gap-4 ${adsEnabled ? 'md:grid-cols-2' : ''}`}>
          {adsEnabled && (
            <div className="relative overflow-hidden bg-gradient-to-br from-[#FFFBEB] via-white to-[#FEF3C7] rounded-3xl p-4 sm:p-5 border-2 border-amber-300 shadow-[0_14px_28px_-14px_rgba(217,119,6,0.35)] flex flex-col sm:flex-row items-center justify-between gap-3.5">
              <div className="flex items-center gap-3.5 min-w-0 w-full sm:w-auto">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-amber-300 bg-amber-100 shrink-0 shadow-xs">
                  <img
                    src={dailyBoostChestImg}
                    alt="Golden Bonus Treasure Chest"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 ui-8d-gloss pointer-events-none opacity-60" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3 shrink-0" />
                    <span>COPPA Safe Clip</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-amber-950 leading-tight mt-1">
                    Golden Bonus Chest
                  </h3>
                  <p className="text-xs text-amber-800/90 font-bold mt-0.5">
                    {boostRemainingSec > 0 ? (
                      <span className="inline-flex items-center gap-1 text-violet-700 tabular-nums">
                        <Zap className="w-3.5 h-3.5 fill-violet-500 text-violet-600 shrink-0" />
                        2× Active · {formatBoostTimer(boostRemainingSec)}
                      </span>
                    ) : (
                      'Short 5s clip for +50 ★ & 10m 2× Stars'
                    )}
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => openRewardedBonusModal(50, 10)}
                className="cartoon-btn-3d min-h-[46px] w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-amber-950 font-black text-xs sm:text-sm shrink-0 border border-amber-300 border-b-[3px] border-b-amber-700 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs"
              >
                <Play className="w-4 h-4 fill-amber-950 shrink-0" />
                <span>{boostRemainingSec > 0 ? 'Extend 2×' : 'Watch +50 ★'}</span>
              </motion.button>
            </div>
          )}

          {onNavigateToStore && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onNavigateToStore();
              }}
              className="min-h-[84px] w-full rounded-3xl bg-white hover:bg-amber-50 border-2 border-amber-200/90 shadow-sm p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer text-left transition-colors"
            >
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  Open Sticker Store
                </h3>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  Spend your golden stars on new themed sticker packs
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
                <ChevronRight className="w-5 h-5" />
              </span>
            </button>
          )}
        </section>

        <AdMobBanner className="shrink-0" />
      </div>
    </div>
  );
};
