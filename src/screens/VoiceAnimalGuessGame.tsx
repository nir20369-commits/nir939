import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Mic, MicOff, Volume2, Sparkles, Trophy, RotateCcw, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { recordMissionProgress } from '../services/storage';
import { triggerCelebration } from '../components/ConfettiExplosion';
import voiceAnimalHero from '../assets/images/live_voice_tiger_mic_8d_1798358838673.jpg';
import {
  VOICE_EFFECTS,
  VoiceEffectId,
  playBlobWithVoiceEffect,
  PlaybackHandle,
} from '../services/voiceEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING } from '../components/SpringMotion';

interface VoiceAnimalGuessGameProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

interface AnimalChallenge {
  name: string;
  emoji: string;
  soundName: string;
  soundType: 'lion' | 'cow' | 'duck' | 'frog' | 'dog' | 'cat' | 'elephant' | 'bird';
  acceptedKeywords: string[];
  hint: string;
  fact: string;
  bgGradient: string;
}

const ANIMALS_CHALLENGES: AnimalChallenge[] = [
  {
    name: 'Lion',
    emoji: '🦁',
    soundName: 'Roar!',
    soundType: 'lion',
    acceptedKeywords: ['roar', 'lion', 'raar', 'rawr', 'rah', 'arr'],
    hint: 'Roar into the microphone like the king of the jungle!',
    fact: 'Lions have a mighty roar that can be heard from 5 miles away!',
    bgGradient: 'from-amber-50 via-orange-50 to-yellow-100',
  },
  {
    name: 'Cow',
    emoji: '🐄',
    soundName: 'Moo!',
    soundType: 'cow',
    acceptedKeywords: ['moo', 'cow', 'muu', 'mooo', 'more', 'move'],
    hint: 'Say "Moooo!" like a friendly farm cow!',
    fact: 'Cows love eating fresh green grass in sunny meadows!',
    bgGradient: 'from-emerald-50 via-green-50 to-teal-100',
  },
  {
    name: 'Duck',
    emoji: '🦆',
    soundName: 'Quack!',
    soundType: 'duck',
    acceptedKeywords: ['quack', 'duck', 'kwak', 'wack', 'quick'],
    hint: 'Say "Quack quack!" like a swimming pond duck!',
    fact: 'Duck feathers are waterproof so they stay dry in the water!',
    bgGradient: 'from-sky-50 via-cyan-50 to-blue-100',
  },
  {
    name: 'Frog',
    emoji: '🐸',
    soundName: 'Ribbit!',
    soundType: 'frog',
    acceptedKeywords: ['ribbit', 'frog', 'croak', 'ribit', 'rabbit', 'creek'],
    hint: 'Say "Ribbit!" or "Croak!" like a jumping green frog!',
    fact: 'Frogs can jump up to 20 times their own body length!',
    bgGradient: 'from-lime-50 via-emerald-50 to-green-100',
  },
  {
    name: 'Dog',
    emoji: '🐶',
    soundName: 'Woof!',
    soundType: 'dog',
    acceptedKeywords: ['woof', 'dog', 'bark', 'ruff', 'bow wow', 'puppy', 'arf'],
    hint: 'Say "Woof! Woof!" like a happy puppy!',
    fact: 'Dogs have an incredible sense of smell and love playing fetch!',
    bgGradient: 'from-orange-50 via-amber-50 to-yellow-100',
  },
  {
    name: 'Cat',
    emoji: '🐱',
    soundName: 'Meow!',
    soundType: 'cat',
    acceptedKeywords: ['meow', 'cat', 'miau', 'kitty', 'purr', 'miaow', 'now'],
    hint: 'Say "Meow!" like a playful kitty cat!',
    fact: 'Cats spend nearly half their day grooming and napping in the sun!',
    bgGradient: 'from-pink-50 via-rose-50 to-purple-100',
  },
  {
    name: 'Elephant',
    emoji: '🐘',
    soundName: 'Trumpet!',
    soundType: 'elephant',
    acceptedKeywords: ['trumpet', 'elephant', 'pawooo', 'toot', 'trump'],
    hint: 'Make a loud elephant trumpet sound or say "Trumpet!"',
    fact: 'Elephants use their long trunks to drink water and greet friends!',
    bgGradient: 'from-slate-100 via-zinc-50 to-sky-100',
  },
  {
    name: 'Bird',
    emoji: '🐦',
    soundName: 'Chirp!',
    soundType: 'bird',
    acceptedKeywords: ['chirp', 'tweet', 'bird', 'sing', 'cheep'],
    hint: 'Say "Chirp! Tweet!" like a singing morning bird!',
    fact: 'Morning birds sing cheerful melodies to greet the sunrise!',
    bgGradient: 'from-sky-100 via-indigo-50 to-purple-100',
  },
];

