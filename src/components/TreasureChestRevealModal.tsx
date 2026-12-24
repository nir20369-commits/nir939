import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, Sparkles, ArrowRight, Volume2 } from 'lucide-react';
import { StickerItemDef } from '../data/stickersCatalog';
import { sounds, speakText } from '../services/soundEffects';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import chestOpenHero from '../assets/images/streak_chest_open_hero_1797675882656.jpg';

export interface TreasureRevealPayload {
  title: string;
  subtitle: string;
  rewardStars: number;
  sticker: StickerItemDef | null;
  isNewSticker: boolean;
  chestLabel?: string;
}

interface TreasureChestRevealModalProps {
  reveal: TreasureRevealPayload | null;
  onClose: () => void;
  onViewAlbum?: () => void;
}

const RARITY_STYLES: Record<
  StickerItemDef['rarity'],
  { label: string; textClass: string; glowClass: string; cardBg: string }
> = {
  common: {
    label: 'Common Sticker',
    textClass: 'text-emerald-700',
    glowClass: 'shadow-[0_12px_32px_-8px_rgba(16,185,129,0.45)] border-emerald-300',
    cardBg: 'from-emerald-50 via-white to-teal-50',
  },
  rare: {
    label: 'Rare Sticker',
    textClass: 'text-sky-700',
    glowClass: 'shadow-[0_12px_32px_-8px_rgba(14,165,233,0.5)] border-sky-300',
    cardBg: 'from-sky-50 via-white to-indigo-50',
  },
  epic: {
    label: 'Epic Sticker',
    textClass: 'text-purple-700',
    glowClass: 'shadow-[0_12px_32px_-8px_rgba(168,85,247,0.55)] border-purple-300',
    cardBg: 'from-purple-50 via-white to-fuchsia-50',
  },
  legendary: {
    label: 'Legendary Sticker',
    textClass: 'text-amber-700',
    glowClass: 'shadow-[0_14px_36px_-8px_rgba(245,158,11,0.65)] border-amber-400',
    cardBg: 'from-amber-50 via-yellow-50 to-orange-50',
  },
};

export const TreasureChestRevealModal: React.FC<TreasureChestRevealModalProps> = ({
  reveal,
  onClose,
  onViewAlbum,
}) => {
  const rarityStyle = reveal?.sticker
    ? RARITY_STYLES[reveal.sticker.rarity]
    : RARITY_STYLES.rare;

  return (
    <AnimatePresence>
      {reveal && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={reveal.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-md flex items-center justify-center p-4 select-none"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 24, rotateX: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            style={{ transformPerspective: 1000 }}
            className="relative w-full max-w-md rounded-3xl bg-white overflow-hidden shadow-[0_24px_64px_-12px_rgba(15,23,42,0.45)] border border-white/80"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top 3D Open Chest Artwork Header */}
            <div className="relative h-40 w-full overflow-hidden bg-amber-100">
              <img
                src={chestOpenHero}
                alt="Golden treasure chest bursting with stars"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
              <div className="absolute inset-0 ui-8d-gloss pointer-events-none" />

              {/* Rotating Subtle Golden Rays */}
              <div className="chest-sunbeams absolute inset-0 pointer-events-none opacity-45" />

              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  onClose();
                }}
                aria-label="Close reward popup"
                className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-white/85 backdrop-blur-md text-slate-800 hover:bg-white flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-95"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-3 left-5 right-5 text-white">
                {reveal.chestLabel && (
                  <p className="text-xs font-semibold text-amber-200 leading-tight">
                    {reveal.chestLabel}
                  </p>
                )}
                <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-balance">
                  {reveal.title}
                </h3>
              </div>
            </div>

            {/* Body: Unlocked Surprise Sticker Showcase */}
            <div className="p-5 sm:p-6 space-y-5 text-center">
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                {reveal.subtitle}
              </p>

              {/* Floating 3D Sticker Card */}
              {reveal.sticker && (
                <motion.div
                  initial={{ scale: 0.4, rotate: -14, y: 18 }}
                  animate={{ scale: 1, rotate: 0, y: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 16, delay: 0.12 }}
                  className={`relative mx-auto max-w-[260px] rounded-3xl p-5 bg-gradient-to-br border-2 ${rarityStyle.cardBg} ${rarityStyle.glowClass}`}
                >
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-white shadow-sm border border-white flex items-center justify-center text-5xl animate-float">
                    <span role="img" aria-label={reveal.sticker.name}>
                      {reveal.sticker.emoji}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    <h4 className="text-lg font-black text-slate-900 leading-tight">
                      {reveal.sticker.name}
                    </h4>
                    <p className={`text-xs font-bold ${rarityStyle.textClass}`}>
                      {rarityStyle.label}
                      <span className="mx-1.5 text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-600 font-semibold">
                        {reveal.sticker.packName}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 pt-0.5 leading-snug">
                      {reveal.isNewSticker
                        ? reveal.sticker.description
                        : 'Already in your album · Bonus +20 Stars added!'}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Clean Star Reward Line */}
              <div className="flex items-center justify-center gap-2 py-2.5 border-y border-slate-100 tabular-nums">
                <Star className="w-5 h-5 fill-amber-400 text-amber-600 shrink-0" />
                <span className="text-lg font-black text-slate-900">
                  +{reveal.rewardStars} Stars
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-sm font-semibold text-emerald-700">
                  {reveal.isNewSticker ? 'New sticker saved' : 'Duplicate bonus'}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    const msg = reveal.sticker
                      ? `Wah! You unlocked ${reveal.sticker.name} and won ${reveal.rewardStars} stars!`
                      : `Awesome! You won ${reveal.rewardStars} stars!`;
                    speakText(msg);
                  }}
                  className="min-h-[44px] min-w-[44px] px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors sm:shrink-0"
                  aria-label="Hear reward message"
                >
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">Hear Reward</span>
                </button>

                {onViewAlbum && reveal.sticker && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      sounds.playPop();
                      onClose();
                      onViewAlbum();
                    }}
                    className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Sticker Album</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </motion.button>
                )}

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    onClose();
                  }}
                  className="min-h-[44px] flex-1 px-5 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-black text-sm border-b-3 border-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Awesome!</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
