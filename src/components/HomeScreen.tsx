import React from 'react';
import { Settings, Star, ChevronRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { sounds } from '../utils/audio';

interface HomeScreenProps {
  stars: number;
  streakDays: number;
  onNavigate: (route: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  stars,
  streakDays,
  onNavigate,
  isMuted,
  onToggleMute,
}) => {
  const mainCards = [
    {
      id: 'coloring',
      title: 'Coloring Book',
      subtitle: 'Color & Create',
      emoji: '🐱',
      illustrationBg: 'bg-rose-100',
      cardBg: 'from-pink-100 via-rose-50 to-pink-100',
      border: 'border-pink-200',
      tagColor: 'bg-rose-500',
      badge: '265+ Pages',
      iconArt: (
        <div className="relative w-16 h-16 flex items-center justify-center text-4xl">
          <span className="transform -rotate-6">🐱</span>
          <span className="absolute -bottom-1 -right-1 text-2xl">🖌️</span>
        </div>
      ),
    },
    {
      id: 'abc',
      title: 'A-Z Learning',
      subtitle: 'Letters & Words',
      emoji: '🍎',
      illustrationBg: 'bg-lime-100',
      cardBg: 'from-lime-100 via-emerald-50 to-lime-100',
      border: 'border-lime-200',
      tagColor: 'bg-emerald-600',
      badge: 'Phonics Audio',
      iconArt: (
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="bg-amber-100 text-amber-800 text-xs font-black px-1.5 py-0.5 rounded shadow-sm absolute -top-1 -left-1">ABC</div>
          <span className="text-4xl">🍎</span>
        </div>
      ),
    },
    {
      id: 'shapes',
      title: 'Shapes & Colors',
      subtitle: 'Play & Learn',
      emoji: '🔺',
      illustrationBg: 'bg-amber-100',
      cardBg: 'from-amber-100 via-orange-50 to-amber-100',
      border: 'border-amber-200',
      tagColor: 'bg-amber-600',
      badge: 'Fun Facts',
      iconArt: (
        <div className="relative w-16 h-16 flex items-center justify-center text-3xl">
          <span className="transform -translate-x-2">🔴</span>
          <span className="transform translate-y-1">🟦</span>
          <span className="transform translate-x-2">🔺</span>
        </div>
      ),
    },
    {
      id: 'matching',
      title: 'Matching Games',
      subtitle: 'Find & Match',
      emoji: '🐘',
      illustrationBg: 'bg-cyan-100',
      cardBg: 'from-cyan-100 via-sky-50 to-cyan-100',
      border: 'border-cyan-200',
      tagColor: 'bg-cyan-600',
      badge: '6 Categories',
      iconArt: (
        <div className="relative w-16 h-16 flex items-center justify-center text-3xl">
          <span className="transform -translate-x-1">🐘</span>
          <span className="text-sm">❤️</span>
          <span className="text-2xl transform translate-x-1">👶</span>
        </div>
      ),
    },
    {
      id: 'memory',
      title: 'Memory Cards',
      subtitle: 'Remember & Win',
      emoji: '🦁',
      illustrationBg: 'bg-purple-100',
      cardBg: 'from-purple-100 via-indigo-50 to-purple-100',
      border: 'border-purple-200',
      tagColor: 'bg-purple-600',
      badge: 'Smart Brain',
      iconArt: (
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="w-9 h-11 bg-white border-2 border-purple-300 rounded-lg shadow-sm flex items-center justify-center text-xl transform -rotate-6">🦁</div>
          <div className="w-9 h-11 bg-white border-2 border-pink-300 rounded-lg shadow-sm flex items-center justify-center text-xl transform rotate-12 -ml-3">🌸</div>
        </div>
      ),
    },
    {
      id: 'jigsaw',
      title: 'Interactive Jigsaw Puzzle',
      subtitle: 'Solve & Complete',
      emoji: '🧩',
      illustrationBg: 'bg-rose-100',
      cardBg: 'from-fuchsia-100 via-pink-50 to-rose-100',
      border: 'border-pink-200',
      tagColor: 'bg-pink-600',
      badge: '4-25 Pieces',
      iconArt: (
        <div className="relative w-16 h-16 flex items-center justify-center text-4xl">
          <span className="animate-pulse">🧩</span>
          <span className="absolute -bottom-1 -right-1 text-2xl">✨</span>
        </div>
      ),
    },
  ];

  return (
    <div className="flex-1 flex flex-col p-4 pb-6 space-y-4 select-none">
      {/* 1. Top Header: Explorer Profile & Quick Settings */}
      <div className="flex items-center justify-between bg-white rounded-3xl p-3 border-2 border-amber-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-400 p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full rounded-[14px] bg-amber-50 flex items-center justify-center text-2xl">
              👦
            </div>
          </div>
          <div>
            <h1 className="font-black text-slate-800 text-sm sm:text-base leading-tight">
              Hello, Little Explorer!
            </h1>
            <p className="text-xs font-bold text-slate-500">
              Let's learn something new today!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio toggle button */}
          <button
            onClick={onToggleMute}
            className="w-9 h-9 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-amber-600" />}
          </button>

          {/* Settings button */}
          <button
            onClick={() => {
              sounds.playPop();
              onNavigate('settings');
            }}
            className="w-9 h-9 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95"
          >
            <Settings className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      </div>

      {/* 2. Your Learning Progress Card (Matching Screen 2) */}
      <div 
        onClick={() => {
          sounds.playChime();
          onNavigate('progress');
        }}
        className="bg-white rounded-3xl p-3.5 border-2 border-amber-100 shadow-sm cursor-pointer hover:border-amber-300 transition"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-black text-slate-700 tracking-wide">
            Your Learning Progress
          </span>
          <span className="text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            6/10
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
            <div 
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full shadow-inner transition-all duration-500" 
              style={{ width: '60%' }} 
            />
          </div>
          <div className="flex items-center gap-1 bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full font-black text-xs shadow-sm">
            <Star className="w-3.5 h-3.5 fill-amber-950 text-amber-950" />
            <span>{stars}</span>
          </div>
        </div>
      </div>

      {/* 3. Six Main Activity Cards (2 columns x 3 rows matching mockup) */}
      <div className="grid grid-cols-2 gap-3">
        {mainCards.map((card) => (
          <button
            key={card.id}
            onClick={() => {
              sounds.playPop();
              onNavigate(card.id);
            }}
            className={`flex flex-col items-center justify-between p-3.5 rounded-3xl bg-gradient-to-b ${card.cardBg} border-2 ${card.border} cartoon-card text-left transition hover:scale-[1.02] active:scale-[0.98] group relative overflow-hidden`}
          >
            {/* Top decorative pill */}
            <div className="self-start">
              <span className={`text-[9px] font-black text-white ${card.tagColor} px-2 py-0.5 rounded-full shadow-sm`}>
                {card.badge}
              </span>
            </div>

            {/* Illustration */}
            <div className="my-2 p-1 group-hover:scale-110 transition-transform duration-200">
              {card.iconArt}
            </div>

            {/* Title & Subtitle */}
            <div className="w-full text-center">
              <h2 className="font-black text-slate-800 text-xs sm:text-sm leading-tight group-hover:text-amber-800 transition">
                {card.title}
              </h2>
              <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                {card.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* 4. Three Bottom Action Cards matching mockup */}
      <div className="grid grid-cols-3 gap-2.5 pt-1">
        {/* Mini Games */}
        <button
          onClick={() => {
            sounds.playPop();
            onNavigate('minigames');
          }}
          className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 transition active:scale-95 text-center shadow-sm"
        >
          <span className="text-2xl mb-1">🎮</span>
          <span className="text-[11px] font-black text-sky-800 leading-tight">Mini Games</span>
          <span className="text-[8px] font-bold text-sky-600">Fun Activities</span>
        </button>

        {/* My Artwork */}
        <button
          onClick={() => {
            sounds.playPop();
            onNavigate('artwork');
          }}
          className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 transition active:scale-95 text-center shadow-sm"
        >
          <span className="text-2xl mb-1">🎨</span>
          <span className="text-[11px] font-black text-rose-800 leading-tight">My Artwork</span>
          <span className="text-[8px] font-bold text-rose-600">Your Creations</span>
        </button>

        {/* Rewards / Trophy */}
        <button
          onClick={() => {
            sounds.playChime();
            onNavigate('rewards');
          }}
          className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 transition active:scale-95 text-center shadow-sm"
        >
          <span className="text-2xl mb-1">🏆</span>
          <span className="text-[11px] font-black text-amber-800 leading-tight">Rewards</span>
          <span className="text-[8px] font-bold text-amber-600">Your Trophies</span>
        </button>
      </div>
    </div>
  );
};
