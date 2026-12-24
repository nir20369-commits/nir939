import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wand2, Sparkles, Volume2, Lock, Unlock, CheckCircle2 } from 'lucide-react';
import { UserProgress } from '../types';
import {
  MAGICIAN_WAND_THEMES,
  WAND_CHIME_OPTIONS,
  getActiveWandTheme,
  getActiveWandChimeId,
} from '../data/magicianWands';
import { updateWandCustomization } from '../services/storage';
import { sounds } from '../services/soundEffects';
import { triggerMagicBurstFromElement } from './MagicSpellBurst';
import { BOUNCY_TAP_SPRING } from './SpringMotion';

interface ParentWandCustomizerProps {
  progress: UserProgress;
  onUpdateProgress: (next: UserProgress) => void;
  onNotify?: (msg: string) => void;
}

export const ParentWandCustomizer: React.FC<ParentWandCustomizerProps> = ({
  progress,
  onUpdateProgress,
  onNotify,
}) => {
  const activeWand = getActiveWandTheme(progress);
  const activeChimeId = getActiveWandChimeId(progress);
  const allUnlocked = Boolean(progress.parentUnlockedWands);
  const [testingId, setTestingId] = useState<string | null>(null);

  const handleToggleUnlockAll = () => {
    const nextUnlock = !allUnlocked;
    const updated = updateWandCustomization({ parentUnlockedWands: nextUnlock });
    onUpdateProgress(updated);
    sounds.playPop();
    onNotify?.(
      nextUnlock
        ? 'All 5 Magician Wands unlocked for your child!'
        : 'Star-based wand unlocking restored.'
    );
  };

  const handleSelectWand = (wandId: string, requiredStars: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const isUnlocked = allUnlocked || progress.totalStars >= requiredStars;
    const updated = updateWandCustomization({
      wandId,
      parentUnlockedWands: isUnlocked ? progress.parentUnlockedWands : true,
    });
    onUpdateProgress(updated);
    triggerMagicBurstFromElement(e.currentTarget, 'card');
    sounds.playWandWinChime(activeChimeId);
    setTestingId(`wand-${wandId}`);
    window.setTimeout(() => setTestingId((c) => (c === `wand-${wandId}` ? null : c)), 900);
    const chosen = MAGICIAN_WAND_THEMES.find((w) => w.id === wandId);
    onNotify?.(
      chosen
        ? `${chosen.name} equipped${!isUnlocked ? ' (unlocked by parent)' : ''}!`
        : 'Wand updated!'
    );
  };

  const handleSelectChime = (chimeId: string, label: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const updated = updateWandCustomization({ chimeId });
    onUpdateProgress(updated);
    sounds.playWandWinChime(chimeId);
    triggerMagicBurstFromElement(e.currentTarget, 'spark');
    setTestingId(`chime-${chimeId}`);
    window.setTimeout(() => setTestingId((c) => (c === `chime-${chimeId}` ? null : c)), 900);
    onNotify?.(`Sparkle chime set to ${label}!`);
  };

  const handleTestCombo = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerMagicBurstFromElement(e.currentTarget, 'card');
    sounds.playWandWinChime(activeChimeId);
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-violet-200/80 shadow-sm space-y-4">
      {/* Header + Parent Unlock Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              Magic Wand &amp; Sparkle Chime Customizer
            </h3>
            <p className="text-[11px] font-semibold text-slate-500">
              Choose the wand sparkle confetti theme and win chime your child hears across every game.
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={handleToggleUnlockAll}
          className={`min-h-[38px] px-3.5 rounded-2xl text-[11px] font-black border-2 flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
            allUnlocked
              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
              : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-violet-300'
          }`}
        >
          {allUnlocked ? (
            <>
              <Unlock className="w-3.5 h-3.5" />
              <span>All Wands Unlocked</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Unlock All 5 Wands</span>
            </>
          )}
        </motion.button>
      </div>

      {/* Section 1: Visual Wand Sparkle Effect */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-violet-700">
            1. Wand Visual &amp; Confetti Theme
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            Active: {activeWand.wandEmoji} {activeWand.name}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MAGICIAN_WAND_THEMES.map((wand) => {
            const isSelected = activeWand.id === wand.id;
            const starUnlocked = progress.totalStars >= wand.requiredStars;
            const isAvailable = allUnlocked || starUnlocked;

            return (
              <motion.button
                key={wand.id}
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.96 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => handleSelectWand(wand.id, wand.requiredStars, e)}
                className={`p-3 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition-colors bg-gradient-to-br ${wand.cardBg} ${
                  isSelected
                    ? 'border-violet-500 ring-2 ring-violet-200 shadow-xs'
                    : 'border-slate-200 hover:border-violet-300'
                }`}
              >
                <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-2xl shrink-0">
                  {wand.wandEmoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-slate-900 truncate">
                      {wand.name}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {wand.palette.slice(0, 5).map((hex, i) => (
                      <span
                        key={`${wand.id}-${i}`}
                        className="w-3.5 h-3.5 rounded-full border border-slate-300/80 shadow-2xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <span className="text-[10px] font-bold text-slate-500 ml-1 truncate">
                      {isAvailable ? 'Ready' : `${wand.requiredStars} ★ (Parent unlocks)`}
                    </span>
                  </div>
                </div>
                {testingId === `wand-${wand.id}` && (
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Sparkle Chime Sound Selector */}
      <div className="space-y-2 pt-1">
        <span className="text-[11px] font-black uppercase tracking-wider text-fuchsia-700 block">
          2. Win Sparkle Chime Sound
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {WAND_CHIME_OPTIONS.map((chime) => {
            const isSelected = activeChimeId === chime.id;
            return (
              <motion.button
                key={chime.id}
                type="button"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.93 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => handleSelectChime(chime.id, chime.label, e)}
                className={`p-2.5 rounded-2xl border-2 text-center flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-fuchsia-50 border-fuchsia-500 text-fuchsia-950 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-fuchsia-300'
                }`}
              >
                <span className="text-xl leading-none">{chime.emoji}</span>
                <span className="text-[10.5px] font-black leading-tight">{chime.label}</span>
                <span className="text-[9px] font-semibold text-slate-500 leading-tight flex items-center gap-0.5">
                  <Volume2 className={`w-2.5 h-2.5 ${testingId === `chime-${chime.id}` ? 'text-fuchsia-600' : ''}`} />
                  {isSelected ? 'Selected' : 'Tap to hear'}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Live Preview Combo Action */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <p className="text-[11px] font-semibold text-slate-500">
          Changes apply instantly to every game win celebration, quiz streak, and Home wand cast.
        </p>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.94 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={handleTestCombo}
          className="min-h-[42px] px-5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-black text-xs border-b-2 border-violet-900 flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Sparkles className="w-4 h-4" />
          <span>Preview Wand &amp; Chime</span>
        </motion.button>
      </div>
    </div>
  );
};
