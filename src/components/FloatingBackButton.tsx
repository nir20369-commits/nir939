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
        className="pointer-events-auto min-h-[44px] pl-2.5 pr-4 rounded-full bg-white hover:bg-[#F0F9FF] border-2 border-[#BAE6FD] shadow-[0_8px_18px_-8px_rgba(2,132,199,0.34),0_3px_0_#7DD3FC] text-[#0F172A] font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer select-none"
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