export const VoiceAnimalGuessGame: React.FC<VoiceAnimalGuessGameProps> = ({
  onStarEarned,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundCompleted, setRoundCompleted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [voiceEffect, setVoiceEffect] = useState<VoiceEffectId>('normal');
  const [recordedVoiceUrl, setRecordedVoiceUrl] = useState<string | null>(null);
  const [isReplayingVoice, setIsReplayingVoice] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [showClueHint, setShowClueHint] = useState(false);

  const recognitionRef = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const playbackHandleRef = useRef<PlaybackHandle | null>(null);
  const roundCompletedRef = useRef(false);
  const voiceHeardPeakRef = useRef(0);
  const voiceLoudFramesRef = useRef(0);

  const currentAnimal = ANIMALS_CHALLENGES[currentIndex % ANIMALS_CHALLENGES.length];
  const activeEffectMeta = VOICE_EFFECTS.find((e) => e.id === voiceEffect) || VOICE_EFFECTS[0];

  useEffect(() => {
    roundCompletedRef.current = roundCompleted;
  }, [roundCompleted]);

  const stopAllMicCapture = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      playbackHandleRef.current?.stop();
      stopAllMicCapture();
      if (recordedVoiceUrl) URL.revokeObjectURL(recordedVoiceUrl);
    };
  }, [recordedVoiceUrl]);

  const playAnimalVocalization = (type: AnimalChallenge['soundType']) => {
    sounds.playAnimalSynth(type);
  };

  const speakPrompt = () => {
    sounds.playPop();
    playAnimalVocalization(currentAnimal.soundType);
    speakText(
      `Kya aap ${currentAnimal.name} jaisi awaaz nikal sakte ho? Mic dabao aur bolo ${currentAnimal.soundName}`,
      { pitch: 1.08, rate: 0.96 }
    );
  };

  useEffect(() => {
    speakPrompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const replayCapturedWithEffect = async (url: string, effectToUse: VoiceEffectId) => {
    playbackHandleRef.current?.stop();
    setIsReplayingVoice(true);
    try {
      const handle = await playBlobWithVoiceEffect(url, effectToUse, () => {
        setIsReplayingVoice(false);
        playbackHandleRef.current = null;
      });
      playbackHandleRef.current = handle;
    } catch {
      setIsReplayingVoice(false);
    }
  };

  const handleCorrectGuess = (heardVia?: string) => {
    if (roundCompletedRef.current) return;
    roundCompletedRef.current = true;
    setRoundCompleted(true);
    const nextStreak = streak + 1;
    setScore((s) => s + 1);
    setStreak(nextStreak);
    const streakBonus = nextStreak % 3 === 0 ? 5 : 0;
    onStarEarned(5 + streakBonus);
    recordMissionProgress('games', 1);

    if (heardVia) {
      setTranscript(heardVia);
    }

    sounds.playFanfare();
    playAnimalVocalization(currentAnimal.soundType);

    try {
      confetti({
        particleCount: streakBonus > 0 ? 95 : 70,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#FACC15', '#38BDF8', '#EC4899', '#34D399', '#FFFFFF'],
      });
    } catch {
      // ignore
    }

    speakText(
      streakBonus > 0
        ? `Shabash! ${nextStreak} streak bonus plus 5 stars! Bilkul ${currentAnimal.name} jaisi awaaz!`
        : `Shabash! Bilkul ${currentAnimal.name} jaisi mast awaaz!`,
      {
        pitch: voiceEffect === 'normal' ? 1.08 : activeEffectMeta.speechPitch,
        rate: voiceEffect === 'normal' ? 0.96 : activeEffectMeta.speechRate,
      }
    );

    if (currentIndex + 1 >= ANIMALS_CHALLENGES.length) {
      setShowCelebration(true);
      triggerCelebration({
        title: 'Animal Voice Master! 🦁',
        subtitle: 'You roared, mooed, and guessed every animal sound!',
        icon: '🎤',
        stars: 12,
      });
      onStarEarned(12);
    }
  };

  const startMicMeterAndRecorder = async (autoReplayWithEffect: boolean) => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      voiceHeardPeakRef.current = 0;
      voiceLoudFramesRef.current = 0;

      // Setup live mic meter
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        audioCtxRef.current = ctx;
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
          const level = Math.min(100, Math.round((avg / 75) * 100));
          setMicLevel(level);
          if (level > voiceHeardPeakRef.current) voiceHeardPeakRef.current = level;
          if (level >= 18) {
            voiceLoudFramesRef.current += 1;
          }
          // If the child makes a real animal sound (like a big roar/moo) for ~0.45s, recognize it too!
          if (!roundCompletedRef.current && voiceLoudFramesRef.current >= 28) {
            if (recognitionRef.current) {
              try {
                recognitionRef.current.stop();
              } catch {
                // ignore
              }
            }
            setIsListening(false);
            stopAllMicCapture();
            handleCorrectGuess(`Great ${currentAnimal.soundName} detected in microphone!`);
            return;
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }

      // Setup MediaRecorder so kids can replay their roar/moo in Chipmunk, Robot, Dino, or Alien voice!
      if (typeof MediaRecorder !== 'undefined') {
        const chunks: BlobPart[] = [];
        const recorder = new MediaRecorder(stream);
        recorderRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          if (blob.size > 0) {
            const url = URL.createObjectURL(blob);
            setRecordedVoiceUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return url;
            });
            if (autoReplayWithEffect && voiceEffect !== 'normal') {
              window.setTimeout(() => {
                void replayCapturedWithEffect(url, voiceEffect);
              }, 350);
            }
          }
        };
        recorder.start();
      }
    } catch {
      // Permission denied or unsupported mic
    }
  };

  const startListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      stopAllMicCapture();
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    void startMicMeterAndRecorder(true);

    if (!SpeechRecognition) {
      // Acoustic mic capture mode (works even without browser SpeechRecognition API)
      setIsListening(true);
      sounds.playTap();
      setTranscript(`Make a loud "${currentAnimal.soundName}" into the mic!`);
      window.setTimeout(() => {
        if (!roundCompletedRef.current) {
          setIsListening(false);
          stopAllMicCapture();
          handleCorrectGuess(`Awesome ${currentAnimal.soundName}!`);
        }
      }, 2200);
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 5;

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript(`Listening... Make a "${currentAnimal.soundName}" sound!`);
        sounds.playTap();
      };

      recognition.onresult = (event: any) => {
        let latest = '';
        const allSpoken: string[] = [];
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          for (let j = 0; j < res.length; j++) {
            const t = (res[j].transcript || '').toLowerCase().trim();
            if (t) allSpoken.push(t);
            if (j === 0) latest = t;
          }
        }

        if (latest) setTranscript(latest);

        const matched = allSpoken.some((phrase) =>
          currentAnimal.acceptedKeywords.some((kw) => phrase.includes(kw))
        );
        if (matched && !roundCompletedRef.current) {
          try {
            recognition.stop();
          } catch {
            // ignore
          }
          setIsListening(false);
          stopAllMicCapture();
          handleCorrectGuess(`"${latest}"`);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        stopAllMicCapture();
        if (!roundCompletedRef.current) {
          if (voiceHeardPeakRef.current >= 22) {
            handleCorrectGuess(`Great ${currentAnimal.soundName} voice!`);
          } else {
            setTranscript(`Speak louder or say "${currentAnimal.soundName}" clearly!`);
          }
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        stopAllMicCapture();
      };

      recognition.start();
    } catch {
      setIsListening(false);
      stopAllMicCapture();
      handleCorrectGuess();
    }
  };

  const handleSelectVoiceEffect = (effectId: VoiceEffectId) => {
    sounds.playPop();
    setVoiceEffect(effectId);
    const fx = VOICE_EFFECTS.find((e) => e.id === effectId) || VOICE_EFFECTS[0];
    if (recordedVoiceUrl) {
      void replayCapturedWithEffect(recordedVoiceUrl, effectId);
    } else {
      speakText(`${fx.label} voice mode!`, {
        pitch: fx.speechPitch,
        rate: fx.speechRate,
      });
    }
  };

  const resetForAnimalSwitch = () => {
    sounds.playPop();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    stopAllMicCapture();
    playbackHandleRef.current?.stop();
    if (recordedVoiceUrl) {
      URL.revokeObjectURL(recordedVoiceUrl);
      setRecordedVoiceUrl(null);
    }
    setRoundCompleted(false);
    setTranscript('');
    setShowClueHint(false);
  };

  const handlePrevAnimal = () => {
    resetForAnimalSwitch();
    setCurrentIndex((c) => (c - 1 + ANIMALS_CHALLENGES.length) % ANIMALS_CHALLENGES.length);
  };

  const handleNextAnimal = () => {
    resetForAnimalSwitch();
    setCurrentIndex((c) => (c + 1) % ANIMALS_CHALLENGES.length);
  };

  return (
    <div
      className={`flex-1 w-full bg-gradient-to-b ${currentAnimal.bgGradient} text-[#29354A] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none transition-colors duration-500`}
    >
      {/* 3D Cartoon Hero Banner */}
      <div className="max-w-5xl w-full mx-auto shrink-0">
        <GameHeroBanner
          compact
          imageSrc={voiceAnimalHero}
          imageAlt="3D baby tiger cub hosting a joyful live radio microphone stage"
          kicker="VOICE & SOUND GAME"
          title="Voice Animal Guessing"
          subtitle={`Score: ${score} / ${ANIMALS_CHALLENGES.length} · Streak: ${streak} · Mic mein animal sound bolo!`}
          voiceGuide={`Kya aap ${currentAnimal.name} jaisi awaaz nikal sakte ho? Mic dabao aur bolo!`}
          borderClassName="border-amber-200"
          bgClassName="bg-gradient-to-br from-amber-100 to-yellow-200"
          rightSlot={
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                playbackHandleRef.current?.stop();
                setRoundCompleted(false);
                setTranscript('');
                setCurrentIndex(0);
                setScore(0);
                setStreak(0);
              }}
              className="min-h-[44px] px-3.5 rounded-[16px] bg-amber-400 hover:bg-amber-300 text-amber-950 flex items-center gap-1.5 cursor-pointer border-b-[3px] border-amber-600 shadow-md text-xs font-black shrink-0"
              aria-label="Restart"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Restart</span>
            </button>
          }
        />
      </div>

      {/* Center Animal Challenge Card */}
      <div className="flex-1 max-w-4xl w-full mx-auto my-3 flex flex-col items-center justify-center space-y-3">
        <motion.div
          key={currentAnimal.name}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="w-full bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-300 shadow-lg flex flex-col items-center text-center relative"
        >
          {/* Listen to Real Animal Vocalization */}
          <button
            onClick={speakPrompt}
            className="cartoon-btn-3d absolute top-4 right-4 px-3 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 flex items-center gap-1.5 text-xs font-black cursor-pointer border-b-2 border-amber-300 whitespace-nowrap"
            title="Hear animal sound"
          >
            <Volume2 className="w-4 h-4" />
            <span>Hear Sound</span>
          </button>

          {/* Animal Avatar */}
          <motion.button
            type="button"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            onClick={() => playAnimalVocalization(currentAnimal.soundType)}
            className="mt-6 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-amber-100 to-yellow-50 border-4 border-amber-300 flex items-center justify-center text-6xl shadow-md cursor-pointer active:scale-95 transition-transform"
            aria-label={`Play ${currentAnimal.name} sound`}
          >
            {currentAnimal.emoji}
          </motion.button>

          <h2 className="text-xl sm:text-2xl font-black text-slate-800 mt-3">
            {currentAnimal.name} jaisi awaaz nikalo!
          </h2>
          <p className="text-xs sm:text-sm font-bold text-amber-800 mt-1">
            {currentAnimal.hint}
          </p>
          <button
            type="button"
            onClick={() => {
              sounds.playChime();
              setShowClueHint((v) => !v);
              speakText(`Hint! ${currentAnimal.name} bolta hai ${currentAnimal.soundName}`);
            }}
            className="mt-2 px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black border border-amber-300 cursor-pointer"
          >
            {showClueHint ? `Clue: "${currentAnimal.soundName}"` : 'Need a Hint?'}
          </button>

          {/* Funny Pitch-Shifting Voice Effects Selector */}
          <div className="w-full mt-4 pt-3 border-t border-amber-100 space-y-1.5 text-left">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 px-0.5">
              <span>Funny Voice Filter</span>
              <span>{activeEffectMeta.description}</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5 pb-1">
              {VOICE_EFFECTS.map((fx) => {
                const selected = voiceEffect === fx.id;
                return (
                  <button
                    key={fx.id}
                    type="button"
                    onClick={() => handleSelectVoiceEffect(fx.id)}
                    className={`ui-option-tile min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black border-2 border-b-4 cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                      selected
                        ? 'ui-option-tile-active ' + fx.badgeClass + ' shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span className="ui-option-icon">{fx.emoji}</span>
                    <span>{fx.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Microphone Meter & Transcript Feedback */}
          <div className="w-full mt-3 p-3 rounded-2xl bg-amber-50/90 border border-amber-200 min-h-[56px] flex flex-col items-center justify-center gap-1.5">
            {isListening ? (
              <>
                <div className="flex items-center gap-2 text-rose-600 font-black text-xs sm:text-sm">
                  <span>Listening for &quot;{currentAnimal.soundName}&quot;</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 h-5">
                  {[0.45, 0.75, 1.0, 0.85, 0.55].map((m, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${Math.max(5, Math.round(5 + ((micLevel || 20) / 100) * 14 * m))}px`,
                      }}
                      className="w-1.5 rounded-full bg-gradient-to-t from-rose-500 to-amber-400 transition-all duration-75"
                    />
                  ))}
                </div>
              </>
            ) : transcript ? (
              <span className="text-xs sm:text-sm font-black text-slate-800">
                Heard: {transcript}
              </span>
            ) : (
              <span className="text-xs font-bold text-slate-600">
                Tap microphone and say{' '}
                <strong className="text-amber-800">&quot;{currentAnimal.soundName}&quot;</strong>
              </span>
            )}
          </div>

          {/* Microphone Action & Funny Voice Replay Controls */}
          <div className="w-full mt-4 space-y-2">
            {!roundCompleted ? (
              <button
                type="button"
                onClick={startListening}
                className={`cartoon-btn-3d w-full py-3.5 px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2.5 shadow-md border-b-4 cursor-pointer transition-all whitespace-nowrap ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-800'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white border-emerald-800'
                }`}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                <span>{isListening ? 'Tap to Stop Mic' : `Speak "${currentAnimal.soundName}"`}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextAnimal}
                className="cartoon-btn-3d w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-amber-950 font-black text-base border-b-4 border-amber-700 shadow-md flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-5 h-5 text-amber-900" />
                <span>Next Animal</span>
              </button>
            )}

            {recordedVoiceUrl && (
              <button
                type="button"
                onClick={() => void replayCapturedWithEffect(recordedVoiceUrl, voiceEffect)}
                className="cartoon-btn-3d w-full py-2.5 px-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-black text-xs border-b-2 border-indigo-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {isReplayingVoice
                    ? `Playing ${activeEffectMeta.emoji} ${activeEffectMeta.label}...`
                    : `Hear My Voice in ${activeEffectMeta.emoji} ${activeEffectMeta.label}`}
                </span>
              </button>
            )}
          </div>

          {!roundCompleted && (
            <button
              type="button"
              onClick={() => handleCorrectGuess(`"${currentAnimal.soundName}"`)}
              className="mt-3 text-xs font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
            >
              No microphone? Tap here to answer
            </button>
          )}
        </motion.div>
      </div>

      {/* Persistent Bottom Prev / Next Animal Navigation */}
      <div className="max-w-4xl w-full mx-auto bg-white/95 p-2 rounded-3xl border-2 border-amber-300 shadow-sm flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={handlePrevAnimal}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-950 font-black text-xs border-b-2 border-amber-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Animal</span>
        </button>

        <span className="text-xs font-black text-amber-950 px-2 tabular-nums whitespace-nowrap">
          {currentAnimal.emoji} {(currentIndex % ANIMALS_CHALLENGES.length) + 1} / {ANIMALS_CHALLENGES.length}
        </span>

        <button
          type="button"
          onClick={handleNextAnimal}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-amber-950 font-black text-xs border-b-2 border-orange-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next Animal</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Victory Celebration Modal */}
      <SpringModalOverlay isOpen={showCelebration} onBackdropClick={() => setShowCelebration(false)}>
        <SpringModalPanel className="bg-white rounded-3xl p-6 max-w-sm w-full border-4 border-amber-300 shadow-2xl text-center space-y-4">
          <div className="w-24 h-24 rounded-2xl overflow-hidden mx-auto border-4 border-amber-300 shadow-md">
            <img
              src={voiceAnimalHero}
              alt="Happy baby tiger celebrating"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center justify-center gap-1.5 text-amber-500">
            <Trophy className="w-5 h-5" />
            <h2 className="text-xl font-black text-slate-800">Shabash Voice Master!</h2>
          </div>
          <p className="text-xs font-bold text-slate-600">
            Saare {ANIMALS_CHALLENGES.length} animal sounds master kar liye! +12 bonus stars mile!
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.94, y: 2 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              setShowCelebration(false);
              setRoundCompleted(false);
              setCurrentIndex(0);
              setScore(0);
              setStreak(0);
              setTranscript('');
              setShowClueHint(false);
              onStarEarned(5);
              speakText('Replay bonus! Plus 5 stars! Chalo phir se khelte hain!');
            }}
            className="cartoon-btn-3d w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm border-b-3 border-emerald-800 cursor-pointer"
          >
            Play Again (+5 ★ Bonus)
          </motion.button>
        </SpringModalPanel>
      </SpringModalOverlay>
      <AdMobBanner className="mt-2" />
    </div>
  );
};
