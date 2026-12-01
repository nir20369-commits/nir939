import React, { useState } from 'react';
import { UserProgress } from '../types';
import { STICKER_PACKS, getAllStickersCatalog, StickerItemDef } from '../data/stickersCatalog';
import { sounds } from '../services/soundEffects';
import { ArrowLeft, Sparkles, Lock, ShoppingBag, Filter, Award } from 'lucide-react';
import { AdMobBanner } from '../components/AdMobBanner';

interface StickerAlbumScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onNavigateToStore: () => void;
}

export const StickerAlbumScreen: React.FC<StickerAlbumScreenProps> = ({
  onBack,
  progress,
  onNavigateToStore,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [activeStickerModal, setActiveStickerModal] = useState<StickerItemDef | null>(null);

  const allStickers = getAllStickersCatalog();
  const unlockedIds = new Set(progress.unlockedStickers || []);

  // Built-in basic stickers unlocked by default
  const defaultUnlocked = ['star_gold', 'crown', 'heart', 'balloon_red', 'happy_sun', 'baby_lion', 'rainbow', 'trophy'];
  defaultUnlocked.forEach((id) => unlockedIds.add(id));

  const filteredStickers = allStickers.filter((st) => {
    const isUnl = unlockedIds.has(st.id);
    if (filterMode === 'unlocked' && !isUnl) return false;
    if (filterMode === 'locked' && isUnl) return false;
    if (selectedCategory !== 'all' && st.packId !== selectedCategory && st.category !== selectedCategory) return false;
    return true;
  });

  const unlockedCount = allStickers.filter((st) => unlockedIds.has(st.id)).length;

  return (
    <div className="flex-1 w-full bg-[#FAF5FF] text-[#29354A] p-3 sm:p-4 flex flex-col justify-between overflow-y-auto select-none space-y-3">
      {/* Top Header */}
      <div className="flex items-center justify-between bg-white p-2.5 rounded-3xl border-2 border-purple-200 shadow-xs shrink-0">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-purple-100 hover:bg-purple-200 text-purple-950 flex items-center justify-center cursor-pointer border-b-2 border-purple-300"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <h1 className="text-base sm:text-lg font-black text-purple-950 leading-tight flex items-center justify-center gap-1.5">
            <span>📖</span> Sticker Album
          </h1>
          <p className="text-[10px] sm:text-xs font-bold text-purple-700">
            Collected {unlockedCount} of {allStickers.length} Digital Stickers!
          </p>
        </div>

        <button
          onClick={() => {
            sounds.playPop();
            onNavigateToStore();
          }}
          className="cartoon-btn-3d px-3 py-1.5 rounded-2xl bg-gradient-to-r from-pink-400 to-purple-500 text-white font-black text-xs shrink-0 border-b-2 border-purple-700 cursor-pointer flex items-center gap-1 shadow-xs"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>STORE</span>
        </button>
      </div>

      {/* Progress Stats Banner */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 rounded-3xl p-3 text-white shadow-sm flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-2xl shrink-0">
            ✨
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black">Album Progress</h3>
            <p className="text-[10px] text-purple-100 font-bold">
              Decorate your drawings in Coloring Book with these stickers!
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-sm sm:text-base font-black bg-white/20 px-3 py-1 rounded-2xl border border-white/30">
            {unlockedCount} / {allStickers.length}
          </span>
        </div>
      </div>

      {/* Category Tabs & Filters */}
      <div className="space-y-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => {
              sounds.playPop();
              setSelectedCategory('all');
            }}
            className={`px-3 py-1.5 rounded-2xl text-xs font-black shrink-0 transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-white text-purple-900 border border-purple-200'
            }`}
          >
            All Packs
          </button>
          {STICKER_PACKS.map((pack) => (
            <button
              key={pack.id}
              onClick={() => {
                sounds.playPop();
                setSelectedCategory(pack.id);
              }}
              className={`px-3 py-1.5 rounded-2xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === pack.id
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-white text-purple-900 border border-purple-200'
              }`}
            >
              <span>{pack.emoji}</span>
              <span>{pack.name}</span>
            </button>
          ))}
        </div>

        {/* Filter Unlocked vs Locked */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black uppercase text-purple-950 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-purple-600" />
            <span>Filter</span>
          </span>
          <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-purple-200 text-[10px] font-black">
            <button
              onClick={() => setFilterMode('all')}
              className={`px-2 py-0.5 rounded-xl cursor-pointer ${
                filterMode === 'all' ? 'bg-purple-500 text-white' : 'text-slate-600'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterMode('unlocked')}
              className={`px-2 py-0.5 rounded-xl cursor-pointer ${
                filterMode === 'unlocked' ? 'bg-emerald-500 text-white' : 'text-slate-600'
              }`}
            >
              Unlocked ({unlockedCount})
            </button>
            <button
              onClick={() => setFilterMode('locked')}
              className={`px-2 py-0.5 rounded-xl cursor-pointer ${
                filterMode === 'locked' ? 'bg-rose-500 text-white' : 'text-slate-600'
              }`}
            >
              Locked ({allStickers.length - unlockedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Stickers Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {filteredStickers.map((sticker) => {
          const isUnlocked = unlockedIds.has(sticker.id);
          return (
            <button
              key={sticker.id}
              onClick={() => {
                sounds.playPop();
                setActiveStickerModal(sticker);
              }}
              className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-between text-center relative transition-all cursor-pointer ${
                isUnlocked
                  ? 'bg-white border-purple-300 shadow-xs hover:border-purple-500 hover:scale-105'
                  : 'bg-slate-100 border-slate-300 opacity-70 grayscale'
              }`}
            >
              {!isUnlocked && (
                <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center">
                  <Lock className="w-3 h-3" />
                </div>
              )}

              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-3xl my-1">
                {sticker.emoji}
              </div>

              <span className="text-[10px] font-black text-slate-800 line-clamp-1 mt-1">
                {sticker.name}
              </span>

              <span
                className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full mt-0.5 ${
                  sticker.rarity === 'legendary'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : sticker.rarity === 'epic'
                    ? 'bg-purple-100 text-purple-800 border border-purple-300'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {sticker.rarity}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detail Sticker Modal */}
      {activeStickerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-5 max-w-xs w-full border-4 border-purple-300 shadow-2xl text-center space-y-3 relative">
            <div className="w-20 h-20 rounded-3xl bg-purple-100 border-2 border-purple-200 mx-auto flex items-center justify-center text-5xl shadow-sm">
              {activeStickerModal.emoji}
            </div>

            <h3 className="text-base font-black text-slate-800 leading-tight">
              {activeStickerModal.name}
            </h3>

            <span className="text-xs font-black bg-purple-100 text-purple-900 px-2.5 py-0.5 rounded-full inline-block">
              Pack: {activeStickerModal.packName}
            </span>

            <p className="text-xs text-slate-600 font-semibold">
              {activeStickerModal.description}
            </p>

            {unlockedIds.has(activeStickerModal.id) ? (
              <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-200 text-xs font-black">
                ✓ Unlocked & Ready in Coloring Book!
              </div>
            ) : (
              <button
                onClick={() => {
                  sounds.playPop();
                  setActiveStickerModal(null);
                  onNavigateToStore();
                }}
                className="cartoon-btn-3d w-full py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black text-xs border-b-2 border-purple-800 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Unlock Pack in Store ({activeStickerModal.costStars} Stars)</span>
              </button>
            )}

            <button
              onClick={() => setActiveStickerModal(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 underline block mx-auto cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* AdMob Policy Safe Banner */}
      <AdMobBanner className="shrink-0" />
    </div>
  );
};
