import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  BOUNCY_CARD_SPRING,
  BOUNCY_TAP_SPRING,
} from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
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
  MicOff,
  Play,
  Pause,
  Eye
} from 'lucide-react';
import { SoundPreviewModal, SoundPreviewItem } from '../components/SoundPreviewModal';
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
import { AbcIllustrationPreview } from '../components/AbcIllustrationPreview';
import { VoicePracticeRecorder } from '../components/VoicePracticeRecorder';
import { GuidedTracingPad } from '../components/GuidedTracingPad';
import {
  VOICE_EFFECTS,
  VoiceEffectId,
  playBlobWithVoiceEffect,
  PlaybackHandle,
} from '../services/voiceEffects';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import abcWorldHeroPromax from '../assets/images/abc_world_hero_promax_1798031198059.jpg';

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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [isSoundPreviewOpen, setIsSoundPreviewOpen] = useState(false);

  const abcSoundPreviewItems = useMemo<SoundPreviewItem[]>(
    () =>
      abcData.map((item) => ({
        id: item.id,
        title: `${item.letter} for ${item.objectName}`,
        subtitle: item.pronunciation,
        categoryLabel: 'ABC Phonics & Object',
        imageSrc: item.coloredImagePath,
        soundWord: `${item.letter} ${item.lowercase}`,
        funFact: item.exampleSentence,
        gradient: item.bgGradient,
        playSound: () => {
          sounds.playPop();
          speakText(
            `${item.letter}! ${item.letter} says ${item.phonics}. ${item.letter} is for ${item.objectName}! ${item.exampleSentence}`
          );
        },
        speechText: `${item.objectName}. ${item.exampleSentence}`,
      })),
    []
  );

  // Voice Recognition State
  const [isListening, setIsListening] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [voiceResultMsg, setVoiceResultMsg] = useState<{ isMatch: boolean; text: string } | null>(null);
  const [challengeAudioUrl, setChallengeAudioUrl] = useState<string | null>(null);
  const [challengeEffect, setChallengeEffect] = useState<VoiceEffectId>('chipmunk');
  const micStreamRef = useRef<MediaStream | null>(null);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);
  const playbackHandleRef = useRef<PlaybackHandle | null>(null);

  const LETTER_PHONETIC_ALIASES: Record<string, string[]> = {
    A: ['a', 'ay', 'eh', 'ah'],
    B: ['b', 'bee', 'be', 'buh'],
    C: ['c', 'see', 'sea', 'si'],
    D: ['d', 'dee', 'duh'],
    E: ['e', 'ee', 'eh'],
    F: ['f', 'ef', 'eff'],
    G: ['g', 'gee', 'ji', 'guh'],
    H: ['h', 'aitch', 'age', 'ha'],
    I: ['i', 'eye', 'aye'],
    J: ['j', 'jay', 'jey'],
    K: ['k', 'kay', 'okay'],
    L: ['l', 'el', 'elle'],
    M: ['m', 'em'],
    N: ['n', 'en'],
    O: ['o', 'oh', 'owe'],
    P: ['p', 'pee', 'pea'],
    Q: ['q', 'cue', 'queue'],
    R: ['r', 'are', 'our'],
    S: ['s', 'es', 'ess'],
    T: ['t', 'tea', 'tee'],
    U: ['u', 'you', 'ewe'],
    V: ['v', 'vee', 'we'],
    W: ['w', 'double u', 'double you'],
    X: ['x', 'ex', 'eggs'],
    Y: ['y', 'why', 'wye'],
    Z: ['z', 'zee', 'zed'],
  };

  const stopAbcMicMeter = () => {
    if (micRafRef.current) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micRecorderRef.current && micRecorderRef.current.state !== 'inactive') {
      try {
        micRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micAudioCtxRef.current && micAudioCtxRef.current.state !== 'closed') {
      micAudioCtxRef.current.close().catch(() => {});
      micAudioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  const startAbcMicMeter = () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        micStreamRef.current = stream;
        if (typeof MediaRecorder !== 'undefined') {
          try {
            const chunks: BlobPart[] = [];
            const rec = new MediaRecorder(stream);
            micRecorderRef.current = rec;
            rec.ondataavailable = (ev) => {
              if (ev.data && ev.data.size > 0) chunks.push(ev.data);
            };
            rec.onstop = () => {
              const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
              if (blob.size > 0) {
                const url = URL.createObjectURL(blob);
                setChallengeAudioUrl((prev) => {
                  if (prev) URL.revokeObjectURL(prev);
                  return url;
                });
              }
            };
            rec.start();
          } catch {
            // Optional recorder
          }
        }
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        micAudioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = data.length ? sum / data.length : 0;
          setMicLevel(Math.min(100, Math.round((avg / 85) * 100)));
          micRafRef.current = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch(() => {});
  };

  useEffect(() => {
    return () => {
      playbackHandleRef.current?.stop();
      stopAbcMicMeter();
    };
  }, []);

  const handleStartListening = () => {
    sounds.playPop();
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      sounds.playBoing();
      setVoiceResultMsg({
        isMatch: false,
        text: `Speech recognition isn't supported in this browser. Tap "Record Me" above to record & compare saying '${currentItem.letter}'!`
      });
      speakText(`Use the Voice Studio recorder above to practice saying ${currentItem.letter} for ${currentItem.objectName}!`);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 5;

      setIsListening(true);
      setVoiceResultMsg(null);
      startAbcMicMeter();
      speakText(`Listening! Say ${currentItem.letter} or ${currentItem.objectName}!`);

      recognition.onresult = (event: any) => {
        setIsListening(false);
        stopAbcMicMeter();
        const alternatives: string[] = [];
        for (let i = 0; i < event.results[0].length; i++) {
          alternatives.push((event.results[0][i].transcript || '').trim().toLowerCase());
        }
        const spokenText = alternatives[0] || '';
        const targetLetter = currentItem.letter.toLowerCase();
        const targetWord = currentItem.objectName.toLowerCase();
        const phoneticHits = LETTER_PHONETIC_ALIASES[currentItem.letter.toUpperCase()] || [targetLetter];

        const isCorrect = alternatives.some((alt) => {
          const words = alt.split(/[^a-z0-9]+/).filter(Boolean);
          return (
            alt.includes(targetWord) ||
            words.includes(targetLetter) ||
            words.some((w) => phoneticHits.includes(w)) ||
            alt.startsWith(targetWord.slice(0, 3))
          );
        });

        if (isCorrect) {
          sounds.playGiggleChime();
          sounds.playFanfare();
          onStarEarned(10);
          recordMissionProgress('abc', 1);
          setVoiceResultMsg({
            isMatch: true,
            text: `Woohoo! Awesome pronunciation — "${spokenText.toUpperCase()}"! +10 ⭐`
          });
          speakText(`Hooray! Brilliant speaking! You pronounced ${currentItem.letter} for ${currentItem.objectName}!`);
          try {
            confetti({ particleCount: 55, spread: 70 });
          } catch {}
        } else {
          sounds.playBoing();
          setVoiceResultMsg({
            isMatch: false,
            text: `Heard "${spokenText || '...'}" — try saying "${currentItem.letter}" or "${currentItem.objectName}"!`
          });
          speakText(`Good try! I heard ${spokenText}. Say ${currentItem.letter} for ${currentItem.objectName}!`);
        }
      };

      recognition.onerror = (ev: any) => {
        setIsListening(false);
        stopAbcMicMeter();
        sounds.playBoing();
        const isDenied = ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed';
        setVoiceResultMsg({
          isMatch: false,
          text: isDenied
            ? `Microphone access was blocked. Please allow microphone permission and tap again!`
            : `Didn't catch your voice clearly — tap Quick Speech Quiz and say '${currentItem.letter}' or '${currentItem.objectName}'!`
        });
      };

      recognition.onend = () => {
        setIsListening(false);
        stopAbcMicMeter();
      };

      recognition.start();
    } catch {
      setIsListening(false);
      stopAbcMicMeter();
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

  // Spelling activity state
  const wordLetters = currentItem.objectName.toUpperCase().replace(/\s+/g, '').split('');
  const [spelledLetters, setSpelledLetters] = useState<string[]>([]);
  const [isSpellingWon, setIsSpellingWon] = useState(false);

  // Record visit and reset spelling whenever current item changes
  useEffect(() => {
    recordLetterVisited(currentItem.letter);

    if (onLetterChange) {
      onLetterChange(currentItem.letter);
    }

    // Reset spelling for new letter
    setSpelledLetters([]);
    setIsSpellingWon(false);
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

  // Hands-free Auto-Play A–Z Song/Tour mode
  useEffect(() => {
    if (!isAutoPlaying) return;
    if (activeTab !== 'learn') {
      setIsAutoPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      if (currentIndex < abcData.length - 1) {
        sounds.playPop();
        setCurrentIndex((prev) => Math.min(abcData.length - 1, prev + 1));
      } else {
        setIsAutoPlaying(false);
        sounds.playFanfare();
        speakText('Shabash! You completed the whole A to Z alphabet tour!');
      }
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, currentIndex, activeTab]);

  // Synchronous Next Letter navigation
  const handleNext = () => {
    if (currentIndex >= abcData.length - 1) return;
    const nextIdx = currentIndex + 1;
    sounds.playPop();
    setCurrentIndex(nextIdx);
  };

  // Synchronous Previous Letter navigation
  const handlePrev = () => {
    if (currentIndex <= 0) return;
    const prevIdx = currentIndex - 1;
    sounds.playPop();
    setCurrentIndex(prevIdx);
  };

  // Synchronous direct letter picker from bottom tray
  const handleLetterPick = (idx: number) => {
    setIsAutoPlaying(false);
    if (idx === currentIndex) {
      speakCurrent(true);
      return;
    }
    sounds.playPop();
    setCurrentIndex(idx);
  };


  const handleToggleLearned = (e?: React.MouseEvent<HTMLElement>) => {
    const res = toggleLetterLearned(currentItem.letter);
    setLearnedLetters(res.progress.abcLearnedLetters || []);
    if (res.isLearned) {
      markActivityCompleted(`abc_${currentItem.letter}`, 'abc', `Letter ${currentItem.letter} - ${currentItem.objectName}`);
      sounds.playFanfare();
      onStarEarned(5);
      if (e?.currentTarget) {
        triggerMagicBurstFromElement(e.currentTarget, 'card', currentItem.themeColor || '#10B981', {
          x: e.clientX,
          y: e.clientY,
        });
      }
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

  // --- SPELLING ENGINE ---
  const handleAddSpellingLetter = (letter: string, e?: React.MouseEvent<HTMLElement>) => {
    sounds.playBloop();
    const nextSpelled = [...spelledLetters, letter];
    setSpelledLetters(nextSpelled);

    if (nextSpelled.join('') === wordLetters.join('')) {
      sounds.playFanfare();
      setIsSpellingWon(true);
      onStarEarned(3);
      recordMissionProgress('abc', 1);
      if (e?.currentTarget) {
        triggerMagicBurstFromElement(e.currentTarget, 'spell', '#6366F1', {
          x: e.clientX,
          y: e.clientY,
        });
      }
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

  const handleQuizAnswer = (selectedItem: AbcAssetItem, e?: React.MouseEvent<HTMLElement>) => {
    if (!quizTarget) return;

    if (selectedItem.letter === quizTarget.letter) {
      sounds.playFanfare();
      const nextScore = quizScore + 1;
      setQuizScore(nextScore);
      onStarEarned(5);
      recordMissionProgress('abc', 1);
      if (e?.currentTarget) {
        triggerMagicBurstFromElement(e.currentTarget, 'spell', '#F59E0B', {
          x: e.clientX,
          y: e.clientY,
        });
      }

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
    <div className="flex-1 w-full p-3.5 sm:p-6 flex flex-col gap-4 sm:gap-5 overflow-y-auto select-none">
      <RewardedAdModal
        isOpen={isRewardedAdOpen}
        onClose={() => setIsRewardedAdOpen(false)}
        onRewardEarned={(stars) => {
          onStarEarned(stars);
          speakText(`Yay! You earned ${stars} bonus stars and 10 minutes of 2x stars!`);
        }}
        rewardTitle="50 Bonus Stars + 10m 2× Stars"
        rewardStars={50}
        boostMinutes={10}
      />

      {/* Ultra-HD Pro Max ABC Hero Banner */}
      <div className="max-w-6xl w-full mx-auto">
        <GameHeroBanner
          compact
          imageSrc={abcWorldHeroPromax}
          imageAlt="3D smiling apple character next to wooden A B C blocks under a rainbow"
          kicker="PHONICS & TRACING WORLD"
          title="ABC Phonics & Tracing Studio"
          subtitle={`${learnedLetters.length}/26 Mastered · Learn A–Z sounds, guided tracing, spelling & voice quiz!`}
          voiceGuide="Welcome to ABC Phonics and Tracing Studio! Tap any letter to hear its sound and practice tracing!"
          borderClassName="border-sky-200"
          bgClassName="bg-gradient-to-br from-sky-200 to-blue-100"
        />
      </div>

      {/* Dev warning if asset validation failed */}
      {validationErrors.length > 0 && (
        <div className="max-w-6xl w-full mx-auto bg-red-100 text-red-800 p-2 text-xs rounded-xl border border-red-300 flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>Asset Manifest issue detected ({validationErrors.length} errors)</span>
        </div>
      )}

      {/* Top Mode & Progress Strip */}
      <div className="max-w-6xl w-full mx-auto ks-home-section-glass p-3.5 sm:p-4.5 rounded-[26px] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 pl-1 flex-wrap text-xs sm:text-sm font-bold text-[#5C6F8C] tabular-nums">
            <span className="font-extrabold text-[#1A2B49]">
              {currentIndex + 1} / {abcData.length}
            </span>
            <span className="text-[#CBD9F0]" aria-hidden="true">·</span>
            <span>{learnedLetters.length}/26 Learned</span>
            <span className="hidden sm:inline text-[#CBD9F0]" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-xs text-[#5C6F8C]">
              Tap letter ya picture sunne ke liye
            </span>
            {isCurrentLearned && (
              <>
                <span className="text-[#CBD9F0]" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-black text-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" /> Mastered
                </span>
              </>
            )}
          </div>

          {/* All 4 Learning Modes Always Visible Together (Silky Spring Option Grid) */}
          <div
            role="tablist"
            aria-label="ABC Learning Modes"
            className="grid grid-cols-4 gap-1.5 sm:gap-2 w-full"
          >
            {[
              {
                id: 'learn' as const,
                label: 'Learn',
                sub: 'Phonics',
                icon: BookOpen,
                activeCls: 'from-emerald-400 to-emerald-600 border-emerald-700 text-white shadow-[0_8px_18px_-5px_rgba(16,185,129,0.45)]',
                idleCls: 'bg-white/85 hover:bg-emerald-50/90 text-emerald-950 border-white',
                iconIdleCls: 'text-emerald-600',
              },
              {
                id: 'trace' as const,
                label: 'Trace',
                sub: 'Write A–Z',
                icon: PenTool,
                activeCls: 'from-sky-400 to-blue-600 border-blue-700 text-white shadow-[0_8px_18px_-5px_rgba(14,165,233,0.45)]',
                idleCls: 'bg-white/85 hover:bg-sky-50/90 text-sky-950 border-white',
                iconIdleCls: 'text-sky-600',
              },
              {
                id: 'spell' as const,
                label: 'Spell',
                sub: 'Build Word',
                icon: Sparkles,
                activeCls: 'from-purple-400 to-indigo-600 border-indigo-700 text-white shadow-[0_8px_18px_-5px_rgba(99,102,241,0.45)]',
                idleCls: 'bg-white/85 hover:bg-purple-50/90 text-purple-950 border-white',
                iconIdleCls: 'text-purple-600',
              },
              {
                id: 'quiz' as const,
                label: 'Quiz',
                sub: 'Play & Win',
                icon: Target,
                activeCls: 'from-amber-400 to-orange-500 border-orange-600 text-white shadow-[0_8px_18px_-5px_rgba(245,158,11,0.45)]',
                idleCls: 'bg-white/85 hover:bg-amber-50/90 text-amber-950 border-white',
                iconIdleCls: 'text-amber-600',
              },
            ].map((mode) => {
              const Icon = mode.icon;
              const isActive = activeTab === mode.id;
              return (
                <motion.button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileHover={{ y: -2, scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setActiveTab(mode.id);
                  }}
                  className={`min-h-[58px] px-3 py-2 rounded-[18px] border border-b-[3px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    isActive
                      ? `bg-gradient-to-b ${mode.activeCls}`
                      : mode.idleCls
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : mode.iconIdleCls}`} />
                  <span className="text-xs font-extrabold leading-tight whitespace-nowrap">{mode.label}</span>
                  <span className={`text-[10.5px] font-bold leading-none ${isActive ? 'text-white/90' : 'text-[#5C6F8C]'}`}>
                    {mode.sub}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Slim A–Z Mastery Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-[#EAF1FC] overflow-hidden border border-[#DCE6F7]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-amber-400 transition-all duration-500"
            style={{ width: `${Math.max(4, Math.round((learnedLetters.length / abcData.length) * 100))}%` }}
          />
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="max-w-6xl w-full mx-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* LEFT COLUMN (md:col-span-5): Active Letter Showcase OR Quiz Prompt */}
        <div className="md:col-span-5 space-y-4">
          {activeTab === 'quiz' && quizTarget ? (
            <div className="ui-8d-card-spring w-full rounded-[26px] p-5 border border-white/95 flex flex-col items-center text-center space-y-3.5">
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-amber-800 font-black text-xs flex items-center gap-1.5 tabular-nums">
                  <Target className="w-4 h-4 text-amber-600" />
                  <span>Score: {quizScore} ⭐</span>
                </span>
                <span className="text-xs font-bold text-[#5C6F8C]">
                  Suno aur sahi letter chuno!
                </span>
              </div>

              <div className="w-24 h-24 rounded-[22px] bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/80 flex items-center justify-center text-5xl shadow-inner">
                🦕
              </div>

              <div className="bg-gradient-to-br from-[#FFF9E6] to-[#FFF1DB] p-4 rounded-[20px] border border-amber-200/80 w-full space-y-1.5">
                <span className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider">
                  Phonics &amp; Letter Quiz
                </span>
                <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49]">
                  Which letter makes <span className="text-emerald-700">&quot;{quizTarget.phonics}&quot;</span> ({quizTarget.objectName})?
                </h2>
                <p className="text-xs font-bold text-[#5C6F8C]">
                  Aawaz sunne ke liye &quot;Phonics Clue&quot; dabao!
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playChime();
                    speakText(`Listen to the phonics sound! ${quizTarget.letter} says ${quizTarget.phonics}!`);
                  }}
                  className="flex-1 min-h-[44px] px-3 py-2 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-extrabold text-xs rounded-[16px] border-b-[3px] border-emerald-700 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Phonics Clue</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    speakText(`Can you find the letter ${quizTarget.letter} for ${quizTarget.objectName}?`);
                  }}
                  className="flex-1 min-h-[44px] px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-xs rounded-[16px] border-b-[3px] border-amber-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-amber-800" />
                  <span>Repeat Question</span>
                </motion.button>
              </div>
            </div>
          ) : (
            <div className="ui-8d-card-spring w-full rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center text-center relative overflow-hidden">
              {/* Top Action Row: Mark Learned + Listen Speaker */}
              <div className="w-full flex items-center justify-between gap-2 mb-3.5">
                <motion.button
                  data-magic-fx="custom"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={(e) => handleToggleLearned(e)}
                  className={`min-h-[42px] px-3.5 py-1.5 rounded-[15px] font-extrabold text-xs flex items-center gap-1.5 border-b-[3px] cursor-pointer transition-colors whitespace-nowrap ${
                    isCurrentLearned
                      ? 'bg-emerald-500 text-white border-emerald-700 shadow-xs'
                      : 'bg-[#EFF4FC] hover:bg-[#E2ECFA] text-[#1A2B49] border-[#CEDDF5]'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 ${isCurrentLearned ? 'text-white' : 'text-emerald-600'}`} />
                  <span>{isCurrentLearned ? 'Learned! ⭐' : 'Mark Learned'}</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => speakCurrent(true)}
                  className={`min-h-[42px] px-4 py-1.5 rounded-[15px] font-extrabold text-xs flex items-center gap-1.5 shadow-xs border-b-[3px] cursor-pointer transition-colors whitespace-nowrap ${
                    isSpeaking
                      ? 'bg-amber-400 text-amber-950 border-amber-600 ring-3 ring-amber-300/70'
                      : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
                  }`}
                  title="Hear Pronunciation & Sentence"
                >
                  <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce text-amber-950' : 'text-amber-800'}`} />
                  <span className="font-extrabold text-xs">{isSpeaking ? 'Speaking...' : 'Listen'}</span>
                </motion.button>
              </div>

              {/* Giant Uppercase & Lowercase Letters Badge */}
              <div className={`mb-3 px-6 py-3 rounded-[22px] bg-gradient-to-r ${currentItem.bgGradient} text-white font-['Fredoka','Nunito',sans-serif] font-bold text-5xl sm:text-6xl shadow-md border-2 border-white tracking-wider flex items-center gap-4 select-none`}>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    speakText(`Capital letter ${currentItem.letter}!`);
                  }}
                  className="cursor-pointer drop-shadow-xs"
                  title={`Capital ${currentItem.letter}`}
                >
                  {currentItem.letter}
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    speakText(`Small letter ${currentItem.lowercase}! ${currentItem.letter} says ${currentItem.phonics}!`);
                  }}
                  className="text-3xl sm:text-4xl opacity-95 cursor-pointer drop-shadow-xs bg-white/20 px-3 py-1 rounded-[16px]"
                  title={`Small ${currentItem.lowercase}`}
                >
                  {currentItem.lowercase}
                </motion.button>
              </div>

              {/* Lesson Title */}
              <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-xl sm:text-2xl font-bold text-[#1A2B49] tracking-wide mb-1.5">
                {currentItem.letter} for {currentItem.objectName}
              </h2>

              {/* Phonics Sound Helper + Dedicated Audio Preview Trigger */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#526582] bg-[#FFF9E6] pl-3.5 pr-1.5 py-1 rounded-[14px] border border-amber-200/80">
                  <span>Phonics:</span>
                  <span className="text-emerald-700 font-extrabold text-sm">{currentItem.pronunciation}</span>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.12, rotate: 6 }}
                    whileTap={{ scale: 0.85, rotate: -6 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      sounds.playPop();
                      speakText(`${currentItem.letter} says ${currentItem.phonics}`);
                    }}
                    className="w-9 h-9 rounded-[11px] bg-amber-100 hover:bg-amber-200 text-amber-800 flex items-center justify-center cursor-pointer"
                    title="Hear Phonics Sound"
                  >
                    <Volume2 className="w-4 h-4" />
                  </motion.button>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06, y: -1 }}
                  whileTap={{ scale: 0.88 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    setIsSoundPreviewOpen(true);
                  }}
                  className="min-h-[40px] px-3 rounded-[14px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 border-b-2 border-b-indigo-300 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  title="Open Real Sound Preview Modal"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Sound Preview</span>
                </motion.button>
              </div>

              {/* High-Resolution Illustration with Bouncy Spring Interaction */}
              <motion.div
                key={currentItem.id}
                initial={{ scale: 0.82, rotate: -4, opacity: 0.7 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                whileHover={{ scale: 1.09, rotate: 2.5, y: -4 }}
                whileTap={{ scale: 0.86, rotate: -3.5 }}
                transition={{ type: 'spring', stiffness: 460, damping: 14, mass: 0.65 }}
                className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[24px] bg-white border-2 border-white p-2 shadow-md mb-2.5 flex items-center justify-center overflow-hidden cursor-pointer"
              >
                <AbcIllustrationPreview
                  item={currentItem}
                  className="w-full h-full object-contain rounded-[18px] cursor-pointer select-none"
                  onClick={() => {
                    sounds.playPop();
                    speakText(`${currentItem.objectName}! ${currentItem.letter} is for ${currentItem.objectName}!`);
                  }}
                  title={`Tap to hear ${currentItem.objectName}`}
                />
              </motion.div>

              {/* Object Word */}
              <h3
                onClick={() => {
                  sounds.playPop();
                  speakText(currentItem.objectName);
                }}
                className="font-['Fredoka','Nunito',sans-serif] text-2xl sm:text-3xl font-bold text-[#1A2B49] tracking-wide cursor-pointer hover:text-[#2B7DE0] transition-colors"
                title="Tap to hear word"
              >
                {currentItem.objectName}
              </h3>

              {/* Sentence Subtitle */}
              <div className="mt-2.5 w-full p-3 rounded-[16px] bg-[#F4F8FF] border border-[#DCE6F7] flex items-center justify-center gap-2">
                <Volume2 className={`w-4 h-4 shrink-0 ${isSpeaking ? 'text-[#2B7DE0] animate-bounce' : 'text-[#7788A1]'}`} />
                <p className="text-xs sm:text-sm font-bold text-[#41536F] text-center leading-snug">
                  &quot;{currentItem.exampleSentence}&quot;
                </p>
              </div>

              {/* Color Picture CTA */}
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleColorThisPicture}
                className="mt-3.5 w-full min-h-[48px] py-3 px-4 rounded-[18px] bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-600 hover:to-rose-700 text-white font-extrabold text-sm shadow-[0_6px_0_#be123c] border border-pink-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Palette className="w-5 h-5 text-amber-200" />
                <span>Color {currentItem.objectName} Picture</span>
              </motion.button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (md:col-span-7): Interactive Activity Stage + A-Z Letter Board */}
        <div className="md:col-span-7 space-y-4">
          {/* 1. LEARN: VOICE RECORDING & SPEECH STAR CHALLENGE */}
          {activeTab === 'learn' && (
            <div className="ui-8d-card-spring w-full rounded-[26px] p-4 sm:p-5 border border-white/95 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-[#1A2B49]">
                    Speak &amp; Practice Studio
                  </h3>
                  <p className="text-xs font-semibold text-[#5C6F8C]">
                    Record apni aawaz aur Speech Star Challenge jeeto!
                  </p>
                </div>
                <span className="text-xs font-black text-emerald-700 whitespace-nowrap">
                  +10 ⭐ Bonus
                </span>
              </div>

              <VoicePracticeRecorder
                promptLabel={`${currentItem.letter} for ${currentItem.objectName}`}
                guideSpeechText={`${currentItem.letter}! ${currentItem.letter} says ${currentItem.phonics}. ${currentItem.letter} is for ${currentItem.objectName}!`}
                expectedKeywords={[
                  currentItem.letter,
                  currentItem.objectName,
                  currentItem.phonics,
                ]}
                onBonusStars={(stars) => onStarEarned(stars)}
                accentTheme="emerald"
              />

              <button
                onClick={handleStartListening}
                disabled={isListening}
                className={`cartoon-btn-3d w-full min-h-[46px] py-2.5 px-3 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 border-b-3 transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-700 animate-pulse'
                    : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white border-indigo-800 shadow-xs'
                }`}
              >
                {isListening ? (
                  <>
                    <Mic className="w-4 h-4 text-white animate-bounce" />
                    <span>Listening... Say &apos;{currentItem.letter}&apos; or &apos;{currentItem.objectName}&apos;</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-yellow-300" />
                    <span>Speech Star Challenge: Say &apos;{currentItem.letter}&apos; (+10 ⭐)</span>
                  </>
                )}
              </button>

              {isListening && (
                <div className="flex items-center justify-center gap-1.5 h-8 bg-sky-50 rounded-xl border border-sky-200 px-3">
                  {[0.5, 0.85, 1.0, 0.8, 0.55].map((mult, idx) => (
                    <span
                      key={idx}
                      style={{
                        height: `${Math.max(6, Math.round(6 + ((micLevel || 25) / 100) * 16 * mult))}px`,
                      }}
                      className="w-1.5 rounded-full bg-gradient-to-t from-sky-500 to-emerald-400 transition-all duration-75"
                    />
                  ))}
                  <span className="text-[11px] font-black text-sky-800 ml-1">
                    Mic mein clearly bolo...
                  </span>
                </div>
              )}

              {voiceResultMsg && (
                <div
                  className={`w-full p-2.5 rounded-xl text-xs font-black text-center border flex flex-col items-center gap-2 shadow-xs ${
                    voiceResultMsg.isMatch
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-400 ring-2 ring-emerald-300'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    {voiceResultMsg.isMatch ? (
                      <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : (
                      <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <span>{voiceResultMsg.text}</span>
                  </div>

                  {challengeAudioUrl && (
                    <div className="flex items-center justify-center gap-1 flex-wrap pt-1 border-t border-black/10 w-full">
                      {VOICE_EFFECTS.filter((v) => v.id !== 'normal').map((fx) => (
                        <button
                          key={fx.id}
                          type="button"
                          onClick={() => {
                            sounds.playPop();
                            setChallengeEffect(fx.id);
                            playbackHandleRef.current?.stop();
                            void playBlobWithVoiceEffect(challengeAudioUrl, fx.id).then((h) => {
                              playbackHandleRef.current = h;
                            });
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black border cursor-pointer whitespace-nowrap ${
                            challengeEffect === fx.id
                              ? fx.badgeClass
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {fx.emoji} {fx.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 2. GUIDED LETTER TRACING MODE */}
          {activeTab === 'trace' && (
            <div className="ui-8d-card-spring w-full rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center text-center gap-3.5">
              <div className="flex flex-wrap items-center justify-between w-full gap-2">
                <div className="flex items-center gap-1.5 bg-[#EFF4FC] p-1 rounded-[14px] border border-[#DCE6F7]">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setTraceCase('upper');
                      speakText(`Capital letter ${currentItem.letter}!`);
                    }}
                    className={`min-h-[38px] px-3.5 py-1 rounded-[11px] font-extrabold text-xs cursor-pointer transition-colors ${
                      traceCase === 'upper'
                        ? 'bg-emerald-500 text-white shadow-2xs'
                        : 'text-[#425573] hover:text-[#1A2B49]'
                    }`}
                  >
                    Capital ({currentItem.letter})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setTraceCase('lower');
                      speakText(`Small letter ${currentItem.lowercase}!`);
                    }}
                    className={`min-h-[38px] px-3.5 py-1 rounded-[11px] font-extrabold text-xs cursor-pointer transition-colors ${
                      traceCase === 'lower'
                        ? 'bg-emerald-500 text-white shadow-2xs'
                        : 'text-[#425573] hover:text-[#1A2B49]'
                    }`}
                  >
                    Small ({currentItem.lowercase})
                  </button>
                </div>

                <span className="text-xs font-black text-sky-800">
                  Phonics: {currentItem.phonics}
                </span>
              </div>

              <GuidedTracingPad
                glyph={traceCase === 'upper' ? currentItem.letter : currentItem.lowercase}
                accentColor={currentItem.themeColor || '#10B981'}
                promptHint={`Ungli ya mouse se ${traceCase === 'upper' ? currentItem.letter : currentItem.lowercase} ke dotted path par likho!`}
                praiseSpeech={`Wah! Bahut sundar ${currentItem.letter} banaya! ${currentItem.letter} says ${currentItem.phonics}, ${currentItem.letter} is for ${currentItem.objectName}!`}
                phonicsSpeech={`${currentItem.letter}! ${currentItem.letter} says ${currentItem.phonics}! ${currentItem.letter} is for ${currentItem.objectName}!`}
                rewardStars={3}
                onComplete={(stars) => {
                  onStarEarned(stars);
                  recordMissionProgress('abc', 1);
                }}
                onNextAction={currentIndex < abcData.length - 1 ? handleNext : undefined}
                nextButtonLabel={
                  currentIndex < abcData.length - 1
                    ? `Next (${abcData[currentIndex + 1]?.letter})`
                    : undefined
                }
              />
            </div>
          )}

          {/* 3. SPELL THE WORD MODE */}
          {activeTab === 'spell' && (
            <div className="ui-8d-card-spring w-full rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center text-center">
              <h3 className="font-['Fredoka','Nunito',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] mb-1">
                Spell the Word: <span className="text-emerald-600">{currentItem.objectName}</span>
              </h3>
              <p className="text-xs font-bold text-[#5C6F8C] mb-3.5">
                Sahi letters tap karke spelling complete karo!
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                {wordLetters.map((_l, i) => (
                  <div
                    key={i}
                    className={`w-11 h-12 rounded-[14px] border-2 flex items-center justify-center text-xl font-black ${
                      spelledLetters[i]
                        ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                        : 'bg-[#F4F8FF] border-dashed border-[#BFD4F2] text-[#8DA0BC]'
                    }`}
                  >
                    {spelledLetters[i] || '_'}
                  </div>
                ))}
              </div>

              {isSpellingWon ? (
                <div className="bg-amber-100 text-amber-900 px-4 py-2.5 rounded-[16px] font-black text-sm mb-2 flex items-center gap-2 animate-bounce">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Shabaash! You Spelled {currentItem.objectName}! ⭐</span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                  {[...wordLetters].sort().map((char, idx) => (
                    <motion.button
                      key={idx}
                      data-magic-fx="custom"
                      whileHover={{ y: -2, scale: 1.06 }}
                      whileTap={{ scale: 0.9 }}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={(e) => handleAddSpellingLetter(char, e)}
                      className="w-12 h-12 rounded-[14px] bg-gradient-to-b from-indigo-400 to-indigo-600 hover:from-indigo-500 hover:to-indigo-700 text-white font-black text-lg shadow-sm border-b-[3px] border-indigo-800 cursor-pointer"
                    >
                      {char}
                    </motion.button>
                  ))}
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      sounds.playTap();
                      setSpelledLetters([]);
                    }}
                    className="min-h-[48px] px-3.5 rounded-[14px] bg-[#EFF4FC] hover:bg-[#E1EAF9] text-[#425573] cursor-pointer flex items-center gap-1.5 text-xs font-extrabold border border-[#DCE6F7]"
                    title="Reset"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </motion.button>
                </div>
              )}
            </div>
          )}

          {/* 4. QUIZ MODE CHOICES */}
          {activeTab === 'quiz' && quizTarget && (
            <div className="ui-8d-card-spring w-full rounded-[26px] p-4 sm:p-5 border border-white/95 flex flex-col items-center text-center space-y-3.5">
              {quizFeedback && (
                <div
                  className={`w-full p-3 rounded-[16px] font-black text-xs sm:text-sm border animate-pop-in ${
                    quizFeedback.type === 'correct'
                      ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                      : 'bg-rose-100 text-rose-950 border-rose-300 animate-shake'
                  }`}
                >
                  {quizFeedback.message}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 w-full">
                {quizOptions.map((opt) => {
                  const isShaking = shakingOptionId === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      data-magic-fx="custom"
                      whileHover={{ y: -5, scale: 1.05, rotate: 1.5 }}
                      whileTap={{ scale: 0.88, rotate: -2 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 15, mass: 0.65 }}
                      onClick={(e) => handleQuizAnswer(opt, e)}
                      className={`group p-4 rounded-[20px] bg-gradient-to-br ${opt.bgGradient} text-white font-black shadow-md border-b-4 border-black/20 flex items-center justify-between cursor-pointer ${
                        isShaking ? 'animate-shake ring-4 ring-rose-400' : ''
                      }`}
                    >
                      <div className="flex flex-col items-start text-left">
                        <span className="font-['Fredoka','Nunito',sans-serif] text-3xl sm:text-4xl drop-shadow-xs font-bold">
                          {opt.letter} {opt.lowercase}
                        </span>
                        <span className="text-xs font-bold text-white/90 truncate mt-0.5">
                          {opt.objectName}
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-[14px] bg-white p-1 border border-white/80 shadow-xs flex items-center justify-center shrink-0 overflow-hidden">
                        <AbcIllustrationPreview
                          item={opt}
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  sounds.playPop();
                  setupNewQuizQuestion();
                }}
                className="min-h-[36px] px-3 text-xs font-extrabold text-[#5C6F8C] hover:text-[#1A2B49] underline cursor-pointer"
              >
                Skip Question ➔
              </button>
            </div>
          )}

          {/* Prev / Replay / Next Controls */}
          <div className="ks-home-section-glass flex items-center justify-between gap-2.5 p-2.5 rounded-[22px]">
            <motion.button
              whileHover={currentIndex > 0 ? { scale: 1.03 } : undefined}
              whileTap={currentIndex > 0 ? { scale: 0.95 } : undefined}
              transition={BOUNCY_TAP_SPRING}
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`min-h-[44px] flex items-center gap-1.5 px-4 py-2 rounded-[15px] font-extrabold text-xs border-b-[3px] transition-colors ${
                currentIndex === 0
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                  : 'bg-white hover:bg-[#F3F8FF] text-[#1A2B49] border-[#CEDDF5] shadow-xs cursor-pointer'
              }`}
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Prev</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => speakCurrent(true)}
              className={`min-h-[44px] flex items-center gap-1.5 px-4 py-2 rounded-[15px] font-extrabold text-xs shadow-xs border-b-[3px] cursor-pointer transition-colors ${
                isSpeaking
                  ? 'bg-amber-400 text-amber-950 border-amber-600 ring-3 ring-amber-300/70'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
              }`}
            >
              <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce text-amber-950' : 'text-amber-800'}`} />
              <span>Replay Audio</span>
            </motion.button>

            <motion.button
              whileHover={currentIndex < abcData.length - 1 ? { scale: 1.03 } : undefined}
              whileTap={currentIndex < abcData.length - 1 ? { scale: 0.95 } : undefined}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleNext}
              disabled={currentIndex === abcData.length - 1}
              className={`min-h-[44px] flex items-center gap-1.5 px-4 py-2 rounded-[15px] font-extrabold text-xs border-b-[3px] transition-colors ${
                currentIndex === abcData.length - 1
                  ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed opacity-60'
                  : 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-emerald-700 shadow-xs cursor-pointer'
              }`}
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </motion.button>
          </div>

          {/* 26-Letter Selector Board + Auto-Play A–Z Tour */}
          <div className="ui-8d-card-spring p-4 sm:p-5 rounded-[26px] border border-white/95 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <div>
                <h3 className="font-['Fredoka','Nunito',sans-serif] text-base sm:text-lg font-bold text-[#1A2B49]">
                  Alphabet Board (A – Z)
                </h3>
                <span className="text-[11.5px] font-semibold text-[#5C6F8C]">
                  Green = Active · Gold = Learned
                </span>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  if (!isAutoPlaying) {
                    setActiveTab('learn');
                    setIsAutoPlaying(true);
                    speakText('Auto-play started! Chalo A se Z tak saath me seekhte hain!');
                  } else {
                    setIsAutoPlaying(false);
                  }
                }}
                className={`min-h-[42px] px-4 py-1.5 rounded-[15px] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap border-b-[3px] ${
                  isAutoPlaying
                    ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-700'
                    : 'bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-amber-950 border-amber-700'
                }`}
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Stop Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Auto-Play A–Z</span>
                  </>
                )}
              </motion.button>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
              {abcData.map((item, idx) => {
                const isLearned = learnedLetters.includes(item.letter);
                const isActive = currentIndex === idx;
                return (
                  <motion.button
                    key={item.letter}
                    whileHover={{ y: -4, scale: 1.12, rotate: -2 }}
                    whileTap={{ scale: 0.82, rotate: 4 }}
                    animate={{ scale: isActive ? 1.06 : 1 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 14, mass: 0.6 }}
                    onClick={() => handleLetterPick(idx)}
                    className={`relative min-h-[44px] rounded-[14px] font-black text-sm flex items-center justify-center transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500 text-white shadow-sm ring-2 ring-emerald-300 border-b-[3px] border-emerald-700'
                        : isLearned
                        ? 'bg-amber-100 text-amber-950 border border-amber-300 hover:bg-amber-200'
                        : 'bg-[#F4F8FF] hover:bg-[#E7F0FD] text-[#1A2B49] border border-[#DCE6F7]'
                    }`}
                  >
                    <span>{item.letter}</span>
                    {isLearned && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-amber-950 text-[9px] flex items-center justify-center font-black border border-white">
                        ✓
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Family-Safe Ad & Bonus Stars Bar */}
      <div className="max-w-6xl w-full mx-auto pt-1 pb-16 lg:pb-6 space-y-3">
        <div className="ks-home-section-glass rounded-[22px] p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <p className="text-xs sm:text-sm font-black text-[#1A2B49]">
              Earn +50 Bonus Stars
            </p>
            <p className="text-[11px] font-semibold text-[#5C6F8C]">
              Watch a short 5s family-safe kids clip
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              setIsRewardedAdOpen(true);
            }}
            className="min-h-[42px] px-4 py-1.5 rounded-[14px] bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs border-b-[3px] border-amber-600 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-amber-950" />
            <span>Watch Clip</span>
          </motion.button>
        </div>
        <AdMobBanner />
      </div>

      <SoundPreviewModal
        isOpen={isSoundPreviewOpen}
        items={abcSoundPreviewItems}
        initialIndex={currentIndex}
        onClose={() => setIsSoundPreviewOpen(false)}
        headerTitle="ABC Object Sound Preview"
      />
    </div>
  );
};
