import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Volume2, Star, Check } from 'lucide-react';
import { sounds } from '../utils/audio';

interface MiniGamesScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
}

export const MiniGamesScreen: React.FC<MiniGamesScreenProps> = ({
  onBack,
  onReward,
}) => {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [countNumber, setCountNumber] = useState<number>(3);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const miniGamesList = [
    { id: 'counting', title: 'Counting', subtitle: 'Count friendly items', emoji: '🔢', bg: 'from-amber-100 to-yellow-100 border-amber-300' },
    { id: 'math', title: 'Addition & Subtraction', subtitle: 'Fun 1+1 math games', emoji: '2+3', bg: 'from-emerald-100 to-teal-100 border-emerald-300' },
    { id: 'tracing', title: 'Alphabet Tracing', subtitle: 'Trace finger lines', emoji: '🅰️', bg: 'from-blue-100 to-indigo-100 border-blue-300' },
    { id: 'animals', title: 'Animal Sounds', subtitle: 'Who makes this sound?', emoji: '🦁', bg: 'from-orange-100 to-rose-100 border-orange-300' },
    { id: 'mazes', title: 'Fun Mazes', subtitle: 'Find the sweet exit', emoji: '🌀', bg: 'from-purple-100 to-fuchsia-100 border-purple-300' },
    { id: 'hidden', title: 'Find Hidden Objects', subtitle: 'Spot the cute items', emoji: '🔍', bg: 'from-sky-100 to-cyan-100 border-sky-300' },
  ];

  const handleMathCheck = (ans: number) => {
    sounds.playPop();
    setSelectedAnswer(ans);
    if (ans === 5) {
      setIsCorrect(true);
      sounds.playChime();
      onReward(15);
    } else {
      setIsCorrect(false);
      sounds.playBoing();
    }
  };

  const handleAnimalSound = (animal: string, sound: string) => {
    sounds.speak(`${animal} says ${sound}!`);
    sounds.playPop();
    onReward(5);
  };

  return (
    <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3.5 bg-amber-50/40 min-h-screen">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sounds.playPop();
            if (activeGame) setActiveGame(null);
            else onBack();
          }}
          className="w-9 h-9 rounded-2xl bg-white hover:bg-amber-50 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95 shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base font-black text-slate-800">
          {activeGame ? miniGamesList.find(g => g.id === activeGame)?.title : 'Mini Games'}
        </h1>

        <div className="w-9 h-9 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      {activeGame === 'counting' && (
        <div className="bg-white rounded-3xl p-5 border-2 border-amber-200 cartoon-card flex flex-col items-center text-center space-y-4">
          <h2 className="text-lg font-black text-slate-800">How many apples do you see?</h2>
          <div className="flex items-center justify-center gap-3 text-5xl py-2">
            <span>🍎</span>
            <span>🍎</span>
            <span>🍎</span>
            <span>🍎</span>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full max-w-xs pt-2">
            {[3, 4, 5].map((num) => (
              <button
                key={num}
                onClick={() => {
                  if (num === 4) {
                    sounds.playFanfare();
                    onReward(20);
                    alert('Correct! There are 4 sweet apples! ⭐');
                  } else {
                    sounds.playBoing();
                  }
                }}
                className="py-3 bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 font-black text-xl rounded-2xl text-amber-900 cartoon-btn"
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeGame === 'math' && (
        <div className="bg-white rounded-3xl p-5 border-2 border-emerald-200 cartoon-card flex flex-col items-center text-center space-y-4">
          <h2 className="text-lg font-black text-slate-800">2 + 3 = ?</h2>
          <div className="flex items-center justify-center gap-2 text-3xl py-2">
            <span>⭐⭐</span>
            <span className="text-emerald-600 font-black">+</span>
            <span>⭐⭐⭐</span>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full max-w-xs pt-2">
            {[4, 5, 6].map((ans) => (
              <button
                key={ans}
                onClick={() => handleMathCheck(ans)}
                className={`py-3 border-2 font-black text-xl rounded-2xl cartoon-btn ${
                  selectedAnswer === ans
                    ? isCorrect
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : 'bg-rose-500 text-white border-rose-600'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                }`}
              >
                {ans}
              </button>
            ))}
          </div>
          {isCorrect && (
            <div className="text-xs font-black text-emerald-600 flex items-center gap-1">
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Great Job! 2 + 3 = 5! +15 Stars</span>
            </div>
          )}
        </div>
      )}

      {activeGame === 'animals' && (
        <div className="bg-white rounded-3xl p-4 border-2 border-orange-200 cartoon-card space-y-3">
          <h2 className="text-sm font-black text-slate-800 text-center">Tap an animal to hear its sound!</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { animal: 'Lion', sound: 'Roaaar', emoji: '🦁' },
              { animal: 'Cow', sound: 'Moooo', emoji: '🐄' },
              { animal: 'Dog', sound: 'Woof Woof', emoji: '🐶' },
              { animal: 'Cat', sound: 'Meow Meow', emoji: '🐱' },
            ].map((a) => (
              <button
                key={a.animal}
                onClick={() => handleAnimalSound(a.animal, a.sound)}
                className="p-3 bg-orange-50 hover:bg-orange-100 border-2 border-orange-200 rounded-2xl flex items-center gap-3 cartoon-btn"
              >
                <span className="text-4xl">{a.emoji}</span>
                <div className="text-left">
                  <div className="font-black text-xs text-slate-800">{a.animal}</div>
                  <div className="text-[10px] font-bold text-orange-600">"{a.sound}"</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mini Games Grid Catalog (Screen 14 in mockup) */}
      {!activeGame && (
        <div className="grid grid-cols-2 gap-3">
          {miniGamesList.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                sounds.playPop();
                setActiveGame(g.id);
              }}
              className={`p-3.5 rounded-3xl bg-gradient-to-b ${g.bg} border-2 cartoon-card flex flex-col items-center text-center transition hover:scale-105 active:scale-95 shadow-sm`}
            >
              <div className="w-14 h-14 rounded-2xl bg-white/80 flex items-center justify-center text-3xl font-black shadow-inner mb-2 text-slate-800">
                {g.emoji}
              </div>

              <h3 className="font-black text-slate-800 text-xs sm:text-sm leading-tight">
                {g.title}
              </h3>
              <p className="text-[10px] font-bold text-slate-500 mt-1">
                {g.subtitle}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
