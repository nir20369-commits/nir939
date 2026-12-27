import React from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';

interface GameHeroBannerProps {
  imageSrc: string;
  imageAlt: string;
  title: string;
  subtitle: string;
  kicker?: string;
  voiceGuide?: string;
  borderClassName?: string;
  bgClassName?: string;
  compact?: boolean;
  rightSlot?: React.ReactNode;
  className?: string;
}

/**
 * Unified Pro Max 3D Cartoon Hero Banner for toddler game & learning screens.
 * - Full-bleed rounded 3D artwork with soft contrast scrim for clear legibility
 * - Zero cluttered badge pills; clean typography + working Voice Guide button
 * - Compact height preserves generous interactive gameplay space above the fold
 */
export const GameHeroBanner: React.FC<GameHeroBannerProps> = ({
  imageSrc,
  imageAlt,
  title,
  subtitle,
  kicker,
  voiceGuide,
  borderClassName = 'border-[#DCE6F7]',
  bgClassName = 'bg-gradient-to-br from-[#DCEEFF] to-[#EFE9FF]',
  compact = false,
  rightSlot,
  className = '',
}) => {
  const handleListen = () => {
    sounds.playCartoonChime();
    speakText(voiceGuide || `${title}! ${subtitle}`);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      className={`magic-glow-border relative w-full overflow-hidden rounded-[24px] sm:rounded-[28px] border-2 ${borderClassName} ${bgClassName} shadow-[0_14px_30px_-14px_rgba(17,31,56,0.28),0_5px_0_rgba(162,196,242,0.85)] ${
        compact ? 'min-h-[124px] sm:min-h-[144px]' : 'min-h-[148px] sm:min-h-[176px]'
      } flex flex-col justify-end shrink-0 select-none ${className}`}
    >
      {imageSrc && imageSrc.trim() ? (
        <motion.img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          animate={{ scale: [1, 1.04, 1], x: [0, -4, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          onError={(e) => {
            e.currentTarget.style.opacity = '0';
          }}
          className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.06] saturate-[1.1] will-change-transform"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B33]/88 via-[#0F1B33]/35 to-transparent pointer-events-none" />

      <div className="relative z-10 w-full p-4 sm:p-5 flex items-end justify-between gap-3 text-white">
        <div className="min-w-0 max-w-xl space-y-0.5 sm:space-y-1">
          {kicker && (
            <p className="text-[11px] sm:text-xs font-extrabold text-amber-200 tracking-wide truncate">
              {kicker}
            </p>
          )}
          <h2 className="text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight leading-[1.15] drop-shadow-sm truncate">
            {title}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug line-clamp-2 drop-shadow-sm">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            onClick={handleListen}
            aria-label={`Listen to ${title}`}
            title="Hear voice guide"
            className="min-h-[44px] min-w-[44px] px-3 sm:px-3.5 rounded-[14px] bg-white hover:bg-[#EFF6FF] text-[#1D4ED8] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 shadow-md border border-white border-b-[3px] border-b-[#B8D0F5] cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Listen</span>
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
};
