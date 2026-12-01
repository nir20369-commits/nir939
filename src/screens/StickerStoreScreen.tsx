import React, { useState } from 'react';
import { UserProgress } from '../types';
import { STICKER_PACKS, StickerPackDef } from '../data/stickersCatalog';
import { STAR_SHOP_ITEMS, PaymentItem, TransactionReceipt } from '../services/paymentService';
import { PaymentCheckoutModal } from '../components/PaymentCheckoutModal';
import { sounds } from '../services/soundEffects';
import { addPlayerStars } from '../services/storage';
import { ArrowLeft, ShoppingBag, Star, Sparkles, Check, Play, Lock, CreditCard } from 'lucide-react';
import { AdMobBanner } from '../components/AdMobBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';

interface StickerStoreScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onUpdateProgress: (updated: UserProgress) => void;
  onNavigateToAlbum: () => void;
}

export const StickerStoreScreen: React.FC<StickerStoreScreenProps> = ({
  onBack,
  progress,
  onUpdateProgress,
  onNavigateToAlbum,
}) => {
  const [activeTab, setActiveTab] = useState<'stickers' | 'star_shop'>('stickers');
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [purchaseSuccessNotice, setPurchaseSuccessNotice] = useState<string | null>(null);
  const [selectedPaymentItem, setSelectedPaymentItem] = useState<PaymentItem | null>(null);

  const unlockedSet = new Set(progress.unlockedStickers || []);

  const handleBuyPack = (pack: StickerPackDef) => {
    if (progress.totalStars < pack.priceStars) {
      sounds.playBoing();
      setIsRewardedAdOpen(true);
      return;
    }

    sounds.playFanfare();

    // Deduct stars & add stickers
    const newStickerIds = pack.stickers.map((s) => s.id);
    const updatedUnlocked = Array.from(new Set([...(progress.unlockedStickers || []), ...newStickerIds]));

    const updated: UserProgress = {
      ...progress,
      totalStars: progress.totalStars - pack.priceStars,
      unlockedStickers: updatedUnlocked,
    };

    onUpdateProgress(updated);
    setPurchaseSuccessNotice(pack.name);
  };

  const handleRewardedAdEarn = (bonusStars: number) => {
    sounds.playFanfare();
    const updated = addPlayerStars(bonusStars);
    onUpdateProgress(updated);
  };

  const handlePaymentSuccess = (receipt: TransactionReceipt, updatedProgress: UserProgress) => {
    onUpdateProgress(updatedProgress);
  };

  return (
    <div className="flex-1 w-full bg-[#FFF5F8] text-[#29354A] p-3 sm:p-4 flex flex-col justify-between overflow-y-auto select-none space-y-3">
      <RewardedAdModal
        isOpen={isRewardedAdOpen}
        onClose={() => setIsRewardedAdOpen(false)}
        onRewardEarned={handleRewardedAdEarn}
        rewardTitle="50 Bonus Stars"
        rewardStars={50}
      />

      <PaymentCheckoutModal
        isOpen={!!selectedPaymentItem}
        item={selectedPaymentItem}
        onClose={() => setSelectedPaymentItem(null)}
        onSuccess={handlePaymentSuccess}
      />

      {/* Top Header */}
      <div className="flex items-center justify-between bg-white p-2.5 rounded-3xl border-2 border-pink-200 shadow-xs shrink-0">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-pink-100 hover:bg-pink-200 text-pink-950 flex items-center justify-center cursor-pointer border-b-2 border-pink-300"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <h1 className="text-base sm:text-lg font-black text-pink-950 leading-tight flex items-center justify-center gap-1.5">
            <span>🛍️</span> Sticker & Star Store
          </h1>
          <p className="text-[10px] sm:text-xs font-bold text-pink-700">
            Collect sticker packs & buy star bundles with Google Pay!
          </p>
        </div>

        {/* Player Star Balance */}
        <div className="flex items-center gap-1 bg-amber-100 px-3 py-1 rounded-2xl border-2 border-amber-300 font-black text-xs text-amber-950">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span>{progress.totalStars} Stars</span>
        </div>
      </div>

      {/* Navigation Tabs: Sticker Packs vs Star Shop */}
      <div className="flex items-center justify-center gap-2 bg-white p-1.5 rounded-2xl border-2 border-pink-200 shrink-0">
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('stickers');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
            activeTab === 'stickers'
              ? 'bg-pink-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          🎨 Sticker Packs
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('star_shop');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center justify-center gap-1 ${
            activeTab === 'star_shop'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>⭐ Star Shop (Google Pay)</span>
        </button>
      </div>

      {/* Earn Free Stars Banner */}
      <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 rounded-3xl p-3 text-white shadow-sm flex items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-xl shrink-0 animate-bounce">
            🎬
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black">Need Free Stars?</h3>
            <p className="text-[10px] text-amber-100 font-bold">
              Watch a 5s clip to get +50 FREE Stars instantly!
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            sounds.playPop();
            setIsRewardedAdOpen(true);
          }}
          className="cartoon-btn-3d px-3 py-1.5 rounded-2xl bg-white text-amber-950 font-black text-xs shrink-0 border-b-2 border-amber-300 cursor-pointer flex items-center gap-1 shadow-xs"
        >
          <Play className="w-3.5 h-3.5 fill-amber-950" />
          <span>+50 STARS</span>
        </button>
      </div>

      {/* 3D Sticker Reveal Modal */}
      {purchaseSuccessNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200 select-none">
          <div className="bg-gradient-to-b from-purple-600 via-pink-600 to-indigo-700 rounded-3xl p-5 max-w-sm w-full border-4 border-amber-300 shadow-2xl text-center space-y-4 text-white relative animate-in zoom-in-90 duration-300">
            <div className="w-20 h-20 bg-amber-400 text-amber-950 rounded-3xl mx-auto flex items-center justify-center text-5xl shadow-lg border-2 border-amber-200 animate-bounce">
              🎁
            </div>

            <div>
              <span className="bg-amber-300 text-amber-950 text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
                PACK UNLOCKED!
              </span>
              <h3 className="text-xl font-black mt-1 leading-tight">{purchaseSuccessNotice} Pack</h3>
              <p className="text-xs text-pink-100 font-bold mt-0.5">
                4 New Digital Stickers Added To Your Album & Coloring Book!
              </p>
            </div>

            {/* Revealed Sticker Badges */}
            <div className="grid grid-cols-4 gap-2 bg-white/20 p-2.5 rounded-2xl border border-white/30 backdrop-blur-xs">
              {STICKER_PACKS.find((p) => p.name === purchaseSuccessNotice)?.stickers.map((st) => (
                <div
                  key={st.id}
                  className="bg-white text-slate-900 p-2 rounded-xl flex flex-col items-center justify-center border-2 border-amber-300 shadow-md hover:scale-110 transition-transform animate-in zoom-in-50 duration-500"
                >
                  <span className="text-3xl mb-0.5">{st.emoji}</span>
                  <span className="text-[9px] font-black truncate max-w-full">{st.name}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setPurchaseSuccessNotice(null)}
                className="cartoon-btn-3d flex-1 py-3 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs rounded-2xl border-b-4 border-amber-700 shadow-md cursor-pointer"
              >
                KEEP SHOPPING 🛍️
              </button>
              <button
                onClick={() => {
                  setPurchaseSuccessNotice(null);
                  onNavigateToAlbum();
                }}
                className="cartoon-btn-3d flex-1 py-3 bg-white hover:bg-slate-100 text-purple-950 font-black text-xs rounded-2xl border-b-4 border-slate-300 shadow-md cursor-pointer"
              >
                VIEW ALBUM 📖
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: STICKER PACKS */}
      {activeTab === 'stickers' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {STICKER_PACKS.map((pack) => {
            const packStickerIds = pack.stickers.map((s) => s.id);
            const isFullyUnlocked = packStickerIds.every((id) => unlockedSet.has(id));

            return (
              <div
                key={pack.id}
                className="bg-white rounded-3xl p-3.5 border-3 border-pink-200 shadow-sm flex flex-col justify-between space-y-2 relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-pink-50 border-2 border-pink-200 flex items-center justify-center text-3xl shadow-xs shrink-0">
                      {pack.emoji}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 leading-tight">
                        {pack.name}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-bold line-clamp-1">
                        {pack.description}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${pack.badgeColor}`}
                  >
                    {pack.stickers.length} Stickers
                  </span>
                </div>

                {/* Preview stickers */}
                <div className="flex items-center gap-2 bg-pink-50/60 p-2 rounded-2xl border border-pink-100 justify-around">
                  {pack.stickers.map((st) => (
                    <div
                      key={st.id}
                      className="w-10 h-10 rounded-xl bg-white border border-pink-200 flex items-center justify-center text-2xl shadow-2xs"
                      title={st.name}
                    >
                      {st.emoji}
                    </div>
                  ))}
                </div>

                {/* Action button */}
                {isFullyUnlocked ? (
                  <div className="w-full py-2 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-black border border-emerald-200 text-center flex items-center justify-center gap-1">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>PACK UNLOCKED!</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleBuyPack(pack)}
                    className="cartoon-btn-3d w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-amber-950 font-black text-xs border-b-3 border-amber-600 shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-amber-900" />
                    <span>BUY PACK ({pack.priceStars} STARS)</span>
                    <Star className="w-3.5 h-3.5 fill-amber-950 text-amber-950" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: STAR SHOP (REAL GOOGLE PAY IN-APP PURCHASES) */}
      {activeTab === 'star_shop' && (
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-3 text-white shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black">Official Google Pay In-App Store</h3>
              <p className="text-[10px] text-emerald-100 font-bold">
                Buy star bundles instantly with 100% secure checkout!
              </p>
            </div>
            <span className="text-2xl">💳</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STAR_SHOP_ITEMS.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-3.5 border-3 border-emerald-200 shadow-sm flex flex-col justify-between space-y-2 relative"
              >
                {item.isPopular && (
                  <span className="absolute top-2 right-2 bg-amber-400 text-amber-950 text-[9px] font-black px-2 py-0.5 rounded-full border border-amber-500 shadow-2xs">
                    MOST POPULAR ⭐
                  </span>
                )}

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center text-3xl shadow-xs shrink-0">
                    {item.badgeEmoji}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-800 leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sounds.playPop();
                    setSelectedPaymentItem(item);
                  }}
                  className="cartoon-btn-3d w-full py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-xs border-b-3 border-emerald-800 shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>BUY WITH GPAY / CARD (${item.priceUsd.toFixed(2)})</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AdMob Banner */}
      <AdMobBanner className="shrink-0" />
    </div>
  );
};
