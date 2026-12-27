import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Trash2, Download, Edit3, CalendarCheck, Check, ChevronLeft, ChevronRight, Award, Printer, Play, Zap, ShieldCheck } from 'lucide-react';
import { UserProgress, SavedArtwork, PlacedSticker } from '../types';
import {
  AVAILABLE_STICKERS,
  addPlayerStars,
  getSavedArtworks,
  deleteSavedArtwork,
  claimDailyCheckInReward,
  DAILY_STREAK_REWARDS,
  DEFAULT_ACHIEVEMENTS,
  STREAK_GOLD_MEDALS,
  collectStreakGoldMedal,
  StreakGoldMedal,
  getCurrentDailyStreakSlot,
} from '../services/storage';
import { adMobService } from '../services/adMobService';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { DailyStreakCalendar } from '../components/DailyStreakCalendar';
import { PetBuddyRoom } from '../components/PetBuddyRoom';
import { AdMobBanner } from '../components/AdMobBanner';
import { NativeAdCard } from '../components/NativeAdCard';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { StarCertificateModal } from '../components/StarCertificateModal';
import certificateTrophyHero from '../assets/images/certificate_trophy_hero_1797766650356.jpg';
import rewardsHeroPromax from '../assets/images/rewards_hero_promax_1797763056974.jpg';
import dailyBoostChestImg from '../assets/images/daily_boost_chest_promax_1797762060319.jpg';

interface RewardsScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
  onReEditArtwork: (art: SavedArtwork) => void;
  initialTab?: 'streak' | 'gallery' | 'stickers' | 'badges' | 'pet';
}

