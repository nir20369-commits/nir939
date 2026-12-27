import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Check,
  Crown,
  Glasses,
  Shirt,
  Sparkles,
  Wand2,
  X,
  Star,
  Ban,
  Home,
} from 'lucide-react';
import { PetCharacterId, UserProgress } from '../types';
import {
  PET_CHARACTERS,
  PET_WARDROBE_ITEMS,
  buyOrEquipPetItem,
  saveStoredProgress,
  selectPetCharacter,
} from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { LayeredCartoonPet } from './LayeredCartoonPet';
import {
  SpringModalOverlay,
  SpringModalPanel,
  BOUNCY_CARD_SPRING,
  BOUNCY_TAP_SPRING,
  BOUNCY_TAB_SPRING,
} from './SpringMotion';

interface PetAvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  onProgressUpdate: (updated: UserProgress) => void;
  onOpenPetRoom?: () => void;
}

type CustomizerSlot = 'hat' | 'glasses' | 'outfit';

const SLOT_TABS: {
  id: CustomizerSlot;
  label: string;
  emptyLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'hat', label: 'Hats', emptyLabel: 'No Hat', icon: Crown },
  { id: 'glasses', label: 'Glasses', emptyLabel: 'No Glasses', icon: Glasses },
  { id: 'outfit', label: 'Outfits', emptyLabel: 'No Outfit', icon: Shirt },
];

