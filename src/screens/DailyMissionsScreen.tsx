import React, { useMemo } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Gift,
  Play,
  Sparkles,
  Star,
  Target,
  Trophy,
  Calendar,
} from 'lucide-react';
import { DailyMission, ScreenType, UserProgress } from '../types';
import { sounds, speakText } from '../services/soundEffects';
import {
  claimDailyMissionBonusChest,
  claimDailyMissionReward,
  recordScreenVisit,
} from '../services/storage';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { triggerStarFlight } from '../components/StarRewardOverlay';

interface DailyMissionsScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenType) => void;
  progress: UserProgress;
  onUpdateProgress: (updated: UserProgress) => void;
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
    case 'bake_cake':
      return 'cake_studio';
    case 'craft_studio':
      return 'creative_hub';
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
        case 'creative':
          return 'cake_studio';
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
    case 'creative':
      return {
        label: 'Creative Studio',
        cardBg: 'from-orange-50 to-amber-50/90',
        border: 'border-orange-300',
        iconBg: 'bg-orange-100 border-orange-300',
        badge: 'bg-orange-100 text-orange-900 border-orange-300',
        bar: 'from-orange-400 to-rose-500',
        btn: 'bg-orange-500 hover:bg-orange-600 border-orange-700 text-white',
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

  const handleClaimMission = (
    mission: DailyMission,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const btnEl = e.currentTarget;
    sounds.playFanfare();
    const res = claimDailyMissionReward(mission.id);
    if (res.rewardStars > 0) {
      onUpdateProgress(res.progress);
      triggerStarFlight({
        amount: res.rewardStars,
        sourceElement: btnEl,
        label: 'Mission!',
      });
      speakText(`Awesome! You completed ${mission.title} and earned ${res.rewardStars} stars!`);
    }
  };

  const handleClaimBonusChest = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btnEl = e.currentTarget;
    const res = claimDailyMissionBonusChest();
    if (res.bonusStars > 0) {
      sounds.playFanfare();
      onUpdateProgress(res.progress);
      triggerStarFlight({
        amount: res.bonusStars,
        sourceElement: btnEl,
        label: 'Chest Bonus!',
      });
      triggerCelebration({
        title: 'All Daily Missions Clear!',
        subtitle: 'You unlocked the Golden Daily Bonus Chest!',
        icon: '🏆',
        stars: res.bonusStars,
      });
      speakText(`Champion! You finished every mission today and won ${res.bonusStars} bonus stars!`);
    }
  };

  const handleGoPlay = (mission: DailyMission) => {
    const targetScreen = getMissionTargetScreen(mission);
    recordScreenVisit(targetScreen);
    sounds.playPop();
    onNavigate(targetScreen);
  };

  return (
    <div className="flex-1 w-full bg-[#FFF9F0] text-[#29354A] p-3 sm:p-4 flex flex-col gap-3.5 overflow-y-auto select-none">
      {/* Top Hero Summary Banner */}
      <div className="bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100 rounded-3xl p-4 border-2 border-amber-300 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 border-2 border-amber-500 flex items-center justify-center shadow-xs shrink-0">
              <Target className="w-6 h-6 text-amber-950 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-amber-950 leading-tight">
                Today&apos;s Daily Missions
              </h1>
              <p className="text-xs font-bold text-amber-800">
                Complete fun tasks to earn sparkling bonus stars!
              </p>
            </div>
          </div>

          <div className="bg-white/90 px-3 py-1.5 rounded-2xl border-2 border-amber-300 text-center shrink-0">
            <span className="text-sm font-black text-amber-950">
              {completedCount}/{totalMissions}
            </span>
            <span className="block text-[10px] font-bold text-amber-700">Done</span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-black text-amber-900">
            <span>Daily Mission Progress</span>
            <span>{overallPct}%</span>
          </div>
          <div className="w-full h-3.5 rounded-full bg-white/90 border-2 border-amber-300 p-0.5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500 transition-all duration-500"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>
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

      {/* Missions Grid / List */}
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

      {/* Back CTA */}
      <button
        onClick={() => {
          sounds.playPop();
          onBack();
        }}
        className="cartoon-btn-3d min-h-[46px] w-full sm:w-auto sm:self-center px-6 py-2.5 rounded-2xl bg-white hover:bg-slate-50 text-[#29354A] font-black text-sm border-2 border-amber-300 shadow-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Activities</span>
      </button>
    </div>
  );
};
