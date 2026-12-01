import React from 'react';
import { ArrowLeft, Sparkles, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

interface CreativeHubScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
  onNavigateToColoring: () => void;
  onNavigateToCake: () => void;
}

const STUDIOS = [
  { id: 'cake', title: 'Cake Studio', emoji: '🎂', color: 'bg-pink-100 border-pink-300 text-pink-700', desc: 'Bake & decorate sweet cakes' },
  { id: 'coloring', title: 'Coloring Book', emoji: '🎨', color: 'bg-rose-100 border-rose-300 text-rose-700', desc: '265+ Pages & Magic Fill' },
  { id: 'masks', title: 'Masks Studio', emoji: '🎭', color: 'bg-purple-100 border-purple-300 text-purple-700', desc: 'Lion, superhero & party masks' },
  { id: 'cards', title: 'Greeting Cards', emoji: '💌', color: 'bg-sky-100 border-sky-300 text-sky-700', desc: 'Birthday & holiday cards' },
  { id: 'stickers', title: 'Sticker Album', emoji: '⭐', color: 'bg-amber-100 border-amber-300 text-amber-700', desc: 'Collect & paste 100+ stickers' },
  { id: 'neon', title: 'Neon Glow Art', emoji: '🌟', color: 'bg-indigo-100 border-indigo-300 text-indigo-700', desc: 'Glow in the dark drawings' },
  { id: 'face', title: 'Face Paint', emoji: '🐯', color: 'bg-orange-100 border-orange-300 text-orange-700', desc: 'Tiger, fairy & pirate faces' },
  { id: 'origami', title: 'Origami Fun', emoji: '🦊', color: 'bg-emerald-100 border-emerald-300 text-emerald-700', desc: 'Fold friendly paper animals' },
  { id: 'sand', title: 'Sand Art', emoji: '🏖️', color: 'bg-yellow-100 border-yellow-300 text-yellow-700', desc: 'Layer rainbow colored sands' },
  { id: 'mosaic', title: 'Mosaic Tiles', emoji: '💠', color: 'bg-teal-100 border-teal-300 text-teal-700', desc: 'Assemble geometric patterns' },
  { id: 'theater', title: 'Puppet Theater', emoji: '🎪', color: 'bg-red-100 border-red-300 text-red-700', desc: 'Act out cute bedtime stories' },
  { id: 'music', title: 'Music Beats', emoji: '🥁', color: 'bg-blue-100 border-blue-300 text-blue-700', desc: 'Play xylophone & drum kit' },
];

export const CreativeHubScreen: React.FC<CreativeHubScreenProps> = ({
  onBack,
  onReward,
  onNavigateToColoring,
  onNavigateToCake
}) => {
  const handleStudioClick = (id: string) => {
    sounds.playPop();
    if (id === 'coloring') {
      onNavigateToColoring();
    } else if (id === 'cake') {
      onNavigateToCake();
    } else {
      sounds.playSuccessFanfare();
      confetti({ particleCount: 50, spread: 60 });
      onReward(20);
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
            <h2 className="font-black text-slate-800 text-sm">15 Creative Studios</h2>
            <p className="text-[10px] font-bold text-emerald-600">Explore Craft Hubs</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-2xl border border-emerald-200">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span className="font-black text-emerald-700 text-xs">All Unlocked</span>
        </div>
      </div>

      {/* Grid of 15 Studios */}
      <div className="grid grid-cols-2 gap-3">
        {STUDIOS.map((studio) => (
          <div
            key={studio.id}
            onClick={() => handleStudioClick(studio.id)}
            className={`cursor-pointer ${studio.color} rounded-3xl p-3.5 border-2 cartoon-card flex flex-col justify-between h-36 group`}
          >
            <div className="flex items-center justify-between">
              <span className="text-3xl group-hover:scale-110 transition-transform">{studio.emoji}</span>
              <span className="bg-white/60 text-slate-800 text-[9px] font-black px-2 py-0.5 rounded-full">
                Play
              </span>
            </div>
            <div>
              <h4 className="font-black text-sm text-slate-800 leading-tight">{studio.title}</h4>
              <p className="text-[10px] font-bold text-slate-600 mt-0.5 line-clamp-1">{studio.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
