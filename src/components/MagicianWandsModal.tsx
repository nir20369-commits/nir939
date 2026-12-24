import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Sparkles, Star, Wand2, X } from 'lucide-react';
import { UserProgress } from '../types';
import {
  MAGICIAN_WAND_THEMES,
  MagicianWandTheme,
  getActiveWandTheme,
  getMagicianRankInfo,
} from '../data/magicianWands';
import { equipMagicianWand } from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import {
  BOUNCY_CARD_SPRING,
  BOUNCY_TAP_SPRING,
  SpringModalOverlay,
  SpringModalPanel,
} from './SpringMotion';
import { triggerMagicBurstFromElement } from './MagicSpellBurst';

interface MagicianWandsModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  onProgressUpdate: (updated: UserProgress) => void;
}

export const MagicianWandsModal: React.FC<MagicianWandsModalProps> = ({
  isOpen,
  onClose,
  progress,
  onProgressUpdate,
}) => {
  const totalStars = progress.totalStars || 0;
  const rank = getMagicianRankInfo(totalStars);
  const activeWand = getActiveWandTheme(progress);

  const handleEquipOrPreview = (
    wand: MagicianWandTheme,
    e: React.MouseEvent<HTMLElement>
  ) => {
    const isUnlocked = totalStars >= wand.requiredStars;
    if (!isUnlocked) {
      sounds.playTap();
      const needed = wand.requiredStars - totalStars;
      speakText(`${wand.name} unlock karne ke liye ${needed} stars aur jeeto!`);
      return;
    }

    triggerMagicBurstFromElement(e.currentTarget, 'spell', wand.ringColor, {
      x: e.clientX,
      y: e.clientY,
    });
    sounds.playStarPopBurst(1.18);
    const updated = equipMagicianWand(wand.id);
    onProgressUpdate(updated);
    speakText(wand.cheerHindi);
  };

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="ui-promax-panel w-full max-w-2xl max-h-[88vh] rounded-[28px] border border-white/95 flex flex-col overflow-hidden bg-gradient-to-b from-white via-[#F9FBFF] to-[#EEF5FF]">
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 bg-white/90 border-b border-[#E3ECF9] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[16px] bg-gradient-to-br from-[#F3EFFF] to-[#DFD3FF] border border-white shadow-xs flex items-center justify-center text-2xl shrink-0">
              {activeWand.wandEmoji}
            </div>
            <div className="min-w-0">
              <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] leading-tight truncate">
                Magician Wands &amp; Ranks
              </h2>
              <p className="text-xs font-semibold text-[#5C6F8C] truncate">
                Collect stars to unlock new ranks &amp; colorful tap sparkles!
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playTap();
              onClose();
            }}
            aria-label="Close Magician Wands"
            className="w-10 h-10 rounded-[14px] bg-[#EFF4FC] hover:bg-[#E1EAF9] text-[#425573] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Current Rank Showcase Banner */}
          <div className="ui-8d-card-spring rounded-[22px] border border-white p-4 sm:p-5 bg-gradient-to-r from-[#EEF6FF] via-[#F4EEFF] to-[#FFF6E9]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-[16px] bg-white border border-[#DCE7FA] shadow-xs flex items-center justify-center text-2xl">
                  {rank.emoji}
                </span>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#5A6D8A]">
                    Your Magician Rank
                  </div>
                  <div className="font-['Fredoka','Nunito',sans-serif] text-xl font-bold text-[#1A2B49]">
                    {rank.title}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-[14px] bg-white border border-amber-200 shadow-xs font-extrabold text-sm text-amber-800 tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{totalStars} Stars</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-3 rounded-full bg-white/90 border border-[#DCE6F7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4FA1FF] via-[#7A79F6] to-[#B07CFF] transition-all duration-300"
                  style={{ width: `${rank.pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-[#526582]">
                <span>Equipped: {activeWand.wandEmoji} {activeWand.name}</span>
                <span>
                  {rank.isMaxRank
                    ? 'All Ranks Unlocked!'
                    : `${rank.starsLeft} ★ to ${rank.nextTitle}`}
                </span>
              </div>
            </div>
          </div>

          {/* 5 Star-Unlocked Wand Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {MAGICIAN_WAND_THEMES.map((wand) => {
              const isUnlocked = totalStars >= wand.requiredStars;
              const isEquipped = activeWand.id === wand.id;

              return (
                <motion.div
                  key={wand.id}
                  whileHover={isUnlocked ? { y: -3, transition: BOUNCY_CARD_SPRING } : undefined}
                  className={`ui-8d-card-spring rounded-[22px] border p-4 flex flex-col justify-between gap-3 bg-gradient-to-br ${
                    wand.cardBg
                  } ${
                    isEquipped
                      ? 'border-[#4C91E8] ring-2 ring-[#9EC8FF]'
                      : isUnlocked
                      ? 'border-white/95'
                      : 'border-slate-200/80 opacity-85'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-12 h-12 rounded-[16px] bg-white border border-white shadow-xs flex items-center justify-center text-2xl shrink-0">
                        {isUnlocked ? wand.wandEmoji : '🔒'}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-[#526582] flex items-center gap-1">
                          <span>{wand.rankEmoji}</span>
                          <span>{wand.rankTitle} Rank</span>
                        </div>
                        <h3 className="font-['Fredoka','Nunito',sans-serif] text-base font-bold text-[#1A2B49] truncate">
                          {wand.name}
                        </h3>
                      </div>
                    </div>

                    <span className="text-xs font-extrabold text-amber-800 whitespace-nowrap shrink-0 tabular-nums">
                      {wand.requiredStars === 0 ? 'Free' : `${wand.requiredStars} ★`}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-[#5A6D8A] leading-relaxed">
                    {wand.description}
                  </p>

                  {/* Sparkle Color Swatches */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5" aria-label="Wand sparkle colors">
                      {wand.palette.slice(0, 4).map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="w-4 h-4 rounded-full border border-white shadow-xs"
                        />
                      ))}
                    </div>

                    <motion.button
                      type="button"
                      data-magic-fx="custom"
                      whileHover={isUnlocked ? { scale: 1.04 } : undefined}
                      whileTap={{ scale: 0.94 }}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={(e) => handleEquipOrPreview(wand, e)}
                      className={`min-h-[40px] px-4 rounded-[13px] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                        isEquipped
                          ? 'bg-[#2B7AE0] text-white shadow-xs'
                          : isUnlocked
                          ? 'bg-white hover:bg-[#EAF3FF] text-[#1F539E] border border-[#C6DDFC]'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {isEquipped ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Equipped · Test</span>
                        </>
                      ) : isUnlocked ? (
                        <>
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>Equip Wand</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Need {wand.requiredStars - totalStars} ★</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Helpful hint */}
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#526582] pt-1">
            <Sparkles className="w-4 h-4 text-[#7B59DC]" />
            <span>Your equipped wand changes magic tap sparkles across every game!</span>
          </div>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
