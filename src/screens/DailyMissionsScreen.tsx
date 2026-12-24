import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Gift,
  Play,
  Sparkles,
  Star,
  Trophy,
  Calendar,
  X,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DailyMission, ScreenType, UserProgress } from '../types';
import { sounds, speakMissionCheer, speakText } from '../services/soundEffects';
import {
  addPlayerStars,
  claimDailyMissionBonusChest,
  claimDailyMissionReward,
  recordScreenVisit,
} from '../services/storage';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { SpringModalOverlay, SpringModalPanel } from '../components/SpringMotion';
import { PRO_MAX_MEDIA } from '../data/worldArtworkRegistry';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';

interface DailyMissionsScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenType) => void;
  progress: UserProgress;
  onUpdateProgress: (updated: UserProgress) => void;
}

interface FloatingPopStar {
  id: number;
  x: number;
  y: number;
  delay: number;
  scale: number;
  popped: boolean;
  emoji: string;
}

function getMissionTargetScreen(mission: DailyMission): ScreenType {
  switch (mission.id) {
    case 'color_pages':
      return 'coloring';
    case 'learn_abc':
      return 'abc';
    case 'count_numbers':
      return 'numbers';
    case 'solve_puzzle':
      return 'jigsaw';
    case 'play_memory':
      return 'memory';
    case 'pop_balloons':
      return 'minigames';
    case 'win_matching':
      return 'matching';
    case 'play_music':
      return 'music_piano';
    case 'space_explorer':
      return 'space_dino';
    default: {
      switch (mission.category) {
        case 'coloring':
          return 'coloring';
        case 'abc':
          return 'abc';
        case 'numbers':
          return 'numbers';
        case 'puzzles':
          return 'jigsaw';
        case 'music':
          return 'music_piano';
        case 'explorer':
          return 'space_dino';
        default:
          return 'minigames';
      }
    }
  }
}

function getCategoryStyle(category: DailyMission['category']) {
  switch (category) {
    case 'coloring':
      return {
        label: 'Coloring',
        cardBg: 'from-pink-50 to-rose-50/90',
        border: 'border-pink-300',
        iconBg: 'bg-pink-100 border-pink-300',
        badge: 'bg-pink-100 text-pink-900 border-pink-300',
        bar: 'from-pink-400 to-rose-500',
        btn: 'bg-pink-500 hover:bg-pink-600 border-pink-700 text-white',
      };
    case 'abc':
      return {
        label: 'ABC Learning',
        cardBg: 'from-emerald-50 to-lime-50/90',
        border: 'border-emerald-300',
        iconBg: 'bg-emerald-100 border-emerald-300',
        badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        bar: 'from-emerald-400 to-teal-500',
        btn: 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700 text-white',
      };
    case 'numbers':
      return {
        label: 'Numbers',
        cardBg: 'from-amber-50 to-yellow-50/90',
        border: 'border-amber-300',
        iconBg: 'bg-amber-100 border-amber-300',
        badge: 'bg-amber-100 text-amber-900 border-amber-300',
        bar: 'from-amber-400 to-orange-500',
        btn: 'bg-amber-500 hover:bg-amber-600 border-amber-700 text-white',
      };
    case 'puzzles':
      return {
        label: 'Puzzles',
        cardBg: 'from-sky-50 to-blue-50/90',
        border: 'border-sky-300',
        iconBg: 'bg-sky-100 border-sky-300',
        badge: 'bg-sky-100 text-sky-900 border-sky-300',
        bar: 'from-sky-400 to-blue-500',
        btn: 'bg-sky-500 hover:bg-sky-600 border-sky-700 text-white',
      };
    case 'music':
      return {
        label: 'Music Band',
        cardBg: 'from-fuchsia-50 to-purple-50/90',
        border: 'border-fuchsia-300',
        iconBg: 'bg-fuchsia-100 border-fuchsia-300',
        badge: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300',
        bar: 'from-fuchsia-500 to-purple-500',
        btn: 'bg-fuchsia-500 hover:bg-fuchsia-600 border-fuchsia-700 text-white',
      };
    case 'explorer':
      return {
        label: 'Explorer',
        cardBg: 'from-cyan-50 to-teal-50/90',
        border: 'border-cyan-300',
        iconBg: 'bg-cyan-100 border-cyan-300',
        badge: 'bg-cyan-100 text-cyan-900 border-cyan-300',
        bar: 'from-cyan-500 to-emerald-500',
        btn: 'bg-cyan-600 hover:bg-cyan-700 border-cyan-800 text-white',
      };
    default:
      return {
        label: 'Fun Games',
        cardBg: 'from-purple-50 to-indigo-50/90',
        border: 'border-purple-300',
        iconBg: 'bg-purple-100 border-purple-300',
        badge: 'bg-purple-100 text-purple-900 border-purple-300',
        bar: 'from-purple-500 to-indigo-500',
        btn: 'bg-purple-500 hover:bg-purple-600 border-purple-700 text-white',
      };
  }
}

