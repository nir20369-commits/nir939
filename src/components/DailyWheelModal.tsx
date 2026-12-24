import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, RotateCw, Star, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING, BOUNCY_CARD_SPRING } from './SpringMotion';
import luckyWheelBg from '../assets/images/lucky_wheel_arcade_bg_1797676299593.jpg';

interface DailyWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAwardStars: (amount: number) => void;
}

const WHEEL_SLOTS = [
  { label: '+20', sub: 'Stars', stars: 20, color: '#f59e0b', emoji: '⭐' },
  { label: '+50', sub: 'Stars', stars: 50, color: '#10b981', emoji: '🌟' },
  { label: 'Dino', sub: '+30', stars: 30, color: '#ec4899', emoji: '🦖' },
  { label: '+100', sub: 'Gems', stars: 100, color: '#8b5cf6', emoji: '💎' },
  { label: 'Space', sub: '+30', stars: 30, color: '#0ea5e9', emoji: '🚀' },
  { label: '+150', sub: 'Jackpot', stars: 150, color: '#ef4444', emoji: '🎁' },
];

export const DailyWheelModal: React.FC<DailyWheelModalProps> = ({
  isOpen,
  onClose,
  onAwardStars,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonPrize, setWonPrize] = useState<{ label: string; sub: string; stars: number; emoji: string } | null>(null);

  const handleSpin = () => {
    if (isSpinning) return;

    sounds.playPop();
    setIsSpinning(true);
    setWonPrize(null);

    const sliceCount = WHEEL_SLOTS.length;
    const degPerSlice = 360 / sliceCount;
    const randomSlot = Math.floor(Math.random() * sliceCount);
    // Align selected slice center with top pointer (-90deg / 270deg in SVG coords)
    const sliceCenterAngle = randomSlot * degPerSlice + degPerSlice / 2;
    const targetMod = (360 - sliceCenterAngle + 270) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const totalSpin = 360 * 5 + delta;

    setRotation((prev) => prev + totalSpin);

    window.setTimeout(() => {
      setIsSpinning(false);
      const winner = WHEEL_SLOTS[randomSlot];
      setWonPrize(winner);
      sounds.playFanfare();
      try {
        confetti({
          particleCount: 85,
          spread: 105,
          origin: { y: 0.55 },
          colors: ['#FFD54F', '#EF4444', '#0EA5E9', '#10B981', '#EC4899'],
        });
      } catch {
        // Confetti fallback
      }
      speakText(`Wah! You won ${winner.stars} bonus stars!`);
      onAwardStars(winner.stars);
    }, 3600);
  };

  return (
    <SpringModalOverlay
      isOpen={isOpen}
      onBackdropClick={!isSpinning ? onClose : undefined}
      backdropClassName="bg-slate-950/70 backdrop-blur-sm"
    >
      <SpringModalPanel className="bg-white rounded-3xl overflow-hidden max-w-sm w-full border border-amber-200 shadow-2xl relative text-center">
        {/* Festive 3D Carnival Header */}
        <div className="relative h-28 w-full overflow-hidden bg-amber-400">
          <img
            src={luckyWheelBg}
            alt="Lucky Carnival Wheel Sky"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
          <div className="absolute inset-0 ui-8d-gloss pointer-events-none" />

          {!isSpinning && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                onClose();
              }}
              aria-label="Close spin wheel"
              className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-white/85 backdrop-blur-md text-slate-800 flex items-center justify-center cursor-pointer shadow-sm hover:bg-white"
            >
              <X className="w-5 h-5" />
            </motion.button>
          )}

          <div className="absolute bottom-3 left-5 right-14 text-left text-white">
            <h3 className="text-lg font-black leading-tight">Lucky Spin Wheel</h3>
            <p className="text-xs font-medium text-amber-100">
              Ghumao aur surprise stars jeeto!
            </p>
          </div>
        </div>

        {/* Wheel Stage */}
        <div className="p-5 space-y-4">
          <div className="relative mx-auto w-64 h-64 flex items-center justify-center">
            {/* Pointer Triangle */}
            <div
              className="absolute -top-1.5 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-amber-500 drop-shadow-md"
              aria-hidden="true"
            />

            {/* Outer Rim Lights Ring */}
            <div className="w-60 h-60 rounded-full p-2 bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 shadow-[0_14px_28px_-8px_rgba(180,83,9,0.4)] flex items-center justify-center">
              <div
                className="w-full h-full rounded-full overflow-hidden border-2 border-white shadow-inner transition-transform duration-[3600ms] ease-[cubic-bezier(0.15,0.9,0.2,1)]"
                style={{ transform: `rotate(${rotation}deg)` }}
              >
                <svg viewBox="0 0 100 100" className="w-full h-full block">
                  {WHEEL_SLOTS.map((slot, index) => {
                    const angle = 360 / WHEEL_SLOTS.length;
                    const startAngle = index * angle;
                    const endAngle = (index + 1) * angle;
                    const midAngle = startAngle + angle / 2;

                    const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
                    const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
                    const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
                    const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);

                    const d = `M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`;
                    const lx = 50 + 32 * Math.cos((Math.PI * midAngle) / 180);
                    const ly = 50 + 32 * Math.sin((Math.PI * midAngle) / 180);

                    return (
                      <g key={slot.label}>
                        <path d={d} fill={slot.color} stroke="#ffffff" strokeWidth="1.2" />
                        <g transform={`translate(${lx}, ${ly}) rotate(${midAngle + 90})`}>
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            y="-4.5"
                            fontSize="9.5"
                          >
                            {slot.emoji}
                          </text>
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            y="4.5"
                            fill="#ffffff"
                            fontSize="5.4"
                            fontWeight="800"
                            style={{ fontFamily: 'Nunito, sans-serif' }}
                          >
                            {slot.label}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Center Gold Peg */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning}
              aria-label="Spin wheel"
              className="absolute z-10 w-13 h-13 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-400 border-3 border-white shadow-lg flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              <Star className="w-6 h-6 fill-white text-amber-700" />
            </button>
          </div>

          {/* Won Prize Feedback */}
          {wonPrize && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={BOUNCY_CARD_SPRING}
              className="p-3 bg-emerald-50 rounded-2xl border border-emerald-300 text-emerald-950 font-black text-sm flex items-center justify-center gap-2 tabular-nums"
            >
              <span className="text-xl">{wonPrize.emoji}</span>
              <span>You won +{wonPrize.stars} Stars!</span>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                speakText('Tap Spin Wheel to win bonus golden stars!');
              }}
              aria-label="Hear instructions"
              className="min-h-[48px] min-w-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
            >
              <Volume2 className="w-5 h-5" />
            </button>

            <motion.button
              type="button"
              whileHover={!isSpinning ? { scale: 1.02 } : undefined}
              whileTap={!isSpinning ? { scale: 0.96 } : undefined}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleSpin}
              disabled={isSpinning}
              className={`min-h-[48px] flex-1 py-3 px-5 rounded-2xl font-black text-sm border-b-3 shadow-md cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap ${
                isSpinning
                  ? 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                  : 'bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-amber-950 border-amber-700'
              }`}
            >
              <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>{isSpinning ? 'Spinning...' : 'Spin Wheel'}</span>
            </motion.button>
          </div>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
