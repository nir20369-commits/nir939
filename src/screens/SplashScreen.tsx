import React from 'react';
import { Play, Sparkles, Shield, WifiOff, Heart } from 'lucide-react';
import { sounds } from '../services/soundEffects';

interface SplashScreenProps {
  onStart: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onStart }) => {
  return (
    <div className="flex-1 w-full flex flex-col items-center justify-between p-4 sm:p-6 bg-gradient-to-b from-sky-300 via-amber-100 to-emerald-200 select-none overflow-hidden text-center relative">
      {/* Decorative Cloud elements */}
      <div className="absolute top-4 left-6 w-20 h-10 bg-white/70 rounded-full blur-[1px] animate-pulse" />
      <div className="absolute top-12 right-8 w-24 h-12 bg-white/70 rounded-full blur-[1px] animate-pulse delay-700" />
      <div className="absolute top-28 left-4 w-16 h-8 bg-white/50 rounded-full blur-[1px]" />

      {/* Top Badge */}
      <div className="pt-2 z-10">
        <span className="inline-flex items-center gap-1.5 bg-white/90 text-amber-800 font-extrabold text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-sm border border-amber-200">
          <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
          Ages 2–8 • Early Learning Adventure
        </span>
      </div>

      {/* Center Hero Mascot & Logo Lockup */}
      <div className="flex-1 flex flex-col items-center justify-center my-4 z-10 max-w-md w-full">
        {/* Mascot Banner from user provided asset */}
        <div className="relative mb-3 group">
          <div className="w-64 sm:w-72 md:w-80 h-44 sm:h-48 rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center relative">
            <img
              src="/assets/aistudio/Kids_Coloring_and_Learning_Games_Icon_Sheet_56bb7825.png"
              alt="Kids Coloring and Learning Games Characters"
              className="w-full h-full object-cover object-top scale-105 transition-transform duration-500 group-hover:scale-110"
              onError={(e) => {
                // If local image fails, show SVG mascot
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          {/* 3D floating stars */}
          <div className="absolute -top-3 -right-3 w-10 h-10 bg-amber-400 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-lg animate-bounce">
            ⭐
          </div>
          <div className="absolute -bottom-2 -left-2 w-9 h-9 bg-rose-400 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-lg animate-pulse">
            🎨
          </div>
        </div>

        {/* 3D App Title */}
        <div className="space-y-1 mb-2">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-indigo-900 tracking-tight drop-shadow-md">
            Kids Coloring
          </h1>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-rose-500 tracking-tight drop-shadow-sm">
            & Learning Games
          </h2>
          <p className="text-sm sm:text-base font-bold text-amber-800 flex items-center justify-center gap-2 pt-1">
            <span>Play</span> • <span>Learn</span> • <span>Grow</span>
          </p>
        </div>
      </div>

      {/* Start Button & Safety Indicators */}
      <div className="w-full max-w-xs space-y-4 pb-2 z-10">
        <button
          onClick={() => {
            sounds.playFanfare();
            onStart();
          }}
          className="cartoon-btn-3d w-full py-4 px-6 rounded-3xl bg-gradient-to-r from-emerald-400 via-green-500 to-emerald-500 hover:from-emerald-500 hover:to-green-600 text-white font-black text-xl sm:text-2xl shadow-[0_8px_0_#15803d,0_15px_20px_rgba(0,0,0,0.2)] active:translate-y-2 active:shadow-[0_2px_0_#15803d] border-2 border-green-300 flex items-center justify-center gap-3 cursor-pointer transition-all"
        >
          <div className="w-10 h-10 rounded-full bg-white text-emerald-600 flex items-center justify-center shadow-inner">
            <Play className="w-6 h-6 fill-emerald-600 ml-0.5" />
          </div>
          <span className="tracking-wide">START PLAYING!</span>
        </button>

        {/* Safety trust markers */}
        <div className="flex items-center justify-center gap-4 text-[11px] font-bold text-slate-600">
          <span className="flex items-center gap-1 bg-white/70 px-2.5 py-1 rounded-full shadow-xs">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            Kid-Safe & Ad-Free
          </span>
          <span className="flex items-center gap-1 bg-white/70 px-2.5 py-1 rounded-full shadow-xs">
            <WifiOff className="w-3.5 h-3.5 text-sky-600" />
            Works Offline
          </span>
          <span className="flex items-center gap-1 bg-white/70 px-2.5 py-1 rounded-full shadow-xs">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            Ages 2–8
          </span>
        </div>
      </div>
    </div>
  );
};