const GoldMedalMedallion: React.FC<{
  medal: StreakGoldMedal;
  unlocked: boolean;
  collected: boolean;
}> = ({ medal, unlocked, collected }) => {
  const uid = medal.id;
  return (
    <svg viewBox="0 0 88 96" className="w-16 h-[70px] drop-shadow-sm select-none shrink-0">
      <defs>
        <linearGradient id={`goldRim_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={unlocked ? '#FFFBEB' : '#E2E8F0'} />
          <stop offset="45%" stopColor={unlocked ? '#FBBF24' : '#CBD5E1'} />
          <stop offset="100%" stopColor={unlocked ? '#B45309' : '#94A3B8'} />
        </linearGradient>
        <radialGradient id={`goldFace_${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={unlocked ? '#FEF08A' : '#F1F5F9'} />
          <stop offset="65%" stopColor={unlocked ? '#F59E0B' : '#CBD5E1'} />
          <stop offset="100%" stopColor={unlocked ? '#92400E' : '#94A3B8'} />
        </radialGradient>
      </defs>

      {/* Ribbon Tails */}
      <polygon
        points="24,0 40,0 44,32 30,32"
        fill={unlocked ? medal.ribbonColor : '#94A3B8'}
        opacity={unlocked ? 0.95 : 0.6}
      />
      <polygon
        points="48,0 64,0 58,32 44,32"
        fill={unlocked ? medal.ribbonColor : '#64748B'}
        opacity={unlocked ? 0.85 : 0.55}
      />
      {/* Ribbon Gold Clasp */}
      <rect
        x="34"
        y="24"
        width="20"
        height="7"
        rx="3.5"
        fill={unlocked ? '#FDE047' : '#CBD5E1'}
        stroke={unlocked ? '#B45309' : '#64748B'}
        strokeWidth="1.5"
      />

      {/* Outer Medal Rim */}
      <circle
        cx="44"
        cy="60"
        r="29"
        fill={`url(#goldRim_${uid})`}
        stroke={collected ? '#059669' : unlocked ? '#92400E' : '#64748B'}
        strokeWidth="2.5"
      />
      {/* Inner Embossed Face */}
      <circle
        cx="44"
        cy="60"
        r="23"
        fill={`url(#goldFace_${uid})`}
        stroke={unlocked ? '#FEF9C3' : '#E2E8F0'}
        strokeWidth="1.5"
        strokeDasharray={unlocked ? undefined : '3 3'}
      />

      {/* Center Emblem */}
      <text
        x="44"
        y="62"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="22"
        opacity={unlocked ? 1 : 0.5}
      >
        {unlocked ? medal.emblem : '🔒'}
      </text>

      {/* Sparkle glint on collected medals */}
      {collected && (
        <circle cx="63" cy="40" r="6" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
      )}
    </svg>
  );
};

export const RewardsScreen: React.FC<RewardsScreenProps> = ({
  progress,
  onUpdateProgress,
  onReEditArtwork,
  initialTab = 'streak',
}) => {
  const [activeTab, setActiveTab] = useState<'streak' | 'gallery' | 'stickers' | 'badges' | 'pet'>(initialTab);
  const [achievementFilter, setAchievementFilter] = useState<'all' | 'unlocked' | 'in_progress'>('all');
  const [moduleFilter, setModuleFilter] = useState<'all' | 'abc' | 'math' | 'puzzles' | 'coloring' | 'explorer'>('all');
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [isBonusChestOpen, setIsBonusChestOpen] = useState(false);
  const [bonusChestConfig, setBonusChestConfig] = useState({
    rewardTitle: '50 Bonus Stars + 10m 2× Stars',
    rewardStars: 50,
    boostMinutes: 10,
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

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

  const handleRewardedChestClaim = (bonusStars: number) => {
    const updated = addPlayerStars(bonusStars, { skipMultiplier: true });
    onUpdateProgress(updated);
    sounds.playFanfare();
    sounds.playCartoonChime();
    confetti({
      particleCount: 80,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#FBBF24', '#F59E0B', '#34D399', '#38BDF8', '#A855F7'],
    });
    triggerStarFlight({ amount: bonusStars, label: '+50 Bonus!' });
    speakText(`Yay! You opened the golden bonus chest and won ${bonusStars} stars plus 10 minutes of double stars!`);
  };
  const [artworks, setArtworks] = useState<SavedArtwork[]>(() => getSavedArtworks());
  const [justClaimedBonus, setJustClaimedBonus] = useState<{ stars: number; streak: number } | null>(null);

  const [selectedArtIdx, setSelectedArtIdx] = useState<number>(0);
  const [failedArtIds, setFailedArtIds] = useState<Record<string, boolean>>({});

  // Sticker Book State
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string>('star_gold');
  const [stickerBursts, setStickerBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [peelingNowId, setPeelingNowId] = useState<string | null>(null);

  const activeStreakDays = Math.max(
    progress.dailyCheckIn?.streakDays || 0,
    progress.dailyStreak || 0
  );

  const handleCollectGoldMedal = (
    medal: StreakGoldMedal,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const isUnlocked = activeStreakDays >= medal.requiredDays;
    const isCollected = (progress.earnedBadges || []).some((b) => b.id === medal.id);

    if (!isUnlocked) {
      sounds.playBouncyMenuTap();
      const remaining = medal.requiredDays - activeStreakDays;
      speakText(
        `Keep playing for ${remaining} more ${remaining === 1 ? 'day' : 'days'} to unlock the ${medal.title}!`
      );
      return;
    }

    if (isCollected) {
      sounds.playCartoonChime();
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
      speakText(`${medal.title} already collected! Super job!`);
      return;
    }

    const res = collectStreakGoldMedal(medal.id);
    if (res.collected) {
      onUpdateProgress(res.progress);
      sounds.playMissionCompleteCheer();
      sounds.playCartoonChime();
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { x: 0.35, y: 0.6 },
        colors: ['#FBBF24', '#F59E0B', '#F43F5E', '#10B981', '#6366F1'],
      });
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { x: 0.65, y: 0.6 },
        colors: ['#FDE047', '#38BDF8', '#A855F7', '#34D399', '#FB7185'],
      });
      triggerStarFlight({
        amount: medal.rewardStars,
        sourceElement: e.currentTarget,
        label: 'Gold Medal!',
      });
      triggerCelebration({
        title: `${medal.title} Collected!`,
        subtitle: `Amazing ${medal.subtitle}! Plus ${medal.rewardStars} bonus stars!`,
        icon: medal.emblem,
        stars: medal.rewardStars,
      });
      speakText(
        `Hooray! You collected the ${medal.title} and earned ${medal.rewardStars} bonus stars!`
      );
    }
  };

  const renderStreakMedalShelf = () => {
    const collectedCount = STREAK_GOLD_MEDALS.filter((m) =>
      (progress.earnedBadges || []).some((b) => b.id === m.id)
    ).length;

    return (
      <section className="bg-gradient-to-b from-amber-50 via-white to-amber-50/70 rounded-3xl p-4 border-2 border-amber-300 shadow-md space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-amber-950 leading-tight">
              Streak Gold Medal Shelf
            </h3>
            <p className="text-[11px] font-semibold text-amber-800/85">
              Build daily streaks to collect shiny gold medals ·{' '}
              <span className="tabular-nums font-black text-amber-950">
                {collectedCount}/{STREAK_GOLD_MEDALS.length} Medals
              </span>
            </p>
          </div>
          <span className="text-xs font-black text-amber-900 tabular-nums shrink-0">
            🔥 {activeStreakDays}d Streak
          </span>
        </div>

        {/* Display Shelf Row 1 & 2 */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {STREAK_GOLD_MEDALS.map((medal) => {
              const isUnlocked = activeStreakDays >= medal.requiredDays;
              const isCollected = (progress.earnedBadges || []).some((b) => b.id === medal.id);
              const progressText = `${Math.min(activeStreakDays, medal.requiredDays)}/${medal.requiredDays}d`;

              return (
                <button
                  key={medal.id}
                  type="button"
                  onClick={(e) => handleCollectGoldMedal(medal, e)}
                  className={`rounded-2xl p-2.5 border-2 flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                    isCollected
                      ? 'bg-gradient-to-b from-amber-100 via-yellow-50 to-amber-100 border-amber-400 shadow-sm'
                      : isUnlocked
                      ? 'bg-gradient-to-b from-yellow-100 via-amber-50 to-orange-100 border-amber-500 ring-2 ring-amber-300 shadow-md hover:scale-[1.02]'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <GoldMedalMedallion
                    medal={medal}
                    unlocked={isUnlocked}
                    collected={isCollected}
                  />

                  <div className="w-full space-y-0.5">
                    <div className="text-xs font-black text-slate-800 leading-tight line-clamp-1">
                      {medal.title}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 tabular-nums">
                      {medal.requiredDays}-Day Goal · {progressText}
                    </div>
                  </div>

                  <span
                    className={`w-full py-1.5 px-2 rounded-xl text-[11px] font-black transition-colors ${
                      isCollected
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : isUnlocked
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isCollected
                      ? 'Collected ✓'
                      : isUnlocked
                      ? `Collect +${medal.rewardStars} ⭐`
                      : `Reward +${medal.rewardStars} ⭐`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Warm Gilded Trophy Shelf Ledge */}
          <div className="h-3 w-full rounded-b-xl bg-gradient-to-b from-amber-600 via-amber-700 to-amber-900 border-t-2 border-amber-300 shadow-md" />
        </div>
      </section>
    );
  };

  const handleClaimDailyCheckIn = () => {
    sounds.playMissionCompleteCheer();
    sounds.playCartoonChime();
    const result = claimDailyCheckInReward();
    onUpdateProgress(result.progress);
    setJustClaimedBonus({ stars: result.rewardStars, streak: result.streak });
    if (result.rewardStars > 0) {
      triggerStarFlight({ amount: result.rewardStars, label: 'Streak!' });
    }

    confetti({
      particleCount: 100,
      spread: 85,
      origin: { y: 0.62 },
      colors: ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#FCD34D'],
    });

    triggerCelebration({
      title: `Day ${result.streak} Streak Bonus!`,
      subtitle: `Awesome! You earned ${result.rewardStars} daily streak stars!`,
      icon: '🔥',
      stars: result.rewardStars,
    });

    speakText(`Congratulations! You earned ${result.rewardStars} daily streak stars!`);
  };

  const handlePlaceStickerOnCanvas = (e: React.MouseEvent<HTMLDivElement>) => {
    sounds.playStarPopBurst(1.15);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));

    const newPlaced: PlacedSticker = {
      id: 'stk_' + Date.now(),
      stickerId: selectedStickerId,
      x,
      y,
      scale: 1,
      rotation: Math.floor(Math.random() * 28 - 14),
    };
    setPlacedStickers((prev) => [...prev, newPlaced]);

    const burstId = Date.now() + Math.floor(Math.random() * 1000);
    setStickerBursts((prev) => [...prev, { id: burstId, x, y }]);
    window.setTimeout(() => {
      setStickerBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 700);
  };

  const handleDeleteArt = (id: string) => {
    sounds.playBoing();
    const updated = deleteSavedArtwork(id);
    setArtworks(updated);
  };

  return (
    <div className="flex-1 w-full bg-transparent text-[#263650] p-3.5 sm:p-6 flex flex-col gap-4 overflow-y-auto select-none">
      <div className="max-w-6xl w-full mx-auto flex flex-col gap-4 flex-1">
        {/* 3D Cartoon Hero Banner */}
        <GameHeroBanner
          compact
          imageSrc={rewardsHeroPromax}
          imageAlt="3D golden treasure island with trophies, medals, and sparkling stars"
          kicker="TROPHIES & PET WORLD"
          title="Rewards, Medals & Pet Buddy"
          subtitle="Build daily streaks, care for your pet, and print golden star certificates!"
          voiceGuide="Welcome to your rewards room! Visit your pet buddy, collect gold medals, and print your own star certificate!"
          borderClassName="border-amber-200"
          bgClassName="bg-gradient-to-br from-amber-100 to-yellow-100"
        />

        {/* Clean Centered Mode Switcher (Stars live cleanly in AppHeader) */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          <div
            role="tablist"
            aria-label="Rewards Sections"
            className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full bg-white/95 p-2 rounded-3xl border-2 border-amber-200 shadow-xs"
          >
            {[
              { id: 'pet', emoji: '🐾', label: 'Pet Buddy', sub: 'Feed & Play' },
              { id: 'streak', emoji: '📅', label: 'Streak', sub: 'Daily Gifts' },
              { id: 'gallery', emoji: '🎨', label: 'Gallery', sub: `${artworks.length} Saved` },
              { id: 'stickers', emoji: '⭐', label: 'Stickers', sub: 'Scene Maker' },
              { id: 'badges', emoji: '🏆', label: 'Trophies', sub: 'Gold Medals' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    sounds.playBouncyMenuTap();
                    setActiveTab(tab.id as typeof activeTab);
                  }}
                  className={`ui-option-tile min-h-[56px] px-2 py-1.5 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                    tab.id === 'badges' ? 'col-span-2 sm:col-span-1' : ''
                  } ${
                    active
                      ? 'ui-option-tile-active bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-amber-700 shadow-sm'
                      : 'bg-amber-50/70 hover:bg-amber-100 text-slate-800 border-amber-200/80'
                  }`}
                >
                  <span className="ui-option-icon text-lg leading-none" aria-hidden="true">{tab.emoji}</span>
                  <span className="text-xs font-black leading-tight whitespace-nowrap">{tab.label}</span>
                  <span className={`text-[10px] font-bold leading-none tabular-nums ${active ? 'text-amber-900' : 'text-slate-500'}`}>
                    {tab.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Printable Star Certificate Banner Card */}
        <div className="rounded-[26px] bg-white border-2 border-[#F4C86A] shadow-[0_10px_24px_-12px_rgba(217,119,6,0.22)] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0 w-full sm:w-auto">
            <div className="w-20 h-16 rounded-[16px] overflow-hidden border border-[#F4C86A] shrink-0 bg-[#FFF8E3]">
              <img
                src={certificateTrophyHero}
                alt="Golden Star Trophy Award Certificate"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold text-[#B45309] flex items-center gap-1">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Official Kid Award</span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-[#263650] truncate">
                Printable Star Certificates
              </h3>
              <p className="text-xs font-semibold text-[#77859A] truncate">
                Download or print personalized awards with your child&apos;s name &amp; stars
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              setIsCertificateOpen(true);
            }}
            className="cartoon-btn-3d min-h-[46px] w-full sm:w-auto px-5 py-2.5 rounded-[16px] bg-gradient-to-b from-[#FFE5A5] to-[#F5C542] hover:from-[#FFECBA] hover:to-[#FBD05E] text-[#4A2E00] border border-[#EAB308] border-b-[3px] border-b-[#B45309] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>Create Award</span>
          </button>
        </div>

        {/* TAB 0: PET BUDDY CARE & DRESS-UP */}
        {activeTab === 'pet' && (
          <PetBuddyRoom
            progress={progress}
            onUpdateProgress={onUpdateProgress}
          />
        )}

        {/* TAB 1: DAILY CHECK-IN STREAK & GOLD MEDAL SHELF (2-Column Desktop Split) */}
        {activeTab === 'streak' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {(() => {
              const slot = getCurrentDailyStreakSlot(progress);
              return (
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-amber-300 shadow-md text-center space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-left">
                        <CalendarCheck className="w-6 h-6 text-amber-500 shrink-0" />
                        <div>
                          <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                            Daily Check-In Streak
                          </h3>
                          <p className="text-xs font-semibold text-slate-500">
                            7 days complete karke Grand Trophy pao!
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-black text-orange-600 tabular-nums shrink-0">
                        🔥 {slot.streakCount}d
                      </span>
                    </div>

                    {/* 7-Day Streak Chain */}
                    <div className="grid grid-cols-7 gap-1.5 py-1">
                      {DAILY_STREAK_REWARDS.map((item) => {
                        const isPassed = item.day < slot.cycleDay;
                        const isCurrent = item.day === slot.cycleDay;
                        const isClaimed = isCurrent && slot.claimedToday;

                        return (
                          <div
                            key={item.day}
                            className={`p-2 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all ${
                              isClaimed || isPassed
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                                : isCurrent
                                ? 'bg-amber-100 border-amber-500 text-amber-950 scale-105 shadow-md ring-2 ring-amber-300'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            <span className="text-[10px] font-black">D{item.day}</span>
                            <span className="text-lg my-0.5">
                              {isClaimed || isPassed ? '✓' : item.day === 7 ? '👑' : '⭐'}
                            </span>
                            <span className="text-[10px] font-black tabular-nums">+{item.stars}</span>
                          </div>
                        );
                      })}
                    </div>

                    {!progress.dailyCheckIn?.claimedToday ? (
                      <button
                        type="button"
                        onClick={handleClaimDailyCheckIn}
                        className="cartoon-btn-3d w-full min-h-[48px] py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:from-amber-500 hover:to-yellow-600 text-amber-950 font-black text-sm sm:text-base shadow-[0_6px_0_#b45309,0_10px_15px_rgba(0,0,0,0.15)] border-2 border-amber-300 cursor-pointer"
                      >
                        🎁 Claim Today&apos;s Streak Stars!
                      </button>
                    ) : (
                      <div className="bg-emerald-100 text-emerald-800 py-3 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 border border-emerald-300">
                        <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span>Aaj ke stars mil gaye! Kal fir aana!</span>
                      </div>
                    )}

                    {justClaimedBonus && (
                      <div className="bg-amber-100 text-amber-900 p-2.5 rounded-2xl font-black text-xs border border-amber-300">
                        🎉 Wah! +{justClaimedBonus.stars} Stars mile! Streak: Day {justClaimedBonus.streak}
                      </div>
                    )}
                  </div>

                  {adsEnabled && (
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFBEB] via-white to-[#FEF3C7] border-2 border-amber-300 shadow-[0_14px_28px_-14px_rgba(217,119,6,0.35)] p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-amber-300 bg-amber-100 shrink-0 shadow-sm">
                          <img
                            src={dailyBoostChestImg}
                            alt="Golden Bonus Treasure Chest"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-center"
                          />
                          <div className="absolute inset-0 ui-8d-gloss pointer-events-none opacity-60" />
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                          <div className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <ShieldCheck className="w-3 h-3 shrink-0" />
                            <span>COPPA Safe Clip</span>
                          </div>
                          <h4 className="text-sm sm:text-base font-black text-amber-950 leading-tight mt-1">
                            Golden Bonus Chest
                          </h4>
                          <p className="text-[11px] sm:text-xs font-bold text-amber-800/90 mt-0.5">
                            {boostRemainingSec > 0 ? (
                              <span className="inline-flex items-center gap-1 text-violet-700 tabular-nums">
                                <Zap className="w-3.5 h-3.5 fill-violet-500 text-violet-600 shrink-0" />
                                2× Stars Active · {formatBoostTimer(boostRemainingSec)}
                              </span>
                            ) : (
                              'Short 5s clip for +50 ★ & 10m 2× Stars!'
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            sounds.playPop();
                            setBonusChestConfig({
                              rewardTitle: '50 Bonus Stars + 10m 2× Stars',
                              rewardStars: 50,
                              boostMinutes: 10,
                            });
                            setIsBonusChestOpen(true);
                          }}
                          className="cartoon-btn-3d w-full min-h-[44px] px-3 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-black text-xs border-b-[3px] border-b-amber-700 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-amber-950 shrink-0" />
                          <span>+50 ★ &amp; 10m 2×</span>
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            sounds.playPop();
                            setBonusChestConfig({
                              rewardTitle: '100 Super Stars + 15m 2× Stars',
                              rewardStars: 100,
                              boostMinutes: 15,
                            });
                            setIsBonusChestOpen(true);
                          }}
                          className="cartoon-btn-3d w-full min-h-[44px] px-3 py-2 rounded-2xl bg-gradient-to-b from-violet-500 to-indigo-600 text-white font-black text-xs border-b-[3px] border-b-indigo-800 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Zap className="w-3.5 h-3.5 fill-yellow-300 text-yellow-200 shrink-0" />
                          <span>+100 ★ &amp; 15m 2×</span>
                        </motion.button>
                      </div>
                    </div>
                  )}

                  <DailyStreakCalendar progress={progress} onUpdateProgress={onUpdateProgress} />
                </div>
              );
            })()}

            <div className="lg:col-span-7">
              {renderStreakMedalShelf()}
            </div>
          </div>
        )}

      {/* TAB 2: ARTWORK GALLERY WITH RE-EDITING */}
      {activeTab === 'gallery' && (
        <div className="flex-1 w-full flex flex-col">
          {artworks.length === 0 ? (
            <div className="flex-1 bg-white rounded-3xl p-8 border-2 border-amber-300 shadow-md flex flex-col items-center justify-center text-center min-h-[280px]">
              <span className="text-5xl mb-2">🎨</span>
              <h3 className="text-lg font-black text-slate-900">Abhi Koi Painting Nahi Hai</h3>
              <p className="text-sm text-slate-500 max-w-sm mt-1">
                Coloring Studio me jaake rang bharo aur &quot;Save&quot; dabao — aapki paintings yahan dikhengi!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {/* Dedicated Previous & Next Artwork Navigation Bar */}
              <div className="flex items-center justify-between px-3 py-2 bg-white rounded-2xl border-2 border-amber-300 shadow-xs">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSelectedArtIdx((prev) => (prev > 0 ? prev - 1 : artworks.length - 1));
                  }}
                  className="cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-black border border-amber-300 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev Art</span>
                </button>

                <span className="text-xs font-black text-amber-950 tabular-nums">
                  Artwork #{selectedArtIdx + 1} of {artworks.length}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSelectedArtIdx((prev) => (prev + 1) % artworks.length);
                  }}
                  className="cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black border border-amber-500 cursor-pointer"
                >
                  <span>Next Art</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 p-1">
              {artworks.map((art, idx) => (
                <div
                  key={art.id}
                  className="bg-white rounded-3xl p-2.5 border-2 border-amber-300 shadow-md flex flex-col justify-between transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-98 animate-pop-in cursor-pointer"
                  style={{ animationDelay: `${idx * 0.08}s` }}
                >
                  {art.dataUrl && !failedArtIds[art.id] ? (
                    <img
                      src={art.dataUrl}
                      alt={art.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedArtIds((prev) => ({ ...prev, [art.id]: true }))}
                      className="w-full aspect-square object-contain rounded-2xl bg-slate-50 border border-slate-100 mb-2 shadow-inner hover:scale-102 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full aspect-square rounded-2xl bg-amber-50 border border-amber-200 mb-2 flex items-center justify-center text-4xl">
                      🎨
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs font-black text-slate-800 px-1 mb-1">
                    <span className="truncate">{art.title}</span>
                  </div>

                  {/* Actions: Re-Edit, Download, Delete */}
                  <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        sounds.playTap();
                        onReEditArtwork(art);
                      }}
                      className="cartoon-btn-3d flex items-center gap-1 bg-sky-500 hover:bg-sky-600 text-white px-2 py-1 rounded-xl text-[10px] font-black cursor-pointer shadow-xs"
                      title="Continue Coloring / Re-Edit"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Re-Edit</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <a
                        href={art.dataUrl}
                        download={`${art.title}-colored.png`}
                        className="p-1 text-slate-600 hover:text-slate-900"
                        title="Download PNG"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => handleDeleteArt(art.id)}
                        className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STICKER PLAYGROUND (2-Column Split on Desktop) */}
      {activeTab === 'stickers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start w-full">
          <div className="lg:col-span-7 flex justify-center">
            <div
              onClick={handlePlaceStickerOnCanvas}
              className="relative w-full aspect-[4/3] max-w-[540px] bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 rounded-3xl border-4 border-amber-300 shadow-lg overflow-hidden cursor-pointer"
            >
            <div className="absolute top-4 left-6 text-2xl opacity-60">☁️</div>
            <div className="absolute top-8 right-8 text-2xl opacity-60">☀️</div>
            <div className="absolute bottom-2 left-4 text-3xl opacity-80">🌳</div>
            <div className="absolute bottom-2 right-6 text-3xl opacity-80">🏡</div>
            <div className="absolute bottom-0 inset-x-0 h-6 bg-emerald-400/50 rounded-t-full" />

            {placedStickers.map((stk) => {
              const info = AVAILABLE_STICKERS.find((s) => s.id === stk.stickerId);
              return (
                <motion.div
                  key={stk.id}
                  initial={{ scale: 1.75, y: -26, rotate: -18, skewX: 10, opacity: 0.75 }}
                  animate={{ scale: 1, y: 0, rotate: stk.rotation, skewX: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 16 }}
                  style={{
                    left: `${stk.x}%`,
                    top: `${stk.y}%`,
                    translateX: '-50%',
                    translateY: '-50%',
                  }}
                  className="absolute text-4xl sm:text-5xl drop-shadow-md pointer-events-none select-none"
                >
                  {info?.emoji || '⭐'}
                </motion.div>
              );
            })}

            {/* Particle Bursts on Sticker Peel & Stick */}
            {stickerBursts.map((burst) => {
              const colors = ['#FACC15', '#EC4899', '#38BDF8', '#10B981', '#A855F7'];
              return (
                <div
                  key={burst.id}
                  style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
                >
                  {Array.from({ length: 8 }, (_, idx) => {
                    const rad = (idx / 8) * Math.PI * 2;
                    return (
                      <motion.span
                        key={idx}
                        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                        animate={{
                          x: Math.cos(rad) * 34,
                          y: Math.sin(rad) * 34,
                          scale: 0,
                          opacity: 0,
                        }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                        style={{ backgroundColor: colors[idx % colors.length] }}
                        className="absolute w-2.5 h-2.5 rounded-full border border-white"
                      />
                    );
                  })}
                </div>
              );
            })}

            <div className="absolute top-3 inset-x-0 text-center pointer-events-none">
              <span className="text-[11px] font-black bg-white/85 text-slate-700 px-3 py-1 rounded-full shadow-xs">
                {peelingNowId ? '✨ Peeled! Tap scene to stick!' : 'Sticker chuno aur scene par tap karke lagao!'}
              </span>
            </div>
          </div>
          </div>

          <div className="lg:col-span-5 w-full bg-white p-4 rounded-3xl border-2 border-amber-300 shadow-md">
            <div className="flex items-center justify-between text-xs font-black text-slate-800 mb-3">
              <span>Peel a sticker to stamp:</span>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setPlacedStickers([]);
                }}
                className="text-xs text-rose-600 font-bold hover:underline cursor-pointer"
              >
                Clear Scene
              </button>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {AVAILABLE_STICKERS.map((stk) => {
                const isSelected = selectedStickerId === stk.id;
                const isPeeling = peelingNowId === stk.id;
                return (
                  <motion.button
                    key={stk.id}
                    type="button"
                    whileTap={{ scale: 1.22, rotate: -10, y: -4 }}
                    onClick={() => {
                      sounds.playBloop();
                      setSelectedStickerId(stk.id);
                      setPeelingNowId(stk.id);
                      window.setTimeout(() => {
                        setPeelingNowId((cur) => (cur === stk.id ? null : cur));
                      }, 1200);
                    }}
                    className={`h-12 rounded-2xl border-2 flex items-center justify-center text-2xl transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-300 border-amber-600 scale-105 shadow-md ring-2 ring-amber-400'
                        : 'bg-slate-50 border-slate-200 hover:scale-105'
                    } ${isPeeling ? '-translate-y-1 rotate-[-8deg]' : ''}`}
                  >
                    {stk.emoji}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: STICKER BADGE TROPHY ROOM */}
      {activeTab === 'badges' && (
        <div className="flex-1 w-full flex flex-col bg-gradient-to-b from-amber-50 via-white to-yellow-50 rounded-3xl p-4 sm:p-5 border-2 border-amber-300 shadow-md space-y-4">
          {/* Shiny Trophy Showcase Hero */}
          <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 rounded-2xl p-3.5 text-amber-950 shadow-sm flex items-center justify-between gap-2 border-2 border-amber-200 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-white/80 border-2 border-amber-200 flex items-center justify-center text-2xl shadow-xs">
                🏆
              </div>
              <div>
                <h3 className="text-sm font-black leading-tight flex items-center gap-1">
                  <span>Sticker Badge Trophy Room</span>
                </h3>
                <p className="text-[10px] font-extrabold text-amber-900">
                  Tap any shiny badge to hear &amp; celebrate your progress!
                </p>
              </div>
            </div>
            <span className="text-xs font-black bg-white/90 text-amber-950 px-2.5 py-1 rounded-full border border-amber-300 shrink-0">
              {progress.achievements?.filter((a) => a.isUnlocked).length || 1} / {progress.achievements?.length || 12}
            </span>
          </div>

          {/* Learning Module Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 shrink-0 no-scrollbar">
            {[
              { id: 'all', label: '✨ All Modules' },
              { id: 'abc', label: '🔤 ABC' },
              { id: 'math', label: '🔢 Math' },
              { id: 'puzzles', label: '🧩 Puzzles' },
              { id: 'coloring', label: '🎨 Coloring' },
              { id: 'explorer', label: '🌟 Explorer' },
            ].map((mod) => (
              <button
                key={mod.id}
                onClick={() => {
                  sounds.playBouncyMenuTap();
                  setModuleFilter(mod.id as typeof moduleFilter);
                }}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 cursor-pointer transition-all border ${
                  moduleFilter === mod.id
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-white text-amber-950 border-amber-200 hover:bg-amber-50'
                }`}
              >
                {mod.label}
              </button>
            ))}
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 shrink-0">
            {['all', 'unlocked', 'in_progress'].map((filterKey) => (
              <button
                key={filterKey}
                onClick={() => {
                  sounds.playBouncyMenuTap();
                  setAchievementFilter(filterKey as 'all' | 'unlocked' | 'in_progress');
                }}
                className={`px-3 py-1 rounded-xl text-[10px] font-black cursor-pointer transition-all ${
                  achievementFilter === filterKey
                    ? 'bg-slate-800 text-amber-300 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filterKey === 'all' ? 'All Badges' : filterKey === 'unlocked' ? 'Earned ✓' : 'In Progress ⏳'}
              </button>
            ))}
          </div>

          {/* Metallic Trophy Pedestal Grid + Streak Gold Medals */}
          <div className="space-y-4">
            {renderStreakMedalShelf()}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 content-start">
            {(progress.achievements || DEFAULT_ACHIEVEMENTS)
              .filter((a) => {
                if (achievementFilter === 'unlocked' && !a.isUnlocked) return false;
                if (achievementFilter === 'in_progress' && a.isUnlocked) return false;
                if (moduleFilter === 'abc') {
                  return a.category === 'abc' || (a.category === 'learning' && a.id.includes('abc'));
                }
                if (moduleFilter === 'math') {
                  return a.category === 'math' || a.id === 'number_wizard' || a.id === 'color_shape_prodigy';
                }
                if (moduleFilter === 'puzzles') {
                  return a.category === 'puzzles' || a.category === 'games';
                }
                if (moduleFilter === 'explorer') {
                  return a.category === 'music' || a.category === 'explorer' || a.category === 'general';
                }
                if (moduleFilter !== 'all' && a.category !== moduleFilter) return false;
                return true;
              })
              .map((item) => {
                const pct = Math.min(100, Math.round((item.currentProgress / item.targetRequirement) * 100));

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (item.isUnlocked) {
                        sounds.playCartoonChime();
                        sounds.playFanfare();
                        confetti({ particleCount: 50, spread: 65, origin: { y: 0.65 } });
                        triggerCelebration({
                          title: item.title,
                          subtitle: item.description,
                          icon: item.emoji,
                          stars: item.rewardStars,
                        });
                        speakText(`Shiny Trophy Badge: ${item.title}! ${item.description}`);
                      } else {
                        sounds.playBouncyMenuTap();
                        speakText(`${item.title}: ${item.description}. Progress: ${item.currentProgress} of ${item.targetRequirement}.`);
                      }
                    }}
                    className={`p-3 rounded-3xl border-2 flex flex-col items-center text-center justify-between gap-2 transition-all cursor-pointer hover:scale-[1.03] relative overflow-hidden ${
                      item.isUnlocked
                        ? 'bg-gradient-to-b from-amber-100 via-yellow-50 to-amber-200/80 border-amber-400 shadow-md'
                        : 'bg-slate-50 border-slate-200 opacity-90'
                    }`}
                  >
                    {item.isUnlocked && (
                      <span className="absolute top-1.5 right-2 text-[9px] font-black bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full border border-amber-500">
                        ✨ EARNED
                      </span>
                    )}

                    {/* Metallic Pedestal Circle */}
                    <div
                      className={`mt-2 w-14 h-14 rounded-full flex items-center justify-center text-3xl border-3 shadow-inner ${
                        item.isUnlocked
                          ? 'bg-gradient-to-br from-yellow-200 via-amber-300 to-yellow-500 border-white ring-2 ring-amber-400'
                          : 'bg-slate-200 border-slate-300 grayscale'
                      }`}
                    >
                      {item.emoji}
                    </div>

                    {/* Pedestal Stand */}
                    <div
                      className={`w-16 h-2 rounded-full -mt-1 ${
                        item.isUnlocked ? 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500' : 'bg-slate-300'
                      }`}
                    />

                    <div className="w-full space-y-1">
                      <h4 className="text-xs font-black text-slate-800 line-clamp-1">{item.title}</h4>
                      <p className="text-[10px] text-slate-600 line-clamp-2 min-h-[26px]">{item.description}</p>

                      <div className="w-full bg-white/80 h-2 rounded-full overflow-hidden border border-slate-300">
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            item.isUnlocked
                              ? 'bg-gradient-to-r from-amber-500 to-emerald-500'
                              : 'bg-gradient-to-r from-sky-400 to-indigo-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[9px] font-black text-slate-500">
                        <span>{item.currentProgress}/{item.targetRequirement}</span>
                        <span>{item.isUnlocked ? '👑 Shiny' : `+${item.rewardStars} ⭐`}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Prev / Next Rewards Tab Bar */}
      <div className="bg-white/95 rounded-2xl p-2 border-2 border-amber-200 shadow-xs flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            sounds.playBouncyMenuTap();
            const tabs: ('pet' | 'streak' | 'gallery' | 'stickers' | 'badges')[] = ['pet', 'streak', 'gallery', 'stickers', 'badges'];
            const idx = tabs.indexOf(activeTab);
            setActiveTab(tabs[(idx - 1 + tabs.length) % tabs.length]);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-black border-b-2 border-amber-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Section</span>
        </button>

        <span className="text-xs font-black text-amber-900 px-2 capitalize whitespace-nowrap">
          {activeTab === 'pet' ? 'Pet Buddy' : activeTab}
        </span>

        <button
          type="button"
          onClick={() => {
            sounds.playCartoonChime();
            const tabs: ('pet' | 'streak' | 'gallery' | 'stickers' | 'badges')[] = ['pet', 'streak', 'gallery', 'stickers', 'badges'];
            const idx = tabs.indexOf(activeTab);
            setActiveTab(tabs[(idx + 1) % tabs.length]);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black border-b-2 border-amber-600 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next Section</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
      <NativeAdCard className="mt-2" />
      <AdMobBanner className="mt-2" />
      </div>
      <StarCertificateModal isOpen={isCertificateOpen} onClose={() => setIsCertificateOpen(false)} />
      <RewardedAdModal
        isOpen={isBonusChestOpen}
        onClose={() => setIsBonusChestOpen(false)}
        onRewardEarned={handleRewardedChestClaim}
        rewardTitle={bonusChestConfig.rewardTitle}
        rewardStars={bonusChestConfig.rewardStars}
        boostMinutes={bonusChestConfig.boostMinutes}
      />
    </div>
  );
};