export const PetAvatarCustomizerModal: React.FC<PetAvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  progress,
  onProgressUpdate,
  onOpenPetRoom,
}) => {
  const [activeSlot, setActiveSlot] = useState<CustomizerSlot>('hat');
  const [reactionLine, setReactionLine] = useState('Pick hats, glasses & outfits for your buddy!');
  const [petBounceKey, setPetBounceKey] = useState(0);
  const [burstHearts, setBurstHearts] = useState<number[]>([]);

  const pet = progress.petBuddy || {
    petId: 'lion' as PetCharacterId,
    hunger: 75,
    happiness: 80,
    energy: 85,
    hatId: null,
    outfitId: 'bowtie_red',
    glassesId: null,
    unlockedItems: ['bowtie_red', 'party_cap', 'explorer_cap', 'star_vest', 'round_specs'],
    treatsFedCount: 0,
  };

  const activeChar = PET_CHARACTERS.find((c) => c.id === pet.petId) || PET_CHARACTERS[0];
  const slotItems = PET_WARDROBE_ITEMS.filter((item) => item.slot === activeSlot);

  const equippedForSlot =
    activeSlot === 'hat' ? pet.hatId : activeSlot === 'glasses' ? pet.glassesId : pet.outfitId;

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
    onProgressUpdate(updated);
    setPetBounceKey((k) => k + 1);
    triggerHeartBurst();
    const meta = PET_CHARACTERS.find((c) => c.id === petId);
    if (meta) {
      setReactionLine(meta.voiceGreeting);
      speakText(meta.voiceGreeting);
    }
  };

  const handleItemTap = (itemId: string) => {
    const res = buyOrEquipPetItem(itemId);
    if (!res.ok) {
      sounds.playBoing();
      const msg = res.reason || 'Earn more stars in ABC or Games!';
      setReactionLine(msg);
      speakText(msg);
      return;
    }

    onProgressUpdate(res.progress);
    setPetBounceKey((k) => k + 1);
    triggerHeartBurst();

    if (res.action === 'unlocked') {
      sounds.playMissionCompleteCheer();
      try {
        confetti({ particleCount: 55, spread: 70, origin: { y: 0.55 } });
      } catch {}
    } else {
      sounds.playCartoonChime();
    }

    if (res.item) {
      const msg =
        res.action === 'unequipped'
          ? `${res.item.name} removed! Try another style!`
          : res.item.reactionLine;
      setReactionLine(msg);
      speakText(msg);
    }
  };

  const handleClearCurrentSlot = () => {
    const slotKey =
      activeSlot === 'hat' ? 'hatId' : activeSlot === 'glasses' ? 'glassesId' : 'outfitId';
    if (!pet[slotKey]) return;
    sounds.playTap();
    const nextProgress: UserProgress = {
      ...progress,
      petBuddy: {
        ...pet,
        [slotKey]: null,
      },
    };
    saveStoredProgress(nextProgress);
    onProgressUpdate(nextProgress);
    setPetBounceKey((k) => k + 1);
    setReactionLine('Clean look! Pick any style you like.');
  };

  const handleSurpriseLook = () => {
    const ownedSet = new Set(pet.unlockedItems || []);
    const pickRandomOwned = (slot: CustomizerSlot) => {
      const pool = PET_WARDROBE_ITEMS.filter(
        (item) => item.slot === slot && (item.costStars === 0 || ownedSet.has(item.id))
      );
      if (pool.length === 0) return null;
      return pool[Math.floor(Math.random() * pool.length)].id;
    };

    const randomHat = pickRandomOwned('hat');
    const randomGlasses = pickRandomOwned('glasses');
    const randomOutfit = pickRandomOwned('outfit');

    const nextProgress: UserProgress = {
      ...progress,
      petBuddy: {
        ...pet,
        hatId: randomHat,
        glassesId: randomGlasses,
        outfitId: randomOutfit,
        happiness: Math.min(100, (pet.happiness ?? 80) + 5),
      },
    };
    saveStoredProgress(nextProgress);
    onProgressUpdate(nextProgress);
    setPetBounceKey((k) => k + 1);
    triggerHeartBurst();
    sounds.playStarPopBurst(1.15);
    const msg = `Surprise style ready for ${activeChar.name}!`;
    setReactionLine(msg);
    speakText(msg);
  };

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="bg-[#F5F9FF] w-full max-w-4xl max-h-[92vh] rounded-[28px] border-2 border-[#B8D8FF] shadow-2xl flex flex-col overflow-hidden select-none">
        {/* Crisp Modal Header */}
        <div className="bg-gradient-to-r from-[#2563EB] via-[#6366F1] to-[#7C3AED] px-4 sm:px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-[16px] bg-white/20 border border-white/30 flex items-center justify-center text-2xl shrink-0">
              {activeChar.emoji}
            </span>
            <div className="min-w-0">
              <h2 className="font-['Fredoka','Nunito',sans-serif] text-lg sm:text-xl font-bold tracking-tight leading-tight truncate">
                Pet Avatar Customizer
              </h2>
              <p className="text-xs font-semibold text-white/90 truncate">
                Dress up {activeChar.name} with hats, glasses &amp; outfits
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="px-3 py-1.5 rounded-[12px] bg-white/20 border border-white/30 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 tabular-nums whitespace-nowrap">
              <Star className="w-4 h-4 fill-[#FACC15] text-[#FDE047]" />
              <span>{progress.totalStars}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onClose();
              }}
              aria-label="Close Pet Avatar Customizer"
              className="min-w-[44px] min-h-[44px] rounded-[14px] bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* LEFT: Interactive Glowing Pet Stage & Pet Selector */}
          <div className="lg:col-span-5 bg-white rounded-[24px] p-4 border-2 border-[#C8DCF8] shadow-[inset_0_2px_0_rgba(255,255,255,1),0_10px_22px_-12px_rgba(17,31,56,0.18),0_4px_0_rgba(172,200,240,0.82)] space-y-3.5">
            <motion.div
              onClick={() => {
                sounds.playGiggleChime();
                triggerHeartBurst();
                setPetBounceKey((k) => k + 1);
                speakText(`Hehe! Main hoon ${activeChar.name}!`);
              }}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.97 }}
              transition={BOUNCY_TAP_SPRING}
              className={`magic-glow-border relative rounded-[20px] bg-gradient-to-b ${activeChar.bgGradient} border-2 border-white p-4 flex flex-col items-center justify-center min-h-[240px] cursor-pointer overflow-hidden shadow-inner`}
            >
              {burstHearts.map((id) => (
                <motion.span
                  key={id}
                  initial={{ opacity: 1, y: 10, scale: 0.7 }}
                  animate={{ opacity: 0, y: -56, scale: 1.45 }}
                  transition={{ duration: 0.8 }}
                  className="absolute top-10 text-2xl pointer-events-none z-20"
                >
                  💖
                </motion.span>
              ))}

              <motion.div
                key={`${pet.petId}-${petBounceKey}`}
                initial={{ scale: 0.9, y: 6 }}
                animate={{ scale: 1, y: [0, -4, 0] }}
                transition={{
                  scale: BOUNCY_CARD_SPRING,
                  y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                }}
              >
                <LayeredCartoonPet
                  petId={pet.petId}
                  hatId={pet.hatId}
                  outfitId={pet.outfitId}
                  glassesId={pet.glassesId}
                  className="w-40 h-40 sm:w-48 sm:h-48"
                />
              </motion.div>

              <div className="mt-1.5 w-full bg-white rounded-[14px] px-3 py-2 border border-[#D5E3F8] text-center text-xs font-extrabold text-[#111F38] shadow-2xs">
                &ldquo;{reactionLine}&rdquo;
              </div>
            </motion.div>

            {/* Quick Surprise Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleSurpriseLook}
              className="cartoon-btn-3d w-full min-h-[44px] px-4 py-2 rounded-[14px] bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white font-extrabold text-xs sm:text-sm border-b-[3px] border-b-[#4338CA] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Wand2 className="w-4 h-4 shrink-0" />
              <span>Surprise Style</span>
            </motion.button>

            {/* Pet Companion Switcher */}
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-[#435775]">Choose Pet Buddy</div>
              <div className="grid grid-cols-6 gap-1.5">
                {PET_CHARACTERS.map((char) => {
                  const selected = char.id === pet.petId;
                  return (
                    <motion.button
                      key={char.id}
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={() => handleSelectPet(char.id)}
                      title={char.name}
                      aria-label={`Select ${char.name}`}
                      className={`min-h-[46px] rounded-[13px] border-2 border-b-[3px] flex items-center justify-center text-2xl cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#FFF5D6] border-[#F59E0B] border-b-[#D97706] ring-2 ring-[#FDE68A]'
                          : 'bg-[#F8FBFF] border-[#D5E3F8] border-b-[#B8CEEF] hover:bg-[#EFF5FF]'
                      }`}
                    >
                      {char.emoji}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Hats / Glasses / Outfits Wardrobe Selector */}
          <div className="lg:col-span-7 bg-white rounded-[24px] p-4 sm:p-5 border-2 border-[#C8DCF8] shadow-[inset_0_2px_0_rgba(255,255,255,1),0_10px_22px_-12px_rgba(17,31,56,0.18),0_4px_0_rgba(172,200,240,0.82)] space-y-4">
            {/* Slot Tabs */}
            <div
              role="tablist"
              aria-label="Customize Pet Wardrobe Category"
              className="grid grid-cols-3 gap-1.5 p-1.5 rounded-[16px] bg-[#EFF5FF] border border-[#CFE0F7]"
            >
              {SLOT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeSlot === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      sounds.playTap();
                      setActiveSlot(tab.id);
                    }}
                    className={`relative min-h-[44px] px-3 py-2 rounded-[12px] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                      active ? 'text-white' : 'text-[#111F38] hover:bg-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="petCustomizerSlotPill"
                        transition={BOUNCY_TAB_SPRING}
                        className="absolute inset-0 rounded-[12px] bg-gradient-to-b from-[#3B82F6] to-[#2563EB] shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 w-4 h-4 shrink-0" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Wardrobe Grid for Active Slot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option to remove/none for this slot */}
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.96 }}
                transition={BOUNCY_CARD_SPRING}
                onClick={handleClearCurrentSlot}
                className={`ui-8d-card-spring rounded-[18px] p-3.5 border-2 flex items-center justify-between gap-3 text-left cursor-pointer ${
                  !equippedForSlot
                    ? 'border-[#3B82F6] bg-[#EFF6FF] ring-2 ring-[#BFDBFE]'
                    : 'border-[#D5E3F8] hover:border-[#93C5FD]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-[13px] bg-[#F2F7FF] border border-[#D5E3F8] flex items-center justify-center text-[#435775] shrink-0">
                    <Ban className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#111F38] truncate">
                      {SLOT_TABS.find((t) => t.id === activeSlot)?.emptyLabel}
                    </div>
                    <div className="text-[11px] font-semibold text-[#435775]">Natural look</div>
                  </div>
                </div>
                {!equippedForSlot && (
                  <span className="px-2.5 py-1 rounded-[10px] bg-[#2563EB] text-white font-extrabold text-xs shrink-0 whitespace-nowrap">
                    Active
                  </span>
                )}
              </motion.button>

              {slotItems.map((item, idx) => {
                const isOwned =
                  item.costStars === 0 || (pet.unlockedItems || []).includes(item.id);
                const isEquipped = equippedForSlot === item.id;
                const canAfford = progress.totalStars >= item.costStars;

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...BOUNCY_CARD_SPRING, delay: idx * 0.025 }}
                    whileHover={{ y: -3, scale: 1.015 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleItemTap(item.id)}
                    className={`ui-8d-card-spring rounded-[18px] p-3.5 border-2 flex items-center justify-between gap-3 text-left cursor-pointer ${
                      isEquipped
                        ? 'magic-glow-border border-[#6366F1] bg-[#EEF2FF]'
                        : isOwned || canAfford
                        ? 'border-[#D5E3F8] hover:border-[#3B82F6]'
                        : 'border-[#E2E8F0] opacity-80'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-[13px] bg-[#FFF8E6] border border-[#F5D687] flex items-center justify-center text-2xl shrink-0">
                        {item.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-[#111F38] truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] font-semibold text-[#435775]">
                          {isEquipped ? 'Wearing now' : isOwned ? 'Unlocked' : 'Star unlock'}
                        </div>
                      </div>
                    </div>

                    {isEquipped ? (
                      <span className="px-2.5 py-1.5 rounded-[10px] bg-[#16A34A] text-white font-extrabold text-xs inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>On</span>
                      </span>
                    ) : isOwned ? (
                      <span className="px-3 py-1.5 rounded-[10px] bg-[#E6F1FF] text-[#1D4ED8] border border-[#BED8FC] font-extrabold text-xs shrink-0 whitespace-nowrap">
                        Wear
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-[10px] bg-[#FFE5A5] text-[#111F38] border border-[#E5B84B] font-extrabold text-xs inline-flex items-center gap-1 tabular-nums shrink-0 whitespace-nowrap">
                        <Sparkles className="w-3 h-3 text-[#B45309]" />
                        <span>{item.costStars} ★</span>
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Footer Action Buttons */}
            <div className="pt-2 border-t border-[#E2ECFA] flex flex-wrap items-center justify-end gap-2.5">
              {onOpenPetRoom && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    onClose();
                    onOpenPetRoom();
                  }}
                  className="min-h-[46px] px-4 py-2 rounded-[14px] bg-[#EFF5FF] hover:bg-[#DCEEFF] text-[#1D4ED8] border-2 border-[#BED8FC] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-4 h-4 shrink-0" />
                  <span>Full Pet Room</span>
                </motion.button>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playCartoonChime();
                  onClose();
                }}
                className="cartoon-btn-3d min-h-[46px] px-6 py-2 rounded-[14px] bg-gradient-to-b from-[#22C55E] to-[#16A34A] text-white font-extrabold text-xs sm:text-sm border-b-[3px] border-b-[#15803D] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Done</span>
              </motion.button>
            </div>
          </div>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
