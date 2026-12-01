import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Trophy, Flame, Star, Gift, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

interface DailyStreakScreenProps {
  streakDays: number;
  totalStars: number;
  onBack: () => void;
  onReward: (stars: number) => void;
}

export const DailyStreakScreen: React.FC<DailyStreakScreenProps> = ({
  streakDays,
  totalStars,
  onBack,
  onReward
}) => {
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [coinResult, setCoinResult] = useState<string | null>(null);
  const [claimedDays, setClaimedDays] = useState<number[]>([1, 2, 3, 4, 5]);

  const handleFlipCoin = () => {
    if (isFlipping) return;
    setIsFlipping(true);
    sounds.playCoin();

    setTimeout(() => {
      const outcome = Math.random() > 0.5 ? 'HEADS' : 'STARS';
      const wonStars = 100;
      setCoinResult(`${outcome}! +${wonStars} Stars 🌟`);
      setIsFlipping(false);
      sounds.playSuccessFanfare();
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      onReward(wonStars);
    }, 1200);
  };

  return (
    <div className="flex flex-col gap-3.5 pb-20">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-3 border-2 border-amber-200 cartoon-card flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { sounds.playPop(); onBack(); }}
            className="w-10 h-10 rounded-2xl bg-amber-50 hover:bg-amber-100 flex items-center justify-center text-amber-700 cartoon-btn"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-black text-slate-800 text-sm">Rewards &amp; 3D Coin Flip</h2>
            <p className="text-[10px] font-bold text-amber-600">Daily Streaks &amp; Star Chests</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-amber-100 px-3 py-1.5 rounded-2xl border border-amber-200">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span className="font-black text-amber-800 text-xs">{totalStars.toLocaleString()}</span>
        </div>
      </div>

      {/* 3D Lucky Coin Flip Arena */}
      <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-6 text-white cartoon-card border-2 border-amber-300 flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
        
        <span className="bg-white/20 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm mb-3">
          24h Daily Check-In Coin
        </span>

        {/* 3D Coin Representation */}
        <div 
          onClick={handleFlipCoin}
          className={`w-28 h-28 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border-4 border-yellow-100 shadow-2xl flex items-center justify-center text-5xl cursor-pointer cartoon-btn my-2 ${
            isFlipping ? 'animate-spin' : 'hover:scale-105'
          }`}
        >
          🪙
        </div>

        {coinResult && (
          <div className="bg-white/25 backdrop-blur-md px-4 py-1.5 rounded-2xl font-black text-sm mt-2 border border-white/40 animate-bounce">
            {coinResult}
          </div>
        )}

        <button
          onClick={handleFlipCoin}
          disabled={isFlipping}
          className="mt-4 bg-white text-orange-600 hover:bg-orange-50 font-black text-sm px-6 py-2.5 rounded-2xl cartoon-btn active:translate-y-1 shadow-lg"
        >
          {isFlipping ? 'Spinning Coin...' : 'FLIP LUCKY COIN 🪙'}
        </button>
      </div>

      {/* 7-Day Streak Calendar */}
      <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
            <span className="font-black text-slate-800 text-xs">7-DAY EXPLORER STREAK</span>
          </div>
          <span className="text-[11px] font-black text-orange-600">{streakDays} Day Streak 🔥</span>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => {
            const isCompleted = claimedDays.includes(day);
            const isToday = day === 5;
            return (
              <div
                key={day}
                className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center justify-center text-center ${
                  isToday
                    ? 'bg-orange-100 border-orange-500 ring-2 ring-orange-300'
                    : isCompleted
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <span className="text-[10px] font-black text-slate-500">D{day}</span>
                <span className="text-base my-0.5">
                  {isCompleted ? '⭐' : day === 7 ? '🎁' : '🪙'}
                </span>
                {isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <span className="text-[9px] font-bold text-slate-400">Lock</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mystery Gift Chests */}
      <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card">
        <span className="font-black text-slate-800 text-xs block mb-3">MYSTERY STAR CHESTS</span>
        <div className="grid grid-cols-3 gap-3">
          {['Bronze Chest 🥉', 'Silver Chest 🥈', 'Golden Chest 👑'].map((name, idx) => (
            <div
              key={name}
              onClick={() => {
                sounds.playSuccessFanfare();
                confetti({ particleCount: 50, spread: 50 });
                onReward(50 * (idx + 1));
              }}
              className="bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-2xl p-3 flex flex-col items-center justify-center cursor-pointer cartoon-btn group"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">🎁</span>
              <span className="text-[10px] font-black text-slate-800 mt-1">{name}</span>
              <span className="text-[9px] font-bold text-amber-600">Tap to open</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
