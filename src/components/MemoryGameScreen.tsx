import React, { useState, useEffect } from 'react';
import { ArrowLeft, RotateCcw, Sparkles, Star } from 'lucide-react';
import { sounds } from '../utils/audio';

interface MemoryGameScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
}

interface CardItem {
  id: number;
  pairId: string;
  emoji: string;
  name: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export const MemoryGameScreen: React.FC<MemoryGameScreenProps> = ({
  onBack,
  onReward,
}) => {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [isVictory, setIsVictory] = useState<boolean>(false);

  const cardData = [
    { pairId: 'cat', emoji: '🐱', name: 'Cat' },
    { pairId: 'dog', emoji: '🐶', name: 'Dog' },
    { pairId: 'fox', emoji: '🦊', name: 'Fox' },
    { pairId: 'bear', emoji: '🐻', name: 'Bear' },
    { pairId: 'lion', emoji: '🦁', name: 'Lion' },
    { pairId: 'panda', emoji: '🐼', name: 'Panda' },
  ];

  const initGame = () => {
    // Select 4 pairs (8 cards)
    const selectedPairs = cardData.slice(0, 4);
    const deck: CardItem[] = [];
    selectedPairs.forEach((item, idx) => {
      deck.push({ id: idx * 2, pairId: item.pairId, emoji: item.emoji, name: item.name, isFlipped: false, isMatched: false });
      deck.push({ id: idx * 2 + 1, pairId: item.pairId, emoji: item.emoji, name: item.name, isFlipped: false, isMatched: false });
    });
    // Shuffle
    setCards(deck.sort(() => Math.random() - 0.5));
    setFlippedIndices([]);
    setMoves(0);
    setIsVictory(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;

    sounds.playPop();
    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      const [idx1, idx2] = newFlipped;
      if (cards[idx1].pairId === cards[idx2].pairId) {
        // Matched!
        sounds.playChime();
        newCards[idx1].isMatched = true;
        newCards[idx2].isMatched = true;
        setCards(newCards);
        setFlippedIndices([]);
        onReward(10);

        if (newCards.every(c => c.isMatched)) {
          setIsVictory(true);
          sounds.playFanfare();
          onReward(40);
        }
      } else {
        // Not matched - flip back
        sounds.playBoing();
        setTimeout(() => {
          newCards[idx1].isFlipped = false;
          newCards[idx2].isFlipped = false;
          setCards([...newCards]);
          setFlippedIndices([]);
        }, 800);
      }
    }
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

        <h1 className="text-base font-black text-slate-800">Memory Cards</h1>

        <button
          onClick={() => {
            sounds.playPop();
            initGame();
          }}
          className="w-9 h-9 rounded-2xl bg-white border border-amber-200 flex items-center justify-center text-slate-700 shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Stats bar */}
      <div className="flex items-center justify-between bg-white px-4 py-2 rounded-2xl border border-amber-100 shadow-sm text-xs font-bold text-slate-600">
        <span>Moves: <strong className="text-slate-800">{moves}</strong></span>
        <span>Pairs Left: <strong className="text-amber-600">{cards.filter(c => !c.isMatched).length / 2}</strong></span>
      </div>

      {/* Victory modal */}
      {isVictory && (
        <div className="bg-emerald-500 text-white rounded-3xl p-4 text-center shadow-lg animate-bounce">
          <span className="text-5xl">🏆</span>
          <h2 className="text-2xl font-black mt-1">Super Memory Master!</h2>
          <p className="text-xs font-bold text-emerald-100">+50 Stars Earned!</p>
          <button
            onClick={initGame}
            className="mt-3 px-5 py-2 bg-white text-emerald-700 font-black text-xs rounded-full shadow-md cartoon-btn"
          >
            Play Again 🔄
          </button>
        </div>
      )}

      {/* Cards Grid (4 columns x 2 rows) */}
      <div className="grid grid-cols-4 gap-2.5 pt-2">
        {cards.map((card, idx) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(idx)}
            className={`aspect-[3/4] rounded-2xl border-2 flex items-center justify-center text-3xl transition-all duration-300 cartoon-card ${
              card.isFlipped || card.isMatched
                ? 'bg-white border-amber-300 shadow-md transform rotate-y-180'
                : 'bg-gradient-to-br from-amber-400 to-orange-400 border-white text-white font-black'
            }`}
          >
            {card.isFlipped || card.isMatched ? (
              <span className="animate-pop">{card.emoji}</span>
            ) : (
              <span className="text-xl opacity-80">❓</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
