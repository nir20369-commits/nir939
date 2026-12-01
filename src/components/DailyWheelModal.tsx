import React, { useState } from 'react';
import { X, Sparkles, Play, Award, RotateCw } from 'lucide-react';
import { sounds } from '../services/soundEffects';

interface DailyWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAwardStars: (amount: number) => void;
}

const WHEEL_SLOTS = [
  { label: '+20 Stars', stars: 20, color: '#f59e0b', emoji: '⭐' },
  { label: '+50 Stars', stars: 50, color: '#10b981', emoji: '🌟' },
  { label: 'Dino Sticker', stars: 30, color: '#ec4899', emoji: '🦖' },
  { label: '+100 Stars', stars: 100, color: '#8b5cf6', emoji: '💎' },
  { label: 'Space Sticker', stars: 30, color: '#3b82f6', emoji: '🚀' },
  { label: 'Jackpot +150', stars: 150, color: '#ef4444', emoji: '🎁' },
];

export const DailyWheelModal: React.FC<DailyWheelModalProps> = ({
  isOpen,
  onClose,
  onAwardStars,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonPrize, setWonPrize] = useState<{ label: string; stars: number; emoji: string } | null>(null);

  if (!isOpen) return null;

  const handleSpin = () => {
    if (isSpinning) return;

    sounds.playTap();
    setIsSpinning(true);
    setWonPrize(null);

    const randomSlot = Math.floor(Math.random() * WHEEL_SLOTS.length);
    const degreesPerSlot = 360 / WHEEL_SLOTS.length;
    const targetDeg = 360 * 5 + randomSlot * degreesPerSlot + degreesPerSlot / 2;

    setRotation((prev) => prev + targetDeg);

    setTimeout(() => {
      setIsSpinning(false);
      const winner = WHEEL_SLOTS[randomSlot];
      setWonPrize(winner);
      sounds.playFanfare();
      onAwardStars(winner.stars);
    }, 3500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 rounded-3xl p-5 max-w-sm w-full border-4 border-amber-300 shadow-2xl relative text-center space-y-3">
        {/* Close button */}
        {!isSpinning && (
          <button
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 border border-amber-300 text-slate-600 flex items-center justify-center cursor-pointer hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <h3 className="text-lg font-black text-amber-950 flex items-center justify-center gap-1.5">
          <span>🎡</span> Spin & Win Lucky Wheel!
        </h3>

        {/* Pointer indicator */}
        <div className="relative mx-auto w-64 h-64 flex items-center justify-center">
          <div className="absolute -top-2 z-20 text-3xl drop-shadow-md animate-bounce">
            🔻
          </div>

          {/* 3D Wheel SVG */}
          <div
            className="w-56 h-56 rounded-full border-4 border-amber-400 shadow-xl overflow-hidden transition-all duration-[3500ms] cubic-bezier(0.15, 0.9, 0.2, 1)"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {WHEEL_SLOTS.map((slot, index) => {
                const angle = 360 / WHEEL_SLOTS.length;
                const startAngle = index * angle;
                const endAngle = (index + 1) * angle;

                const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
                const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
                const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
                const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);

                const d = `M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`;

                return (
                  <g key={index}>
                    <path d={d} fill={slot.color} stroke="#ffffff" strokeWidth="1" />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Wheel Center Peg */}
          <div className="absolute z-10 w-12 h-12 rounded-full bg-gradient-to-tr from-yellow-300 to-amber-500 border-2 border-white shadow-md flex items-center justify-center text-xl">
            ⭐
          </div>
        </div>

        {/* Won Prize Display */}
        {wonPrize && (
          <div className="p-2.5 bg-emerald-100 rounded-2xl border-2 border-emerald-300 text-emerald-950 font-black text-xs animate-in zoom-in-95 duration-200">
            🎉 You Won: {wonPrize.emoji} {wonPrize.label}! (+{wonPrize.stars} Stars)
          </div>
        )}

        {/* Spin Button */}
        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className={`cartoon-btn-3d w-full py-3.5 rounded-2xl font-black text-sm border-b-4 shadow-md cursor-pointer flex items-center justify-center gap-2 ${
            isSpinning
              ? 'bg-slate-300 text-slate-500 border-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-amber-400 to-yellow-400 text-amber-950 border-amber-600 hover:from-amber-300 hover:to-yellow-300'
          }`}
        >
          <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'SPINNING...' : 'SPIN LUCKY WHEEL!'}</span>
        </button>
      </div>
    </div>
  );
};
