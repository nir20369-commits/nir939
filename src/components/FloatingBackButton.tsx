import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { sounds } from '../services/soundEffects';
import { BOUNCY_TAP_SPRING } from './SpringMotion';

interface FloatingBackButtonProps {
  onBack: () => void;
  label?: string;
  rightSlot?: React.ReactNode;
}

/**
 * Frosted 8D glass floating back bar for full-screen play modes.
 * Uses sticky positioning inside the scrollable play container so it floats
 * cleanly over full-screen content while staying inside optional device frames.
 */
export const FloatingBackButton: React.FC<FloatingBackButtonProps> = ({
  onBack,
  label = 'Back',
  rightSlot,
}) => {
  return (
    <div className="sticky top-0 z-30 w-full pointer-events-none px-3 pt-3 sm:px-4 sm:pt-4 -mb-14 flex items-center justify-between gap-2">
      <motion.button
        type="button"
        whileHover={{ scale: 1.05, y: -1 }}
        whileTap={{ scale: 0.9 }}
        transition={BOUNCY_TAP_SPRING}
        onClick={() => {
          sounds.playTap();
          onBack();
        }}
        aria-label={`Go back to Home`}
        className="pointer-events-auto min-h-[44px] pl-2.5 pr-4 rounded-full bg-white/80 hover:bg-white/95 backdrop-blur-xl border-2 border-white/95 shadow-[0_10px_28px_-10px_rgba(22,56,110,0.38),0_3px_0_rgba(182,206,238,0.65),inset_0_1.5px_0_rgba(255,255,255,1)] text-slate-800 font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer select-none"
      >
        <span className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-white flex items-center justify-center shadow-xs">
          <ArrowLeft className="w-4 h-4 stroke-[2.75]" />
        </span>
        <span>{label}</span>
      </motion.button>

      {rightSlot && (
        <div className="pointer-events-auto flex items-center gap-2">
          {rightSlot}
        </div>
      )}
    </div>
  );
};
