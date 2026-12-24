import React, { useState } from 'react';
import { UserProgress } from '../types';
import { STICKER_PACKS, StickerPackDef, STICKER_THEME_CATEGORIES, AUDIO_SOUND_PACKS, AudioPackDef } from '../data/stickersCatalog';
import { STAR_SHOP_ITEMS, PaymentItem, TransactionReceipt } from '../services/paymentService';
import { PaymentCheckoutModal } from '../components/PaymentCheckoutModal';
import { sounds, speakText } from '../services/soundEffects';
import { addPlayerStars } from '../services/storage';
import { ShoppingBag, Sparkles, Star, Check, Play, Lock, CreditCard, Wand2, Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { SpringModalOverlay, SpringModalPanel } from '../components/SpringMotion';
import stickerStoreHero from '../assets/images/sticker_store_pastel_shop_1797507938956.jpg';

interface StickerStoreScreenProps {
  onBack: () => void;
  progress: UserProgress;
  onUpdateProgress: (updated: UserProgress) => void;
  onNavigateToAlbum: () => void;
  onNavigateToDesigner?: () => void;
}

export const StickerStoreScreen: React.FC<StickerStoreScreenProps> = ({
  progress,
  onUpdateProgress,
  onNavigateToAlbum,
  onNavigateToDesigner,
}) => {
  const [activeTab, setActiveTab] = useState<'stickers' | 'audio_packs' | 'star_shop'>('stickers');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [purchaseSuccessNotice, setPurchaseSuccessNotice] = useState<string | null>(null);
  const [selectedPaymentItem, setSelectedPaymentItem] = useState<PaymentItem | null>(null);

  const unlockedSet = new Set(progress.unlockedStickers || []);
  const unlockedAudioPacks: string[] = progress.unlockedAudioPacks || [];

  const visiblePacks = selectedTheme === 'all'
    ? STICKER_PACKS
    : STICKER_PACKS.filter((p) => p.stickers.some((s) => s.category === selectedTheme));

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

  const handleBuyAudioPack = (pack: AudioPackDef) => {
    if (progress.totalStars < pack.priceStars) {
      sounds.playBoing();
      setIsRewardedAdOpen(true);
      return;
    }

    sounds.playFanfare();
    const updatedAudioPacks = Array.from(new Set([...unlockedAudioPacks, pack.id]));
    const updated: UserProgress = {
      ...progress,
      totalStars: progress.totalStars - pack.priceStars,
      unlockedAudioPacks: updatedAudioPacks,
    };

    onUpdateProgress(updated);
    setPurchaseSuccessNotice(pack.name);
    speakText(`Unlocked ${pack.name}! Great choice!`);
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
    <div className="flex-1 w-full ui-8d-canvas text-[#263650] p-3 sm:p-4 flex flex-col justify-between overflow-y-auto select-none space-y-3">
      <RewardedAdModal
        isOpen={isRewardedAdOpen}
        onClose={() => setIsRewardedAdOpen(false)}
        onRewardEarned={handleRewardedAdEarn}
        rewardTitle="50 Bonus Stars + 10m 2× Stars"
        rewardStars={50}
        boostMinutes={10}
      />

      <PaymentCheckoutModal
        isOpen={!!selectedPaymentItem}
        item={selectedPaymentItem}
        onClose={() => setSelectedPaymentItem(null)}
        onSuccess={handlePaymentSuccess}
      />

      {/* 3D Cartoon Hero Banner */}
      <div className="max-w-6xl w-full mx-auto space-y-3">
      <GameHeroBanner
        compact
        imageSrc={stickerStoreHero}
        imageAlt="Pastel 3D cartoon sticker boutique filled with sparkly packs and stars"
        kicker="REWARD SHOP"
        title="Sticker & Star Store"
        subtitle="Spend your earned stars to unlock sticker packs, sound packs, and magic boosts!"
        voiceGuide="Welcome to the Sticker and Star Store! Unlock shiny new packs with the stars you earned!"
        borderClassName="border-pink-200"
        bgClassName="bg-gradient-to-br from-pink-100 to-purple-100"
        rightSlot={
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              onNavigateToAlbum();
            }}
            className="min-h-[44px] px-3.5 rounded-[16px] bg-white/92 hover:bg-white text-pink-950 font-black text-xs border-b-[3px] border-pink-300 shadow-md cursor-pointer shrink-0 whitespace-nowrap"
          >
            Open Album
          </button>
        }
      />

      {/* 8D Navigation Tabs: Sticker Packs vs Sound Packs vs Star Shop */}
      <div className="flex items-center justify-center gap-1.5 ui-8d-surface p-1.5 rounded-2xl border-2 border-pink-200 shrink-0">
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('stickers');
          }}
          className={`cartoon-btn-3d min-h-[40px] flex-1 py-2 rounded-xl text-xs font-black cursor-pointer transition-all whitespace-nowrap ${
            activeTab === 'stickers'
              ? 'bg-gradient-to-b from-pink-400 to-pink-600 text-white border-b-3 border-pink-800'
              : 'text-slate-700 bg-white hover:bg-pink-50'
          }`}
        >
          🎨 Sticker Packs
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('audio_packs');
          }}
          className={`cartoon-btn-3d min-h-[40px] flex-1 py-2 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
            activeTab === 'audio_packs'
              ? 'bg-gradient-to-b from-purple-500 to-indigo-600 text-white border-b-3 border-indigo-800'
              : 'text-slate-700 bg-white hover:bg-purple-50'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Sound Packs</span>
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('star_shop');
          }}
          className={`cartoon-btn-3d min-h-[40px] flex-1 py-2 rounded-xl text-xs font-black cursor-pointer transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
            activeTab === 'star_shop'
              ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-b-3 border-emerald-800'
              : 'text-slate-700 bg-white hover:bg-emerald-50'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Star Shop</span>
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
      <SpringModalOverlay
        isOpen={Boolean(purchaseSuccessNotice)}
        onBackdropClick={() => setPurchaseSuccessNotice(null)}
        backdropClassName="bg-slate-950/70"
      >
        {purchaseSuccessNotice && (
          <SpringModalPanel className="bg-gradient-to-b from-purple-600 via-pink-600 to-indigo-700 rounded-3xl p-5 max-w-sm w-full border-4 border-amber-300 shadow-2xl text-center space-y-4 text-white relative">
            <div className="w-20 h-20 bg-amber-400 text-amber-950 rounded-3xl mx-auto flex items-center justify-center text-5xl shadow-lg border-2 border-amber-200 animate-bounce">
              🎁
            </div>

            <div>
              <span className="bg-amber-300 text-amber-950 text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
                PACK UNLOCKED!
              </span>
              <h3 className="text-xl font-black mt-1 leading-tight">{purchaseSuccessNotice} Pack</h3>
              <p className="text-xs text-pink-100 font-bold mt-0.5">
                4 New Digital Stickers Added To Your Album &amp; Coloring Book!
              </p>
            </div>

            {/* Revealed Sticker Badges */}
            <div className="grid grid-cols-4 gap-2 bg-white/20 p-2.5 rounded-2xl border border-white/30">
              {STICKER_PACKS.find((p) => p.name === purchaseSuccessNotice)?.stickers.map((st) => (
                <div
                  key={st.id}
                  className="bg-white text-slate-900 p-2 rounded-xl flex flex-col items-center justify-center border-2 border-amber-300 shadow-md hover:scale-110 transition-transform"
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
          </SpringModalPanel>
        )}
      </SpringModalOverlay>

      {/* Tab 1: STICKER PACKS */}
      {activeTab === 'stickers' && (
        <div className="space-y-3">
          {/* All Thematic Category Filters Visible Together */}
          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            {STICKER_THEME_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setSelectedTheme(cat.id);
                }}
                className={`ui-option-tile min-h-[40px] px-3 py-1.5 rounded-2xl text-xs font-black cursor-pointer border-2 border-b-4 flex items-center gap-1 ${
                  selectedTheme === cat.id
                    ? 'ui-option-tile-active bg-gradient-to-b from-pink-400 to-rose-600 text-white border-rose-800 shadow-xs'
                    : 'bg-white text-pink-900 border-pink-200 hover:bg-pink-50'
                }`}
              >
                <span className="ui-option-icon">{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {onNavigateToDesigner && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onNavigateToDesigner();
              }}
              className="cartoon-btn-3d w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white font-black text-xs border-b-3 border-purple-800 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Wand2 className="w-4 h-4 text-amber-200" />
              <span>Design Your Own Custom Sticker Free! 🎨</span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visiblePacks.map((pack) => {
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
        </div>
      )}

      {/* Tab 2: AUDIO & VOICE SOUND PACKS */}
      {activeTab === 'audio_packs' && (
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-3 text-white shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black">Unlock Sound &amp; Voice Packs</h3>
              <p className="text-[10px] text-purple-100 font-bold">
                Spend stars to unlock custom animal sounds, robot voices and magic chimes!
              </p>
            </div>
            <span className="text-2xl">🔊</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AUDIO_SOUND_PACKS.map((pack) => {
              const isUnlocked = unlockedAudioPacks.includes(pack.id);
              return (
                <div
                  key={pack.id}
                  className="bg-white rounded-3xl p-3.5 border-3 border-purple-200 shadow-sm flex flex-col justify-between space-y-2 relative"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 border-2 border-purple-200 flex items-center justify-center text-3xl shadow-xs shrink-0">
                      {pack.emoji}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 leading-tight">
                        {pack.name}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-bold">
                        {pack.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        sounds.playPop();
                        if (pack.soundType === 'jungle') sounds.playAnimalSynth('lion');
                        else if (pack.soundType === 'space') sounds.playCartoonLaser();
                        else if (pack.soundType === 'magic') sounds.playGiggleChime();
                        else sounds.playFunnySqueak();
                      }}
                      className="cartoon-btn-3d px-3 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-300 cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-purple-600" />
                      <span>Preview</span>
                    </button>

                    {isUnlocked ? (
                      <div className="flex-1 py-2 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-black border border-emerald-200 text-center flex items-center justify-center gap-1">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>UNLOCKED</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleBuyAudioPack(pack)}
                        className="cartoon-btn-3d flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-amber-950 font-black text-xs border-b-3 border-amber-600 shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-4 h-4 text-amber-900" />
                        <span>BUY ({pack.priceStars} ⭐)</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: STAR SHOP (REAL GOOGLE PAY IN-APP PURCHASES) */}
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

      {/* Bottom Prev / Next Shop Section & Album Bar */}
      <div className="bg-white/95 rounded-2xl p-2 border-2 border-purple-200 shadow-xs flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            const tabs: ('stickers' | 'audio_packs' | 'star_shop')[] = ['stickers', 'audio_packs', 'star_shop'];
            const idx = tabs.indexOf(activeTab);
            setActiveTab(tabs[(idx - 1 + tabs.length) % tabs.length]);
          }}
          className="cartoon-btn-3d min-h-[44px] px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-950 text-xs font-black border-b-2 border-purple-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Tab</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            const tabs: ('stickers' | 'audio_packs' | 'star_shop')[] = ['stickers', 'audio_packs', 'star_shop'];
            const idx = tabs.indexOf(activeTab);
            setActiveTab(tabs[(idx + 1) % tabs.length]);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black border-b-2 border-purple-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next Shop Section</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            onNavigateToAlbum();
          }}
          className="cartoon-btn-3d min-h-[44px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black border-b-2 border-amber-600 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Sticker Album</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* AdMob Banner */}
      <AdMobBanner className="shrink-0" />
      </div>
    </div>
  );
};
