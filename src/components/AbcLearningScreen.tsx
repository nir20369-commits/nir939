import React, { useState, useEffect } from 'react';
import { ArrowLeft, Volume2, Star, ChevronLeft, ChevronRight, Palette, Puzzle } from 'lucide-react';
import { sounds } from '../utils/audio';

interface AbcLearningScreenProps {
  onBack: () => void;
  onNavigateToColoring: (letterId: string) => void;
  onNavigateToPuzzle: (category: string) => void;
  onReward: (stars: number) => void;
}

interface LetterItem {
  letter: string;
  word: string;
  phonics: string;
  emoji: string;
  sentence: string;
  color: string;
}

export const AbcLearningScreen: React.FC<AbcLearningScreenProps> = ({
  onBack,
  onNavigateToColoring,
  onNavigateToPuzzle,
  onReward,
}) => {
  const [activeTab, setActiveTab] = useState<'learn' | 'trace' | 'spell'>('learn');
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const alphabetList: LetterItem[] = [
    { letter: 'A', word: 'Apple', phonics: '/æ/', emoji: '🍎', sentence: 'A is for Apple. Sweet, crunchy red apple!', color: 'text-red-500' },
    { letter: 'B', word: 'Ball', phonics: '/b/', emoji: '⚽', sentence: 'B is for Ball. A colorful bouncy ball!', color: 'text-blue-500' },
    { letter: 'C', word: 'Cat', phonics: '/k/', emoji: '🐱', sentence: 'C is for Cat. Fluffy little kitty says meow!', color: 'text-amber-500' },
    { letter: 'D', word: 'Dog', phonics: '/d/', emoji: '🐶', sentence: 'D is for Dog. A loyal, friendly puppy!', color: 'text-orange-500' },
    { letter: 'E', word: 'Elephant', phonics: '/e/', emoji: '🐘', sentence: 'E is for Elephant. Gentle giant with a trunk!', color: 'text-emerald-500' },
    { letter: 'F', word: 'Fish', phonics: '/f/', emoji: '🐠', sentence: 'F is for Fish. Swimming happily in the blue sea!', color: 'text-cyan-500' },
    { letter: 'G', word: 'Giraffe', phonics: '/dʒ/', emoji: '🦒', sentence: 'G is for Giraffe. Tallest friend eating tree leaves!', color: 'text-yellow-600' },
    { letter: 'H', word: 'House', phonics: '/h/', emoji: '🏡', sentence: 'H is for House. A warm and cozy home for all!', color: 'text-rose-500' },
    { letter: 'I', word: 'Ice Cream', phonics: '/aɪ/', emoji: '🍦', sentence: 'I is for Ice Cream. Yummy sweet cone treat!', color: 'text-pink-500' },
    { letter: 'J', word: 'Jellyfish', phonics: '/dʒ/', emoji: '🪼', sentence: 'J is for Jellyfish. Glowing deep under the water!', color: 'text-purple-500' },
    { letter: 'K', word: 'Kite', phonics: '/k/', emoji: '🪁', sentence: 'K is for Kite. Flying high up in the windy sky!', color: 'text-sky-500' },
    { letter: 'L', word: 'Lion', phonics: '/l/', emoji: '🦁', sentence: 'L is for Lion. Brave king of the golden savanna!', color: 'text-amber-500' },
    { letter: 'M', word: 'Monkey', phonics: '/m/', emoji: '🐒', sentence: 'M is for Monkey. Playfully swinging on jungle vines!', color: 'text-amber-700' },
    { letter: 'N', word: 'Nest', phonics: '/n/', emoji: '🪺', sentence: 'N is for Nest. Cozy bird home with little eggs!', color: 'text-teal-600' },
    { letter: 'O', word: 'Owl', phonics: '/aʊ/', emoji: '🦉', sentence: 'O is for Owl. Wise night bird with big bright eyes!', color: 'text-indigo-500' },
    { letter: 'P', word: 'Panda', phonics: '/p/', emoji: '🐼', sentence: 'P is for Panda. Munching on sweet bamboo shoots!', color: 'text-slate-800' },
    { letter: 'Q', word: 'Queen', phonics: '/kw/', emoji: '👑', sentence: 'Q is for Queen. Wearing a shiny diamond crown!', color: 'text-yellow-500' },
    { letter: 'R', word: 'Rocket', phonics: '/r/', emoji: '🚀', sentence: 'R is for Rocket. Zooming off towards outer space!', color: 'text-rose-600' },
    { letter: 'S', word: 'Sun', phonics: '/s/', emoji: '☀️', sentence: 'S is for Sun. Warm and bright in the morning sky!', color: 'text-amber-400' },
    { letter: 'T', word: 'Tiger', phonics: '/t/', emoji: '🐯', sentence: 'T is for Tiger. Fast runner with beautiful orange stripes!', color: 'text-orange-500' },
    { letter: 'U', word: 'Unicorn', phonics: '/juː/', emoji: '🦄', sentence: 'U is for Unicorn. Magical creature with rainbow horn!', color: 'text-fuchsia-500' },
    { letter: 'V', word: 'Van', phonics: '/v/', emoji: '🚐', sentence: 'V is for Van. Rolling along the highway on an adventure!', color: 'text-blue-600' },
    { letter: 'W', word: 'Whale', phonics: '/w/', emoji: '🐳', sentence: 'W is for Whale. Splashing giant in the deep ocean!', color: 'text-cyan-600' },
    { letter: 'X', word: 'Xylophone', phonics: '/z/', emoji: '🎵', sentence: 'X is for Xylophone. Musical bars making cheerful bells!', color: 'text-red-500' },
    { letter: 'Y', word: 'Yo-yo', phonics: '/j/', emoji: '🪀', sentence: 'Y is for Yo-yo. Spinning down and rolling right back up!', color: 'text-emerald-500' },
    { letter: 'Z', word: 'Zebra', phonics: '/z/', emoji: '🦓', sentence: 'Z is for Zebra. Galloping across grasslands in black and white stripes!', color: 'text-slate-700' },
  ];

  const currentItem = alphabetList[currentIndex];

  const playVoice = () => {
    sounds.speak(`${currentItem.letter}! ${currentItem.word}! ${currentItem.sentence}`);
  };

  useEffect(() => {
    playVoice();
  }, [currentIndex]);

  const handlePrev = () => {
    sounds.playPop();
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : alphabetList.length - 1));
  };

  const handleNext = () => {
    sounds.playPop();
    onReward(5);
    setCurrentIndex((prev) => (prev < alphabetList.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3.5 bg-amber-50/40 min-h-screen">
      {/* Top Header */}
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

        <h1 className="text-base font-black text-slate-800">ABC Learning</h1>

        <div className="flex items-center gap-1 bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full font-black text-xs border border-amber-200 shadow-sm">
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span>179</span>
        </div>
      </div>

      {/* Segmented Mode Selector [Learn] [Trace] [Spell] */}
      <div className="flex items-center bg-white p-1 rounded-2xl border border-amber-200 shadow-sm">
        {(['learn', 'trace', 'spell'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              sounds.playPop();
              setActiveTab(tab);
            }}
            className={`flex-1 py-1.5 rounded-xl text-xs font-black capitalize transition ${
              activeTab === tab
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Learning Card matching Screen 5 in mockup */}
      <div className="bg-white rounded-3xl p-5 border-2 border-amber-200 cartoon-card flex flex-col items-center text-center relative overflow-hidden">
        {/* Giant Letter Header */}
        <div className="flex items-baseline justify-center gap-2">
          <span className={`text-6xl font-black ${currentItem.color} drop-shadow-sm`}>
            {currentItem.letter}
          </span>
          <span className="text-4xl font-extrabold text-slate-400">
            {currentItem.letter.toLowerCase()}
          </span>
          <button
            onClick={() => {
              sounds.playPop();
              playVoice();
            }}
            className="ml-2 w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 flex items-center justify-center shadow-sm active:scale-90 transition"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Big Illustration */}
        <div className="my-4 w-40 h-40 rounded-3xl bg-amber-50/80 border-2 border-amber-100 flex items-center justify-center text-8xl shadow-inner animate-pulse">
          {currentItem.emoji}
        </div>

        {/* Word Title & Sentence */}
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">
          {currentItem.word}
        </h2>
        <p className="text-xs font-bold text-slate-500 mt-1 max-w-xs">
          "{currentItem.sentence}"
        </p>

        {/* Action Buttons: Color Picture & Play Puzzle */}
        <div className="w-full flex flex-col gap-2 mt-5">
          <button
            onClick={() => {
              sounds.playPop();
              onNavigateToColoring(currentItem.word.toLowerCase() === 'apple' ? 'apple' : 'cat');
            }}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-black text-xs rounded-2xl flex items-center justify-center gap-1.5 shadow-sm cartoon-btn"
          >
            <Palette className="w-4 h-4" />
            <span>Color {currentItem.word} Picture</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              onNavigateToPuzzle('Fruits & Vegetables');
            }}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white font-black text-xs rounded-2xl flex items-center justify-center gap-1.5 shadow-sm cartoon-btn"
          >
            <Puzzle className="w-4 h-4" />
            <span>Play Puzzle</span>
          </button>
        </div>
      </div>

      {/* Navigation Controls: Previous, Replay, Next */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={handlePrev}
          className="flex-1 py-2 px-3 bg-white hover:bg-amber-50 border border-slate-200 rounded-2xl font-bold text-xs text-slate-700 flex items-center justify-center gap-1 shadow-sm transition active:scale-95"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <button
          onClick={playVoice}
          className="flex-1 py-2 px-3 bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs rounded-2xl flex items-center justify-center gap-1 shadow-sm transition active:scale-95"
        >
          <Volume2 className="w-4 h-4" />
          <span>Replay Audio</span>
        </button>

        <button
          onClick={handleNext}
          className="flex-1 py-2 px-3 bg-white hover:bg-amber-50 border border-slate-200 rounded-2xl font-bold text-xs text-slate-700 flex items-center justify-center gap-1 shadow-sm transition active:scale-95"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Horizontal A-Z Alphabet Scrollbar */}
      <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-white rounded-2xl border border-amber-200 shadow-sm scrollbar-none">
        {alphabetList.map((item, idx) => (
          <button
            key={item.letter}
            onClick={() => {
              sounds.playPop();
              setCurrentIndex(idx);
            }}
            className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center transition flex-shrink-0 ${
              currentIndex === idx
                ? 'bg-emerald-500 text-white shadow-sm scale-110'
                : 'text-slate-600 hover:bg-amber-50'
            }`}
          >
            {item.letter}
          </button>
        ))}
      </div>
    </div>
  );
};
