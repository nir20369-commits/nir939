import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Star, Image as ImageIcon, Sparkles, Trash2, Download, Edit3, CalendarCheck, Check, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import { UserProgress, SavedArtwork, PlacedSticker } from '../types';
import {
  AVAILABLE_STICKERS,
  getSavedArtworks,
  deleteSavedArtwork,
  claimDailyCheckInReward,
  DAILY_STREAK_REWARDS,
  DEFAULT_ACHIEVEMENTS
} from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { DailyStreak } from '../components/DailyStreak';

interface RewardsScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
  onReEditArtwork: (art: SavedArtwork) => void;
  initialTab?: 'streak' | 'gallery' | 'stickers' | 'badges';
}

export const RewardsScreen: React.FC<RewardsScreenProps> = ({
  progress,
  onUpdateProgress,
  onReEditArtwork,
  initialTab = 'streak',
}) => {
  const [activeTab, setActiveTab] = useState<'streak' | 'gallery' | 'stickers' | 'badges'>(initialTab);
  const [achievementFilter, setAchievementFilter] = useState<'all' | 'unlocked' | 'in_progress'>('all');
  const [artworks, setArtworks] = useState<SavedArtwork[]>(() => getSavedArtworks());
  const [justClaimedBonus, setJustClaimedBonus] = useState<{ stars: number; streak: number } | null>(null);

  const [selectedArtIdx, setSelectedArtIdx] = useState<number>(0);

  // Sticker Book State
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string>('star_gold');

  const handleClaimDailyCheckIn = () => {
    sounds.playFanfare();
    const result = claimDailyCheckInReward();
    onUpdateProgress(result.progress);
    setJustClaimedBonus({ stars: result.rewardStars, streak: result.streak });
    if (result.rewardStars > 0) {
      triggerStarFlight({ amount: result.rewardStars, label: 'Streak!' });
    }

    triggerCelebration({
      title: `Day ${result.streak} Streak Bonus!`,
      subtitle: `Awesome! You earned ${result.rewardStars} daily streak stars!`,
      icon: '🔥',
      stars: result.rewardStars,
    });

    speakText(`Congratulations! You earned ${result.rewardStars} daily streak stars!`);
  };

  const handlePlaceStickerOnCanvas = (e: React.MouseEvent<HTMLDivElement>) => {
    sounds.playPop();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newPlaced: PlacedSticker = {
      id: 'stk_' + Date.now(),
      stickerId: selectedStickerId,
      x,
      y,
      scale: 1,
      rotation: Math.floor(Math.random() * 30 - 15),
    };
    setPlacedStickers(prev => [...prev, newPlaced]);
  };

  const handleDeleteArt = (id: string) => {
    sounds.playBoing();
    const updated = deleteSavedArtwork(id);
    setArtworks(updated);
  };

  return (
    <div className="flex-1 w-full bg-[#FFF9F0] text-[#29354A] p-2.5 sm:p-4 flex flex-col justify-between overflow-y-auto select-none">
      {/* Top Banner: Stars Bank & Modes */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 bg-[#FFD65A] text-amber-950 px-3 py-1.5 rounded-2xl font-black text-xs sm:text-sm border-2 border-amber-500 shadow-sm">
          <Star className="w-4 h-4 fill-amber-950 animate-pulse" />
          <span>{progress.totalStars} Stars</span>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border-2 border-amber-200 shadow-xs">
          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('streak');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'streak' ? 'bg-[#FFD65A] text-amber-950 shadow-xs border-b-2 border-amber-600' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            📅 Streak
          </button>
          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('gallery');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'gallery' ? 'bg-[#FFD65A] text-amber-950 shadow-xs border-b-2 border-amber-600' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            🎨 Gallery ({artworks.length})
          </button>
          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('stickers');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'stickers' ? 'bg-[#FFD65A] text-amber-950 shadow-xs border-b-2 border-amber-600' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            ⭐ Stickers
          </button>
          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('badges');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'badges' ? 'bg-[#FFD65A] text-amber-950 shadow-xs border-b-2 border-amber-600' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            🏆 Badges
          </button>
        </div>
      </div>

      {/* TAB 1: DAILY CHECK-IN STREAK FEATURE */}
      {activeTab === 'streak' && (
        <div className="flex-1 max-w-md w-full mx-auto my-1 flex flex-col gap-3">
          <DailyStreak
            streakDays={progress.dailyCheckIn?.streakDays || progress.dailyStreak || 1}
            claimedToday={!!progress.dailyCheckIn?.claimedToday}
            onClaimReward={handleClaimDailyCheckIn}
          />
          <div className="bg-white rounded-3xl p-4 sm:p-5 border-4 border-amber-300 shadow-xl text-center space-y-3">
            <div className="flex items-center justify-center gap-2">
              <CalendarCheck className="w-6 h-6 text-amber-500" />
              <h3 className="text-lg font-black text-slate-800">
                Daily Check-In Learning Streak
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Open the app every day to claim bonus stars and unlock the Grand Champion Trophy!
            </p>

            {/* 7-Day Streak Chain */}
            <div className="grid grid-cols-7 gap-1.5 py-2">
              {DAILY_STREAK_REWARDS.map((item) => {
                const currentStreak = progress.dailyCheckIn?.streakDays || 0;
                const isPassed = item.day < currentStreak;
                const isCurrent = item.day === currentStreak;
                const isClaimed = isCurrent && progress.dailyCheckIn?.claimedToday;

                return (
                  <div
                    key={item.day}
                    className={`p-2 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all ${
                      isClaimed || isPassed
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : isCurrent
                        ? 'bg-amber-100 border-amber-500 text-amber-950 scale-105 shadow-md ring-2 ring-amber-300 animate-pulse'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <span className="text-[10px] font-black">Day {item.day}</span>
                    <span className="text-xl my-1">
                      {isClaimed || isPassed ? '✓' : item.day === 7 ? '👑' : '⭐'}
                    </span>
                    <span className="text-[9px] font-black">+{item.stars}</span>
                  </div>
                );
              })}
            </div>

            {/* Claim CTA */}
            {!progress.dailyCheckIn?.claimedToday ? (
              <button
                onClick={handleClaimDailyCheckIn}
                className="cartoon-btn-3d w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:from-amber-500 hover:to-yellow-600 text-amber-950 font-black text-base shadow-[0_6px_0_#b45309,0_10px_15px_rgba(0,0,0,0.15)] border-2 border-amber-300 cursor-pointer"
              >
                🎁 CLAIM TODAY'S STREAK REWARD!
              </button>
            ) : (
              <div className="bg-emerald-100 text-emerald-800 py-3 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 border border-emerald-300">
                <Check className="w-5 h-5 text-emerald-600" />
                <span>Today's Bonus Claimed! Come back tomorrow for more stars!</span>
              </div>
            )}

            {justClaimedBonus && (
              <div className="bg-amber-100 text-amber-900 p-2.5 rounded-2xl font-black text-xs animate-bounce border border-amber-300">
                🎉 Awesome! +{justClaimedBonus.stars} Stars added! Current Streak: Day {justClaimedBonus.streak}!
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ARTWORK GALLERY WITH RE-EDITING */}
      {activeTab === 'gallery' && (
        <div className="flex-1 max-w-md w-full mx-auto my-1 flex flex-col">
          {artworks.length === 0 ? (
            <div className="flex-1 bg-white rounded-3xl p-6 border-4 border-amber-300 shadow-xl flex flex-col items-center justify-center text-center">
              <span className="text-5xl mb-2">🎨</span>
              <h3 className="text-base font-black text-slate-800">No Artworks in Gallery Yet</h3>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                Color your favorite pages in the 250+ Coloring Studio and tap "Save Art" to display them here!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {/* Dedicated Previous & Next Artwork Navigation Bar */}
              <div className="flex items-center justify-between px-3 py-1.5 bg-white rounded-2xl border-2 border-amber-300 shadow-xs">
                <button
                  onClick={() => {
                    sounds.playTap();
                    setSelectedArtIdx((prev) => (prev > 0 ? prev - 1 : artworks.length - 1));
                  }}
                  className="cartoon-btn-3d flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-black border border-amber-300 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>◀ Prev Art</span>
                </button>

                <span className="text-xs font-black text-amber-950">
                  Artwork #{selectedArtIdx + 1} of {artworks.length}
                </span>

                <button
                  onClick={() => {
                    sounds.playTap();
                    setSelectedArtIdx((prev) => (prev + 1) % artworks.length);
                  }}
                  className="cartoon-btn-3d flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black border border-amber-500 cursor-pointer"
                >
                  <span>Next Art ▶</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto p-1">
              {artworks.map((art, idx) => (
                <div
                  key={art.id}
                  className="bg-white rounded-3xl p-2.5 border-2 border-amber-300 shadow-md flex flex-col justify-between transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-98 animate-pop-in cursor-pointer"
                  style={{ animationDelay: `${idx * 0.08}s` }}
                >
                  <img
                    src={art.dataUrl}
                    alt={art.title}
                    className="w-full aspect-square object-contain rounded-2xl bg-slate-50 border border-slate-100 mb-2 shadow-inner hover:scale-102 transition-transform duration-200"
                  />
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

      {/* TAB 3: STICKER PLAYGROUND */}
      {activeTab === 'stickers' && (
        <div className="flex-1 flex flex-col items-center justify-between max-w-md w-full mx-auto my-1">
          <div
            onClick={handlePlaceStickerOnCanvas}
            className="relative w-full aspect-[4/3] max-w-[380px] bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 rounded-3xl border-4 border-amber-300 shadow-lg overflow-hidden cursor-pointer"
          >
            <div className="absolute top-4 left-6 text-2xl opacity-60">☁️</div>
            <div className="absolute top-8 right-8 text-2xl opacity-60">☀️</div>
            <div className="absolute bottom-2 left-4 text-3xl opacity-80">🌳</div>
            <div className="absolute bottom-2 right-6 text-3xl opacity-80">🏡</div>
            <div className="absolute bottom-0 inset-x-0 h-6 bg-emerald-400/50 rounded-t-full" />

            {placedStickers.map((stk) => {
              const info = AVAILABLE_STICKERS.find(s => s.id === stk.stickerId);
              return (
                <div
                  key={stk.id}
                  style={{
                    left: `${stk.x}%`,
                    top: `${stk.y}%`,
                    transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
                  }}
                  className="absolute text-4xl sm:text-5xl drop-shadow-md pointer-events-none select-none animate-in zoom-in-50 duration-150"
                >
                  {info?.emoji || '⭐'}
                </div>
              );
            })}

            <div className="absolute top-2 inset-x-0 text-center pointer-events-none">
              <span className="text-[11px] font-black bg-white/70 text-slate-700 px-3 py-0.5 rounded-full shadow-xs">
                Tap anywhere to stamp your chosen sticker!
              </span>
            </div>
          </div>

          <div className="w-full bg-white/90 p-2.5 rounded-3xl border-2 border-amber-300 shadow-md mt-2">
            <div className="flex items-center justify-between text-xs font-black text-slate-700 mb-1.5 px-1">
              <span>Choose a sticker to stamp:</span>
              <button
                onClick={() => setPlacedStickers([])}
                className="text-[10px] text-rose-500 font-bold hover:underline cursor-pointer"
              >
                Clear
              </button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {AVAILABLE_STICKERS.map((stk) => (
                <button
                  key={stk.id}
                  onClick={() => {
                    sounds.playTap();
                    setSelectedStickerId(stk.id);
                  }}
                  className={`w-11 h-11 rounded-2xl border-2 shrink-0 flex items-center justify-center text-2xl transition-all cursor-pointer ${
                    selectedStickerId === stk.id
                      ? 'bg-amber-300 border-amber-600 scale-110 shadow-md ring-2 ring-amber-400'
                      : 'bg-slate-50 border-slate-200 hover:scale-105'
                  }`}
                >
                  {stk.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ACHIEVEMENTS & MILESTONES */}
      {activeTab === 'badges' && (
        <div className="flex-1 max-w-md w-full mx-auto my-1 flex flex-col bg-white rounded-3xl p-3.5 sm:p-4 border-4 border-amber-300 shadow-xl overflow-hidden max-h-[460px]">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              Milestones & Achievements
            </h3>
            <span className="text-[11px] font-black bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300">
              {progress.achievements?.filter(a => a.isUnlocked).length || 1} / {progress.achievements?.length || 12} Unlocked
            </span>
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-1.5 mb-2.5 overflow-x-auto pb-1 shrink-0">
            {['all', 'unlocked', 'in_progress'].map((filterKey) => (
              <button
                key={filterKey}
                onClick={() => {
                  sounds.playTap();
                  setAchievementFilter(filterKey as any);
                }}
                className={`px-3 py-1 rounded-xl text-[11px] font-black capitalize cursor-pointer transition-all ${
                  achievementFilter === filterKey
                    ? 'bg-amber-400 text-amber-950 border-b-2 border-amber-600 shadow-xs scale-105'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filterKey === 'all' ? 'All (12)' : filterKey === 'unlocked' ? 'Unlocked ✓' : 'In Progress ⏳'}
              </button>
            ))}
          </div>

          {/* Achievements List */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
            {(progress.achievements || DEFAULT_ACHIEVEMENTS)
              .filter(a => {
                if (achievementFilter === 'unlocked') return a.isUnlocked;
                if (achievementFilter === 'in_progress') return !a.isUnlocked;
                return true;
              })
              .map((item) => {
                const pct = Math.min(100, Math.round((item.currentProgress / item.targetRequirement) * 100));

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (item.isUnlocked) {
                        sounds.playFanfare();
                        triggerCelebration({
                          title: item.title,
                          subtitle: item.description,
                          icon: item.emoji,
                          stars: item.rewardStars,
                        });
                        speakText(`Badge Unlocked: ${item.title}! ${item.description}`);
                      } else {
                        sounds.playTap();
                        speakText(`${item.title}: ${item.description}. Progress: ${item.currentProgress} of ${item.targetRequirement}.`);
                      }
                    }}
                    className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition-all cursor-pointer hover:scale-101 ${
                      item.isUnlocked
                        ? 'bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-amber-300 shadow-xs'
                        : 'bg-slate-50 border-slate-200 opacity-90'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border-2 shadow-inner ${
                      item.isUnlocked ? 'bg-amber-300 border-amber-400' : 'bg-slate-200 border-slate-300'
                    }`}>
                      {item.emoji}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4 className="text-xs sm:text-sm font-black text-slate-800 truncate">{item.title}</h4>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                          item.isUnlocked ? 'bg-amber-200 text-amber-900 border border-amber-300' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {item.isUnlocked ? '✓ Unlocked' : `⭐ +${item.rewardStars}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-1 mb-1.5">{item.description}</p>

                      {/* Progress bar */}
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden border border-slate-300 flex items-center relative">
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            item.isUnlocked
                              ? 'bg-gradient-to-r from-amber-400 to-yellow-500'
                              : 'bg-gradient-to-r from-sky-400 to-blue-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 mt-0.5">
                        <span>Progress: {item.currentProgress} / {item.targetRequirement}</span>
                        <span>{pct}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Footer message */}
      <div className="text-center text-xs font-bold text-amber-900 bg-white/70 py-2 px-3 rounded-2xl border border-amber-200 shadow-xs">
        🌟 Earn stars daily by coloring, learning ABCs, and completing puzzles!
      </div>
    </div>
  );
};
