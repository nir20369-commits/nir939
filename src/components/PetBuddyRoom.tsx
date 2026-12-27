import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, Utensils, Shirt, Check, Palette, X, Wand2 } from 'lucide-react';
import { PetCharacterId, SavedArtwork, UserProgress } from '../types';
import {
  PET_CHARACTERS,
  PET_FOOD_ITEMS,
  PET_WARDROBE_ITEMS,
  selectPetCharacter,
  feedPetBuddy,
  buyOrEquipPetItem,
  getPetRoomArtwork,
  savePetRoomArtwork,
  getSavedArtworks,
} from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from './SpringMotion';
import { LayeredCartoonPet } from './LayeredCartoonPet';
import { PetAvatarCustomizerModal } from './PetAvatarCustomizerModal';

interface PetBuddyRoomProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
}

export const PetBuddyRoom: React.FC<PetBuddyRoomProps> = ({
  progress,
  onUpdateProgress,
}) => {
  const [subMode, setSubMode] = useState<'feed' | 'dress'>('feed');
  const [isChewing, setIsChewing] = useState(false);
  const [buddyBubble, setBuddyBubble] = useState(
    'Mujhe yummy treats khilao aur naye kapde pehnao!'
  );
  const [burstHearts, setBurstHearts] = useState<number[]>([]);
  const [wallArt, setWallArt] = useState(() => getPetRoomArtwork());
  const [savedArts, setSavedArts] = useState<SavedArtwork[]>(() => getSavedArtworks().slice(0, 6));
  const [previewWallModal, setPreviewWallModal] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Keep Pet Buddy wall frame always synced with the child's latest saved coloring pages
  useEffect(() => {
    const syncRoomArt = () => {
      setWallArt(getPetRoomArtwork());
      setSavedArts(getSavedArtworks().slice(0, 6));
    };
    syncRoomArt();
    window.addEventListener('focus', syncRoomArt);
    return () => window.removeEventListener('focus', syncRoomArt);
  }, [progress.coloringSavedCount]);

  const pet = progress.petBuddy || {
    petId: 'lion' as PetCharacterId,
    hunger: 75,
    happiness: 80,
    energy: 85,
    hatId: null,
    outfitId: 'bowtie_red',
    glassesId: null,
    unlockedItems: ['bowtie_red', 'party_cap'],
    treatsFedCount: 0,
  };

  const activeChar =
    PET_CHARACTERS.find((c) => c.id === pet.petId) || PET_CHARACTERS[0];

  const triggerHeartBurst = () => {
    const id = Date.now() + Math.random();
    setBurstHearts((prev) => [...prev, id]);
    window.setTimeout(() => {
      setBurstHearts((prev) => prev.filter((x) => x !== id));
    }, 850);
  };

  const handleSelectPet = (petId: PetCharacterId) => {
    sounds.playPop();
    const updated = selectPetCharacter(petId);
    onUpdateProgress(updated);
    const meta = PET_CHARACTERS.find((c) => c.id === petId);
    if (meta) {
      setBuddyBubble(meta.voiceGreeting);
      speakText(meta.voiceGreeting);
    }
  };

  const handleFeed = (foodId: string) => {
    const res = feedPetBuddy(foodId);
    if (!res.ok) {
      sounds.playBoing();
      setBuddyBubble(res.reason || 'More stars needed!');
      speakText(res.reason || 'Earn more stars in ABC or Games!');
      return;
    }

    onUpdateProgress(res.progress);
    sounds.playGiggleChime();
    sounds.playStarPopBurst(1.1);
    setIsChewing(true);
    triggerHeartBurst();
    window.setTimeout(() => setIsChewing(false), 950);

    if (res.item) {
      setBuddyBubble(res.item.reactionLine);
      speakText(res.item.reactionLine);
    }
  };

  const handleWardrobeAction = (itemId: string) => {
    const res = buyOrEquipPetItem(itemId);
    if (!res.ok) {
      sounds.playBoing();
      setBuddyBubble(res.reason || 'Earn more stars to unlock this!');
      speakText(res.reason || 'Win more stars to unlock!');
      return;
    }

    onUpdateProgress(res.progress);
    if (res.action === 'unlocked') {
      sounds.playMissionCompleteCheer();
      try {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
      } catch {}
    } else {
      sounds.playCartoonChime();
    }
    triggerHeartBurst();

    if (res.item) {
      const msg =
        res.action === 'unequipped'
          ? `${res.item.name} utar diya! Kuch aur pehnao!`
          : res.item.reactionLine;
      setBuddyBubble(msg);
      speakText(msg);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT STAGE: Interactive 3D Cartoon Pet Buddy */}
      <section className="lg:col-span-5 bg-white rounded-3xl p-4 sm:p-5 border-2 border-amber-300 shadow-md space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              {activeChar.name} ({activeChar.hindiTag})
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Treats Fed: <span className="tabular-nums font-black text-amber-700">{pet.treatsFedCount || 0}</span> · Stars Available: <span className="tabular-nums font-black text-amber-700">{progress.totalStars} ★</span>
            </p>
          </div>
          <Heart className="w-5 h-5 text-rose-500 fill-rose-400 shrink-0" />
        </div>

        {/* Interactive Pet Backdrop */}
        <motion.div
          onClick={() => {
            sounds.playGiggleChime();
            triggerHeartBurst();
            speakText(`Hehe! Main hoon ${activeChar.name}!`);
          }}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.97 }}
          transition={BOUNCY_TAP_SPRING}
          className={`relative rounded-3xl bg-gradient-to-b ${activeChar.bgGradient} border-2 border-amber-200 p-4 flex flex-col items-center justify-center min-h-[250px] cursor-pointer overflow-hidden`}
        >
          {burstHearts.map((id) => (
            <motion.span
              key={id}
              initial={{ opacity: 1, y: 10, scale: 0.7 }}
              animate={{ opacity: 0, y: -55, scale: 1.5 }}
              transition={{ duration: 0.8 }}
              className="absolute top-12 text-2xl pointer-events-none z-20"
            >
              💖
            </motion.span>
          ))}

          {/* Framed Coloring Masterpiece Hanging on the Pet Buddy Room Wall */}
          {wallArt && wallArt.dataUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sounds.playCartoonChime();
                triggerHeartBurst();
                const line = `Wow! Aapki ${wallArt.title} painting mere room me bahut sundar lag rahi hai!`;
                setBuddyBubble(line);
                speakText(line);
                setPreviewWallModal(true);
              }}
              title={`Admire ${wallArt.title}`}
              className="ui-option-tile absolute top-3 right-3 z-20 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-amber-50 p-1.5 border-4 border-amber-500 shadow-lg rotate-2 cursor-pointer flex flex-col items-center justify-center overflow-hidden hover:scale-105 transition-transform"
            >
              <img
                src={wallArt.dataUrl}
                alt={`Framed painting: ${wallArt.title}`}
                className="w-full h-full object-contain bg-white rounded-lg"
              />
            </button>
          )}

          <motion.div
            animate={isChewing ? { scale: [1, 1.08, 0.96, 1.05, 1] } : { y: [0, -5, 0] }}
            transition={{ duration: isChewing ? 0.5 : 2.6, repeat: isChewing ? 1 : Infinity, ease: 'easeInOut' }}
          >
            <LayeredCartoonPet
              petId={pet.petId}
              hatId={pet.hatId}
              outfitId={pet.outfitId}
              glassesId={pet.glassesId}
              isChewing={isChewing}
            />
          </motion.div>

          <div className="mt-2 w-full bg-white/90 rounded-2xl px-3.5 py-2 border border-amber-200 text-center text-xs font-black text-slate-800 shadow-2xs">
            &quot;{buddyBubble}&quot;
          </div>
        </motion.div>

        {/* Care Meters */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Tummy', value: pet.hunger, barCls: 'from-amber-400 to-orange-500' },
            { label: 'Happy', value: pet.happiness, barCls: 'from-pink-400 to-rose-500' },
            { label: 'Energy', value: pet.energy, barCls: 'from-emerald-400 to-teal-500' },
          ].map((stat) => (
            <div key={stat.label} className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-black text-slate-700 tabular-nums">
                <span>{stat.label}</span>
                <span>{stat.value}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${stat.barCls} transition-all duration-300`}
                  style={{ width: `${stat.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Switch Pet Companion Row */}
        <div className="space-y-1.5">
          <div className="text-xs font-black text-slate-700">Choose Your Pet Friend</div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PET_CHARACTERS.map((char) => {
              const selected = char.id === pet.petId;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handleSelectPet(char.id)}
                  title={char.name}
                  className={`min-h-[54px] rounded-2xl border-2 border-b-4 flex items-center justify-center text-2xl cursor-pointer transition-all ${
                    selected
                      ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300 scale-105'
                      : 'bg-slate-50 border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  {char.emoji}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hang Your Saved Coloring Art on the Wall */}
        <div className="space-y-1.5 pt-2 border-t border-amber-100">
          <div className="flex items-center justify-between gap-2 text-xs font-black text-slate-700">
            <span className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-rose-500" />
              <span>Pet Room Wall Art</span>
            </span>
            {wallArt && (
              <span className="text-[11px] font-bold text-amber-700 truncate max-w-[160px]">
                {wallArt.title}
              </span>
            )}
          </div>
          {savedArts.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {savedArts.map((art) => {
                const isHung = wallArt?.id === art.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      savePetRoomArtwork({ id: art.id, title: art.title, dataUrl: art.dataUrl });
                      setWallArt({ id: art.id, title: art.title, dataUrl: art.dataUrl, hungAt: Date.now() });
                      const line = `Yay! ${art.title} ab wall par lag gayi!`;
                      setBuddyBubble(line);
                      speakText(line);
                    }}
                    title={`Hang ${art.title} on wall`}
                    className={`ui-option-tile min-h-[54px] aspect-square rounded-xl border-2 overflow-hidden bg-white p-0.5 cursor-pointer ${
                      isHung ? 'border-amber-500 ring-2 ring-amber-300' : 'border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    {art.dataUrl ? (
                      <img
                        src={art.dataUrl}
                        alt={art.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-xl flex items-center justify-center w-full h-full">🎨</span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs font-semibold text-slate-600 bg-amber-50/70 border border-amber-200/70 rounded-2xl px-3.5 py-3">
              Color a picture and tap Save Art to hang your painting right on your pet&apos;s wall!
            </p>
          )}
        </div>
      </section>

      {/* RIGHT DECK: Feed Treats & Dress Up Wardrobe */}
      <section className="lg:col-span-7 bg-white rounded-3xl p-4 sm:p-5 border-2 border-amber-300 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Pet Care &amp; Style Shop
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Use earned stars to feed yummy treats or unlock cool outfits!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl shrink-0">
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setSubMode('feed');
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                subMode === 'feed'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span>Feed Treats</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setSubMode('dress');
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                subMode === 'dress'
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Shirt className="w-4 h-4" />
              <span>Dress Up</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setIsCustomizerOpen(true);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="w-4 h-4" />
              <span>Customizer</span>
            </button>
          </div>
        </div>

        {subMode === 'feed' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PET_FOOD_ITEMS.map((food, idx) => {
              const canAfford = progress.totalStars >= food.costStars;
              return (
                <motion.button
                  key={food.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...BOUNCY_CARD_SPRING, delay: idx * 0.03 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleFeed(food.id)}
                  className={`ui-8d-card rounded-2xl p-3.5 border-2 border-b-4 flex items-center justify-between gap-3 text-left cursor-pointer ${
                    canAfford
                      ? 'bg-emerald-50/70 border-emerald-200 border-b-emerald-400 hover:border-emerald-400'
                      : 'bg-slate-50 border-slate-200 border-b-slate-300 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-12 h-12 rounded-2xl bg-white border border-emerald-200 flex items-center justify-center text-2xl shadow-2xs shrink-0">
                      {food.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-black text-slate-900 truncate">
                        {food.name}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500 tabular-nums">
                        +{food.hungerBoost} Tummy · +{food.happinessBoost} Happy
                      </div>
                    </div>
                  </div>

                  <span className="px-3 py-1.5 rounded-xl bg-amber-300 text-amber-950 font-black text-xs tabular-nums shrink-0 whitespace-nowrap">
                    {food.costStars} ★
                  </span>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PET_WARDROBE_ITEMS.map((item, idx) => {
              const isOwned =
                item.costStars === 0 || (pet.unlockedItems || []).includes(item.id);
              const isEquipped =
                pet.hatId === item.id ||
                pet.outfitId === item.id ||
                pet.glassesId === item.id;
              const canAfford = progress.totalStars >= item.costStars;

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...BOUNCY_CARD_SPRING, delay: idx * 0.03 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleWardrobeAction(item.id)}
                  className={`ui-8d-card rounded-2xl p-3.5 border-2 border-b-4 flex items-center justify-between gap-3 text-left cursor-pointer ${
                    isEquipped
                      ? 'bg-indigo-50 border-indigo-400 border-b-indigo-600 ring-2 ring-indigo-300'
                      : isOwned || canAfford
                      ? 'bg-white border-amber-200 border-b-amber-400 hover:border-amber-400'
                      : 'bg-slate-50 border-slate-200 border-b-slate-300 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl shadow-2xs shrink-0">
                      {item.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-black text-slate-900 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500 capitalize">
                        {item.slot}
                      </div>
                    </div>
                  </div>

                  {isEquipped ? (
                    <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-white font-black text-xs flex items-center gap-1 shrink-0 whitespace-nowrap">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>On</span>
                    </span>
                  ) : isOwned ? (
                    <span className="px-3 py-1.5 rounded-xl bg-indigo-100 text-indigo-900 font-black text-xs shrink-0 whitespace-nowrap">
                      Wear
                    </span>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl bg-amber-300 text-amber-950 font-black text-xs flex items-center gap-1 tabular-nums shrink-0 whitespace-nowrap">
                      <Sparkles className="w-3 h-3" />
                      <span>{item.costStars} ★</span>
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </section>

      {/* Big Framed Painting Admire Modal */}
      {previewWallModal && wallArt && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewWallModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-4 sm:p-5 border-4 border-amber-400 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-base sm:text-lg font-black text-slate-900 truncate">
                  {wallArt.title}
                </h4>
                <p className="text-xs font-bold text-amber-700">
                  Hanging in {activeChar.name}&apos;s Room!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewWallModal(false)}
                className="min-w-[44px] min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Close painting preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl border-4 border-amber-300 bg-white p-2 overflow-hidden shadow-inner">
              {wallArt.dataUrl ? (
                <img
                  src={wallArt.dataUrl}
                  alt={`Framed artwork: ${wallArt.title}`}
                  className="w-full aspect-square object-contain"
                />
              ) : (
                <div className="w-full aspect-square flex items-center justify-center text-6xl">🎨</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPreviewWallModal(false)}
              className="cartoon-btn-3d w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black text-base cursor-pointer border-b-4 border-orange-700"
            >
              Awesome!
            </button>
          </motion.div>
        </div>
      )}

      <PetAvatarCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        progress={progress}
        onProgressUpdate={onUpdateProgress}
      />
    </div>
  );
};
