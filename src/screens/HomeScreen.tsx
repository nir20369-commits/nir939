import React, { useState, useEffect } from 'react';
import { ScreenType, UserProgress, LanguageCode } from '../types';
import { sounds } from '../services/soundEffects';
import { translations } from '../services/localization';
import {
  Palette,
  Sparkles,
  Puzzle,
  Gamepad2,
  Shapes,
  Layers,
  Star,
  BookOpen,
  Cake,
  Brush,
  Trophy,
  ChevronRight,
  BarChart3,
  Home,
  Settings,
  Flame,
  Image as ImageIcon
} from 'lucide-react';
import { getProgressSummary, subscribeProgressDatabase, ProgressSummary } from '../services/progressDatabase';


import { DailyCheckInModal } from '../components/DailyCheckInModal';
import { DailyWheelModal } from '../components/DailyWheelModal';
import { DailyStreak } from '../components/DailyStreak';
import { AdMobBanner } from '../components/AdMobBanner';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { claimDailyMissionReward, recordScreenVisit, addPlayerStars } from '../services/storage';

interface HomeScreenProps {
  onNavigate: (screen: ScreenType) => void;
  progress: UserProgress;
  onOpenParentGate: () => void;
  onOpenAndroidCode?: () => void;
  language?: LanguageCode;
  showDailyStreak?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  progress,
  onOpenParentGate,
  onOpenAndroidCode,
  language = 'en',
  showDailyStreak = true,
}) => {
  const [summary, setSummary] = useState<ProgressSummary>(() => getProgressSummary());
  const [localProgress, setLocalProgress] = useState<UserProgress>(progress);
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState<boolean>(() => {
    return !progress.dailyCheckIn?.claimedToday;
  });
  const [isWheelModalOpen, setIsWheelModalOpen] = useState<boolean>(false);
  const t = translations[language] || translations.en;

  useEffect(() => {
    setLocalProgress(progress);
  }, [progress]);

  useEffect(() => {
    const unsub = subscribeProgressDatabase(() => {
      setSummary(getProgressSummary());
    });
    return unsub;
  }, []);

  const handleNav = (screen: ScreenType) => {
    recordScreenVisit(screen);
    sounds.playPop();
    onNavigate(screen);
  };

  const handleClaimMission = (missionId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const sourceElement = e.currentTarget;
    sounds.playFanfare();
    const res = claimDailyMissionReward(missionId);
    setLocalProgress(res.progress);
    if (res.rewardStars > 0) {
      triggerStarFlight({
        amount: res.rewardStars,
        sourceElement,
        label: 'Mission!',
      });
    }
  };

  return (
    <div className="flex-1 w-full bg-[#FFF9F0] text-[#29354A] p-3 sm:p-4 flex flex-col justify-between overflow-y-auto select-none space-y-3.5">
      {/* 1. Top Header: Explorer Profile & Quick Settings */}
      <div className="flex items-center justify-between gap-2 bg-white/95 p-2.5 rounded-3xl border-2 border-amber-200 shadow-sm shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
            <span className="text-2xl">🦁</span>
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black text-[#29354A] leading-tight">
              {t.appName}
            </h1>
            <p className="text-[11px] sm:text-xs font-bold text-slate-500">
              {t.tagline}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            sounds.playTap();
            onOpenParentGate();
          }}
          className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-700 border-2 border-slate-200 shadow-xs flex items-center justify-center cursor-pointer"
          title={t.settings}
          aria-label={t.settings}
        >
          <span className="text-lg">⚙️</span>
        </button>
      </div>

      {/* 2.5 Animated Daily Streak Component */}
      {showDailyStreak && (
        <DailyStreak
          streakDays={localProgress.dailyCheckIn?.streakDays || localProgress.dailyStreak || 1}
          claimedToday={!!localProgress.dailyCheckIn?.claimedToday}
          isAnimated={localProgress.dailyStreak !== undefined}
          onClaimReward={() => setIsCheckInModalOpen(true)}
        />
      )}

      {/* Daily Check-In Modal */}
      <DailyCheckInModal
        isOpen={isCheckInModalOpen}
        onClose={() => setIsCheckInModalOpen(false)}
        progress={localProgress}
        onProgressUpdate={(updated) => setLocalProgress(updated)}
      />

      {/* 3. Daily Mission Map Section */}
      {localProgress.dailyMissions && localProgress.dailyMissions.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-pink-50 rounded-3xl p-3 border-2 border-amber-300 shadow-sm shrink-0 space-y-2">
          <div className="flex items-center justify-between px-1 gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-base">🗺️</span>
              <h2 className="text-xs sm:text-sm font-black text-amber-950 uppercase tracking-wide">
                Daily Mission Map
              </h2>
            </div>
            <button
              onClick={() => handleNav('daily_missions')}
              className="cartoon-btn-3d min-h-[32px] text-[11px] font-black bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-amber-400 hover:to-yellow-400 text-amber-950 px-3 py-1 rounded-full border border-amber-500 shadow-2xs cursor-pointer flex items-center gap-1"
            >
              <span>All Missions</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {localProgress.dailyMissions.map((mission, idx) => {
              const pct = Math.min(100, Math.round((mission.currentProgress / mission.targetRequirement) * 100));
              return (
                <div
                  key={mission.id}
                  onClick={() => {
                    if (!mission.isCompleted) handleNav('daily_missions');
                  }}
                  className="bg-white/95 p-2.5 rounded-2xl border-2 border-amber-200 shadow-xs flex flex-col justify-between relative overflow-hidden cursor-pointer hover:border-amber-400 transition-colors"
                >
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-1.5 rounded-full border border-amber-300">
                        Step {idx + 1}
                      </span>
                      <span className="text-lg">{mission.emoji}</span>
                      <span className="text-xs font-black text-[#29354A] truncate">{mission.title}</span>
                    </div>
                    <span className="text-[10px] font-black text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full shrink-0">
                      +{mission.rewardStars} ⭐
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-500 font-semibold mb-1.5 line-clamp-1">
                    {mission.description}
                  </p>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-600">
                      <span>Progress</span>
                      <span>{mission.currentProgress} / {mission.targetRequirement}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200 p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {mission.isCompleted && !mission.isClaimed ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClaimMission(mission.id, e);
                        }}
                        className="cartoon-btn-3d w-full mt-1.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-amber-950 font-black text-xs border-b-2 border-amber-600 shadow-xs cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>Claim Step {idx + 1} (+{mission.rewardStars} ⭐)</span>
                      </button>
                    ) : mission.isClaimed ? (
                      <div className="text-[10px] font-black text-emerald-700 bg-emerald-50 py-1 rounded-xl text-center border border-emerald-200 mt-1 flex items-center justify-center gap-1">
                        <span>Step Complete</span>
                        <span>✓</span>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Daily Wheel Modal */}
      <DailyWheelModal
        isOpen={isWheelModalOpen}
        onClose={() => setIsWheelModalOpen(false)}
        onAwardStars={(stars) => {
          const updated = addPlayerStars(stars);
          setLocalProgress(updated);
          triggerStarFlight({ amount: stars, label: 'Wheel Win!' });
        }}
      />

      {/* 3.5 Quick Rewards & Sticker Store Hub */}
      <div className="bg-gradient-to-r from-pink-50 via-purple-50 to-indigo-50 rounded-3xl p-3 border-2 border-purple-200 shadow-sm shrink-0 space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-base">🎁</span>
            <h2 className="text-xs sm:text-sm font-black text-purple-950 uppercase tracking-wide">
              Daily Rewards & Sticker Store
            </h2>
          </div>
          <span className="text-[10px] font-black bg-purple-200 text-purple-950 px-2 py-0.5 rounded-full border border-purple-300">
            Collect & Win
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Card 1: 🎁 Daily Rewards Calendar */}
          <button
            onClick={() => handleNav('daily_rewards')}
            className="cartoon-btn-3d p-2.5 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-400 text-amber-950 font-black border-b-3 border-amber-600 shadow-xs flex flex-col items-center text-center cursor-pointer hover:scale-105 transition-transform"
          >
            <span className="text-2xl mb-1">🎁</span>
            <span className="text-xs font-black leading-tight">Daily Rewards</span>
            <span className="text-[9px] text-amber-900 font-bold mt-0.5">7-Day Gifts</span>
          </button>

          {/* Card 2: 📖 Sticker Album */}
          <button
            onClick={() => handleNav('sticker_album')}
            className="cartoon-btn-3d p-2.5 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white font-black border-b-3 border-purple-800 shadow-xs flex flex-col items-center text-center cursor-pointer hover:scale-105 transition-transform"
          >
            <span className="text-2xl mb-1">📖</span>
            <span className="text-xs font-black leading-tight">Sticker Album</span>
            <span className="text-[9px] text-purple-100 font-bold mt-0.5">My Collection</span>
          </button>

          {/* Card 3: 🛍️ Sticker Store */}
          <button
            onClick={() => handleNav('sticker_store')}
            className="cartoon-btn-3d p-2.5 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white font-black border-b-3 border-pink-800 shadow-xs flex flex-col items-center text-center cursor-pointer hover:scale-105 transition-transform"
          >
            <span className="text-2xl mb-1">🛍️</span>
            <span className="text-xs font-black leading-tight">Sticker Store</span>
            <span className="text-[9px] text-pink-100 font-bold mt-0.5">Buy Packs</span>
          </button>

          {/* Card 4: 🎡 Spin & Win Lucky Wheel */}
          <button
            onClick={() => {
              sounds.playPop();
              setIsWheelModalOpen(true);
            }}
            className="cartoon-btn-3d p-2.5 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-emerald-950 font-black border-b-3 border-teal-700 shadow-xs flex flex-col items-center text-center cursor-pointer hover:scale-105 transition-transform"
          >
            <span className="text-2xl mb-1 animate-bounce">🎡</span>
            <span className="text-xs font-black leading-tight">Spin & Win</span>
            <span className="text-[9px] text-emerald-900 font-bold mt-0.5">Lucky Wheel</span>
          </button>
        </div>
      </div>



      {/* 5. Top Progress Summary Card */}
      <div
        onClick={() => handleNav('progress')}
        className="bg-white rounded-3xl p-3 border-2 border-amber-200 shadow-sm flex items-center justify-between gap-3 shrink-0 cursor-pointer hover:border-amber-400 transition-all"
      >
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs sm:text-sm font-black text-[#29354A] flex items-center gap-1.5">
              <span>📊</span> {t.stats}
            </span>
            <span className="text-xs font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              {summary.overallPercentage}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden p-0.5 border border-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#73DDB3] via-[#54C8F5] to-[#FFD65A] transition-all duration-500 shadow-inner"
              style={{ width: `${summary.overallPercentage}%` }}
            />
          </div>
        </div>

        <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
          <ChevronRight className="w-5 h-5" />
        </div>
      </div>

      {/* 3. CORE LEARNING SECTION (9 ACTIVITIES) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <span>⭐</span> Core Learning
          </span>
          <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
            Educational Foundations
          </span>
        </div>

        {/* Top 3 Primary Cards */}
        <div className="grid grid-cols-1 gap-2.5">
          {/* 1. Coloring Book */}
          <button
            onClick={() => handleNav('coloring')}
            className="cartoon-btn-3d group relative p-3.5 rounded-3xl bg-gradient-to-r from-pink-50 via-rose-50 to-pink-100/90 border-3 border-pink-400 shadow-[0_5px_0_#f472b6] hover:border-pink-500 flex items-center justify-between text-left cursor-pointer transition-all"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-8 h-8 rounded-full bg-pink-500 text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0">
                1
              </span>
              <div className="w-14 h-14 rounded-2xl bg-white border-2 border-pink-200 shadow-sm flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🎨</span>
              </div>
              <div>
                <h2 className="text-base font-black text-pink-950 leading-tight">
                  1. {t.coloring}
                </h2>
                <p className="text-xs font-bold text-pink-700 mt-0.5">
                  265 Unique Coloring Pages & Magic Fill
                </p>
                <div className="mt-1 flex items-center gap-1">
                  <span className="text-[10px] font-black bg-white/90 text-pink-800 px-2 py-0.5 rounded-full border border-pink-200">
                    {summary.items.coloring.completed} / 265 Pages Completed
                  </span>
                </div>
              </div>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-white/80 border border-pink-200 flex items-center justify-center text-pink-700 shrink-0">
              <ChevronRight className="w-5 h-5" />
            </div>
          </button>

          {/* 2. A to Z Learning */}
          <button
            onClick={() => handleNav('abc')}
            className="cartoon-btn-3d group relative p-3.5 rounded-3xl bg-gradient-to-r from-lime-50 via-emerald-50 to-lime-100/90 border-3 border-lime-400 shadow-[0_5px_0_#84cc16] hover:border-lime-500 flex items-center justify-between text-left cursor-pointer transition-all"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0">
                2
              </span>
              <div className="w-14 h-14 rounded-2xl bg-white border-2 border-lime-200 shadow-sm flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🍎</span>
              </div>
              <div>
                <h2 className="text-base font-black text-emerald-950 leading-tight">
                  2. {t.abcLearning}
                </h2>
                <p className="text-xs font-bold text-emerald-700 mt-0.5">
                  26 Letters A–Z, Phonics & Tracing
                </p>
                <div className="mt-1 flex items-center gap-1">
                  <span className="text-[10px] font-black bg-white/90 text-emerald-800 px-2 py-0.5 rounded-full border border-lime-200">
                    {summary.items.abc.completed} / 26 Letters Mastered
                  </span>
                </div>
              </div>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-white/80 border border-lime-200 flex items-center justify-center text-emerald-700 shrink-0">
              <ChevronRight className="w-5 h-5" />
            </div>
          </button>

          {/* 3. Numbers 1 to 100 */}
          <button
            onClick={() => handleNav('numbers')}
            className="cartoon-btn-3d group relative p-3.5 rounded-3xl bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100/90 border-3 border-amber-400 shadow-[0_5px_0_#f59e0b] hover:border-amber-500 flex items-center justify-between text-left cursor-pointer transition-all"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-8 h-8 rounded-full bg-amber-500 text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0">
                3
              </span>
              <div className="w-14 h-14 rounded-2xl bg-white border-2 border-amber-300 shadow-sm flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <span className="text-3xl">🔢</span>
              </div>
              <div>
                <h2 className="text-base font-black text-amber-950 leading-tight">
                  3. {t.numbers} (1–100)
                </h2>
                <p className="text-xs font-bold text-amber-700 mt-0.5">
                  100 Full Lessons, Counting & Color Pages
                </p>
                <div className="mt-1 flex items-center gap-1">
                  <span className="text-[10px] font-black bg-white/90 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                    {summary.items.numbers.completed} / 100 Numbers Completed
                  </span>
                </div>
              </div>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-white/80 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <ChevronRight className="w-5 h-5" />
            </div>
          </button>
        </div>

        {/* Additional Core Learning Grid: Jigsaw, Shapes, Matching, Memory, Mini Games, My Artwork */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
          {/* 4. Jigsaw Puzzle */}
          <button
            onClick={() => handleNav('jigsaw')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-sky-50 to-blue-100/70 border-3 border-sky-300 shadow-[0_4px_0_#38bdf8] hover:border-sky-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-sky-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🧩</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-sky-950 leading-tight">
              {t.puzzles}
            </span>
            <span className="text-[9px] font-bold text-sky-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-sky-200">
              4, 9, 16 & 25 Pcs Drag
            </span>
          </button>

          {/* 5. Shapes & Colors */}
          <button
            onClick={() => handleNav('shapes')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-100/70 border-3 border-orange-300 shadow-[0_4px_0_#fb923c] hover:border-orange-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-orange-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🔺</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-orange-950 leading-tight">
              {t.shapes}
            </span>
            <span className="text-[9px] font-bold text-orange-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-orange-200">
              Play & Learn
            </span>
          </button>

          {/* 6. Matching Games */}
          <button
            onClick={() => handleNav('matching')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-teal-50 to-cyan-100/70 border-3 border-teal-300 shadow-[0_4px_0_#2dd4bf] hover:border-teal-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-teal-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🐮</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-teal-950 leading-tight">
              {t.matching}
            </span>
            <span className="text-[9px] font-bold text-teal-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-teal-200">
              Find & Match Animals
            </span>
          </button>

          {/* 7. Memory Cards */}
          <button
            onClick={() => handleNav('memory')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-purple-50 to-indigo-100/70 border-3 border-purple-300 shadow-[0_4px_0_#c084fc] hover:border-purple-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-purple-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🎴</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-purple-950 leading-tight">
              {t.memory}
            </span>
            <span className="text-[9px] font-bold text-purple-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-purple-200">
              Remember & Win
            </span>
          </button>

          {/* 8. Mini-Games */}
          <button
            onClick={() => handleNav('minigames')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-rose-50 to-red-100/70 border-3 border-rose-300 shadow-[0_4px_0_#fda4af] hover:border-rose-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-rose-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🎮</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-rose-950 leading-tight">
              {t.miniGames}
            </span>
            <span className="text-[9px] font-bold text-rose-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-rose-200">
              Pop, Sort & Music
            </span>
          </button>

          {/* 9. My Artwork */}
          <button
            onClick={() => handleNav('my_artwork')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-100/70 border-3 border-teal-300 shadow-[0_4px_0_#5eead4] hover:border-teal-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-teal-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🖼️</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-teal-950 leading-tight">
              {t.gallery}
            </span>
            <span className="text-[9px] font-bold text-teal-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-teal-200">
              Saved Masterpieces
            </span>
          </button>
        </div>
      </div>

      {/* 4. CREATIVE SECTION (Cake Decoration Studio & Creative Studios) */}
      <div className="pt-2 border-t-2 border-dashed border-amber-200/90 space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-base">🎨</span>
            <span className="text-xs font-black uppercase tracking-wider text-amber-950">
              Creative Section
            </span>
          </div>
          <span className="text-[10px] font-extrabold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
            Creative Play
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {/* 10. Cake Decoration Studio */}
          <button
            onClick={() => handleNav('cake_studio')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-pink-50 to-rose-100/70 border-3 border-pink-300 shadow-[0_4px_0_#f472b6] hover:border-pink-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-pink-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🎂</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-pink-950 leading-tight">
              {t.cakeStudio}
            </span>
            <span className="text-[9px] font-bold text-pink-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-pink-200">
              Bake, Frost & Toppers
            </span>
          </button>

          {/* 11. Creative Studios */}
          <button
            onClick={() => handleNav('creative_hub')}
            className="cartoon-btn-3d group p-2.5 rounded-3xl bg-gradient-to-br from-orange-50 to-amber-100/70 border-3 border-orange-300 shadow-[0_4px_0_#fb923c] hover:border-orange-400 flex flex-col items-center text-center cursor-pointer min-h-[105px]"
          >
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-orange-200 shadow-sm flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
              <span className="text-2xl">🧁</span>
            </div>
            <span className="text-xs sm:text-sm font-black text-orange-950 leading-tight">
              15 Creative Studios
            </span>
            <span className="text-[9px] font-bold text-orange-700 bg-white/80 px-2 py-0.5 rounded-full mt-1 border border-orange-200">
              Donuts, Cards & Crafts
            </span>
          </button>
        </div>
      </div>

      {/* AdMob Policy-Safe Banner */}
      <AdMobBanner className="shrink-0" />

      {/* 5. BOTTOM NAVIGATION BAR — EXACTLY 4 OPTIONS AS REQUESTED: Home, Progress, Rewards, Setting */}
      <div className="bg-white/95 rounded-3xl p-1.5 px-3 border-2 border-amber-200 shadow-md flex items-center justify-around shrink-0">
        {/* Option 1: Home */}
        <button
          onClick={() => handleNav('home')}
          className="cartoon-btn-3d flex flex-col items-center text-emerald-600 cursor-pointer py-1 px-3"
          aria-label={t.home}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-black text-emerald-800">{t.home}</span>
        </button>

        {/* Option 2: Progress */}
        <button
          onClick={() => handleNav('progress')}
          className="cartoon-btn-3d flex flex-col items-center text-slate-500 hover:text-sky-600 cursor-pointer py-1 px-3"
          aria-label={t.progressNav}
        >
          <BarChart3 className="w-5 h-5 text-sky-500" />
          <span className="text-[10px] font-black text-slate-700">{t.progressNav}</span>
        </button>

        {/* Option 3: Rewards */}
        <button
          onClick={() => handleNav('rewards')}
          className="cartoon-btn-3d flex flex-col items-center text-slate-500 hover:text-amber-600 cursor-pointer py-1 px-3"
          aria-label={t.rewardsNav}
        >
          <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          <span className="text-[10px] font-black text-slate-700">{t.rewardsNav}</span>
        </button>

        {/* Option 4: Setting */}
        <button
          onClick={() => {
            sounds.playTap();
            onOpenParentGate();
          }}
          className="cartoon-btn-3d flex flex-col items-center text-slate-500 hover:text-purple-600 cursor-pointer py-1 px-3"
          aria-label={t.settingsNav}
        >
          <Settings className="w-5 h-5 text-purple-500" />
          <span className="text-[10px] font-black text-slate-700">{t.settingsNav}</span>
        </button>
      </div>
    </div>
  );
};