export const DailyMissionsScreen: React.FC<DailyMissionsScreenProps> = ({
  onBack,
  onNavigate,
  progress,
  onUpdateProgress,
}) => {
  const missions = progress.dailyMissions || [];
  const todayStr = new Date().toISOString().split('T')[0];

  const completedCount = missions.filter((m) => m.isCompleted).length;
  const claimedCount = missions.filter((m) => m.isClaimed).length;
  const totalMissions = missions.length || 3;
  const overallPct = Math.round((completedCount / totalMissions) * 100);
  const allClaimed = missions.length > 0 && claimedCount === missions.length;
  const bonusChestClaimed = progress.dailyMissionsBonusClaimedDate === todayStr;

  const recentHistory = useMemo(() => {
    return [...(progress.dailyHistory || [])].slice(-5).reverse();
  }, [progress.dailyHistory]);

  // Full-screen Celebration + Interactive Popping Stars state
  const [celebrationOverlay, setCelebrationOverlay] = useState<{
    title: string;
    subtitle: string;
    stars: number;
    icon: string;
  } | null>(null);
  const [poppingStars, setPoppingStars] = useState<FloatingPopStar[]>([]);
  const [poppedBonusCount, setPoppedBonusCount] = useState(0);
  const celebrationIntervalRef = useRef<number | null>(null);

  const launchGrandConfetti = () => {
    const colors = ['#FFD65A', '#FF817A', '#73DDB3', '#54C8F5', '#C084FC', '#F472B6'];
    confetti({ particleCount: 90, spread: 95, origin: { y: 0.55 }, colors });
    setTimeout(() => {
      confetti({ particleCount: 60, angle: 60, spread: 70, origin: { x: 0.1, y: 0.65 }, colors });
      confetti({ particleCount: 60, angle: 120, spread: 70, origin: { x: 0.9, y: 0.65 }, colors });
    }, 240);
  };

  const openSpectacularCelebration = (title: string, subtitle: string, stars: number, icon: string) => {
    const emojis = ['⭐', '🌟', '✨', '💫', '⭐'];
    const spawned: FloatingPopStar[] = Array.from({ length: 12 }).map((_, i) => ({
      id: Date.now() + i,
      x: 8 + ((i * 19) % 82),
      y: 12 + ((i * 23) % 72),
      delay: (i % 4) * 180,
      scale: 0.9 + (i % 3) * 0.15,
      popped: false,
      emoji: emojis[i % emojis.length],
    }));

    setPoppingStars(spawned);
    setPoppedBonusCount(0);
    setCelebrationOverlay({ title, subtitle, stars, icon });
    launchGrandConfetti();

    if (celebrationIntervalRef.current) clearInterval(celebrationIntervalRef.current);
    celebrationIntervalRef.current = window.setInterval(() => {
      confetti({ particleCount: 28, spread: 80, origin: { x: Math.random(), y: 0.25 } });
    }, 1600);
  };

  useEffect(() => {
    return () => {
      if (celebrationIntervalRef.current) clearInterval(celebrationIntervalRef.current);
    };
  }, []);

  const closeCelebration = () => {
    sounds.playPop();
    if (celebrationIntervalRef.current) {
      clearInterval(celebrationIntervalRef.current);
      celebrationIntervalRef.current = null;
    }
    setCelebrationOverlay(null);
  };

  const handlePopFloatingStar = (starItem: FloatingPopStar, e: React.MouseEvent<HTMLButtonElement>) => {
    if (starItem.popped) return;
    const btnEl = e.currentTarget;
    sounds.playStarPopBurst(1 + poppedBonusCount * 0.06);

    confetti({
      particleCount: 16,
      spread: 50,
      origin: {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      },
    });

    setPoppingStars((prev) =>
      prev.map((s) => (s.id === starItem.id ? { ...s, popped: true } : s))
    );
    setPoppedBonusCount((c) => c + 1);

    const updated = addPlayerStars(1);
    onUpdateProgress(updated);
    triggerStarFlight({ amount: 1, sourceElement: btnEl, label: 'POP +1!' });
  };

  const handleClaimMission = (
    mission: DailyMission,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const btnEl = e.currentTarget;
    const res = claimDailyMissionReward(mission.id);
    if (res.rewardStars > 0) {
      sounds.playMissionCompleteCheer();
      onUpdateProgress(res.progress);
      triggerStarFlight({
        amount: res.rewardStars,
        sourceElement: btnEl,
        label: 'Mission!',
      });
      speakMissionCheer(mission.title, res.rewardStars);
      openSpectacularCelebration(
        `${mission.title} Complete!`,
        'Tap all the floating stars to pop bonus sparks!',
        res.rewardStars,
        mission.emoji
      );
    }
  };

  const handleClaimBonusChest = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btnEl = e.currentTarget;
    const res = claimDailyMissionBonusChest();
    if (res.bonusStars > 0) {
      sounds.playMissionCompleteCheer();
      onUpdateProgress(res.progress);
      triggerStarFlight({
        amount: res.bonusStars,
        sourceElement: btnEl,
        label: 'Chest Bonus!',
      });
      speakText(`Champion! You finished every mission today and won ${res.bonusStars} bonus stars!`);
      openSpectacularCelebration(
        'All Daily Missions Clear!',
        'Pop the flying bonus stars around your Golden Chest!',
        res.bonusStars,
        '🏆'
      );
    }
  };

  const handleGoPlay = (mission: DailyMission) => {
    const targetScreen = getMissionTargetScreen(mission);
    recordScreenVisit(targetScreen);
    sounds.playPop();
    onNavigate(targetScreen);
  };

  return (
    <div className="flex-1 w-full ui-8d-canvas text-[#263650] p-3 sm:p-5 flex flex-col gap-3.5 overflow-y-auto select-none relative">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={PRO_MAX_MEDIA.dailyMissionsQuestHero}
        imageAlt="3D cartoon baby fox explorer holding a golden star compass"
        kicker="DAILY QUESTS"
        title="Today's Daily Missions"
        subtitle={`${completedCount}/${totalMissions} Done (${overallPct}%) · Complete fun tasks to unlock the bonus chest!`}
        voiceGuide={`You have completed ${completedCount} out of ${totalMissions} daily missions! Keep going to open your bonus chest!`}
        borderClassName="border-amber-200"
        bgClassName="bg-gradient-to-br from-amber-100 to-sky-100"
        rightSlot={
          <div className="min-h-[44px] px-3 rounded-[16px] bg-white/92 border-b-[3px] border-amber-400 text-amber-950 font-black text-xs flex flex-col items-center justify-center leading-tight shadow-md tabular-nums">
            <span>{overallPct}%</span>
            <span className="text-[10px] text-amber-700">Done</span>
          </div>
        }
      />

      {/* Slim Quest Progress Bar */}
      <div className="w-full h-3.5 rounded-full bg-white/90 border-2 border-amber-300 p-0.5 overflow-hidden shrink-0">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500 transition-all duration-500"
          style={{ width: `${overallPct}%` }}
        />
      </div>

      {/* All-Clear Bonus Chest Card */}
      <div
        className={`rounded-3xl p-3.5 border-2 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          bonusChestClaimed
            ? 'bg-emerald-50 border-emerald-300'
            : allClaimed
            ? 'bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-200 border-amber-400'
            : 'bg-white border-amber-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center text-2xl shrink-0 ${
              bonusChestClaimed
                ? 'bg-emerald-100 border-emerald-300'
                : allClaimed
                ? 'bg-amber-400 border-amber-500'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            {bonusChestClaimed ? '🏆' : '🎁'}
          </div>
          <div>
            <h2 className="text-sm font-black text-[#29354A]">
              Grand Mission Bonus Chest
            </h2>
            <p className="text-xs font-semibold text-slate-600">
              {bonusChestClaimed
                ? 'Collected today! Come back tomorrow for fresh missions.'
                : allClaimed
                ? 'All 3 missions complete! Open your +25 star treasure chest!'
                : `Claim all ${totalMissions} daily missions to unlock +25 extra stars!`}
            </p>
          </div>
        </div>

        {bonusChestClaimed ? (
          <div className="min-h-[44px] px-4 rounded-2xl bg-emerald-100 text-emerald-900 border border-emerald-300 font-black text-xs flex items-center justify-center gap-1.5 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Claimed +25 ⭐</span>
          </div>
        ) : allClaimed ? (
          <button
            onClick={handleClaimBonusChest}
            className="cartoon-btn-3d min-h-[44px] px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-amber-950 font-black text-xs border-b-3 border-amber-600 shadow-sm cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
          >
            <Gift className="w-4 h-4" />
            <span>Open Chest (+25 ⭐)</span>
          </button>
        ) : (
          <div className="min-h-[44px] px-3.5 rounded-2xl bg-slate-100 text-slate-600 border border-slate-200 font-black text-xs flex items-center justify-center gap-1.5 shrink-0">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{claimedCount}/{totalMissions} Claimed</span>
          </div>
        )}
      </div>

      {/* Missions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {missions.map((mission, idx) => {
          const style = getCategoryStyle(mission.category);
          const pct = Math.min(
            100,
            Math.round((mission.currentProgress / mission.targetRequirement) * 100)
          );

          return (
            <div
              key={mission.id}
              className={`bg-gradient-to-br ${style.cardBg} rounded-3xl p-4 border-2 ${style.border} shadow-sm flex flex-col justify-between gap-3`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl ${style.iconBg} border-2 flex items-center justify-center text-2xl shrink-0 shadow-2xs`}
                    >
                      {mission.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${style.badge}`}
                        >
                          Quest {idx + 1} · {style.label}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-black text-[#29354A] leading-snug mt-0.5 truncate">
                        {mission.title}
                      </h3>
                    </div>
                  </div>

                  <div className="bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-1 rounded-xl font-black text-xs flex items-center gap-1 shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-600" />
                    <span>+{mission.rewardStars}</span>
                  </div>
                </div>

                <p className="text-xs font-semibold text-slate-600">
                  {mission.description}
                </p>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                    <span>Progress</span>
                    <span>
                      {mission.currentProgress} / {mission.targetRequirement}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-white border border-slate-200 p-0.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${style.bar} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {mission.isClaimed ? (
                <div className="min-h-[44px] w-full rounded-2xl bg-emerald-100 text-emerald-900 border-2 border-emerald-300 font-black text-xs flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Reward Claimed!</span>
                </div>
              ) : mission.isCompleted ? (
                <button
                  onClick={(e) => handleClaimMission(mission, e)}
                  className="cartoon-btn-3d min-h-[44px] w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-amber-950 font-black text-sm border-b-3 border-amber-600 shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Trophy className="w-4 h-4" />
                  <span>Claim +{mission.rewardStars} Stars!</span>
                </button>
              ) : (
                <button
                  onClick={() => handleGoPlay(mission)}
                  className={`cartoon-btn-3d min-h-[44px] w-full py-2.5 px-4 rounded-2xl font-black text-sm border-b-3 shadow-sm cursor-pointer flex items-center justify-center gap-1.5 ${style.btn}`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play to Complete</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent Mission History */}
      {recentHistory.length > 0 && (
        <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-[#29354A] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Recent Mission Log</span>
            </h2>
            <span className="text-xs font-bold text-slate-500">
              {progress.totalStars} Total Stars
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {recentHistory.map((item) => (
              <div
                key={item.date}
                className="p-2.5 rounded-2xl bg-[#FFF9F0] border border-amber-200 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-black text-[#29354A]">
                    {item.date === todayStr ? 'Today' : item.date}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600">
                    {item.missionsCompletedCount} missions
                  </p>
                </div>
                <span className="font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-xl border border-amber-300">
                  +{item.starsEarned} ⭐
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Mission CTA */}
      <div className="flex items-center justify-center w-full sm:w-auto sm:self-center">
        <button
          type="button"
          onClick={() => {
            const nextMission = missions.find((m) => !m.isCompleted) || missions[0];
            if (nextMission) {
              handleGoPlay(nextMission);
            } else {
              sounds.playPop();
              onBack();
            }
          }}
          className="cartoon-btn-3d min-h-[46px] px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-amber-950 font-black text-sm border-b-2 border-orange-700 shadow-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <span>Next: Play Mission</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* SPECTACULAR FULL-SCREEN CONFETTI + INTERACTIVE POPPING STARS OVERLAY */}
      <SpringModalOverlay
        isOpen={Boolean(celebrationOverlay)}
        onBackdropClick={closeCelebration}
        backdropClassName="bg-indigo-950/75 overflow-hidden"
      >
        {celebrationOverlay && (
          <>
            {/* Interactive floating popping stars */}
            {poppingStars.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePopFloatingStar(st, e);
                }}
                aria-label="Pop Bonus Star"
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  animationDelay: `${st.delay}ms`,
                  transform: `scale(${st.popped ? 1.5 : st.scale})`,
                }}
                className={`absolute z-10 w-14 h-14 rounded-full flex items-center justify-center text-4xl cursor-pointer transition-all duration-300 select-none ${
                  st.popped
                    ? 'opacity-0 pointer-events-none'
                    : 'animate-bounce drop-shadow-[0_0_12px_rgba(253,224,71,0.9)] hover:scale-125'
                }`}
              >
                {st.popped ? '💥' : st.emoji}
              </button>
            ))}

            {/* Celebration Trophy Card */}
            <SpringModalPanel className="relative z-20 bg-[#FFF9F0] rounded-[32px] p-6 max-w-sm w-full border-4 border-amber-300 shadow-2xl text-center space-y-4">
              <button
                onClick={closeCelebration}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white border border-amber-200 text-slate-600 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-300 to-yellow-400 border-3 border-white shadow-lg mx-auto flex items-center justify-center text-5xl animate-bounce">
                {celebrationOverlay.icon}
              </div>

              <div className="space-y-1">
                <span className="inline-block text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full border border-emerald-300">
                  Mission Celebration 🎉
                </span>
                <h2 className="text-2xl font-black text-[#29354A]">
                  {celebrationOverlay.title}
                </h2>
                <p className="text-xs font-bold text-slate-600">
                  {celebrationOverlay.subtitle}
                </p>
              </div>

              <div className="bg-amber-100 border-2 border-amber-300 rounded-2xl p-3 flex items-center justify-center gap-3">
                <span className="text-lg font-black text-amber-950">
                  +{celebrationOverlay.stars + poppedBonusCount} Stars Won! ⭐
                </span>
                {poppedBonusCount > 0 && (
                  <span className="text-xs font-black bg-emerald-500 text-white px-2.5 py-0.5 rounded-full">
                    +{poppedBonusCount} Popped!
                  </span>
                )}
              </div>

              <button
                onClick={closeCelebration}
                className="cartoon-btn-3d min-h-[48px] w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white font-black text-sm border-b-4 border-emerald-700 cursor-pointer"
              >
                AWESOME! KEEP PLAYING 🚀
              </button>
            </SpringModalPanel>
          </>
        )}
      </SpringModalOverlay>
      <AdMobBanner className="mt-2" />
    </div>
  );
};
