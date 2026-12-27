import React, { useState, useRef } from 'react';
import { Compass, HelpCircle, Sparkles, Trophy, Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import spaceDinoHeroPromax from '../assets/images/live_space_dino_rocket_8d_1798358836724.jpg';

interface SpaceDinoScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

interface DiscoveryItem {
  id: string;
  title: string;
  category: 'space' | 'dino';
  emoji: string;
  fact: string;
  badgeColor: string;
  quizClue: string;
}

const DISCOVERIES: DiscoveryItem[] = [
  {
    id: 'saturn',
    title: 'Saturn',
    category: 'space',
    emoji: '🪐',
    fact: 'Saturn wears giant sparkling rings made of ice and space rocks!',
    badgeColor: 'from-amber-100 to-yellow-100 border-amber-300 text-amber-950',
    quizClue: 'Which planet has giant sparkling rings around it?',
  },
  {
    id: 'earth',
    title: 'Planet Earth',
    category: 'space',
    emoji: '🌍',
    fact: 'Earth is our bright blue home with oceans, forests, and fluffy clouds!',
    badgeColor: 'from-sky-100 to-emerald-100 border-sky-300 text-sky-950',
    quizClue: 'Which planet is our blue and green home?',
  },
  {
    id: 'sun',
    title: 'The Bright Sun',
    category: 'space',
    emoji: '☀️',
    fact: 'The Sun is a giant glowing star that keeps all the planets warm!',
    badgeColor: 'from-orange-100 to-amber-100 border-orange-300 text-orange-950',
    quizClue: 'Which bright star shines warm sunlight in the daytime sky?',
  },
  {
    id: 'trex',
    title: 'Friendly T-Rex',
    category: 'dino',
    emoji: '🦖',
    fact: 'Tyrannosaurus Rex had super strong legs and tiny two-fingered arms!',
    badgeColor: 'from-emerald-100 to-lime-100 border-emerald-300 text-emerald-950',
    quizClue: 'Which mighty dinosaur is famous for tiny arms and big roars?',
  },
  {
    id: 'bronto',
    title: 'Long-Neck Dino',
    category: 'dino',
    emoji: '🦕',
    fact: 'Brontosaurus stretched its super long neck to nibble treetop leaves!',
    badgeColor: 'from-teal-100 to-cyan-100 border-teal-300 text-teal-950',
    quizClue: 'Which gentle giant dinosaur has a super long neck to eat leaves?',
  },
  {
    id: 'rocket',
    title: 'Space Rocket',
    category: 'space',
    emoji: '🚀',
    fact: 'Space rockets zoom faster than airplanes to visit astronauts in orbit!',
    badgeColor: 'from-purple-100 to-indigo-100 border-purple-300 text-purple-950',
    quizClue: 'What zooms astronauts high up into outer space?',
  },
];

export const SpaceDinoScreen: React.FC<SpaceDinoScreenProps> = ({
  onStarEarned,
}) => {
  const [tab, setTab] = useState<'explore' | 'quiz'>('explore');
  const [selectedItem, setSelectedItem] = useState<DiscoveryItem>(DISCOVERIES[0]);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([DISCOVERIES[0].id]);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSolved, setQuizSolved] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [showClueHint, setShowClueHint] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<{ type: 'ok' | 'try'; text: string } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const currentQuestion = DISCOVERIES[quizIndex % DISCOVERIES.length];
  const quizChoices = [
    currentQuestion,
    ...DISCOVERIES.filter((d) => d.id !== currentQuestion.id).slice(0, 3),
  ].sort((a, b) => a.id.localeCompare(b.id));

  const handleSelectDiscovery = (item: DiscoveryItem) => {
    sounds.playPop();
    setSelectedItem(item);
    speakText(`${item.title}! ${item.fact}`);
    markActivityCompleted(`explorer_${item.id}`, 'explorer', item.title);
    if (!discoveredIds.includes(item.id)) {
      const updated = [...discoveredIds, item.id];
      setDiscoveredIds(updated);
      onStarEarned(2);
      if (cardRef.current) {
        triggerStarFlight({ amount: 2, sourceElement: cardRef.current, label: 'Discovered!' });
      }
    }
  };

  const handleQuizAnswer = (choice: DiscoveryItem) => {
    if (choice.id === currentQuestion.id) {
      sounds.playMissionCompleteCheer();
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
      recordMissionProgress('space_explorer', 1);
      const nextStreak = quizStreak + 1;
      setQuizStreak(nextStreak);
      const reward = nextStreak % 3 === 0 ? 7 : 5;
      onStarEarned(reward);
      if (cardRef.current) {
        triggerStarFlight({ amount: reward, sourceElement: cardRef.current, label: nextStreak % 3 === 0 ? '3 Streak!' : 'Quiz Star!' });
      }
      setQuizSolved((s) => s + 1);
      setShowClueHint(false);
      setQuizFeedback({ type: 'ok', text: `Wah! Bilkul sahi, ${choice.title}! +${reward} Stars!` });
      speakText(`Shabash! Bilkul sahi, ${choice.title}!`);
      setTimeout(() => {
        setQuizFeedback(null);
        setQuizIndex((idx) => (idx + 1) % DISCOVERIES.length);
      }, 1500);
    } else {
      sounds.playBoing();
      setQuizStreak(0);
      setShowClueHint(true);
      setQuizFeedback({ type: 'try', text: `Hint: Ye ${currentQuestion.category === 'space' ? 'Outer Space' : 'Dino World'} se hai!` });
      speakText('Koi baat nahi! Clue dekho aur phir se try karo!');
    }
  };

  return (
    <div className="flex-1 w-full ui-8d-canvas text-[#263650] p-3 sm:p-5 flex flex-col overflow-y-auto select-none">
      <div className="max-w-6xl w-full mx-auto space-y-3">
      <GameHeroBanner
        imageSrc={spaceDinoHeroPromax}
        imageAlt="3D smiling green baby dinosaur astronaut floating beside a toy rocket and candy planets"
        kicker="LIVE 8D SPACE & DINO"
        title="Space & Dino Explorer"
        subtitle="Rockets, smiling planets aur friendly dinosaurs ke facts jaano!"
        voiceGuide="Space and Dino Explorer mein swagat hai! Planets, rockets aur dinosaurs ke baare me seekho!"
        borderClassName="border-[#B5D7FF]"
        compact
        rightSlot={
          <span className="hidden sm:inline-flex items-center px-3 py-2 rounded-2xl bg-white border-2 border-sky-200 text-indigo-950 text-xs font-black tabular-nums whitespace-nowrap shadow-xs">
            {discoveredIds.length}/{DISCOVERIES.length} Found
          </span>
        }
      />

      {/* Mode Tabs */}
      <div className="grid grid-cols-2 gap-2 shrink-0">
        <button
          onClick={() => {
            sounds.playTap();
            setTab('explore');
          }}
          className={`cartoon-btn-3d min-h-[46px] rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
            tab === 'explore'
              ? 'bg-sky-500 border-sky-700 text-white shadow-sm'
              : 'bg-white border-sky-200 text-sky-900'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Explore Facts</span>
        </button>
        <button
          onClick={() => {
            sounds.playTap();
            setTab('quiz');
            speakText(currentQuestion.quizClue);
          }}
          className={`cartoon-btn-3d min-h-[46px] rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
            tab === 'quiz'
              ? 'bg-emerald-500 border-emerald-700 text-white shadow-sm'
              : 'bg-white border-emerald-200 text-emerald-900'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Star Quiz ({quizSolved})</span>
        </button>
      </div>

      {tab === 'explore' ? (
        <div className="space-y-3" ref={cardRef}>
          {/* Featured Fact Spotlight */}
          <div className={`relative overflow-hidden bg-gradient-to-br ${selectedItem.badgeColor} rounded-3xl p-4 border-2 shadow-sm text-center space-y-2.5`}>
            <img
              src={spaceDinoHeroPromax}
              alt="Starry live cartoon space backdrop"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
            />
            <div className="relative z-10 w-20 h-20 rounded-3xl bg-white/95 mx-auto border-2 border-white shadow-sm flex items-center justify-center text-5xl">
              {selectedItem.emoji}
            </div>
            <div className="relative z-10 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/90 text-[11px] font-black uppercase">
              {selectedItem.category === 'space' ? '🌌 Outer Space' : '🦴 Dino World'}
            </div>
            <h2 className="relative z-10 text-xl font-black">{selectedItem.title}</h2>
            <p className="relative z-10 text-xs sm:text-sm font-bold leading-relaxed max-w-md mx-auto">
              {selectedItem.fact}
            </p>
            <button
              onClick={() => {
                sounds.playPop();
                speakText(`${selectedItem.title}! ${selectedItem.fact}`);
              }}
              className="cartoon-btn-3d min-h-[44px] px-4 py-2 rounded-2xl bg-white text-indigo-900 font-black text-xs border-b-2 border-indigo-200 inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Volume2 className="w-4 h-4 text-indigo-600" />
              <span>Read Fun Fact Aloud</span>
            </button>
          </div>

          {/* Discovery Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {DISCOVERIES.map((item) => {
              const active = selectedItem.id === item.id;
              const seen = discoveredIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectDiscovery(item)}
                  className={`cartoon-btn-3d min-h-[96px] p-3 rounded-3xl border-2 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                    active
                      ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-300 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <span className="text-3xl mb-1">{item.emoji}</span>
                  <span className="text-xs font-black text-slate-800">{item.title}</span>
                  <span className="text-[10px] font-bold text-emerald-700 mt-0.5">
                    {seen ? '✓ Explored' : 'Tap to Learn'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div ref={cardRef} className="bg-white rounded-3xl p-4 border-2 border-emerald-300 shadow-sm space-y-4">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-black bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Explorer Challenge • +5 ⭐ Each
            </span>
            <h2 className="text-base sm:text-lg font-black text-slate-800">
              {currentQuestion.quizClue}
            </h2>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  sounds.playTap();
                  speakText(currentQuestion.quizClue);
                }}
                className="min-h-[36px] px-3 py-1 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear Question</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playChime();
                  setShowClueHint(true);
                  speakText(`Hint! Ye ${currentQuestion.category === 'space' ? 'Outer Space' : 'Dino World'} se hai!`);
                }}
                className="min-h-[36px] px-3 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hint</span>
              </button>
            </div>
          </div>

          {quizFeedback && (
            <div
              className={`p-3 rounded-2xl text-center font-black text-xs border-2 ${
                quizFeedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {quizFeedback.text}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {quizChoices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleQuizAnswer(choice)}
                className="cartoon-btn-3d min-h-[104px] p-3 rounded-3xl bg-gradient-to-b from-sky-50 to-indigo-50 hover:from-amber-50 hover:to-yellow-50 border-2 border-indigo-200 border-b-4 border-b-indigo-300 flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <span className="text-4xl">{choice.emoji}</span>
                <span className="text-xs sm:text-sm font-black text-slate-800">{choice.title}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 text-xs font-black text-emerald-800 bg-emerald-50 py-2 px-3 rounded-2xl border border-emerald-200">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Solved: {quizSolved}</span>
            <span>·</span>
            <span>Streak: {quizStreak} 🔥</span>
            {showClueHint && <span className="text-amber-700">· {currentQuestion.emoji}</span>}
          </div>
        </div>
      )}

      {/* Bottom Prev / Next Discovery or Question Bar */}
      <div className="bg-white/95 rounded-2xl p-2.5 border-2 border-indigo-200 shadow-xs flex items-center justify-between gap-2 shrink-0">
        {tab === 'explore' ? (
          <>
            <button
              type="button"
              onClick={() => {
                const idx = DISCOVERIES.findIndex((d) => d.id === selectedItem.id);
                const prev = DISCOVERIES[(idx - 1 + DISCOVERIES.length) % DISCOVERIES.length];
                handleSelectDiscovery(prev);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-950 text-xs font-black border-b-2 border-indigo-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>Prev Fact</span>
            </button>
            <span className="text-xs font-black text-indigo-900 px-2 tabular-nums whitespace-nowrap">
              {DISCOVERIES.findIndex((d) => d.id === selectedItem.id) + 1} / {DISCOVERIES.length}
            </span>
            <button
              type="button"
              onClick={() => {
                const idx = DISCOVERIES.findIndex((d) => d.id === selectedItem.id);
                const next = DISCOVERIES[(idx + 1) % DISCOVERIES.length];
                handleSelectDiscovery(next);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black border-b-2 border-indigo-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Next Fact</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setQuizIndex((idx) => (idx - 1 + DISCOVERIES.length) % DISCOVERIES.length);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-950 text-xs font-black border-b-2 border-indigo-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>Prev Question</span>
            </button>
            <span className="text-xs font-black text-indigo-900 px-2 tabular-nums whitespace-nowrap">
              Q {(quizIndex % DISCOVERIES.length) + 1} / {DISCOVERIES.length}
            </span>
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setQuizIndex((idx) => (idx + 1) % DISCOVERIES.length);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black border-b-2 border-emerald-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Next Question</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </>
        )}
      </div>

      <AdMobBanner className="shrink-0" />
      </div>
    </div>
  );
};
