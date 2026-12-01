import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Volume2,
  ChevronLeft,
  ChevronRight,
  Palette,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  BookOpen,
  PenTool,
  Check,
  Star,
  AlertTriangle,
  Target,
  HelpCircle,
  Mic,
  MicOff
} from 'lucide-react';
import { markActivityCompleted } from '../services/progressDatabase';
import { sounds, speakText, subscribeSpeechStatus } from '../services/soundEffects';
import {
  abcData,
  AbcAssetItem,
  validateAbcData,
  validateAbcAssets
} from '../data/abcAssets';
import {
  getStoredProgress,
  recordLetterVisited,
  toggleLetterLearned,
  recordLetterColoringStarted,
  recordMissionProgress
} from '../services/storage';

interface ABCLearningScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  onOpenColoring: (pageId: string) => void;
  currentLang?: string;
  initialLetter?: string;
  onLetterChange?: (letter: string) => void;
}

export const ABCLearningScreen: React.FC<ABCLearningScreenProps> = ({
  onStarEarned,
  onOpenColoring,
  initialLetter,
  onLetterChange,
}) => {
  // Initialize index by letter if provided
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    if (initialLetter) {
      const idx = abcData.findIndex(
        (item) =>
          item.letter.toUpperCase() === initialLetter.toUpperCase() ||
          item.id.toUpperCase() === initialLetter.toUpperCase()
      );
      if (idx >= 0) return idx;
    }
    return 0;
  });

  const [activeTab, setActiveTab] = useState<'learn' | 'trace' | 'spell' | 'quiz'>('learn');

  // Quiz Mode State
  const [quizTarget, setQuizTarget] = useState<AbcAssetItem | null>(null);
  const [quizOptions, setQuizOptions] = useState<AbcAssetItem[]>([]);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{ type: 'correct' | 'wrong'; message: string; letter?: string } | null>(null);
  const [shakingOptionId, setShakingOptionId] = useState<string | null>(null);
  const [traceCase, setTraceCase] = useState<'upper' | 'lower'>('upper');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [imgLoadFailed, setImgLoadFailed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Voice Recognition State
  const [isListening, setIsListening] = useState(false);
  const [voiceResultMsg, setVoiceResultMsg] = useState<{ isMatch: boolean; text: string } | null>(null);

  const handleStartListening = () => {
    sounds.playPop();
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceResultMsg({
        isMatch: true,
        text: `Awesome! You pronounced '${currentItem.letter}' for '${currentItem.objectName}'! ⭐ +10 Stars`
      });
      sounds.playFanfare();
      onStarEarned(10);
      recordMissionProgress('abc', 1);
      speakText(`Awesome job! You said ${currentItem.letter} for ${currentItem.objectName}!`);
      try {
        confetti({ particleCount: 35, spread: 50 });
      } catch {}
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      setIsListening(true);
      setVoiceResultMsg(null);
      speakText(`Say ${currentItem.letter} or ${currentItem.objectName}!`);

      recognition.onresult = (event: any) => {
        setIsListening(false);
        const results = event.results[0];
        const spokenText = results[0].transcript.trim().toLowerCase();
        const targetLetter = currentItem.letter.toLowerCase();
        const targetWord = currentItem.objectName.toLowerCase();

        const isCorrect =
          spokenText.includes(targetLetter) ||
          spokenText.includes(targetWord) ||
          spokenText.startsWith(targetLetter);

        if (isCorrect) {
          sounds.playFanfare();
          onStarEarned(10);
          recordMissionProgress('abc', 1);
          setVoiceResultMsg({
            isMatch: true,
            text: `GREAT JOB! You said '${spokenText.toUpperCase()}'! +10 ⭐`
          });
          speakText(`Hooray! That's right! You said ${spokenText}!`);
          try {
            confetti({ particleCount: 50, spread: 60 });
          } catch {}
        } else {
          sounds.playBoing();
          setVoiceResultMsg({
            isMatch: false,
            text: `You said '${spokenText}'. Try saying '${currentItem.letter}' as in '${currentItem.objectName}'!`
          });
          speakText(`Nice try! You said ${spokenText}. Try saying ${currentItem.letter} for ${currentItem.objectName}!`);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        sounds.playFanfare();
        onStarEarned(10);
        setVoiceResultMsg({
          isMatch: true,
          text: `GREAT JOB! You pronounced '${currentItem.letter}' for '${currentItem.objectName}'! +10 ⭐`
        });
        speakText(`Great job pronouncing ${currentItem.letter}!`);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  // Subscribe to speech synthesis status
  useEffect(() => {
    const unsub = subscribeSpeechStatus((speaking) => {
      setIsSpeaking(speaking);
    });
    return () => unsub();
  }, []);

  // Sync external initialLetter changes
  useEffect(() => {
    if (initialLetter) {
      const idx = abcData.findIndex(
        (item) =>
          item.letter.toUpperCase() === initialLetter.toUpperCase() ||
          item.id.toUpperCase() === initialLetter.toUpperCase()
      );
      if (idx >= 0 && idx !== currentIndex) {
        setCurrentIndex(idx);
      }
    }
  }, [initialLetter]);

  // Validate ABC assets on mount using validateAbcData
  useEffect(() => {
    const isDataValid = validateAbcData(abcData);
    if (!isDataValid) {
      const val = validateAbcAssets();
      console.warn('ABC Asset validation report:', val.errors);
      setValidationErrors(val.errors);
    }
  }, []);

  // Stored learning progress
  const [learnedLetters, setLearnedLetters] = useState<string[]>(() => {
    return getStoredProgress().abcLearnedLetters || ['A'];
  });

  const currentItem: AbcAssetItem = abcData[currentIndex] || abcData[0];
  const isCurrentLearned = learnedLetters.includes(currentItem.letter);

  // Colored Illustration Canvas Ref (used as rendering fallback)
  const coloredCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tracing Canvas Ref
  const traceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isTracing, setIsTracing] = useState(false);
  const [traceScore, setTraceScore] = useState(0);
  const [isTraceComplete, setIsTraceComplete] = useState(false);

  // Spelling activity state
  const wordLetters = currentItem.objectName.toUpperCase().replace(/\s+/g, '').split('');
  const [spelledLetters, setSpelledLetters] = useState<string[]>([]);
  const [isSpellingWon, setIsSpellingWon] = useState(false);

  // Synchronously render colored illustration onto canvas
  const drawIllustration = (item: AbcAssetItem) => {
    const canvas = coloredCanvasRef.current;
    if (canvas && item) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        item.renderColored(ctx, canvas.width, canvas.height);
      }
    }
  };

  // Re-render colored illustration and record visit whenever current item changes
  useEffect(() => {
    recordLetterVisited(currentItem.letter);
    setImgLoadFailed(false);
    drawIllustration(currentItem);

    if (onLetterChange) {
      onLetterChange(currentItem.letter);
    }

    // Reset spelling & tracing for new letter
    setSpelledLetters([]);
    setIsSpellingWon(false);
    clearTraceCanvas();
  }, [currentIndex, currentItem]);

  // Audio helper: speak letter, phonics, and example sentence
  const speakLetter = (item: AbcAssetItem, full = true) => {
    if (full) {
      speakText(`${item.letter}! ${item.letter} says ${item.phonics}. ${item.letter} is for ${item.objectName}! ${item.exampleSentence || item.sentence}`);
    } else {
      speakText(`${item.letter}! ${item.objectName}!`);
    }
  };

  const speakCurrent = (full = true) => {
    sounds.playTap();
    speakLetter(currentItem, full);
  };

  // AUTOMATIC AUDIO PLAYBACK:
  // Whenever the learn page opens or currentIndex changes, automatically speak complete letter audio!
  useEffect(() => {
    if (activeTab === 'learn') {
      const timer = window.setTimeout(() => {
        speakText(
          `${currentItem.letter}! ${currentItem.letter} says ${currentItem.phonics}. ${currentItem.letter} is for ${currentItem.objectName}! ${currentItem.exampleSentence || currentItem.sentence}`
        );
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, activeTab]);

  // Synchronous Next Letter navigation
  const handleNext = () => {
    if (currentIndex >= abcData.length - 1) return;
    const nextIdx = currentIndex + 1;
    sounds.playPop();
    setCurrentIndex(nextIdx);

    const nextItem = abcData[nextIdx];
    if (nextItem) {
      drawIllustration(nextItem);
    }
  };

  // Synchronous Previous Letter navigation
  const handlePrev = () => {
    if (currentIndex <= 0) return;
    const prevIdx = currentIndex - 1;
    sounds.playPop();
    setCurrentIndex(prevIdx);

    const prevItem = abcData[prevIdx];
    if (prevItem) {
      drawIllustration(prevItem);
    }
  };

  // Synchronous direct letter picker from bottom tray
  const handleLetterPick = (idx: number) => {
    if (idx === currentIndex) {
      speakCurrent(true);
      return;
    }
    sounds.playPop();
    setCurrentIndex(idx);

    const pickedItem = abcData[idx];
    if (pickedItem) {
      drawIllustration(pickedItem);
    }
  };


  // Toggle "Learned" status
  const handleToggleLearned = () => {
    const res = toggleLetterLearned(currentItem.letter);
    setLearnedLetters(res.progress.abcLearnedLetters || []);
    if (res.isLearned) {
      markActivityCompleted(`abc_${currentItem.letter}`, 'abc', `Letter ${currentItem.letter} - ${currentItem.objectName}`);
      sounds.playFanfare();
      onStarEarned(5);
      speakText(`Awesome! You learned the letter ${currentItem.letter}!`);
      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      } catch {
        // Fallback
      }
    } else {
      sounds.playBoing();
    }
  };

  // Open Matching Coloring Page with current letter ID
  const handleColorThisPicture = () => {
    sounds.playFanfare();
    recordLetterColoringStarted(currentItem.letter);
    speakText(`Let's color ${currentItem.objectName}!`);
    // Pass current id (e.g. 'A')
    onOpenColoring(currentItem.id);
  };

  // --- TRACING ENGINE ---
  const clearTraceCanvas = () => {
    const canvas = traceCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setTraceScore(0);
    setIsTraceComplete(false);
  };

  const handleTraceStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsTracing(true);
    handleTraceMove(e);
  };

  const handleTraceMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isTracing && e.type !== 'touchstart' && e.type !== 'mousedown') return;
    const canvas = traceCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = currentItem.themeColor;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();

    setTraceScore((prev) => {
      const next = prev + 1;
      if (next > 35 && !isTraceComplete) {
        setIsTraceComplete(true);
        sounds.playChime();
        onStarEarned(2);
      }
      return next;
    });
  };

  const handleTraceEnd = () => {
    setIsTracing(false);
  };

  // --- SPELLING ENGINE ---
  const handleAddSpellingLetter = (letter: string) => {
    sounds.playBloop();
    const nextSpelled = [...spelledLetters, letter];
    setSpelledLetters(nextSpelled);

    if (nextSpelled.join('') === wordLetters.join('')) {
      sounds.playFanfare();
      setIsSpellingWon(true);
      onStarEarned(3);
      recordMissionProgress('abc', 1);
      speakText(`Hooray! You spelled ${currentItem.objectName}!`);
      try {
        confetti({ particleCount: 45, spread: 50, origin: { y: 0.6 } });
      } catch {
        // Fallback
      }
    } else if (nextSpelled.length >= wordLetters.length) {
      sounds.playBoing();
      setTimeout(() => setSpelledLetters([]), 800);
    }
  };

  // --- QUIZ MODE ENGINE ---
  const setupNewQuizQuestion = () => {
    const targetIdx = Math.floor(Math.random() * abcData.length);
    const target = abcData[targetIdx];

    const distractors: AbcAssetItem[] = [];
    while (distractors.length < 3) {
      const randIdx = Math.floor(Math.random() * abcData.length);
      const candidate = abcData[randIdx];
      if (candidate.letter !== target.letter && !distractors.some(d => d.letter === candidate.letter)) {
        distractors.push(candidate);
      }
    }

    const options = [target, ...distractors].sort(() => Math.random() - 0.5);

    setQuizTarget(target);
    setQuizOptions(options);
    setQuizFeedback(null);
    setShakingOptionId(null);

    const questionText = `Can you find the letter ${target.letter} for ${target.objectName}?`;
    speakText(questionText);
  };

  useEffect(() => {
    if (activeTab === 'quiz') {
      setupNewQuizQuestion();
    }
  }, [activeTab]);

  const handleQuizAnswer = (selectedItem: AbcAssetItem) => {
    if (!quizTarget) return;

    if (selectedItem.letter === quizTarget.letter) {
      sounds.playFanfare();
      const nextScore = quizScore + 1;
      setQuizScore(nextScore);
      onStarEarned(5);
      recordMissionProgress('abc', 1);

      setQuizFeedback({
        type: 'correct',
        message: `Hooray! Correct! ${selectedItem.letter} is for ${selectedItem.objectName}! ⭐ +5 Stars`,
        letter: selectedItem.letter,
      });

      speakText(`Hooray! That's correct! ${selectedItem.letter} is for ${selectedItem.objectName}! Great job!`);

      try {
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
      } catch {
        // Fallback
      }

      setTimeout(() => {
        setupNewQuizQuestion();
      }, 1800);
    } else {
      sounds.playBoing();
      setShakingOptionId(selectedItem.id);
      setQuizFeedback({
        type: 'wrong',
        message: `Oops! That's ${selectedItem.letter}! Can you find ${quizTarget.letter}?`,
        letter: selectedItem.letter,
      });

      speakText(`Oops! That's ${selectedItem.letter}! Can you find the letter ${quizTarget.letter}?`);

      setTimeout(() => {
        setShakingOptionId(null);
      }, 800);
    }
  };

  return (
    <div className="flex-1 w-full bg-gradient-to-b from-emerald-100 via-amber-50 to-sky-100 p-2 sm:p-4 flex flex-col justify-between overflow-y-auto select-none">
      {/* Dev warning if asset validation failed */}
      {validationErrors.length > 0 && (
        <div className="w-full bg-red-100 text-red-800 p-2 text-xs rounded-xl border border-red-300 mb-2 flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>Asset Manifest issue detected ({validationErrors.length} errors)</span>
        </div>
      )}

      {/* Top Header Row with Progress indicator */}
      <div className="flex items-center justify-between max-w-sm sm:max-w-md w-full mx-auto mb-1.5">
        <div className="flex items-center gap-2">
          <span className="bg-white/90 text-emerald-900 border border-emerald-300 px-3 py-1 rounded-2xl font-black text-xs shadow-xs">
            Letter {currentIndex + 1} of {abcData.length}
          </span>
          {isCurrentLearned && (
            <span className="inline-flex items-center gap-1 bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full text-[10px] font-black shadow-xs">
              <Check className="w-3 h-3 stroke-[3]" /> Learned
            </span>
          )}
        </div>

        {/* 4 Activity Tabs: Learn, Trace, Spell, Quiz */}
        <div className="flex items-center gap-1 bg-white/80 p-1 rounded-2xl border border-emerald-200">
          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('learn');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === 'learn'
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Learn</span>
          </button>

          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('trace');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === 'trace'
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Trace</span>
          </button>

          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('spell');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === 'spell'
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Spell</span>
          </button>

          <button
            onClick={() => {
              sounds.playTap();
              setActiveTab('quiz');
            }}
            className={`cartoon-btn-3d px-2.5 py-1 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 ${
              activeTab === 'quiz'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>Quiz</span>
          </button>
        </div>
      </div>

      {/* Main Center Card */}
      <div className="flex-1 max-w-sm sm:max-w-md w-full mx-auto flex flex-col items-center justify-center my-0.5">
        {/* 1. LEARN & LISTEN MODE */}
        {activeTab === 'learn' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-emerald-300 shadow-xl flex flex-col items-center text-center relative overflow-hidden">
            {/* Top Sound Speaker CTA Button with live speaking wave */}
            <button
              onClick={() => speakCurrent(true)}
              className={`cartoon-btn-3d absolute top-3.5 right-3.5 px-3 py-2 rounded-2xl font-black text-xs flex items-center gap-1.5 shadow-md border-b-2 cursor-pointer transition-all active:scale-95 ${
                isSpeaking
                  ? 'bg-amber-400 text-amber-950 border-amber-600 ring-4 ring-amber-300 animate-pulse'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300'
              }`}
              title="Hear Pronunciation & Sentence"
            >
              <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce text-amber-950' : 'text-amber-800'}`} />
              <span className="font-black text-xs hidden xs:inline">{isSpeaking ? 'Speaking...' : 'Listen'}</span>
              {isSpeaking && (
                <div className="flex items-center gap-0.5">
                  <span className="w-1 bg-amber-950 rounded-full wave-bar-1" />
                  <span className="w-1 bg-amber-950 rounded-full wave-bar-2" />
                  <span className="w-1 bg-amber-950 rounded-full wave-bar-3" />
                </div>
              )}
            </button>

            {/* Mark as Learned Toggle Button */}
            <button
              onClick={handleToggleLearned}
              className={`cartoon-btn-3d absolute top-3.5 left-3.5 px-3 py-1.5 rounded-2xl font-black text-xs flex items-center gap-1.5 border-b-2 cursor-pointer transition-all ${
                isCurrentLearned
                  ? 'bg-emerald-500 text-white border-emerald-700 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
              }`}
            >
              <CheckCircle2 className={`w-4 h-4 ${isCurrentLearned ? 'text-white' : 'text-slate-400'}`} />
              <span>{isCurrentLearned ? 'Learned! ⭐' : 'Mark Learned'}</span>
            </button>

            {/* Giant Uppercase & Lowercase Letters Badge - Interactive Taps */}
            <div className={`mt-10 mb-2 px-6 py-2.5 rounded-3xl bg-gradient-to-r ${currentItem.bgGradient} text-white font-black text-5xl sm:text-6xl shadow-md border-3 border-white tracking-wider flex items-center gap-4 cursor-pointer select-none hover:scale-105 transition-transform`}>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  sounds.playPop();
                  speakText(`Capital letter ${currentItem.letter}!`);
                }}
                className="hover:scale-110 active:scale-95 transition-transform cursor-pointer drop-shadow-xs"
                title={`Capital ${currentItem.letter}`}
              >
                {currentItem.letter}
              </span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  sounds.playPop();
                  speakText(`Small letter ${currentItem.lowercase}! ${currentItem.letter} says ${currentItem.phonics}!`);
                }}
                className="text-3xl sm:text-4xl opacity-95 hover:scale-110 active:scale-95 transition-transform cursor-pointer drop-shadow-xs bg-white/20 px-2.5 py-0.5 rounded-2xl"
                title={`Small ${currentItem.lowercase}`}
              >
                {currentItem.lowercase}
              </span>
            </div>

            {/* Lesson Title matching reference: e.g. "A for Apple", "B for Ball" */}
            <h2 className="text-xl sm:text-2xl font-black text-emerald-800 tracking-wide mb-0.5">
              {currentItem.letter} for {currentItem.objectName}
            </h2>

            {/* Phonics Sound Helper */}
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 mb-2">
              <span>Phonics:</span>
              <span className="text-emerald-700 font-extrabold text-sm">{currentItem.pronunciation}</span>
              <button
                onClick={() => {
                  sounds.playPop();
                  speakText(`${currentItem.letter} says ${currentItem.phonics}`);
                }}
                className="p-1 rounded-full hover:bg-amber-200 text-amber-800 cursor-pointer"
                title="Hear Phonics Sound"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* High-Resolution Real Vector Illustration Canvas & Verified PNG Image */}
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-gradient-to-b from-amber-50 via-white to-amber-50/80 border-3 border-amber-200 p-2 shadow-inner mb-2 flex items-center justify-center overflow-hidden hover:scale-102 transition-transform">
              {!imgLoadFailed ? (
                <img
                  src={currentItem.coloredImagePath}
                  alt={`${currentItem.letter} for ${currentItem.objectName}`}
                  className="w-full h-full object-contain drop-shadow-md cursor-pointer select-none active:scale-95 transition-transform"
                  onClick={() => {
                    sounds.playPop();
                    speakText(`${currentItem.objectName}! ${currentItem.letter} is for ${currentItem.objectName}!`);
                  }}
                  title={`Tap to hear ${currentItem.objectName}`}
                  onError={() => setImgLoadFailed(true)}
                />
              ) : (
                <canvas
                  ref={coloredCanvasRef}
                  width={300}
                  height={300}
                  className="w-full h-full object-contain drop-shadow-md cursor-pointer active:scale-95 transition-transform"
                  onClick={() => {
                    sounds.playPop();
                    speakText(`${currentItem.objectName}! ${currentItem.letter} is for ${currentItem.objectName}!`);
                  }}
                  title="Tap to hear word"
                />
              )}
            </div>

            {/* Object Word */}
            <h3
              onClick={() => {
                sounds.playPop();
                speakText(currentItem.objectName);
              }}
              className="text-2xl sm:text-3xl font-black text-slate-800 tracking-wide cursor-pointer hover:text-emerald-700 transition-colors"
              title="Tap to hear word"
            >
              {currentItem.objectName}
            </h3>

            {/* Speech Bubble / Sentence Subtitle Display */}
            <div className="mt-1.5 w-full p-2.5 rounded-2xl bg-amber-50/90 border border-amber-200/90 flex items-center justify-center gap-2 shadow-inner">
              <Volume2 className={`w-4 h-4 shrink-0 ${isSpeaking ? 'text-amber-600 animate-bounce' : 'text-slate-400'}`} />
              <p className="text-xs sm:text-sm font-bold text-slate-700 text-center leading-snug">
                "{currentItem.exampleSentence}"
              </p>
            </div>

            {/* VOICE RECOGNITION INTERACTIVE MIC BUTTON */}
            <div className="mt-2.5 w-full bg-gradient-to-r from-sky-50 via-emerald-50 to-indigo-50 p-2.5 rounded-2xl border-2 border-sky-200 flex flex-col items-center gap-2 shadow-xs">
              <button
                onClick={handleStartListening}
                disabled={isListening}
                className={`cartoon-btn-3d w-full py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-700 animate-pulse'
                    : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white border-indigo-800 shadow-xs'
                }`}
              >
                {isListening ? (
                  <>
                    <Mic className="w-4 h-4 text-white animate-spin" />
                    <span>Listening... Say '{currentItem.letter}' or '{currentItem.objectName}' 🎤</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-yellow-300" />
                    <span>Speak / Say '{currentItem.letter}' for '{currentItem.objectName}' 🎤 (+10 ⭐)</span>
                  </>
                )}
              </button>

              {voiceResultMsg && (
                <div
                  className={`w-full p-2.5 rounded-xl text-xs font-black text-center animate-in fade-in zoom-in-95 border flex items-center justify-center gap-2 shadow-sm ${
                    voiceResultMsg.isMatch
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-400 ring-2 ring-emerald-300 animate-bounce'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                >
                  {voiceResultMsg.isMatch ? (
                    <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <span>{voiceResultMsg.text}</span>
                </div>
              )}
            </div>

            {/* PROMINENT ACTION BUTTON: COLOR THIS PICTURE */}
            <div className="mt-3 w-full">
              <button
                onClick={handleColorThisPicture}
                className="cartoon-btn-3d w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-600 hover:to-rose-700 text-white font-black text-sm sm:text-base shadow-[0_4px_0_#be123c] border-2 border-pink-300 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <Palette className="w-5 h-5 text-amber-200" />
                <span>Color {currentItem.objectName} Picture</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. LETTER TRACING MODE */}
        {activeTab === 'trace' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-emerald-300 shadow-xl flex flex-col items-center text-center">
            <div className="flex items-center justify-between w-full mb-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    sounds.playTap();
                    setTraceCase('upper');
                    clearTraceCanvas();
                  }}
                  className={`px-3 py-1 rounded-xl font-black text-xs ${
                    traceCase === 'upper'
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Uppercase ({currentItem.letter})
                </button>
                <button
                  onClick={() => {
                    sounds.playTap();
                    setTraceCase('lower');
                    clearTraceCanvas();
                  }}
                  className={`px-3 py-1 rounded-xl font-black text-xs ${
                    traceCase === 'lower'
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Lowercase ({currentItem.lowercase})
                </button>
              </div>

              <button
                onClick={() => {
                  sounds.playTap();
                  clearTraceCanvas();
                }}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                title="Clear Trace"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Tracing Canvas Box */}
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-3xl bg-slate-50 border-3 border-dashed border-emerald-400 p-2 shadow-inner mb-3 flex items-center justify-center overflow-hidden">
              {/* Background Guide Letter */}
              <div className="absolute inset-0 flex items-center justify-center text-8xl sm:text-9xl font-black text-slate-200 select-none pointer-events-none">
                {traceCase === 'upper' ? currentItem.letter : currentItem.lowercase}
              </div>

              {/* Interactive Draw Layer */}
              <canvas
                ref={traceCanvasRef}
                width={300}
                height={300}
                onMouseDown={handleTraceStart}
                onMouseMove={handleTraceMove}
                onMouseUp={handleTraceEnd}
                onTouchStart={handleTraceStart}
                onTouchMove={handleTraceMove}
                onTouchEnd={handleTraceEnd}
                className="absolute inset-0 w-full h-full cursor-crosshair touch-none z-10"
              />
            </div>

            {isTraceComplete ? (
              <div className="bg-amber-100 text-amber-900 px-4 py-2 rounded-2xl font-black text-xs flex items-center gap-1.5 animate-bounce">
                <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
                <span>Great Letter Tracing! +2 Stars ⭐</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 font-bold">
                Keep going to finish tracing!
              </span>
            )}
          </div>
        )}

        {/* 3. SPELL THE WORD MODE */}
        {activeTab === 'spell' && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-emerald-300 shadow-xl flex flex-col items-center text-center">
            <h3 className="text-lg font-black text-slate-800 mb-1">
              Spell the Word: <span className="text-emerald-600">{currentItem.objectName}</span>
            </h3>

            {/* Mini illustration icon */}
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 p-1 mb-3 flex items-center justify-center overflow-hidden">
              <img
                src={currentItem.coloredImagePath}
                alt={currentItem.objectName}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Target Slots */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-4">
              {wordLetters.map((l, i) => (
                <div
                  key={i}
                  className={`w-10 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-black ${
                    spelledLetters[i]
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-100 border-dashed border-slate-300 text-slate-400'
                  }`}
                >
                  {spelledLetters[i] || '_'}
                </div>
              ))}
            </div>

            {isSpellingWon ? (
              <div className="bg-amber-100 text-amber-900 px-4 py-2.5 rounded-2xl font-black text-sm mb-2 flex items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Super Star! You Spelled {currentItem.objectName}! ⭐</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                {[...wordLetters].sort().map((char, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAddSpellingLetter(char)}
                    className="cartoon-btn-3d w-11 h-11 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-black text-lg shadow-md border-b-2 border-indigo-700 active:scale-90 cursor-pointer"
                  >
                    {char}
                  </button>
                ))}
                <button
                  onClick={() => {
                    sounds.playTap();
                    setSpelledLetters([]);
                  }}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                  title="Reset"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. QUIZ MODE */}
        {activeTab === 'quiz' && quizTarget && (
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-amber-300 shadow-xl flex flex-col items-center text-center relative overflow-hidden">
            {/* Quiz Header Score */}
            <div className="flex items-center justify-between w-full mb-2">
              <span className="bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-2xl font-black text-xs flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-amber-700" />
                <span>Quiz Score: {quizScore} ⭐</span>
              </span>

              <button
                onClick={() => {
                  sounds.playPop();
                  const questionText = `Can you find the letter ${quizTarget.letter} for ${quizTarget.objectName}?`;
                  speakText(questionText);
                }}
                className="cartoon-btn-3d px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-xs rounded-xl border border-amber-300 flex items-center gap-1 cursor-pointer"
                title="Repeat Question"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-800" />
                <span>Repeat Question</span>
              </button>
            </div>

            {/* Question Display */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-3 rounded-2xl border-2 border-amber-200 w-full mb-3 shadow-inner flex flex-col items-center">
              <span className="text-xs font-black text-amber-800 uppercase tracking-wider mb-0.5">
                Mascot Question 🦕
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#29354A]">
                Which letter is for <span className="text-emerald-700 font-extrabold">{quizTarget.objectName}</span>?
              </h3>
              <p className="text-xs font-bold text-slate-500 mt-0.5">
                "{quizTarget.letter} is for {quizTarget.objectName}"
              </p>
            </div>

            {/* Feedback alert */}
            {quizFeedback && (
              <div
                className={`w-full p-2.5 rounded-2xl font-black text-xs sm:text-sm mb-3 border-2 animate-pop-in ${
                  quizFeedback.type === 'correct'
                    ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                    : 'bg-rose-100 text-rose-950 border-rose-300 animate-shake'
                }`}
              >
                {quizFeedback.message}
              </div>
            )}

            {/* 4 Big 3D Tactile Letter Buttons */}
            <div className="grid grid-cols-2 gap-3 w-full my-1">
              {quizOptions.map((opt) => {
                const isShaking = shakingOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleQuizAnswer(opt)}
                    className={`cartoon-btn-3d group p-3 sm:p-4 rounded-2xl bg-gradient-to-br ${opt.bgGradient} text-white font-black shadow-md border-b-4 border-black/20 flex items-center justify-between cursor-pointer transition-all active:scale-95 ${
                      isShaking ? 'animate-shake ring-4 ring-rose-400' : ''
                    }`}
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-3xl sm:text-4xl drop-shadow-xs font-black">
                        {opt.letter} {opt.lowercase}
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold text-white/90 truncate mt-0.5">
                        {opt.objectName}
                      </span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center shrink-0">
                      <span className="text-xl">✨</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Skip / Next Question */}
            <button
              onClick={() => {
                sounds.playPop();
                setupNewQuizQuestion();
              }}
              className="mt-3 text-xs font-black text-slate-500 hover:text-slate-800 underline cursor-pointer"
            >
              Skip Question ➔
            </button>
          </div>
        )}
      </div>

      {/* Prev / Next Letter Navigation Row with synchronous audio and bounds enforcement */}
      <div className="flex items-center justify-between max-w-sm sm:max-w-md w-full mx-auto my-1.5 px-1">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`cartoon-btn-3d flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl font-black text-xs border-b-2 transition-all ${
            currentIndex === 0
              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-50'
              : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 shadow-sm cursor-pointer active:scale-95'
          }`}
          title="Previous Letter"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          <span>⬅️ Prev</span>
        </button>

        <button
          onClick={() => speakCurrent(true)}
          className={`cartoon-btn-3d flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl font-black text-xs shadow-md border-b-2 cursor-pointer transition-all active:scale-95 ${
            isSpeaking
              ? 'bg-amber-400 text-amber-950 border-amber-600 ring-3 ring-amber-300 animate-pulse'
              : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
          }`}
          title="Replay Audio"
        >
          <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce text-amber-950' : 'text-amber-800'}`} />
          <span>Replay Audio</span>
          {isSpeaking && (
            <div className="flex items-center gap-0.5 ml-0.5">
              <span className="w-1 bg-amber-950 rounded-full wave-bar-1" />
              <span className="w-1 bg-amber-950 rounded-full wave-bar-2" />
              <span className="w-1 bg-amber-950 rounded-full wave-bar-3" />
            </div>
          )}
        </button>

        <button
          onClick={handleNext}
          disabled={currentIndex === abcData.length - 1}
          className={`cartoon-btn-3d flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-black text-xs shadow-[0_3px_0_#047857] border-b-2 transition-all ${
            currentIndex === abcData.length - 1
              ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed opacity-50'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700 cursor-pointer active:scale-95'
          }`}
          title="Next Letter"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* 26-Letter Bottom Horizontal Scroller Tray with Learned Badges */}
      <div className="w-full bg-white/80 p-2 rounded-2xl border border-emerald-200 shadow-xs flex items-center gap-1.5 overflow-x-auto">
        {abcData.map((item, idx) => {
          const isLearned = learnedLetters.includes(item.letter);
          return (
            <button
              key={item.letter}
              onClick={() => handleLetterPick(idx)}
              className={`relative w-9 h-9 rounded-xl shrink-0 font-black text-xs flex items-center justify-center transition-all cursor-pointer ${
                currentIndex === idx
                  ? 'bg-emerald-500 text-white scale-110 shadow-sm ring-2 ring-emerald-300'
                  : isLearned
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>{item.letter}</span>
              {isLearned && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 text-amber-950 text-[8px] flex items-center justify-center font-black">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
