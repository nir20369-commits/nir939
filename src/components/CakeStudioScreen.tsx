import React, { useState } from 'react';
import { ArrowLeft, Sparkles, CheckCircle, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

interface CakeStudioScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
}

interface Topping {
  id: string;
  emoji: string;
  name: string;
}

const TOPPINGS: Topping[] = [
  { id: 'candle', emoji: '🕯️', name: 'Candle' },
  { id: 'strawberry', emoji: '🍓', name: 'Berry' },
  { id: 'cherry', emoji: '🍒', name: 'Cherry' },
  { id: 'star', emoji: '⭐', name: 'Star' },
  { id: 'chocolate', emoji: '🍫', name: 'Choco' },
  { id: 'sprinkles', emoji: '✨', name: 'Glitter' }
];

const FROSTINGS = [
  { name: 'Strawberry', color: '#F472B6', bg: 'bg-pink-400' },
  { name: 'Blueberry', color: '#60A5FA', bg: 'bg-blue-400' },
  { name: 'Vanilla Cream', color: '#FEF08A', bg: 'bg-amber-200' },
  { name: 'Matcha Mint', color: '#34D399', bg: 'bg-emerald-400' },
  { name: 'Grape Purple', color: '#C084FC', bg: 'bg-purple-400' },
  { name: 'Chocolate Ganache', color: '#78350F', bg: 'bg-amber-900' }
];

export const CakeStudioScreen: React.FC<CakeStudioScreenProps> = ({ onBack, onReward }) => {
  const [selectedFrosting, setSelectedFrosting] = useState(FROSTINGS[0]);
  const [placedToppings, setPlacedToppings] = useState<{ id: string; emoji: string; x: number; y: number }[]>([]);
  const [selectedTopping, setSelectedTopping] = useState<Topping>(TOPPINGS[0]);
  const [candlesLit, setCandlesLit] = useState<boolean>(true);

  const handleCakeTap = (e: React.MouseEvent<HTMLDivElement>) => {
    sounds.playPop();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setPlacedToppings(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        emoji: selectedTopping.emoji,
        x: Math.max(15, Math.min(85, x)),
        y: Math.max(15, Math.min(75, y))
      }
    ]);
  };

  const handleFinishCake = () => {
    sounds.playSuccessFanfare();
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 }
    });
    onReward(60);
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
            <h2 className="font-black text-slate-800 text-sm">Cake Bakery Studio</h2>
            <p className="text-[10px] font-bold text-pink-600">Bake &amp; Decorate Sweet Cakes</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sounds.playPop();
              setPlacedToppings([]);
            }}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleFinishCake}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs px-3 py-2 rounded-2xl flex items-center gap-1.5 cartoon-btn"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Serve!</span>
          </button>
        </div>
      </div>

      {/* Interactive 3D Cake Display */}
      <div className="bg-gradient-to-b from-pink-50 to-amber-50 rounded-3xl p-4 border-2 border-pink-200 cartoon-card flex flex-col items-center relative overflow-hidden">
        <span className="text-xs font-bold text-pink-700 mb-2">
          Tap on the cake layers to place your toppings!
        </span>

        <div 
          onClick={handleCakeTap}
          className="relative w-64 h-64 bg-white/70 rounded-3xl border-2 border-dashed border-pink-300 flex flex-col items-center justify-center cursor-pointer shadow-inner select-none"
        >
          {/* Top Layer */}
          <div 
            className="w-32 h-14 rounded-2xl border-4 border-amber-800/10 shadow-md flex items-center justify-center relative transition-colors duration-300"
            style={{ backgroundColor: selectedFrosting.color }}
          >
            <span className="text-xs font-black text-white/80 drop-shadow">Happy Birthday</span>
          </div>

          {/* Middle Layer */}
          <div 
            className="w-44 h-16 rounded-2xl border-4 border-amber-800/10 shadow-md -mt-2 flex items-center justify-center relative transition-colors duration-300"
            style={{ backgroundColor: selectedFrosting.color, filter: 'brightness(0.95)' }}
          >
            <div className="w-full flex justify-around px-2 text-white/40 text-xs">
              ~~~~~~
            </div>
          </div>

          {/* Base Layer */}
          <div 
            className="w-56 h-18 rounded-2xl border-4 border-amber-800/10 shadow-lg -mt-2 flex items-center justify-center relative transition-colors duration-300"
            style={{ backgroundColor: selectedFrosting.color, filter: 'brightness(0.9)' }}
          >
            <div className="w-full flex justify-around px-4 text-white/40 text-xs">
              ~~~~~~~~~~
            </div>
          </div>

          {/* Cake Stand */}
          <div className="w-60 h-4 bg-slate-200 rounded-full shadow-md mt-1 border border-slate-300" />
          <div className="w-24 h-5 bg-slate-300 rounded-b-xl border border-slate-400" />

          {/* Placed Interactive Toppings */}
          {placedToppings.map(t => (
            <div
              key={t.id}
              className="absolute text-2xl pointer-events-none transform -translate-x-1/2 -translate-y-1/2 animate-bounce"
              style={{ left: `${t.x}%`, top: `${t.y}%` }}
            >
              {t.emoji}
            </div>
          ))}
        </div>
      </div>

      {/* Frosting Flavor Selector */}
      <div className="bg-white rounded-3xl p-3.5 border-2 border-pink-200 cartoon-card">
        <span className="font-black text-slate-800 text-xs block mb-2">1. PICK FROSTING FLAVOR</span>
        <div className="grid grid-cols-6 gap-2">
          {FROSTINGS.map(f => (
            <button
              key={f.name}
              onClick={() => {
                sounds.playPop();
                setSelectedFrosting(f);
              }}
              className={`h-10 rounded-2xl border-2 flex items-center justify-center transition cartoon-btn ${
                selectedFrosting.name === f.name ? 'border-slate-800 scale-105 ring-2 ring-pink-400' : 'border-transparent'
              }`}
              style={{ backgroundColor: f.color }}
              title={f.name}
            />
          ))}
        </div>
      </div>

      {/* Toppings Picker */}
      <div className="bg-white rounded-3xl p-3.5 border-2 border-pink-200 cartoon-card">
        <span className="font-black text-slate-800 text-xs block mb-2">2. CHOOSE TOPPING &amp; TAP CAKE</span>
        <div className="grid grid-cols-6 gap-2">
          {TOPPINGS.map(t => (
            <button
              key={t.id}
              onClick={() => {
                sounds.playPop();
                setSelectedTopping(t);
              }}
              className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center justify-center transition cartoon-btn ${
                selectedTopping.id === t.id
                  ? 'bg-pink-100 border-pink-500 text-slate-900 shadow-sm'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span className="text-xl">{t.emoji}</span>
              <span className="text-[9px] font-black mt-0.5">{t.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
