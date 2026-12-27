import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { MasteryStarRating } from '../services/progressDatabase';
import { BOUNCY_CARD_SPRING } from './SpringMotion';

interface MasteryStarsProps {
  stars: MasteryStarRating;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  animated?: boolean;
  showLabel?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MasteryStarsProps['size']>, { icon: string; gap: string; text: string }> = {
  xs: { icon: 'w-3.5 h-3.5', gap: 'gap-0.5', text: 'text-[10px]' },
  sm: { icon: 'w-4 h-4', gap: 'gap-1', text: 'text-xs' },
  md: { icon: 'w-6 h-6', gap: 'gap-1.5', text: 'text-xs' },
  lg: { icon: 'w-9 h-9 sm:w-10 sm:h-10', gap: 'gap-2', text: 'text-sm' },
};

const MASTERY_LABELS: Record<MasteryStarRating, string> = {
  0: 'Not yet mastered',
  1: 'Good Job! · 1/3 Mastery',
  2: 'Great Work! · 2/3 Mastery',
  3: 'Perfect Master! · 3/3 Mastery',
};

/**
 * Reusable 1–3 Star Level Mastery Rating indicator.
 * Shows crisp filled golden stars vs subtle frosted empty slots with optional spring pop.
 */
export const MasteryStars: React.FC<MasteryStarsProps> = ({
  stars,
  size = 'sm',
  animated = false,
  showLabel = false,
  className = '',
}) => {
  const dims = SIZE_CLASSES[size];

  return (
    <div
      className={`inline-flex flex-col items-center justify-center select-none ${className}`}
      aria-label={`${stars} out of 3 mastery stars`}
    >
      <div className={`inline-flex items-center ${dims.gap}`}>
        {[1, 2, 3].map((idx) => {
          const earned = idx <= stars;
          const starNode = (
            <Star
              className={`${dims.icon} ${
                idx === 2 && size === 'lg' ? '-translate-y-1.5 scale-110' : ''
              } transition-transform ${
                earned
                  ? 'fill-amber-400 text-amber-500 drop-shadow-[0_2px_4px_rgba(245,158,11,0.45)]'
                  : 'fill-slate-200/70 text-slate-400/75'
              }`}
            />
          );

          if (!animated) {
            return <span key={idx}>{starNode}</span>;
          }

          return (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0.35, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ ...BOUNCY_CARD_SPRING, delay: (idx - 1) * 0.14 }}
            >
              {starNode}
            </motion.span>
          );
        })}
      </div>

      {showLabel && (
        <span className={`mt-1 font-extrabold tracking-tight text-amber-900 ${dims.text}`}>
          {MASTERY_LABELS[stars]}
        </span>
      )}
    </div>
  );
};
