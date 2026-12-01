import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Check, RotateCcw, Star } from 'lucide-react';
import { sounds } from '../utils/audio';

interface MatchingGamesScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
}

interface MatchPair {
  id: string;
  leftEmoji: string;
  leftText: string;
  rightEmoji: string;
  rightText: string;
}

export const MatchingGamesScreen: React.FC<MatchingGamesScreenProps> = ({
  onBack,
  onReward,
}) => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  const categories = [
    { id: 'baby', title: 'Animal to Baby', emojiLeft: '🐘', emojiRight: '👶', desc: 'Match animal parents with their cute babies', bg: 'from-blue-50 to-indigo-50 border-blue-200' },
    { id: 'home', title: 'Animal to Home', emojiLeft: '🐄', emojiRight: '🏡', desc: 'Find where every animal friend sleeps', bg: 'from-emerald-50 to-teal-50 border-emerald-200' },
    { id: 'shadow', title: 'Shadow Matching', emojiLeft: '🐘', emojiRight: '⬛', desc: 'Match each colorful character to its shadow', bg: 'from-amber-50 to-yellow-50 border-amber-200' },
    { id: 'letters', title: 'Letters Matching', emojiLeft: 'A', emojiRight: 'a', desc: 'Pair uppercase letters with lowercase letters', bg: 'from-rose-50 to-pink-50 border-rose-200' },
    { id: 'numbers', title: 'Numbers Matching', emojiLeft: '3', emojiRight: '🍎🍎🍎', desc: 'Count items and match with digits', bg: 'from-cyan-50 to-sky-50 border-cyan-200' },
    { id: 'food', title: 'Fruits & Veggies', emojiLeft: '🍎', emojiRight: '🥕', desc: 'Sort delicious fruits and crunchy veggies', bg: 'from-purple-50 to-fuchsia-50 border-purple-200' },
  ];

  const getPairsForCategory = (catId: string): MatchPair[] => {
    switch (catId) {
      case 'baby':
        return [
          { id: '1', leftEmoji: '🐘', leftText: 'Elephant', rightEmoji: '🐘', rightText: 'Calf' },
          { id: '2', leftEmoji: '🐕', leftText: 'Dog', rightEmoji: '🐶', rightText: 'Puppy' },
          { id: '3', leftEmoji: '🐈', leftText: 'Cat', rightEmoji: '🐱', rightText: 'Kitten' },
          { id: '4', leftEmoji: '🦆', leftText: 'Duck', rightEmoji: '🐥', rightText: 'Duckling' },
        ];
      case 'home':
        return [
          { id: '1', leftEmoji: '🐝', leftText: 'Honey Bee', rightEmoji: '🍯', rightText: 'Beehive' },
          { id: '2', leftEmoji: '🐦', leftText: 'Bird', rightEmoji: '🪺', rightText: 'Tree Nest' },
          { id: '3', leftEmoji: '🐕', leftText: 'Dog', rightEmoji: '🏠', rightText: 'Kennel' },
          { id: '4', leftEmoji: '🐠', leftText: 'Fish', rightEmoji: '🌊', rightText: 'Reef' },
        ];
      case 'letters':
        return [
          { id: '1', leftEmoji: 'A', leftText: 'Letter A', rightEmoji: 'a', rightText: 'Little a' },
          { id: '2', leftEmoji: 'B', leftText: 'Letter B', rightEmoji: 'b', rightText: 'Little b' },
          { id: '3', leftEmoji: 'C', leftText: 'Letter C', rightEmoji: 'c', rightText: 'Little c' },
          { id: '4', leftEmoji: 'D', leftText: 'Letter D', rightEmoji: 'd', rightText: 'Little d' },
        ];
      default:
        return [
          { id: '1', leftEmoji: '1', leftText: 'One', rightEmoji: '⭐', rightText: '1 Star' },
          { id: '2', leftEmoji: '2', leftText: 'Two', rightEmoji: '⭐⭐', rightText: '2 Stars' },
          { id: '3', leftEmoji: '3', leftText: 'Three', rightEmoji: '⭐⭐⭐', rightText: '3 Stars' },
          { id: '4', leftEmoji: '4', leftText: 'Four', rightEmoji: '⭐⭐⭐⭐', rightText: '4 Stars' },
        ];
    }
  };

  const handleMatchCheck = (lId: string, rId: string) => {
    if (lId === rId) {
      sounds.playChime();
      setMatchedIds(prev => [...prev, lId]);
      onReward(10);
      setSelectedLeft(null);
      setSelectedRight(null);
      if (matchedIds.length + 1 >= 4) {
        sounds.playFanfare();
      }
    } else {
      sounds.playBoing();
      setTimeout(() => {
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 500);
    }
  };

  const handleLeftClick = (id: string) => {
    if (matchedIds.includes(id)) return;
    sounds.playPop();
    setSelectedLeft(id);
    if (selectedRight) {
      handleMatchCheck(id, selectedRight);
    }
  };

  const handleRightClick = (id: string) => {
    if (matchedIds.includes(id)) return;
    sounds.playPop();
    setSelectedRight(id);
    if (selectedLeft) {
      handleMatchCheck(selectedLeft, id);
    }
  };

  if (activeCategory) {
    const pairs = getPairsForCategory(activeCategory);
    const isCompleted = matchedIds.length === pairs.length;

    return (
      <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3.5 bg-amber-50/40 min-h-screen">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              sounds.playPop();
              setActiveCategory(null);
              setMatchedIds([]);
              setSelectedLeft(null);
              setSelectedRight(null);
            }}
            className="w-9 h-9 rounded-2xl bg-white hover:bg-amber-50 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="text-base font-black text-slate-800">
            {categories.find(c => c.id === activeCategory)?.title}
          </h1>

          <button
            onClick={() => {
              sounds.playPop();
              setMatchedIds([]);
              setSelectedLeft(null);
              setSelectedRight(null);
            }}
            className="w-9 h-9 rounded-2xl bg-white border border-amber-200 flex items-center justify-center text-slate-600 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {isCompleted && (
          <div className="bg-emerald-500 text-white rounded-3xl p-4 text-center shadow-lg animate-bounce">
            <span className="text-4xl">🌟</span>
            <h3 className="font-black text-lg mt-1">Terrific Job!</h3>
            <p className="text-xs font-bold text-emerald-100">+40 Stars Earned!</p>
          </div>
        )}

        <p className="text-xs font-bold text-slate-500 text-center">
          Tap one item on the left and its match on the right!
        </p>

        {/* 2 Columns for Matching */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          {/* Left Column */}
          <div className="flex flex-col gap-3">
            {pairs.map((p) => {
              const isMatched = matchedIds.includes(p.id);
              const isSelected = selectedLeft === p.id;
              return (
                <button
                  key={p.id}
                  disabled={isMatched}
                  onClick={() => handleLeftClick(p.id)}
                  className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 transition cartoon-card ${
                    isMatched
                      ? 'bg-emerald-100 border-emerald-300 opacity-60'
                      : isSelected
                      ? 'bg-amber-200 border-amber-400 scale-105 shadow-md'
                      : 'bg-white border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  <span className="text-3xl">{p.leftEmoji}</span>
                  <span className="text-xs font-black text-slate-800">{p.leftText}</span>
                  {isMatched && <Check className="w-4 h-4 text-emerald-600 ml-auto" />}
                </button>
              );
            })}
          </div>

          {/* Right Column (shuffled order for challenge) */}
          <div className="flex flex-col gap-3">
            {[...pairs].reverse().map((p) => {
              const isMatched = matchedIds.includes(p.id);
              const isSelected = selectedRight === p.id;
              return (
                <button
                  key={p.id}
                  disabled={isMatched}
                  onClick={() => handleRightClick(p.id)}
                  className={`p-3.5 rounded-2xl border-2 flex items-center gap-3 transition cartoon-card ${
                    isMatched
                      ? 'bg-emerald-100 border-emerald-300 opacity-60'
                      : isSelected
                      ? 'bg-amber-200 border-amber-400 scale-105 shadow-md'
                      : 'bg-white border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  <span className="text-3xl">{p.rightEmoji}</span>
                  <span className="text-xs font-black text-slate-800">{p.rightText}</span>
                  {isMatched && <Check className="w-4 h-4 text-emerald-600 ml-auto" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Categories Overview (Screen 12 in mockup)
  return (
    <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3.5">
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

        <h1 className="text-base font-black text-slate-800">Matching Games</h1>

        <div className="w-9 h-9 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              sounds.playPop();
              setActiveCategory(cat.id);
            }}
            className={`p-3.5 rounded-3xl bg-gradient-to-b ${cat.bg} border-2 cartoon-card flex flex-col items-center text-center transition hover:scale-105 active:scale-95 shadow-sm`}
          >
            <div className="flex items-center justify-center gap-1 text-3xl mb-2">
              <span>{cat.emojiLeft}</span>
              <span className="text-xs text-slate-400">➔</span>
              <span>{cat.emojiRight}</span>
            </div>

            <h3 className="font-black text-slate-800 text-xs sm:text-sm leading-tight">
              {cat.title}
            </h3>
            <p className="text-[10px] font-bold text-slate-500 mt-1 line-clamp-2">
              {cat.desc}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
