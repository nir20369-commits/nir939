import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Star, Shield, Play } from 'lucide-react';
import { sounds } from '../utils/audio';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from './SpringMotion';

interface WelcomeScreenProps {
  onStart: () => void;
  onParentLogin: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, onParentLogin }) => {
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100 flex flex-col items-center justify-between p-5 relative overflow-hidden select-none">
      {/* Decorative Clouds & Sun */}
      <div className="absolute top-4 left-6 text-5xl animate-bounce duration-1000">☁️</div>
      <div className="absolute top-8 right-8 text-6xl animate-pulse">☀️</div>
      <div className="absolute top-20 right-4 text-4xl">🌈</div>
      <div className="absolute top-28 left-4 text-3xl">✨</div>

      {/* Top Title & Branding */}
      <motion.div
        initial={{ opacity: 0, y: -16, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={BOUNCY_CARD_SPRING}
        className="pt-6 flex flex-col items-center text-center z-10"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/95 rounded-full shadow-sm mb-2 text-amber-600 text-xs font-black tracking-wide">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
          <span>Learn • Play • Grow</span>
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
        </div>

        {/* 3D Bubble Title */}
        <div className="relative">
          <h1 className="text-4xl sm:text-5xl font-black text-amber-400 tracking-tight drop-shadow-[0_4px_0_#d97706] mb-1">
            Kids
          </h1>
          <div className="text-2xl sm:text-3xl font-black tracking-wide text-rose-500 drop-shadow-[0_3px_0_#be123c]">
            Coloring & Learning
          </div>
          <div className="inline-block bg-rose-500 text-white font-black text-xl sm:text-2xl px-6 py-1 rounded-full shadow-md mt-1 transform -rotate-1 border-2 border-white">
            Games
          </div>
        </div>
      </motion.div>

      {/* Hero Illustration with Friendly Mascot Characters */}
      <motion.div
        initial={{ opacity: 0, scale: 0.86, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ ...BOUNCY_CARD_SPRING, delay: 0.08 }}
        className="relative z-10 my-auto flex flex-col items-center"
      >
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-gradient-to-b from-sky-100 to-amber-50 border-4 border-white shadow-2xl flex items-center justify-center overflow-hidden">
          {/* Cartoon Nature Background */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-200/50 to-emerald-200/60 pointer-events-none" />
          <div className="absolute -bottom-6 w-full h-24 bg-emerald-400 rounded-t-full border-t-2 border-emerald-500/30" />

          {/* Cartoon Character Trio */}
          <div className="relative z-10 flex items-end justify-center gap-2 pb-4">
            <div className="text-5xl sm:text-6xl transform -rotate-6 animate-pulse">
              🐘
            </div>
            <div className="text-6xl sm:text-7xl transform hover:scale-105 transition">
              👦
            </div>
            <div className="text-6xl sm:text-7xl transform rotate-3 hover:scale-105 transition">
              👧
            </div>
          </div>

          {/* Floating art tools */}
          <div className="absolute top-6 left-8 text-3xl animate-bounce">🎨</div>
          <div className="absolute top-8 right-8 text-3xl animate-bounce delay-150">✏️</div>
          <div className="absolute bottom-12 left-6 text-2xl">⭐</div>
          <div className="absolute bottom-12 right-6 text-2xl">🧩</div>
        </div>

        {/* Small subtitle */}
        <p className="mt-3 text-xs sm:text-sm font-bold text-slate-700 bg-white/85 px-4 py-1 rounded-full shadow-sm">
          265+ Coloring Pages, ABC Phonics & Puzzles!
        </p>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...BOUNCY_CARD_SPRING, delay: 0.16 }}
        className="w-full max-w-xs flex flex-col gap-3 z-10 pb-6"
      >
        {/* Get Started Button */}
        <motion.button
          whileHover={{ scale: 1.04, y: -3 }}
          whileTap={{ scale: 0.94, y: 2 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playFanfare();
            onStart();
          }}
          className="w-full py-4 px-6 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 hover:from-rose-600 hover:to-pink-600 text-white font-black text-xl rounded-full cartoon-btn-large flex items-center justify-center gap-2 border-2 border-white/80 cursor-pointer shadow-lg"
        >
          <Play className="w-6 h-6 fill-white" />
          <span>Get Started</span>
          <Sparkles className="w-5 h-5 text-yellow-200 animate-spin" />
        </motion.button>

        {/* Parent Login Button */}
        <motion.button
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.95, y: 1 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playPop();
            onParentLogin();
          }}
          className="w-full py-3 px-6 bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-sm rounded-full cartoon-btn flex items-center justify-center gap-2 border border-amber-300 cursor-pointer shadow-sm"
        >
          <Shield className="w-4 h-4 text-amber-700" />
          <span>Parent Login</span>
        </motion.button>
      </motion.div>
    </div>
  );
};
