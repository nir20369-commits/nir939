import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';

export interface ConfettiPayload {
  title?: string;
  subtitle?: string;
  icon?: string;
  stars?: number;
  badgeName?: string;
  duration?: number;
}

// Global dispatcher helper
export function triggerCelebration(payload: ConfettiPayload = {}) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('kids-app-celebration', { detail: payload })
    );
  }
}

interface Particle {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  rotation: number;
  scale: number;
  color: string;
  shape: 'star' | 'circle' | 'ribbon' | 'sparkle';
  duration: number;
  delay: number;
}

const PARTICLE_COLORS = [
  '#FF5964', '#F4D35E', '#35A7FF', '#38B000', '#9D4EDD', '#FF8500', '#FF70A6', '#00F5D4'
];

export const ConfettiExplosion: React.FC = () => {
  const [activeCelebration, setActiveCelebration] = useState<ConfettiPayload | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const handleCelebration = (e: Event) => {
      const detail = (e as CustomEvent<ConfettiPayload>).detail || {};
      setActiveCelebration(detail);

      // Play victory audio fanfare & speak
      sounds.playFanfare();
      if (detail.title) {
        speakText(`Hooray! ${detail.title}!`);
      }

      // Trigger canvas-confetti burst from bottom-center
      try {
        confetti({
          particleCount: 80,
          spread: 90,
          origin: { y: 0.65 },
          colors: PARTICLE_COLORS,
        });
      } catch {
        // Fallback
      }

      // Generate 48 framer-motion particles radiating outwards in 360 degrees
      const newParticles: Particle[] = Array.from({ length: 48 }, (_, i) => {
        const angle = (i / 48) * (Math.PI * 2) + (Math.random() * 0.4 - 0.2);
        const distance = 120 + Math.random() * 260;
        const shapes: ('star' | 'circle' | 'ribbon' | 'sparkle')[] = ['star', 'circle', 'ribbon', 'sparkle'];

        return {
          id: i,
          x: 0,
          y: 0,
          targetX: Math.cos(angle) * distance,
          targetY: Math.sin(angle) * distance - 40,
          rotation: Math.random() * 720 - 360,
          scale: 0.6 + Math.random() * 0.9,
          color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          duration: 1.2 + Math.random() * 0.8,
          delay: Math.random() * 0.15,
        };
      });

      setParticles(newParticles);

      // Dismiss automatically
      const dismissTime = (detail.duration || 3200);
      const timer = setTimeout(() => {
        setActiveCelebration(null);
        setParticles([]);
      }, dismissTime);

      return () => clearTimeout(timer);
    };

    window.addEventListener('kids-app-celebration', handleCelebration);
    return () => {
      window.removeEventListener('kids-app-celebration', handleCelebration);
    };
  }, []);

  return (
    <AnimatePresence>
      {activeCelebration && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden">
          {/* Backdrop sparkle glow */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
          />

          {/* Framer-Motion Particle Burst from Center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            {particles.map((p) => (
              <motion.div
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
                animate={{
                  x: p.targetX,
                  y: [p.targetY - 50, p.targetY, p.targetY + 120],
                  scale: [p.scale * 1.5, p.scale, 0],
                  rotate: p.rotation,
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: 'easeOut',
                }}
                className="absolute flex items-center justify-center font-bold"
                style={{ color: p.color }}
              >
                {p.shape === 'star' && <span className="text-2xl filter drop-shadow">⭐</span>}
                {p.shape === 'sparkle' && <span className="text-xl filter drop-shadow">✨</span>}
                {p.shape === 'ribbon' && (
                  <div
                    className="w-4 h-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                )}
                {p.shape === 'circle' && (
                  <div
                    className="w-3 h-3 rounded-full border border-white/60"
                    style={{ backgroundColor: p.color }}
                  />
                )}
              </motion.div>
            ))}
          </div>

          {/* Floating Celebratory Achievement Card */}
          <motion.div
            initial={{ scale: 0.3, y: 80, opacity: 0 }}
            animate={{
              scale: 1,
              y: 0,
              opacity: 1,
            }}
            exit={{
              scale: 0.8,
              y: -60,
              opacity: 0,
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 20,
            }}
            className="pointer-events-auto bg-gradient-to-b from-amber-50 to-white rounded-3xl p-6 sm:p-7 border-4 border-amber-300 shadow-2xl text-center max-w-xs sm:max-w-sm w-full mx-4 flex flex-col items-center relative z-10"
          >
            {/* Crown / Big Icon */}
            <motion.div
              animate={{
                rotate: [-8, 8, -6, 6, 0],
                scale: [1, 1.25, 1],
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                repeatDelay: 0.5,
                ease: 'easeInOut',
              }}
              className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 border-3 border-amber-500 flex items-center justify-center text-4xl shadow-lg mb-3"
            >
              {activeCelebration.icon || '🏆'}
            </motion.div>

            {/* Title */}
            <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mb-1">
              {activeCelebration.title || 'Super Job!'}
            </h3>

            {/* Subtitle / Description */}
            <p className="text-xs sm:text-sm font-bold text-slate-600 mb-3">
              {activeCelebration.subtitle || 'You completed an amazing activity!'}
            </p>

            {/* Stars Award Ribbon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="bg-amber-100 border-2 border-amber-300 px-4 py-1.5 rounded-full flex items-center gap-2 shadow-xs"
            >
              <span className="text-lg">⭐</span>
              <span className="text-xs font-black text-amber-950">
                +{activeCelebration.stars || 10} Golden Stars Earned!
              </span>
            </motion.div>

            {/* Dismiss Button */}
            <button
              onClick={() => {
                sounds.playPop();
                setActiveCelebration(null);
              }}
              className="cartoon-btn-3d mt-4 px-6 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs border-b-2 border-emerald-700 cursor-pointer shadow-md"
            >
              Awesome! Keep Going!
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
