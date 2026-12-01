import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Volume2, Star } from 'lucide-react';
import { sounds } from '../utils/audio';

interface ShapesAndColorsScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
}

export const ShapesAndColorsScreen: React.FC<ShapesAndColorsScreenProps> = ({
  onBack,
  onReward,
}) => {
  const [activeTab, setActiveTab] = useState<'shapes' | 'colors'>('shapes');
  const [selectedItem, setSelectedItem] = useState<string>('Circle');
  const [funFact, setFunFact] = useState<string>('A circle has no corners! It rolls smoothly all around!');

  const shapes = [
    { name: 'Circle', emoji: '🔴', color: 'bg-rose-100 text-rose-600 border-rose-300', fact: 'A circle has no corners! It rolls smoothly like a ball!' },
    { name: 'Square', emoji: '🟦', color: 'bg-blue-100 text-blue-600 border-blue-300', fact: 'A square has 4 equal straight sides and 4 square corners!' },
    { name: 'Triangle', emoji: '🔺', color: 'bg-emerald-100 text-emerald-600 border-emerald-300', fact: 'A triangle has 3 sides and 3 sharp corners, like a pizza slice!' },
    { name: 'Rectangle', emoji: '🟧', color: 'bg-amber-100 text-amber-600 border-amber-300', fact: 'A rectangle has 2 long sides and 2 short sides, like a door!' },
    { name: 'Star', emoji: '⭐', color: 'bg-yellow-100 text-yellow-600 border-yellow-300', fact: 'A shiny star has 5 glowing points twinkling up in the night sky!' },
    { name: 'Heart', emoji: '❤️', color: 'bg-pink-100 text-pink-600 border-pink-300', fact: 'A heart shape represents love, friendship, and hugs!' },
    { name: 'Oval', emoji: '🥚', color: 'bg-cyan-100 text-cyan-600 border-cyan-300', fact: 'An oval looks like a stretched circle, just like a cute little egg!' },
    { name: 'Diamond', emoji: '💎', color: 'bg-teal-100 text-teal-600 border-teal-300', fact: 'A diamond is also called a rhombus! It sparkles like a kite!' },
  ];

  const colors = [
    { name: 'Ruby Red', emoji: '🍓', color: 'bg-red-500', fact: 'Red is vibrant and warm, just like sweet strawberries and apples!' },
    { name: 'Ocean Blue', emoji: '🌊', color: 'bg-blue-500', fact: 'Blue is calming and deep, like the vast ocean and sunny sky!' },
    { name: 'Sunny Yellow', emoji: '☀️', color: 'bg-yellow-400', fact: 'Yellow is cheerful and bright, like morning sunshine and bananas!' },
    { name: 'Forest Green', emoji: '🍃', color: 'bg-emerald-500', fact: 'Green is fresh and lively, like tall trees, grass, and frogs!' },
    { name: 'Juicy Orange', emoji: '🍊', color: 'bg-orange-500', fact: 'Orange is energetic and fun, like sweet citrus and carrots!' },
    { name: 'Royal Purple', emoji: '🍇', color: 'bg-purple-500', fact: 'Purple is magical and regal, like juicy grapes and lavender flowers!' },
    { name: 'Cotton Pink', emoji: '🌸', color: 'bg-pink-400', fact: 'Pink is soft and sweet, like cherry blossoms and fluffy cotton candy!' },
    { name: 'Sky Cyan', emoji: '🩵', color: 'bg-cyan-400', fact: 'Cyan is cool and refreshing, like sparkling tropical waterfalls!' },
  ];

  const handleSelectShape = (shape: typeof shapes[0]) => {
    sounds.playPop();
    setSelectedItem(shape.name);
    setFunFact(shape.fact);
    sounds.speak(`${shape.name}! ${shape.fact}`);
    onReward(2);
  };

  const handleSelectColor = (c: typeof colors[0]) => {
    sounds.playPop();
    setSelectedItem(c.name);
    setFunFact(c.fact);
    sounds.speak(`${c.name}! ${c.fact}`);
    onReward(2);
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

        <h1 className="text-base font-black text-slate-800">Shapes & Colors</h1>

        <div className="w-9 h-9 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      {/* Segmented Selector [Shapes] [Colors] */}
      <div className="flex items-center bg-white p-1 rounded-2xl border border-amber-200 shadow-sm">
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('shapes');
            setFunFact(shapes[0].fact);
            setSelectedItem(shapes[0].name);
          }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-black transition ${
            activeTab === 'shapes' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-600'
          }`}
        >
          Shapes
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('colors');
            setFunFact(colors[0].fact);
            setSelectedItem(colors[0].name);
          }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-black transition ${
            activeTab === 'colors' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-600'
          }`}
        >
          Colors
        </button>
      </div>

      {/* Grid of Shapes (Matching Screen 11 in mockup) */}
      {activeTab === 'shapes' ? (
        <div className="grid grid-cols-3 gap-3">
          {shapes.map((s) => (
            <button
              key={s.name}
              onClick={() => handleSelectShape(s)}
              className={`p-3 rounded-3xl border-2 flex flex-col items-center justify-center transition cartoon-card ${
                selectedItem === s.name ? `${s.color} scale-105 ring-2 ring-amber-400 shadow-md` : 'bg-white border-slate-200 hover:bg-amber-50'
              }`}
            >
              <span className="text-4xl mb-1">{s.emoji}</span>
              <span className="text-xs font-black text-slate-800">{s.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3">
          {colors.map((c) => (
            <button
              key={c.name}
              onClick={() => handleSelectColor(c)}
              className={`p-3 rounded-3xl border-2 bg-white flex flex-col items-center justify-center transition cartoon-card ${
                selectedItem === c.name ? 'border-amber-400 scale-105 shadow-md' : 'border-slate-200 hover:bg-amber-50'
              }`}
            >
              <div className={`w-10 h-10 rounded-full ${c.color} shadow-inner mb-1 flex items-center justify-center text-lg`}>
                {c.emoji}
              </div>
              <span className="text-[10px] font-black text-slate-800 text-center leading-tight">{c.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Fun Fact Card matching Screen 11 */}
      <div className="bg-gradient-to-r from-amber-200 via-amber-100 to-yellow-200 rounded-3xl p-4 border-2 border-amber-300 shadow-sm flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center text-2xl shadow-inner flex-shrink-0">
          💡
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <h4 className="text-xs font-black text-amber-900">Fun Fact!</h4>
            <span className="text-[10px] font-bold text-amber-700 bg-white/60 px-2 py-0.5 rounded-full">
              {selectedItem}
            </span>
          </div>
          <p className="text-xs font-bold text-amber-950 leading-relaxed">
            {funFact}
          </p>
        </div>
      </div>
    </div>
  );
};
