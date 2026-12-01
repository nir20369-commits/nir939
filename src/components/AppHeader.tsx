import React from 'react';
import { ArrowLeft, Star, Volume2, VolumeX, ShieldCheck, Home, Flame } from 'lucide-react';
import { ScreenType } from '../types';
import { sounds } from '../services/soundEffects';

interface AppHeaderProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  stars: number;
  dailyStreak?: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenParentGate: () => void;
  screenTitle?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentScreen,
  onNavigate,
  stars,
  dailyStreak = 1,
  isMuted,
  onToggleMute,
  onOpenParentGate,
  screenTitle,
}) => {
  const isHomeScreen = currentScreen === 'home';
  const [starPop, setStarPop] = React.useState(false);

  React.useEffect(() => {
    let timeoutId: number | undefined;
    const handleStarArrived = () => {
      setStarPop(true);
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setStarPop(false), 380);
    };
    window.addEventListener('kids-star-arrived', handleStarArrived);
    return () => {
      window.removeEventListener('kids-star-arrived', handleStarArrived);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <header
      id="app-header"
      className="sticky top-0 z-40 px-3 py-2.5 bg-gradient-to-r from-[#FFD65A] via-[#ffe07d] to-[#FFD65A] shadow-md border-b-2 border-amber-400/60 flex items-center justify-between gap-2 select-none text-[#29354A]"
    >
      {/* Left: Back / Home or Mascot */}
      <div className="flex items-center gap-1.5 shrink-0">
        {!isHomeScreen ? (
          <button
            onClick={() => {
              sounds.playPop();
              onNavigate('home');
            }}
            className="cartoon-btn-3d flex items-center gap-1 bg-[#FF817A] hover:bg-[#ff6f68] active:bg-[#e65c55] text-white font-bold text-sm px-3 py-1.5 rounded-2xl shadow-sm border-b-2 border-[#d9534c] transition-transform cursor-pointer"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden xs:inline">Home</span>
          </button>
        ) : (
          <button
            onClick={() => {
              sounds.playPop();
              onNavigate('rewards');
            }}
            className="cartoon-btn-3d flex items-center gap-1 bg-[#54C8F5] hover:bg-[#3db8e8] text-white font-bold text-xs px-2.5 py-1.5 rounded-2xl shadow-sm border-b-2 border-[#209ecc] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="font-semibold">Explore</span>
          </button>
        )}
      </div>

      {/* Center: Title or Cheerful Badge */}
      <div className="flex-1 text-center truncate px-1">
        {screenTitle ? (
          <h1 className="text-base sm:text-lg font-black text-[#29354A] tracking-tight drop-shadow-xs truncate">
            {screenTitle}
          </h1>
        ) : (
          <div className="text-sm sm:text-base font-black text-[#29354A] tracking-wide flex items-center justify-center gap-1">
            <span>Kids Coloring & Learning</span>
            <span className="text-[#FF817A]">★</span>
          </div>
        )}
      </div>

      {/* Right Controls: Streak + Stars + Sound + Parents */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Daily Streak Fire Badge */}
        <button
          onClick={() => {
            sounds.playChime();
            onNavigate('rewards');
          }}
          className="cartoon-btn-3d flex items-center gap-1 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs sm:text-sm px-2.5 py-1.5 rounded-2xl border-2 border-orange-300 shadow-sm cursor-pointer"
          title={`${dailyStreak} Day Learning Streak!`}
        >
          <Flame className="w-4 h-4 fill-amber-300 text-white" />
          <span className="font-extrabold">{dailyStreak}d</span>
        </button>

        {/* Star Counter */}
        <button
          id="header-star-counter"
          data-star-target="true"
          onClick={() => {
            sounds.playChime();
            onNavigate('rewards');
          }}
          className={`cartoon-btn-3d flex items-center gap-1 text-[#29354A] font-black text-xs sm:text-sm px-2.5 py-1.5 rounded-2xl border-2 shadow-sm cursor-pointer transition-all duration-200 ${
            starPop
              ? 'bg-amber-200 border-amber-500 scale-115 ring-4 ring-amber-300/80'
              : 'bg-[#FFF9F0] hover:bg-white border-amber-300 scale-100'
          }`}
          title="View Stars & Rewards"
        >
          <Star className={`w-4 h-4 fill-[#FFD65A] text-amber-500 transition-transform duration-200 ${starPop ? 'scale-125 rotate-12' : ''}`} />
          <span className="font-extrabold">{stars}</span>
        </button>

        {/* Audio Mute/Unmute */}
        <button
          onClick={() => {
            sounds.playPop();
            onToggleMute();
          }}
          className="cartoon-btn-3d w-8 h-8 rounded-2xl bg-white/90 hover:bg-white text-[#29354A] border-2 border-amber-200/80 shadow-sm flex items-center justify-center cursor-pointer active:scale-95"
          aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-[#FF817A]" />
          ) : (
            <Volume2 className="w-4 h-4 text-emerald-600" />
          )}
        </button>

        {/* Parental Controls Gate */}
        <button
          onClick={() => {
            sounds.playTap();
            onOpenParentGate();
          }}
          className="cartoon-btn-3d flex items-center gap-1 bg-[#73DDB3] hover:bg-[#5ecfa3] text-emerald-950 font-black text-xs px-2.5 py-1.5 rounded-2xl shadow-sm border-b-2 border-emerald-600 cursor-pointer"
          title="Parent Zone & Settings"
          aria-label="Parent Zone"
        >
          <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">Parents</span>
        </button>
      </div>
    </header>
  );
};
