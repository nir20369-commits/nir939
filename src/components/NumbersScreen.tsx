import React, { useState } from 'react';
import { ArrowLeft, Volume2, Sparkles, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

interface NumbersScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
}

export const NumbersScreen: React.FC<NumbersScreenProps> = ({ onBack, onReward }) => {
  const [currentNum, setCurrentNum] = useState<number>(7);
  const [poppedBubbles, setPoppedBubbles] = useState<number[]>([]);

  const handleSelectNum = (num: number) => {
    setCurrentNum(num);
    setPoppedBubbles([]);
    sounds.playChime();
    sounds.speak(`Number ${num}! Let's count ${num} friendly stars!`);
  };

  const handleBubblePop = (index: number) => {
    if (poppedBubbles.includes(index)) return;
    sounds.playPop();
    const updated = [...poppedBubbles, index];
    setPoppedBubbles(updated);
    if (updated.length === currentNum) {
      sounds.playSuccessFanfare();
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      onReward(25);
    }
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
            <h2 className="font-black text-slate-800 text-sm">Numbers 1-100 Studio</h2>
            <p className="text-[10px] font-bold text-amber-600">Counting &amp; Bubble Pop</p>
          </div>
        </div>

        <button 
          onClick={() => sounds.speak(`Number ${currentNum}!`)}
          className="w-10 h-10 rounded-2xl bg-amber-50 hover:bg-amber-100 flex items-center justify-center text-amber-600 cartoon-btn"
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Featured Big Number Display */}
      <div className="bg-gradient-to-br from-amber-400 via-orange-400 to-rose-400 rounded-3xl p-5 text-white cartoon-card border-2 border-amber-300 flex items-center justify-between shadow-lg">
        <div>
          <span className="text-7xl font-black block drop-shadow-md">{currentNum}</span>
          <span className="text-sm font-black bg-white/20 px-3 py-1 rounded-2xl backdrop-blur-sm">
            Pop all {currentNum} stars below!
          </span>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold block text-white/90">Popped:</span>
          <span className="text-3xl font-black">{poppedBubbles.length} / {currentNum}</span>
        </div>
      </div>

      {/* Interactive Bubble Counting Arena */}
      <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card">
        <div className="flex items-center justify-between mb-3">
          <span className="font-black text-slate-800 text-xs">COUNTING BUBBLE ARENA</span>
          <button 
            onClick={() => setPoppedBubbles([])}
            className="text-[11px] font-bold text-amber-600 flex items-center gap-1 hover:underline"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset bubbles</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5 justify-center min-h-[120px] items-center p-2 bg-amber-50/50 rounded-2xl border border-amber-100">
          {Array.from({ length: currentNum }).map((_, idx) => {
            const isPopped = poppedBubbles.includes(idx);
            return (
              <button
                key={idx}
                onClick={() => handleBubblePop(idx)}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition transform active:scale-90 cartoon-btn ${
                  isPopped
                    ? 'bg-slate-200 border-2 border-slate-300 opacity-40 scale-90'
                    : 'bg-gradient-to-br from-yellow-300 to-amber-400 border-2 border-amber-400 shadow-md animate-pulse'
                }`}
              >
                {isPopped ? '💥' : '⭐'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Number Selection Bar 1-20 */}
      <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 cartoon-card">
        <span className="font-black text-slate-800 text-xs block mb-2.5">SELECT A NUMBER TO LEARN</span>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => handleSelectNum(n)}
              className={`h-11 rounded-2xl font-black text-base border-2 transition cartoon-btn ${
                currentNum === n
                  ? 'bg-amber-400 border-amber-500 text-slate-900 shadow-sm'
                  : 'bg-slate-50 border-slate-200 hover:bg-amber-50 text-slate-700'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
