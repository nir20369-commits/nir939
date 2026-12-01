import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Star, Award, Gift, Trophy, CheckCircle } from 'lucide-react';
import { sounds } from '../utils/audio';

interface RewardsProgressScreenProps {
  stars: number;
  onBack: () => void;
  onReward: (stars: number) => void;
}

export const RewardsProgressScreen: React.FC<RewardsProgressScreenProps> = ({
  stars,
  onBack,
  onReward,
}) => {
  const [claimedChest, setClaimedChest] = useState<boolean>(false);

  const badges = [
    { id: 'alpha', title: 'Alphabet', emoji: '🅰️', level: 'Master', color: 'from-amber-100 to-yellow-200' },
    { id: 'color', title: 'Coloring', emoji: '🎨', level: 'Artist', color: 'from-rose-100 to-pink-200' },
    { id: 'puzzle', title: 'Puzzles', emoji: '🧩', level: 'Wizard', color: 'from-blue-100 to-indigo-200' },
    { id: 'games', title: 'Games', emoji: '🎮', level: 'Champion', color: 'from-emerald-100 to-teal-200' },
  ];

  const handleClaimChest = () => {
    if (claimedChest) return;
    sounds.playFanfare();
    setClaimedChest(true);
    onReward(100);
  };

  return (
    <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3.5 bg-amber-50/40 min-h-screen">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="w-9 h-9 rounded-2xl bg-white hover:bg-amber-50 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95 shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base font-black text-slate-800">Rewards & Progress</h1>

        <div className="flex items-center gap-1 bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full font-black text-xs border border-amber-200 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span>{stars}</span>
        </div>
      </div>

      {/* Explorer Profile Card (Screen 16 in mockup) */}
      <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-400 p-0.5 shadow-md flex items-center justify-center">
          <div className="w-full h-full rounded-[14px] bg-amber-50 flex items-center justify-center text-3xl">
            👦
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-800">Little Artist</h2>
            <span className="text-[10px] font-black text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
              Level 3
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full" style={{ width: '60%' }} />
            </div>
            <span className="text-[10px] font-black text-slate-500">6/10</span>
          </div>
        </div>
      </div>

      {/* Badges Collection Grid */}
      <div className="grid grid-cols-4 gap-2">
        {badges.map((b) => (
          <div
            key={b.id}
            className={`p-2.5 rounded-2xl bg-gradient-to-b ${b.color} border border-white/80 shadow-sm flex flex-col items-center text-center`}
          >
            <span className="text-3xl mb-1">{b.emoji}</span>
            <span className="text-[11px] font-black text-slate-800">{b.title}</span>
            <span className="text-[9px] font-bold text-slate-600">{b.level}</span>
          </div>
        ))}
      </div>

      {/* Daily Challenge Card matching Screen 16 */}
      <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white rounded-3xl p-4 shadow-md cartoon-card flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h3 className="text-sm font-black">Daily Challenge</h3>
          </div>
          <p className="text-xs text-purple-100 font-bold">
            Complete 3 activities today!
          </p>
          <div className="text-[11px] font-black text-amber-300">
            Progress: 3 / 3 Completed!
          </div>
        </div>

        <button
          onClick={handleClaimChest}
          disabled={claimedChest}
          className={`px-4 py-2.5 rounded-2xl font-black text-xs flex items-center gap-1.5 shadow-md transition active:scale-95 ${
            claimedChest
              ? 'bg-emerald-400 text-emerald-950 opacity-90'
              : 'bg-amber-400 hover:bg-amber-300 text-amber-950 cartoon-btn animate-pulse'
          }`}
        >
          {claimedChest ? (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Claimed!</span>
            </>
          ) : (
            <>
              <Gift className="w-4 h-4" />
              <span>Claim 🎁</span>
            </>
          )}
        </button>
      </div>

      {/* Bonus Lucky Spin Card */}
      <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-4xl animate-spin duration-1000">🎡</div>
          <div>
            <h4 className="text-xs font-black text-slate-800">Lucky Star Wheel</h4>
            <p className="text-[10px] font-bold text-slate-500">Spin for bonus stars every 24h!</p>
          </div>
        </div>

        <button
          onClick={() => {
            sounds.playFanfare();
            onReward(25);
            alert('🎉 You spun the wheel and won +25 Stars!');
          }}
          className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs rounded-xl cartoon-btn"
        >
          SPIN
        </button>
      </div>
    </div>
  );
};
