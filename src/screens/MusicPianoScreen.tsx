import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Trophy, Volume2, ChevronLeft, ChevronRight, Circle, Square, Play, Drum, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { FloatingBackButton } from '../components/FloatingBackButton';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import musicBunnyLiveHero from '../assets/images/studio_music_bunny_live_1798357822301.jpg';

interface MusicPianoScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

interface PianoKey {
  note: string;
  solfege: string;
  sargam: string;
  freq: number;
  color: string;
  border: string;
  glow: string;
  textColor: string;
}

const PIANO_KEYS: PianoKey[] = [
  { note: 'C', solfege: 'Do', sargam: 'Sa', freq: 261.63, color: 'from-rose-400 via-rose-500 to-red-500', border: 'border-rose-700', glow: 'shadow-[0_0_24px_rgba(244,63,94,0.55)]', textColor: 'text-white' },
  { note: 'D', solfege: 'Re', sargam: 'Re', freq: 293.66, color: 'from-orange-400 via-orange-500 to-amber-500', border: 'border-orange-700', glow: 'shadow-[0_0_24px_rgba(249,115,22,0.55)]', textColor: 'text-white' },
  { note: 'E', solfege: 'Mi', sargam: 'Ga', freq: 329.63, color: 'from-yellow-300 via-amber-300 to-amber-400', border: 'border-amber-600', glow: 'shadow-[0_0_24px_rgba(251,191,36,0.65)]', textColor: 'text-amber-950' },
  { note: 'F', solfege: 'Fa', sargam: 'Ma', freq: 349.23, color: 'from-emerald-400 via-emerald-500 to-green-500', border: 'border-emerald-700', glow: 'shadow-[0_0_24px_rgba(16,185,129,0.55)]', textColor: 'text-white' },
  { note: 'G', solfege: 'Sol', sargam: 'Pa', freq: 392.0, color: 'from-sky-400 via-sky-500 to-cyan-500', border: 'border-sky-700', glow: 'shadow-[0_0_24px_rgba(14,165,233,0.55)]', textColor: 'text-white' },
  { note: 'A', solfege: 'La', sargam: 'Dha', freq: 440.0, color: 'from-indigo-400 via-indigo-500 to-blue-600', border: 'border-indigo-800', glow: 'shadow-[0_0_24px_rgba(99,102,241,0.55)]', textColor: 'text-white' },
  { note: 'B', solfege: 'Ti', sargam: 'Ni', freq: 493.88, color: 'from-purple-400 via-purple-500 to-violet-600', border: 'border-purple-800', glow: 'shadow-[0_0_24px_rgba(168,85,247,0.55)]', textColor: 'text-white' },
  { note: 'C5', solfege: 'Do!', sargam: 'Sa!', freq: 523.25, color: 'from-pink-400 via-fuchsia-500 to-fuchsia-600', border: 'border-pink-700', glow: 'shadow-[0_0_24px_rgba(217,70,239,0.55)]', textColor: 'text-white' },
];

interface PlayAlongSong {
  id: string;
  title: string;
  emoji: string;
  notes: string[];
}

