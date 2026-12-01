import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  Star,
  Paintbrush,
  BookOpen,
  Trophy,
  HelpCircle,
  Hash
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { NUMBERS_1_TO_100 } from '../data/numbersData';
import { LanguageCode } from '../types';
import { NumberColoringView } from '../components/NumberColoringView';
import { markActivityCompleted } from '../services/progressDatabase';
import { recordMissionProgress } from '../services/storage';
import { triggerCelebration } from '../components/ConfettiExplosion';

interface NumbersScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  language?: LanguageCode;
}

type NumberTab = 'learn' | 'color' | 'trace' | 'count' | 'puzzle';

export const NumbersScreen: React.FC<NumbersScreenProps> = ({
  onBack,
  onStarEarned,
  language = 'en',
}) => {
  // Current active number (1 to 100)
  const [activeNumber, setActiveNumber] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('kids_active_number');
      return saved ? Math.max(1, Math.min(100, parseInt(saved, 10))) : 1;
    } catch {
      return 1;
    }
  });

  const [activeTab, setActiveTab] = useState<NumberTab>('learn');
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [completedNumbers, setCompletedNumbers] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('kids_numbers_progress_v1');
      return saved ? JSON.parse(saved) : [1, 2, 3];
    } catch {
      return [1, 2, 3];
    }
  });

  // Range filter for quick jumping (1-10, 11-20, etc.)
  const [rangeFilter, setRangeFilter] = useState<number>(0);

  const handleNextNumber = () => {
    if (activeNumber < 100) {
      sounds.playPop();
      const next = activeNumber + 1;
      setActiveNumber(next);
      setRangeFilter(Math.floor((next - 1) / 10));
      setCountedIndices([]);
    }
  };

  const handlePrevNumber = () => {
    if (activeNumber > 1) {
      sounds.playPop();
      const prev = activeNumber - 1;
      setActiveNumber(prev);
      setRangeFilter(Math.floor((prev - 1) / 10));
      setCountedIndices([]);
    }
  };
 // 0 = 1-10, 1 = 11-20, etc.

  // Tracing canvas state
  const traceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isTracing, setIsTracing] = useState<boolean>(false);
  const [traceProgress, setTraceProgress] = useState<number>(0);
  const [traceCompleted, setTraceCompleted] = useState<boolean>(false);

  // Puzzle State
  const [puzzleType, setPuzzleType] = useState<'missing' | 'count' | 'compare'>('missing');
  const [puzzleAnswer, setPuzzleAnswer] = useState<number | null>(null);
  const [puzzleSolved, setPuzzleSolved] = useState<boolean>(false);

  const lesson = NUMBERS_1_TO_100[activeNumber - 1] || NUMBERS_1_TO_100[0];

  // Save current active number
  useEffect(() => {
    try {
      localStorage.setItem('kids_active_number', activeNumber.toString());
    } catch {}
    setCountedIndices([]);
    setTraceProgress(0);
    setTraceCompleted(false);
    setPuzzleSolved(false);
    setPuzzleAnswer(null);
  }, [activeNumber]);

  // Sync rangeFilter when activeNumber changes outside range
  useEffect(() => {
    const group = Math.floor((activeNumber - 1) / 10);
    setRangeFilter(group);
  }, [activeNumber]);

  // Audio pronunciation
  const speakCurrentNumber = () => {
    sounds.playTap();
    const word = lesson.words[language] || lesson.words.en || activeNumber.toString();
    speakText(`${activeNumber}! ${word}! ${lesson.sentence}`);
  };

  const markCompleted = (num: number) => {
    markActivityCompleted(`num_${num}`, 'numbers', `Number ${num} - ${lesson.words.en}`, { number: num });
    if (!completedNumbers.includes(num)) {
      const next = [...completedNumbers, num];
      setCompletedNumbers(next);
      try {
        localStorage.setItem('kids_numbers_progress_v1', JSON.stringify(next));
      } catch {}
      sounds.playFanfare();
      recordMissionProgress('count_numbers', 1);
      onStarEarned(5);
    }
  };

  // Counting Practice tap
  const handleItemTap = (idx: number) => {
    sounds.playPop();
    if (!countedIndices.includes(idx)) {
      const next = [...countedIndices, idx];
      setCountedIndices(next);
      speakText(`${next.length}!`);
      if (next.length === activeNumber) {
        markCompleted(activeNumber);
        sounds.playFanfare();
        triggerCelebration({
          title: `Counted All ${activeNumber}!`,
          subtitle: `Terrific job counting all ${activeNumber} ${lesson.itemName}s!`,
          icon: '🔢',
          stars: 5,
        });
        speakText(`Hooray! You counted all ${activeNumber} ${lesson.itemName}s!`);
      }
    }
  };

  // Tracing Canvas logic
  useEffect(() => {
    if (activeTab !== 'trace') return;
    const canvas = traceCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Light dashed guide outline
    ctx.font = 'bold 160px comic sans ms, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 14;
    ctx.setLineDash([12, 12]);
    ctx.strokeText(activeNumber.toString(), canvas.width / 2, canvas.height / 2);
    ctx.setLineDash([]);

    // Start prompt dot
    ctx.beginPath();
    ctx.arc(canvas.width / 2 - 30, canvas.height / 2 - 60, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#10B981';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('1', canvas.width / 2 - 30, canvas.height / 2 - 60);
  }, [activeTab, activeNumber]);

  const handleTraceDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isTracing && e.type !== 'touchstart' && e.type !== 'mousedown') return;
    const canvas = traceCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#3B82F6';
    ctx.fill();

    const nextProgress = Math.min(100, traceProgress + 4);
    setTraceProgress(nextProgress);

    if (nextProgress >= 90 && !traceCompleted) {
      setTraceCompleted(true);
      markCompleted(activeNumber);
      sounds.playFanfare();
      speakText(`Magnificent tracing! You traced number ${activeNumber}!`);
    }
  };

  // Puzzles calculation
  const getMissingNumberChoices = () => {
    const missing = activeNumber;
    const prev = Math.max(1, missing - 1);
    const next = missing + 1;
    const options = [missing, Math.max(1, missing - 2), missing + 2].sort(() => Math.random() - 0.5);
    return { prev, next, missing, options };
  };

  const puzzleData = getMissingNumberChoices();

  const handlePuzzleSelect = (choice: number) => {
    sounds.playTap();
    setPuzzleAnswer(choice);
    if (choice === activeNumber) {
      setPuzzleSolved(true);
      sounds.playFanfare();
      markCompleted(activeNumber);
      triggerCelebration({
        title: `Number Mystery Solved!`,
        subtitle: `Great math! You found missing number ${activeNumber}!`,
        icon: '🧩',
        stars: 5,
      });
      speakText(`Correct! ${activeNumber} is the missing number!`);
    } else {
      sounds.playBoing();
      speakText(`Try again! Which number comes after ${activeNumber - 1}?`);
    }
  };

  return (
    <div className="flex-1 w-full bg-[#FFFBEB] text-[#1E293B] flex flex-col justify-between overflow-hidden select-none">
      {/* 1. Header with Yellow Bar matching A-Z style */}
      <div className="bg-[#FFD65A] px-3 py-2 border-b-4 border-amber-400 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sounds.playPop();
              onBack();
            }}
            className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-white border-2 border-amber-500 shadow-xs flex items-center justify-center font-bold text-slate-700 cursor-pointer"
            aria-label="Back to Home"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl">🔢</span>
              <h1 className="text-base sm:text-lg font-black text-amber-950 tracking-tight">
                Numbers Learning 1 to 100
              </h1>
            </div>
            <p className="text-[11px] font-bold text-amber-900/80">
              Master numbers, counting & tracing!
            </p>
          </div>
        </div>

        {/* Stars / Mastered Badge */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white/90 px-3 py-1 rounded-full border-2 border-amber-400 shadow-xs">
            <Trophy className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-black text-amber-950">
              {completedNumbers.length} / 100
            </span>
          </div>
          <button
            onClick={speakCurrentNumber}
            className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-500 text-amber-800 shadow-xs flex items-center justify-center cursor-pointer"
            title="Hear Pronunciation"
          >
            <Volume2 className="w-5 h-5 text-amber-800" />
          </button>
        </div>
      </div>

      {/* 2. Sub-mode Navigation Tabs */}
      <div className="bg-white/80 px-3 py-1.5 border-b border-amber-200 flex items-center justify-center gap-1.5 overflow-x-auto shrink-0 shadow-xs">
        <button
          onClick={() => {
            sounds.playTap();
            setActiveTab('learn');
          }}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
            activeTab === 'learn'
              ? 'bg-amber-500 text-white shadow-xs scale-105'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Learn</span>
        </button>
        <button
          onClick={() => {
            sounds.playTap();
            setActiveTab('count');
          }}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
            activeTab === 'count'
              ? 'bg-teal-500 text-white shadow-xs scale-105'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Count ({countedIndices.length}/{activeNumber})</span>
        </button>
        <button
          onClick={() => {
            sounds.playTap();
            setActiveTab('trace');
          }}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
            activeTab === 'trace'
              ? 'bg-blue-500 text-white shadow-xs scale-105'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Trace</span>
        </button>
        <button
          onClick={() => {
            sounds.playTap();
            setActiveTab('color');
          }}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
            activeTab === 'color'
              ? 'bg-pink-500 text-white shadow-xs scale-105'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Paintbrush className="w-3.5 h-3.5" />
          <span>Color</span>
        </button>
        <button
          onClick={() => {
            sounds.playTap();
            setActiveTab('puzzle');
          }}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
            activeTab === 'puzzle'
              ? 'bg-purple-500 text-white shadow-xs scale-105'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Puzzle</span>
        </button>
      </div>

      {/* 3. Main Center Display Content */}
      <div className="flex-1 p-2 sm:p-4 overflow-y-auto flex flex-col items-center justify-center">
        {/* TAB 1: LEARN (Large number + Exact Objects matching count) */}
        {activeTab === 'learn' && (
          <div className="w-full max-w-2xl bg-white rounded-3xl p-4 sm:p-6 border-3 border-amber-300 shadow-md flex flex-col items-center">
            <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-4 mb-4">
              {/* Huge Number Badge */}
              <div
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl flex items-center justify-center shadow-lg border-4 border-white cursor-pointer hover:scale-105 transition-transform"
                style={{ backgroundColor: lesson.color }}
                onClick={speakCurrentNumber}
              >
                <span className="text-5xl sm:text-6xl font-black text-white filter drop-shadow-md">
                  {lesson.number}
                </span>
              </div>

              {/* Number Words and Details */}
              <div className="flex-1 text-center sm:text-left">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Number Word
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-800">
                  {lesson.words[language] || lesson.words.en}
                </h2>
                <p className="text-sm font-bold text-amber-700 mt-1">
                  "{lesson.sentence}"
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 justify-center sm:justify-start">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
                    Category: {lesson.groupType.toUpperCase()}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-200">
                    Exact Count: {activeNumber}
                  </span>
                </div>
              </div>
            </div>

            {/* Exact Quantity Illustration Area */}
            <div className="w-full bg-amber-50/70 p-3 rounded-2xl border-2 border-amber-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-amber-950 flex items-center gap-1">
                  <span>Count the {lesson.itemName}s:</span>
                  <span className="text-amber-600">({activeNumber} total)</span>
                </span>
                <button
                  onClick={() => {
                    sounds.playPop();
                    setActiveTab('count');
                  }}
                  className="text-xs font-black text-teal-700 bg-white px-2.5 py-1 rounded-xl border border-teal-300 hover:bg-teal-50 cursor-pointer"
                >
                  Interactive Tap Mode 👉
                </button>
              </div>

              {/* Grid of Exact Items */}
              <div
                className="max-h-48 overflow-y-auto p-2 bg-white rounded-xl border border-amber-200 flex flex-wrap gap-2 items-center justify-center"
              >
                {Array.from({ length: activeNumber }, (_, i) => (
                  <div
                    key={i}
                    onClick={() => handleItemTap(i)}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-lg sm:text-xl cursor-pointer hover:scale-125 transition-transform"
                    title={`Item #${i + 1}`}
                  >
                    {lesson.itemEmoji}
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Page Flip Navigation inside Learn Card */}
            <div className="flex items-center justify-between w-full mt-4 pt-3 border-t border-amber-200 gap-2">
              <button
                onClick={handlePrevNumber}
                disabled={activeNumber <= 1}
                className="cartoon-btn-3d flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white hover:bg-amber-50 disabled:opacity-30 text-amber-950 font-black text-xs sm:text-sm border-2 border-amber-300 shadow-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>⬅️ Prev</span>
              </button>

              <button
                onClick={handleNextNumber}
                disabled={activeNumber >= 100}
                className="cartoon-btn-3d flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-30 text-white font-black text-xs sm:text-sm shadow-md border-2 border-emerald-400 cursor-pointer"
              >
                <span>Next Page ➡️</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE COUNTING (Tap each item to count) */}
        {activeTab === 'count' && (
          <div className="w-full max-w-2xl bg-white rounded-3xl p-4 sm:p-5 border-3 border-teal-300 shadow-md flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-teal-950">
                  Tap each {lesson.itemName} to count!
                </h3>
                <p className="text-xs font-bold text-slate-500">
                  Counted: {countedIndices.length} of {activeNumber}
                </p>
              </div>
              <button
                onClick={() => {
                  sounds.playPop();
                  setCountedIndices([]);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer border border-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Interactive Tap Items */}
            <div className="w-full max-h-60 overflow-y-auto p-3 bg-teal-50/60 rounded-2xl border-2 border-teal-200 flex flex-wrap gap-2.5 items-center justify-center">
              {Array.from({ length: activeNumber }, (_, i) => {
                const isCounted = countedIndices.includes(i);
                return (
                  <button
                    key={i}
                    onClick={() => handleItemTap(i)}
                    className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-2xl transition-all cursor-pointer ${
                      isCounted
                        ? 'bg-teal-500 text-white scale-110 shadow-md ring-2 ring-teal-300'
                        : 'bg-white border-2 border-teal-200 shadow-xs hover:scale-115 active:scale-95'
                    }`}
                  >
                    <span>{lesson.itemEmoji}</span>
                    {isCounted && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black flex items-center justify-center border border-white">
                        {countedIndices.indexOf(i) + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {countedIndices.length === activeNumber && (
              <div className="mt-3 flex items-center gap-2 bg-emerald-100 text-emerald-900 px-4 py-2 rounded-2xl border-2 border-emerald-300 animate-bounce">
                <Star className="w-5 h-5 fill-amber-400 text-amber-600" />
                <span className="text-sm font-black">
                  Fantastic! You counted all {activeNumber} {lesson.itemName}s!
                </span>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TRACING CANVAS */}
        {activeTab === 'trace' && (
          <div className="w-full max-w-md bg-white rounded-3xl p-4 border-3 border-blue-300 shadow-md flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-2">
              <span className="text-xs font-black text-blue-900">
                Trace Number {activeNumber} with your finger:
              </span>
              <button
                onClick={() => {
                  sounds.playPop();
                  setTraceProgress(0);
                  setTraceCompleted(false);
                  const canvas = traceCanvasRef.current;
                  if (canvas) {
                    const ctx = canvas.getContext('2d');
                    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                  }
                }}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Clear Trace"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <canvas
              ref={traceCanvasRef}
              width={320}
              height={260}
              onMouseDown={() => setIsTracing(true)}
              onMouseUp={() => setIsTracing(false)}
              onMouseMove={handleTraceDraw}
              onTouchStart={() => setIsTracing(true)}
              onTouchEnd={() => setIsTracing(false)}
              onTouchMove={handleTraceDraw}
              className="w-full max-w-[320px] h-[260px] bg-slate-50 rounded-2xl border-2 border-blue-200 touch-none cursor-crosshair shadow-inner"
            />

            <div className="w-full mt-3 flex items-center gap-2">
              <div className="flex-1 h-3 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 transition-all duration-300"
                  style={{ width: `${traceProgress}%` }}
                />
              </div>
              <span className="text-xs font-black text-blue-900">{traceProgress}%</span>
            </div>
          </div>
        )}

        {/* TAB 4: LEAK-PROOF REAL NUMBER COLORING PAGE */}
        {activeTab === 'color' && (
          <NumberColoringView
            activeNumber={activeNumber}
            lesson={lesson}
            onNextNumber={handleNextNumber}
            onPrevNumber={handlePrevNumber}
            hasNext={activeNumber < 100}
            hasPrev={activeNumber > 1}
            onColorCompleted={(num) => markCompleted(num)}
          />
        )}

        {/* TAB 5: NUMBER PUZZLE */}
        {activeTab === 'puzzle' && (
          <div className="w-full max-w-md bg-white rounded-3xl p-5 border-3 border-purple-300 shadow-md flex flex-col items-center text-center">
            <h3 className="text-lg font-black text-purple-950 mb-1">
              Missing Number Mystery!
            </h3>
            <p className="text-xs font-bold text-slate-500 mb-4">
              Find the number that fits in the sequence:
            </p>

            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
              <div className="w-14 h-16 rounded-2xl bg-purple-100 border-2 border-purple-300 flex items-center justify-center text-2xl font-black text-purple-900 shadow-xs">
                {puzzleData.prev}
              </div>
              <div className="w-14 h-16 rounded-2xl bg-amber-200 border-3 border-dashed border-amber-500 flex items-center justify-center text-2xl font-black text-amber-950 shadow-sm animate-pulse">
                {puzzleSolved ? puzzleData.missing : '?'}
              </div>
              <div className="w-14 h-16 rounded-2xl bg-purple-100 border-2 border-purple-300 flex items-center justify-center text-2xl font-black text-purple-900 shadow-xs">
                {puzzleData.next}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 w-full">
              {puzzleData.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePuzzleSelect(option)}
                  disabled={puzzleSolved}
                  className={`p-3 rounded-2xl text-xl font-black transition-all cursor-pointer shadow-md ${
                    puzzleSolved && option === activeNumber
                      ? 'bg-emerald-500 text-white scale-105 border-2 border-emerald-600'
                      : puzzleAnswer === option && option !== activeNumber
                      ? 'bg-red-200 text-red-900 border-2 border-red-400 opacity-60'
                      : 'bg-purple-50 hover:bg-purple-100 text-purple-950 border-2 border-purple-300'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            {/* Dedicated Previous & Next Puzzle Navigation */}
            <div className="flex items-center justify-between w-full mt-4 pt-3 border-t border-purple-200 gap-2">
              <button
                onClick={handlePrevNumber}
                disabled={activeNumber <= 1}
                className="flex-1 py-2 px-3 rounded-2xl bg-purple-100 hover:bg-purple-200 text-purple-950 font-black text-xs disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Puzzle</span>
              </button>
              <span className="text-xs font-black text-purple-900 px-1">
                Puzzle #{activeNumber} of 100
              </span>
              <button
                onClick={handleNextNumber}
                disabled={activeNumber >= 100}
                className="flex-1 py-2 px-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer transition-all"
              >
                <span>Next Puzzle</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. Bottom 1 to 100 Quick Range Selector & Controls */}
      <div className="bg-white/95 border-t-2 border-amber-200 p-2 sm:p-2.5 shadow-md shrink-0 flex flex-col gap-1.5">
        {/* Range Jump Filter (1-10, 11-20, ..., 91-100) */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
          {Array.from({ length: 10 }, (_, i) => {
            const start = i * 10 + 1;
            const end = (i + 1) * 10;
            const isCurrentGroup = rangeFilter === i;
            return (
              <button
                key={i}
                onClick={() => {
                  sounds.playTap();
                  setRangeFilter(i);
                  setActiveNumber(start);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer transition-all ${
                  isCurrentGroup
                    ? 'bg-amber-500 text-white shadow-xs scale-105 border border-amber-600'
                    : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
                }`}
              >
                {start}–{end}
              </button>
            );
          })}
        </div>

        {/* 10 Numbers in the current active range */}
        <div className="flex items-center justify-between gap-1">
          <button
            onClick={() => {
              sounds.playPop();
              setActiveNumber((prev) => Math.max(1, prev - 1));
            }}
            disabled={activeNumber <= 1}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center font-bold text-slate-700 cursor-pointer border border-slate-300"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 overflow-x-auto">
            {Array.from({ length: 10 }, (_, idx) => {
              const num = rangeFilter * 10 + idx + 1;
              if (num > 100) return null;
              const isSelected = num === activeNumber;
              const isDone = completedNumbers.includes(num);

              return (
                <button
                  key={num}
                  onClick={() => {
                    sounds.playPop();
                    setActiveNumber(num);
                  }}
                  className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center justify-center ${
                    isSelected
                      ? 'bg-amber-500 text-white scale-110 shadow-md ring-2 ring-amber-400'
                      : isDone
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {num}
                  {isDone && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              sounds.playPop();
              setActiveNumber((prev) => Math.min(100, prev + 1));
            }}
            disabled={activeNumber >= 100}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center font-bold text-slate-700 cursor-pointer border border-slate-300"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
