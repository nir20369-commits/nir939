import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, Square, ChevronLeft, ChevronRight, Sparkles, Play } from 'lucide-react';
import { SoundWaveVisualizer } from './SoundWaveVisualizer';
import { BOUNCY_TAP_SPRING, SpringModalOverlay, SpringModalPanel } from './SpringMotion';
import { sounds, speakText } from '../services/soundEffects';

export interface SoundPreviewItem {
  id: string;
  title: string;
  subtitle?: string;
  categoryLabel: string;
  emoji?: string;
  imageSrc?: string;
  soundWord?: string;
  funFact?: string;
  gradient?: string;
  playSound: () => void;
  speechText?: string;
}

interface SoundPreviewModalProps {
  isOpen: boolean;
  items: SoundPreviewItem[];
  initialIndex: number;
  onClose: () => void;
  headerTitle?: string;
}

export const SoundPreviewModal: React.FC<SoundPreviewModalProps> = ({
  isOpen,
  items,
  initialIndex,
  onClose,
  headerTitle = 'Real Sound Preview',
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bounceTick, setBounceTick] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setIndex(Math.max(0, Math.min(items.length - 1, initialIndex)));
      setIsPlaying(false);
    }
  }, [isOpen, initialIndex, items.length]);

  const current = items[index] || items[0];

  const handlePlay = useCallback(() => {
    if (!current) return;
    setIsPlaying(true);
    setBounceTick((t) => t + 1);
    current.playSound();
    window.setTimeout(() => {
      setIsPlaying(false);
    }, 1800);
  }, [current]);

  const handleSpeak = useCallback(() => {
    if (!current) return;
    setBounceTick((t) => t + 1);
    speakText(current.speechText || `${current.title}! ${current.funFact || ''}`);
  }, [current]);

  const handleStop = useCallback(() => {
    sounds.stopActiveRealSound();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setIsPlaying(false);
  }, []);

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    handleStop();
    sounds.playTap();
    setIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length, handleStop]);

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    handleStop();
    sounds.playTap();
    setIndex((prev) => (prev + 1) % items.length);
  }, [items.length, handleStop]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleStop();
        onClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, handleStop, handleNext, handlePrev]);

  useEffect(() => {
    if (!isOpen) return;
    const t = window.setTimeout(() => {
      handlePlay();
    }, 160);
    return () => window.clearTimeout(t);
    // Auto-play whenever modal opens or user steps to next/prev item
  }, [isOpen, index, handlePlay]);

  if (!isOpen || !current) return null;

  return (
    <SpringModalOverlay
      isOpen={isOpen}
      backdropClassName="bg-slate-950/55 backdrop-blur-sm z-[120]"
      onBackdropClick={() => {
        handleStop();
        onClose();
      }}
    >
      <SpringModalPanel
        className="relative w-full max-w-md rounded-[30px] bg-white/95 backdrop-blur-xl border-4 border-white shadow-[0_24px_60px_rgba(15,23,42,0.35)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gradient Header */}
        <div
          className={`bg-gradient-to-r ${
            current.gradient || 'from-indigo-500 via-purple-500 to-pink-500'
          } px-5 py-3.5 text-white flex items-center justify-between gap-2`}
        >
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-white/85">
              {current.categoryLabel} · {index + 1}/{items.length}
            </p>
            <h3 className="font-['Fredoka','Nunito',sans-serif] text-lg sm:text-xl font-bold truncate">
              {headerTitle}
            </h3>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08, rotate: 6 }}
            whileTap={{ scale: 0.88 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              handleStop();
              onClose();
            }}
            aria-label="Close sound preview"
            className="w-10 h-10 rounded-full bg-white/25 hover:bg-white/35 text-white flex items-center justify-center cursor-pointer shrink-0 border border-white/40"
          >
            <X className="w-5 h-5 stroke-[2.6]" />
          </motion.button>
        </div>

        {/* Body Stage */}
        <div className="p-5 flex flex-col items-center text-center space-y-3.5">
          {/* Bouncy Visual Card */}
          <AnimatePresence mode="wait">
            <motion.button
              key={`${current.id}-${bounceTick}`}
              type="button"
              onClick={handlePlay}
              initial={{ scale: 0.86, rotate: -3, opacity: 0.85 }}
              animate={{ scale: isPlaying ? [1, 1.08, 1] : 1, rotate: isPlaying ? [-2, 2, 0] : 0, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              whileHover={{ scale: 1.06, rotate: 2 }}
              whileTap={{ scale: 0.86, rotate: -3 }}
              transition={
                isPlaying
                  ? {
                      scale: { type: 'tween', duration: 0.55, ease: 'easeInOut' },
                      rotate: { type: 'tween', duration: 0.55, ease: 'easeInOut' },
                      opacity: { duration: 0.2 },
                    }
                  : { type: 'spring', stiffness: 420, damping: 16 }
              }
              className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[28px] bg-gradient-to-br from-sky-50 via-white to-amber-50 border-4 border-white shadow-[0_12px_28px_rgba(79,70,229,0.18)] flex items-center justify-center overflow-hidden cursor-pointer p-3"
              title={`Tap to replay ${current.title} sound`}
            >
              {current.imageSrc ? (
                <img
                  src={current.imageSrc}
                  alt={current.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain rounded-[18px]"
                />
              ) : (
                <span className="text-7xl sm:text-8xl select-none drop-shadow-sm">
                  {current.emoji || '🔊'}
                </span>
              )}
              {isPlaying && (
                <span className="absolute inset-0 rounded-[24px] ring-4 ring-amber-400/80 pointer-events-none animate-pulse" />
              )}
            </motion.button>
          </AnimatePresence>

          {/* Title & Callout */}
          <div className="space-y-1">
            <h4 className="font-['Fredoka','Nunito',sans-serif] text-2xl sm:text-3xl font-bold text-[#1A2B49]">
              {current.title}
            </h4>
            {current.subtitle && (
              <p className="text-xs sm:text-sm font-bold text-indigo-600">{current.subtitle}</p>
            )}
            {current.soundWord && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{current.soundWord}</span>
              </div>
            )}
          </div>

          {/* Live Wave Visualizer */}
          <div className="w-full">
            <SoundWaveVisualizer
              isActive={isPlaying}
              intensity={isPlaying ? 95 : 22}
              label={isPlaying ? `Playing real ${current.title} sound!` : 'Tap Play to listen again'}
              colorScheme="rainbow"
            />
          </div>

          {/* Fun Fact / Tip */}
          {current.funFact && (
            <p className="w-full rounded-2xl bg-sky-50/90 border border-sky-200/80 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
              {current.funFact}
            </p>
          )}

          {/* Audio Controls */}
          <div className="grid grid-cols-3 gap-2 w-full">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.9 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={handlePlay}
              className="col-span-2 min-h-[48px] px-4 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-sm border-b-4 border-emerald-800 shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{isPlaying ? 'Replay Sound' : 'Play Real Sound'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.9 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleStop}
              className="min-h-[48px] px-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-black text-xs border-2 border-rose-200 border-b-4 border-b-rose-300 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-rose-600" />
              <span>Stop</span>
            </motion.button>
          </div>

          {/* Voice Name Read-Aloud */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleSpeak}
            className="w-full min-h-[42px] px-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs border-2 border-amber-300 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-amber-800" />
            <span>Hear Name &amp; Tip</span>
          </motion.button>

          {/* Prev / Next Navigation */}
          {items.length > 1 && (
            <div className="flex items-center justify-between gap-2 w-full pt-1 border-t border-slate-100">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.9 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handlePrev}
                className="flex-1 min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center justify-center gap-1 cursor-pointer border-b-2 border-slate-300"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.9 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleNext}
                className="flex-1 min-h-[44px] rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer border-b-2 border-indigo-800"
              >
                <span>Next Sound</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
