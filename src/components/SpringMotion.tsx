import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export const BOUNCY_MODAL_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 23,
  mass: 0.72,
};

export const BOUNCY_CARD_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 22,
  mass: 0.72,
};

export const BOUNCY_CARD_PRESS_SPRING = {
  type: 'spring' as const,
  stiffness: 560,
  damping: 24,
  mass: 0.6,
};

export const BOUNCY_TAP_SPRING = {
  type: 'spring' as const,
  stiffness: 540,
  damping: 21,
  mass: 0.58,
};

export const BOUNCY_TAB_SPRING = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 30,
  mass: 0.7,
};

interface SpringModalOverlayProps {
  isOpen: boolean;
  onBackdropClick?: () => void;
  children: React.ReactNode;
  backdropClassName?: string;
  align?: 'center' | 'bottom';
}

/**
 * Reusable GPU-composited backdrop + AnimatePresence container
 * giving every modal dialog smooth spring entrance & exit physics.
 */
export const SpringModalOverlay: React.FC<SpringModalOverlayProps> = ({
  isOpen,
  onBackdropClick,
  children,
  backdropClassName = 'bg-slate-950/65',
  align = 'center',
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          onClick={onBackdropClick}
          className={`fixed inset-0 z-50 flex ${
            align === 'bottom' ? 'items-end p-2' : 'items-center p-3 sm:p-4'
          } justify-center ${backdropClassName} select-none`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface SpringModalPanelProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  fromBottom?: boolean;
}

export const SpringModalPanel: React.FC<SpringModalPanelProps> = ({
  children,
  className = '',
  onClick,
  fromBottom = false,
}) => {
  return (
    <motion.div
      initial={
        fromBottom
          ? { opacity: 0, y: 48, scale: 0.96 }
          : { opacity: 0, scale: 0.84, y: 20 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        fromBottom
          ? { opacity: 0, y: 36, scale: 0.97 }
          : { opacity: 0, scale: 0.9, y: 10 }
      }
      transition={BOUNCY_MODAL_SPRING}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