const SONGS: PlayAlongSong[] = [
  { id: 'twinkle', title: 'Twinkle Star', emoji: '⭐', notes: ['C', 'C', 'G', 'G', 'A', 'A', 'G', 'F', 'F', 'E', 'E', 'D', 'D', 'C'] },
  { id: 'lamb', title: 'Little Lamb', emoji: '🐑', notes: ['E', 'D', 'C', 'D', 'E', 'E', 'E', 'D', 'D', 'D', 'E', 'G', 'G'] },
  { id: 'birthday', title: 'Happy Song', emoji: '🎉', notes: ['C', 'C', 'D', 'C', 'F', 'E', 'C', 'C', 'D', 'C', 'G', 'F'] },
  { id: 'rainbow', title: 'Rainbow Scale', emoji: '🌈', notes: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C5'] },
];

const ANIMALS: {
  id: 'lion' | 'dog' | 'cat' | 'duck' | 'frog' | 'elephant';
  name: string;
  emoji: string;
  soundWord: string;
  bg: string;
}[] = [
  { id: 'lion', name: 'Leo Lion', emoji: '🦁', soundWord: 'Roar!', bg: 'from-amber-100/90 to-orange-100/80 border-amber-200/90 text-amber-950' },
  { id: 'dog', name: 'Biscuit Pup', emoji: '🐶', soundWord: 'Woof!', bg: 'from-sky-100/90 to-blue-100/80 border-sky-200/90 text-sky-950' },
  { id: 'cat', name: 'Mimi Cat', emoji: '🐱', soundWord: 'Meow!', bg: 'from-pink-100/90 to-rose-100/80 border-pink-200/90 text-pink-950' },
  { id: 'duck', name: 'Sunny Duck', emoji: '🦆', soundWord: 'Quack!', bg: 'from-yellow-100/90 to-amber-100/80 border-yellow-200/90 text-yellow-950' },
  { id: 'frog', name: 'Hoppy Frog', emoji: '🐸', soundWord: 'Ribbit!', bg: 'from-emerald-100/90 to-green-100/80 border-emerald-200/90 text-emerald-950' },
  { id: 'elephant', name: 'Ellie Dumbo', emoji: '🐘', soundWord: 'Pawoo!', bg: 'from-purple-100/90 to-indigo-100/80 border-purple-200/90 text-purple-950' },
];

export const MusicPianoScreen: React.FC<MusicPianoScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [instrument, setInstrument] = useState<'triangle' | 'sine' | 'square'>('triangle');
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [notesPlayed, setNotesPlayed] = useState(0);
  const [selectedSong, setSelectedSong] = useState<PlayAlongSong | null>(SONGS[0]);
  const [songStep, setSongStep] = useState(0);
  const [activeAnimal, setActiveAnimal] = useState<string | null>(null);
  const [songBanner, setSongBanner] = useState<string | null>(null);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedMelody, setRecordedMelody] = useState<{ note: string; delay: number }[]>([]);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const recordStartRef = useRef<number>(0);
  const [activeBeat, setActiveBeat] = useState<'off' | 'march' | 'clap' | 'lullaby'>('off');
  const beatStepRef = useRef<number>(0);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeBeat === 'off') return;
    beatStepRef.current = 0;
    const tempoMs = activeBeat === 'march' ? 380 : activeBeat === 'clap' ? 320 : 620;
    const timer = window.setInterval(() => {
      const step = beatStepRef.current % 4;
      beatStepRef.current += 1;
      if (activeBeat === 'march') {
        sounds.playMusicalNote(step % 2 === 0 ? 110 : 165, 'triangle');
      } else if (activeBeat === 'clap') {
        if (step === 0 || step === 2) sounds.playTap();
        else sounds.playPop();
      } else {
        const notes = [261.63, 329.63, 392.0, 329.63];
        sounds.playMusicalNote(notes[step], 'sine');
      }
    }, tempoMs);
    return () => window.clearInterval(timer);
  }, [activeBeat]);

  const handleToggleRecord = () => {
    if (isRecording) {
      setIsRecording(false);
      sounds.playChime();
      if (recordedMelody.length >= 4) {
        onStarEarned(5);
        speakText('Waah! Tumhara naya gaana save ho gaya! Plus 5 stars!');
        setSongBanner(`Saved ${recordedMelody.length} notes! Tap Play My Song!`);
        window.setTimeout(() => setSongBanner(null), 2600);
      }
    } else {
      sounds.playPop();
      setRecordedMelody([]);
      recordStartRef.current = Date.now();
      setIsRecording(true);
      speakText('Recording shuru! Ab piano bajao!');
    }
  };

  const handlePlayMyRecording = () => {
    if (!recordedMelody.length || isPlayingRecording) return;
    setIsPlayingRecording(true);
    setIsRecording(false);
    speakText('Sunno tumhara banaya hua music!');
    recordedMelody.forEach((evt, idx) => {
      window.setTimeout(() => {
        const keyObj = PIANO_KEYS.find((k) => k.note === evt.note);
        if (keyObj) {
          sounds.playMusicalNote(keyObj.freq, instrument);
          setActiveKey(keyObj.note);
        }
        if (idx === recordedMelody.length - 1) {
          window.setTimeout(() => {
            setActiveKey(null);
            setIsPlayingRecording(false);
          }, 320);
        }
      }, evt.delay);
    });
  };

  const handlePlaySongDemo = () => {
    if (!selectedSong || isDemoPlaying) return;
    setIsDemoPlaying(true);
    speakText(`Listen to ${selectedSong.title}!`);
    selectedSong.notes.forEach((noteName, idx) => {
      window.setTimeout(() => {
        const keyObj = PIANO_KEYS.find((k) => k.note === noteName);
        if (keyObj) {
          sounds.playMusicalNote(keyObj.freq, instrument);
          setActiveKey(keyObj.note);
        }
        if (idx === selectedSong.notes.length - 1) {
          window.setTimeout(() => {
            setActiveKey(null);
            setIsDemoPlaying(false);
          }, 360);
        }
      }, idx * 380);
    });
  };

  const handlePressKey = (key: PianoKey) => {
    sounds.playMusicalNote(key.freq, instrument);
    setActiveKey(key.note);
    setTimeout(() => setActiveKey((cur) => (cur === key.note ? null : cur)), 200);

    const nextCount = notesPlayed + 1;
    setNotesPlayed(nextCount);
    recordMissionProgress('play_music', 1);

    if (isRecording) {
      const delay = Math.max(0, Date.now() - recordStartRef.current);
      setRecordedMelody((prev) => [...prev.slice(-31), { note: key.note, delay }]);
    }

    if (nextCount > 0 && nextCount % 8 === 0) {
      onStarEarned(5);
      if (stageRef.current) {
        triggerStarFlight({ amount: 5, sourceElement: stageRef.current, label: 'Music Star!' });
      }
    }

    if (selectedSong) {
      const targetNote = selectedSong.notes[songStep];
      if (key.note === targetNote) {
        const nextStep = songStep + 1;
        if (nextStep >= selectedSong.notes.length) {
          sounds.playMissionCompleteCheer();
          confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
          markActivityCompleted(`music_${selectedSong.id}`, 'music', selectedSong.title);
          onStarEarned(10);
          if (stageRef.current) {
            triggerStarFlight({ amount: 10, sourceElement: stageRef.current, label: `${selectedSong.title}!` });
          }
          setSongBanner(`Bravo! You played ${selectedSong.title}! +10 Stars!`);
          speakText(`Wonderful! You played ${selectedSong.title}!`);
          setSongStep(0);
          setTimeout(() => setSongBanner(null), 3000);
        } else {
          setSongStep(nextStep);
        }
      }
    }
  };

  const handleSparkleChord = () => {
    const chord = ['C', 'E', 'G', 'C5'];
    chord.forEach((noteName, idx) => {
      window.setTimeout(() => {
        const keyObj = PIANO_KEYS.find((k) => k.note === noteName);
        if (keyObj) {
          sounds.playMusicalNote(keyObj.freq, instrument);
          setActiveKey(keyObj.note);
        }
        if (idx === chord.length - 1) {
          window.setTimeout(() => setActiveKey(null), 320);
        }
      }, idx * 120);
    });
    confetti({ particleCount: 38, spread: 68, origin: { y: 0.64 } });
    onStarEarned(2);
    setNotesPlayed((n) => n + 4);
    if (stageRef.current) {
      triggerStarFlight({ amount: 2, sourceElement: stageRef.current, label: 'Magic Chord!' });
    }
    setSongBanner('🌈 Wah! Rainbow Magic Chord! +2 ⭐');
    speakText('Wah! Kya pyara Rainbow Magic Chord bajaya!');
    window.setTimeout(() => setSongBanner(null), 2200);
  };

  const handleAnimalTap = (animal: (typeof ANIMALS)[number]) => {
    sounds.playAnimalSynth(animal.id);
    setActiveAnimal(animal.id);
    speakText(`${animal.name} bola ${animal.soundWord}`);
    recordMissionProgress('play_music', 1);
    setTimeout(() => setActiveAnimal((cur) => (cur === animal.id ? null : cur)), 450);
  };

  const nextTargetNote = selectedSong ? selectedSong.notes[songStep] : null;

  return (
    <div className="relative flex-1 w-full bg-gradient-to-br from-[#EDE5FF] via-[#E7F4FF] to-[#FFEAF6] text-[#263650] flex flex-col overflow-y-auto select-none">
      {/* Full-Screen Floating Back Button */}
      <FloatingBackButton
        onBack={onBack}
        label="Home"
        rightSlot={
          <div className="min-h-[44px] px-3.5 rounded-full bg-white border-2 border-purple-200 shadow-md flex items-center gap-1.5 text-xs font-black text-purple-900 tabular-nums">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{notesPlayed} Notes</span>
          </div>
        }
      />

      <div className="relative z-10 max-w-6xl w-full mx-auto px-3 sm:px-5 pt-16 sm:pt-20 pb-5 space-y-3">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={BOUNCY_CARD_SPRING}
        >
          <GameHeroBanner
            imageSrc={musicBunnyLiveHero}
            imageAlt="3D bunny DJ with mint headphones playing a glowing rainbow piano"
            kicker="LIVE 8D MUSIC STUDIO"
            title="Animal Piano Band"
            subtitle="Sa Re Ga Ma bajao, song record karo aur Magic Chord sunao!"
            voiceGuide="Animal Piano Band mein swagat hai! Rainbow keys dabao aur pyari dhun bajao!"
            borderClassName="border-purple-200"
            compact
            rightSlot={
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleSparkleChord}
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-amber-300 hover:bg-amber-200 text-amber-950 border-b-[3px] border-amber-500 shadow-md text-xs font-black whitespace-nowrap cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Magic Chord</span>
              </motion.button>
            }
          />
        </motion.div>

        {/* Song Selector + Sound Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...BOUNCY_CARD_SPRING, delay: 0.04 }}
          className="bg-white border-2 border-purple-100 shadow-sm rounded-[28px] p-3.5 space-y-2.5 shrink-0"
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-black text-purple-950 uppercase tracking-wide flex items-center gap-1.5">
              <Music className="w-4 h-4 text-purple-600" />
              <span>Play-Along Songs</span>
            </span>
            <div className="flex items-center gap-1 bg-purple-50 p-1 rounded-2xl border border-purple-200">
              {[
                { id: 'triangle', label: '🎹 Piano' },
                { id: 'sine', label: '🔔 Bell' },
                { id: 'square', label: '🎺 Synth' },
              ].map((inst) => (
                <motion.button
                  key={inst.id}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setInstrument(inst.id as 'triangle' | 'sine' | 'square');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                    instrument === inst.id
                      ? 'bg-gradient-to-b from-purple-500 to-indigo-600 text-white shadow-sm'
                      : 'text-purple-900 hover:bg-purple-100/70'
                  }`}
                >
                  {inst.label}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {SONGS.map((song) => {
              const active = selectedSong?.id === song.id;
              return (
                <motion.button
                  key={song.id}
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    setSelectedSong(song);
                    setSongStep(0);
                  }}
                  className={`min-h-[46px] px-2.5 py-1.5 rounded-2xl border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                    active
                      ? 'bg-gradient-to-b from-amber-300 to-amber-400 border-amber-500 text-amber-950 shadow-[0_4px_0_rgba(217,119,6,0.45)]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
                  }`}
                >
                  <span>{song.emoji}</span>
                  <span className="truncate">{song.title}</span>
                </motion.button>
              );
            })}
            <motion.button
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.92 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                setSelectedSong(null);
                setSongStep(0);
              }}
              className={`col-span-2 sm:col-span-1 min-h-[46px] px-2.5 py-1.5 rounded-2xl border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                selectedSong === null
                  ? 'bg-gradient-to-b from-emerald-400 to-teal-500 border-emerald-600 text-white shadow-[0_4px_0_rgba(5,150,105,0.45)]'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              <span>✨</span>
              <span>Free Jam</span>
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            {selectedSong && (
              <motion.div
                key={selectedSong.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={BOUNCY_TAP_SPRING}
                className="flex items-center justify-between bg-amber-50 px-3.5 py-2 rounded-2xl border border-amber-200 text-xs gap-2"
              >
                <span className="font-black text-amber-950">
                  {selectedSong.emoji} Next Note:{' '}
                  <span className="inline-block px-2 py-0.5 rounded-xl bg-white/90 border border-amber-300 text-purple-700 text-sm shadow-2xs">
                    {nextTargetNote}
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.92 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={handlePlaySongDemo}
                    disabled={isDemoPlaying}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 disabled:opacity-60 text-white font-black text-[11px] flex items-center gap-1 cursor-pointer shadow-sm"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isDemoPlaying ? 'Playing...' : 'Listen Demo'}</span>
                  </motion.button>
                  <span className="font-black text-amber-900 tabular-nums">
                    {songStep + 1} / {selectedSong.notes.length}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {songBanner && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -8 }}
              transition={BOUNCY_CARD_SPRING}
              className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 text-white rounded-2xl p-3 font-black text-center text-sm shadow-lg border-2 border-white/80 flex items-center justify-center gap-2"
            >
              <Trophy className="w-5 h-5" />
              <span>{songBanner}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rainbow Piano Keys Stage (8D Frosted Glass Console) */}
        <motion.div
          ref={stageRef}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...BOUNCY_CARD_SPRING, delay: 0.08 }}
          className="ks-home-section-glass rounded-[30px] p-3 sm:p-5 space-y-2 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/50 to-transparent" />
          <div className="relative z-10 grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-2.5">
            {PIANO_KEYS.map((key) => {
              const isTarget = nextTargetNote === key.note;
              const isPressed = activeKey === key.note;
              return (
                <motion.button
                  key={key.note}
                  type="button"
                  whileHover={{ y: -4, scale: 1.03 }}
                  whileTap={{ scale: 0.92, y: 4 }}
                  animate={isPressed ? { scale: 0.93, y: 5 } : { scale: 1, y: 0 }}
                  transition={BOUNCY_TAP_SPRING}
                  onPointerDown={() => handlePressKey(key)}
                  className={`relative h-36 sm:h-48 rounded-[26px] bg-gradient-to-b ${key.color} border-2 border-white/60 border-b-[6px] ${key.border} ${key.textColor} flex flex-col items-center justify-between py-3.5 px-1 cursor-pointer overflow-hidden ${
                    isTarget
                      ? `ring-4 ring-amber-300 ${key.glow}`
                      : 'shadow-[0_12px_22px_-12px_rgba(30,41,59,0.45)]'
                  }`}
                >
                  {/* Specular glass gloss overlay */}
                  <span className="pointer-events-none absolute inset-x-1 top-1 h-1/3 rounded-t-[20px] bg-gradient-to-b from-white/45 to-transparent" />
                  <span className="relative z-10 text-[11px] font-black opacity-95">
                    {isTarget ? '👇 TAP!' : '♪'}
                  </span>
                  <div className="relative z-10 text-center">
                    <div className="text-2xl sm:text-3xl font-black leading-none drop-shadow-xs">{key.note}</div>
                    <div className="text-[11px] font-black opacity-95 mt-1">{key.sargam}</div>
                    <div className="text-[9.5px] font-bold opacity-80">{key.solfege}</div>
                  </div>
                  <div className="relative z-10 w-7 h-1.5 rounded-full bg-white/65 shadow-inner" />
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Record My Melody & Drum Beat Studio (Frosted 8D Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 shrink-0">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...BOUNCY_CARD_SPRING, delay: 0.12 }}
            className="ks-home-section-glass rounded-[28px] p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-rose-950 uppercase tracking-wide flex items-center gap-1.5">
                <Circle className={`w-3.5 h-3.5 ${isRecording ? 'fill-rose-500 text-rose-500 animate-pulse' : 'text-rose-500'}`} />
                <span>Record My Melody</span>
              </span>
              <span className="text-[11px] font-black text-rose-700 tabular-nums">
                {recordedMelody.length} notes saved
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <motion.button
                type="button"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.93 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={handleToggleRecord}
                className={`min-h-[46px] px-3 py-1.5 rounded-2xl text-xs font-black border-b-4 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                  isRecording
                    ? 'bg-gradient-to-b from-rose-500 to-rose-600 text-white border-rose-800'
                    : 'bg-white/85 hover:bg-rose-50 text-rose-900 border-rose-300'
                }`}
              >
                {isRecording ? <Square className="w-3.5 h-3.5 fill-current" /> : <Circle className="w-3.5 h-3.5 fill-rose-500" />}
                <span>{isRecording ? 'Stop Recording' : 'Start Record'}</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.93 }}
                transition={BOUNCY_TAP_SPRING}
                disabled={recordedMelody.length === 0 || isPlayingRecording}
                onClick={handlePlayMyRecording}
                className="min-h-[46px] px-3 py-1.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-45 text-white text-xs font-black border-b-4 border-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isPlayingRecording ? 'Playing...' : 'Play My Song'}</span>
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...BOUNCY_CARD_SPRING, delay: 0.14 }}
            className="ks-home-section-glass rounded-[28px] p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                <Drum className="w-4 h-4 text-amber-600" />
                <span>Jam Rhythm Beat</span>
              </span>
              <span className="text-[11px] font-black text-amber-800">
                {activeBeat === 'off' ? 'Beat Off' : `${activeBeat.toUpperCase()} ON`}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'off', label: 'Off' },
                { id: 'march', label: '🥁 March' },
                { id: 'clap', label: '👏 Clap' },
                { id: 'lullaby', label: '🌙 Calm' },
              ].map((b) => (
                <motion.button
                  key={b.id}
                  type="button"
                  whileHover={{ y: -1, scale: 1.03 }}
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setActiveBeat(b.id as 'off' | 'march' | 'clap' | 'lullaby');
                  }}
                  className={`min-h-[46px] px-2 py-1.5 rounded-2xl text-[11px] font-black border-2 cursor-pointer transition-colors whitespace-nowrap shadow-xs ${
                    activeBeat === b.id
                      ? 'bg-gradient-to-b from-amber-300 to-amber-400 border-amber-600 text-amber-950'
                      : 'bg-white/75 border-white/95 text-slate-700 hover:bg-amber-50'
                  }`}
                >
                  {b.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Animal Sound Band (8D Spring Tiles) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...BOUNCY_CARD_SPRING, delay: 0.16 }}
          className="ks-home-section-glass rounded-[28px] p-3.5 space-y-2.5 shrink-0"
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              <span>Animal Orchestra Band</span>
            </span>
            <span className="text-[10px] font-black text-emerald-800">
              Tap animals to hear sounds!
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {ANIMALS.map((animal) => (
              <motion.button
                key={animal.id}
                type="button"
                whileHover={{ y: -3, scale: 1.04 }}
                whileTap={{ scale: 0.88, rotate: -2 }}
                animate={activeAnimal === animal.id ? { scale: 1.06, rotate: 2 } : { scale: 1, rotate: 0 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => handleAnimalTap(animal)}
                className={`min-h-[82px] p-2.5 rounded-2xl bg-gradient-to-br border-2 border-b-4 flex flex-col items-center justify-center text-center cursor-pointer shadow-sm ${
                  animal.bg
                } ${activeAnimal === animal.id ? 'ring-3 ring-amber-400' : ''}`}
              >
                <span className="text-3xl drop-shadow-xs">{animal.emoji}</span>
                <span className="text-[10.5px] font-black leading-tight mt-1">{animal.name}</span>
                <span className="text-[9.5px] font-bold opacity-80">{animal.soundWord}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Bottom Prev / Next Song Bar (Frosted 8D Dock) */}
        <div className="ks-home-section-glass rounded-[24px] p-2.5 flex items-center justify-between gap-2 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playTap();
              const currentIdx = selectedSong ? SONGS.findIndex((s) => s.id === selectedSong.id) : 0;
              const prevIdx = (currentIdx - 1 + SONGS.length) % SONGS.length;
              setSelectedSong(SONGS[prevIdx]);
              setSongStep(0);
            }}
            className="min-h-[46px] flex-1 px-3 py-2 rounded-2xl bg-white/85 hover:bg-indigo-50 text-indigo-950 text-xs font-black border-2 border-white border-b-indigo-200 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Prev Song</span>
          </motion.button>

          <span className="text-xs font-black text-indigo-950 px-2 truncate max-w-[140px]">
            {selectedSong ? `${selectedSong.emoji} ${selectedSong.title}` : '✨ Free Play'}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              const currentIdx = selectedSong ? SONGS.findIndex((s) => s.id === selectedSong.id) : -1;
              const nextIdx = (currentIdx + 1) % SONGS.length;
              setSelectedSong(SONGS[nextIdx]);
              setSongStep(0);
            }}
            className="min-h-[46px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-black border-b-3 border-indigo-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>Next Song</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </motion.button>
        </div>

        <AdMobBanner className="shrink-0" />
      </div>
    </div>
  );
};
