import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import {
  Mic,
  Square,
  Play,
  Save,
  Trash2,
  Sparkles,
  BookOpen,
  Plus,
  ChevronLeft,
  ChevronRight,
  Volume2,
  Wand2,
} from 'lucide-react';
import { sounds, speakText, stopSpeaking } from '../services/soundEffects';
import {
  VOICE_EFFECTS,
  VoiceEffectId,
  playBlobWithVoiceEffect,
  PlaybackHandle,
} from '../services/voiceEffects';
import { recordMissionProgress } from '../services/storage';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { SoundWaveVisualizer } from '../components/SoundWaveVisualizer';
import { BOUNCY_MODAL_SPRING } from '../components/SpringMotion';

import ui8dStoryMaker from '../assets/images/ui_8d_story_maker_1797501859360.jpg';
import ui8dStoriesMagic from '../assets/images/ui_8d_stories_magic_1797424019757.jpg';
import storyCleverFoxImg from '../assets/images/story_clever_fox_grapes_1797501853513.jpg';
import storyKindElephantImg from '../assets/images/story_kind_elephant_appu_1797501856275.jpg';
import rocketRainbowStarsImg from '../assets/images/story_rocket_rainbow_stars_1797426226181.jpg';
import poemHappyFishImg from '../assets/images/poem_happy_fish_queen_1797501854318.jpg';
import ui8dSplashHero from '../assets/images/ui_8d_splash_hero_1797424018653.jpg';

interface KidStoryMakerScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

interface StorySceneBackground {
  id: string;
  label: string;
  emoji: string;
  imgSrc: string;
  gradient: string;
}

interface StoryHeroCharacter {
  id: string;
  name: string;
  emoji: string;
  roleVoice: 'child' | 'lion' | 'fox' | 'elephant' | 'mouse' | 'crow';
}

interface CustomStoryPage {
  id: string;
  backgroundId: string;
  heroId: string;
  friendId: string;
  caption: string;
  audioDataUrl?: string;
  effectId: VoiceEffectId;
  durationSec: number;
}

interface SavedCustomBook {
  id: string;
  title: string;
  pages: CustomStoryPage[];
  createdAt: number;
}

const STORY_BACKGROUNDS: StorySceneBackground[] = [
  {
    id: 'castle',
    label: 'Magic Castle',
    emoji: '🏰',
    imgSrc: ui8dStoriesMagic,
    gradient: 'from-purple-200 via-pink-200 to-amber-100',
  },
  {
    id: 'vineyard',
    label: 'Sunny Garden',
    emoji: '🍇',
    imgSrc: storyCleverFoxImg,
    gradient: 'from-emerald-200 via-lime-100 to-purple-100',
  },
  {
    id: 'village',
    label: 'Rainbow Village',
    emoji: '🌈',
    imgSrc: storyKindElephantImg,
    gradient: 'from-sky-200 via-rose-100 to-amber-100',
  },
  {
    id: 'galaxy',
    label: 'Starry Space',
    emoji: '🚀',
    imgSrc: rocketRainbowStarsImg,
    gradient: 'from-indigo-800 via-purple-700 to-sky-700',
  },
  {
    id: 'ocean',
    label: 'Coral Ocean',
    emoji: '🐠',
    imgSrc: poemHappyFishImg,
    gradient: 'from-cyan-300 via-sky-300 to-teal-200',
  },
  {
    id: 'jungle',
    label: 'Dino Jungle',
    emoji: '🦖',
    imgSrc: ui8dSplashHero,
    gradient: 'from-lime-200 via-emerald-200 to-amber-100',
  },
];

const STORY_CHARACTERS: StoryHeroCharacter[] = [
  { id: 'panda', name: 'Panda Bobo', emoji: '🐼', roleVoice: 'child' },
  { id: 'bunny', name: 'Hop Bunny', emoji: '🐰', roleVoice: 'mouse' },
  { id: 'fox', name: 'Clever Fox', emoji: '🦊', roleVoice: 'fox' },
  { id: 'appu', name: 'Baby Appu', emoji: '🐘', roleVoice: 'elephant' },
  { id: 'lion', name: 'Leo Lion', emoji: '🦁', roleVoice: 'lion' },
  { id: 'unicorn', name: 'Sparkle', emoji: '🦄', roleVoice: 'child' },
  { id: 'dino', name: 'Dino Rex', emoji: '🦖', roleVoice: 'lion' },
  { id: 'fairy', name: 'Star Fairy', emoji: '🧚', roleVoice: 'crow' },
  { id: 'astro', name: 'Space Kid', emoji: '🧑‍🚀', roleVoice: 'child' },
  { id: 'butterfly', name: 'Flutter', emoji: '🦋', roleVoice: 'mouse' },
];

const QUICK_STORY_STARTERS = [
  'Once upon a time, two best friends went on a rainbow adventure!',
  'Ek din jungle mein sabhi dost milkar naach-gaana kar rahe the!',
  'Look! A sparkling star fell softly into the garden!',
  'Together we shared yummy treats and smiled all day long!',
];

const STORY_MAKER_STORAGE_KEY = 'kids_custom_storybooks_v1';

function createDefaultPage(index: number): CustomStoryPage {
  const bg = STORY_BACKGROUNDS[index % STORY_BACKGROUNDS.length];
  const hero = STORY_CHARACTERS[index % STORY_CHARACTERS.length];
  const friend = STORY_CHARACTERS[(index + 1) % STORY_CHARACTERS.length];
  return {
    id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    backgroundId: bg.id,
    heroId: hero.id,
    friendId: friend.id,
    caption: QUICK_STORY_STARTERS[index % QUICK_STORY_STARTERS.length],
    effectId: 'normal',
    durationSec: 0,
  };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to convert recording'));
    reader.readAsDataURL(blob);
  });
}

export const KidStoryMakerScreen: React.FC<KidStoryMakerScreenProps> = ({
  onStarEarned,
}) => {
  const [bookTitle, setBookTitle] = useState('My Magical Rainbow Story');
  const [pages, setPages] = useState<CustomStoryPage[]>(() => [
    createDefaultPage(0),
    createDefaultPage(1),
  ]);
  const [activePageIdx, setActivePageIdx] = useState(0);

  const [bgFailedMap, setBgFailedMap] = useState<Record<string, boolean>>({});

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Full Storybook Theater playback mode
  const [isTheaterOpen, setIsTheaterOpen] = useState(false);
  const [theaterBook, setTheaterBook] = useState<SavedCustomBook | null>(null);
  const [theaterPageIdx, setTheaterPageIdx] = useState(0);
  const [isTheaterPlaying, setIsTheaterPlaying] = useState(false);

  const [savedBooks, setSavedBooks] = useState<SavedCustomBook[]>(() => {
    try {
      const raw = localStorage.getItem(STORY_MAKER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const playbackRef = useRef<PlaybackHandle | null>(null);
  const theaterRunRef = useRef(0);

  const currentPage = pages[activePageIdx] || pages[0];
  const currentBg =
    STORY_BACKGROUNDS.find((b) => b.id === currentPage.backgroundId) || STORY_BACKGROUNDS[0];
  const currentHero =
    STORY_CHARACTERS.find((c) => c.id === currentPage.heroId) || STORY_CHARACTERS[0];
  const currentFriend =
    STORY_CHARACTERS.find((c) => c.id === currentPage.friendId) || STORY_CHARACTERS[1];

  const stopMicResources = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state !== 'closed') {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setMicLevel(0);
  };

  useEffect(() => {
    return () => {
      theaterRunRef.current += 1;
      playbackRef.current?.stop();
      stopSpeaking();
      stopMicResources();
    };
  }, []);

  const updateCurrentPage = (patch: Partial<CustomStoryPage>) => {
    setPages((prev) =>
      prev.map((pg, idx) => (idx === activePageIdx ? { ...pg, ...patch } : pg))
    );
  };

  const persistBooks = (next: SavedCustomBook[]) => {
    setSavedBooks(next);
    try {
      localStorage.setItem(STORY_MAKER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      try {
        localStorage.setItem(STORY_MAKER_STORAGE_KEY, JSON.stringify(next.slice(0, 4)));
      } catch {
        // storage quota fallback
      }
    }
  };

  const startRecording = async () => {
    playbackRef.current?.stop();
    setIsPlayingPreview(false);
    stopSpeaking();
    setStatusMessage(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      sounds.playBoing();
      setStatusMessage(
        'Microphone is unavailable here—use "AI Read Aloud" or type your own story line!'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        ctxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i];
          setMicLevel(Math.min(1, sum / buf.length / 80));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      const startedAt = Date.now();
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        stopMicResources();
        setIsRecording(false);
        try {
          const dataUrl = await blobToDataUrl(blob);
          updateCurrentPage({ audioDataUrl: dataUrl, durationSec: elapsed });
          sounds.playCartoonChime();
          setStatusMessage(`Page ${activePageIdx + 1} voice recorded (${elapsed}s)!`);
        } catch {
          setStatusMessage('Could not save microphone clip.');
        }
      };

      sounds.playBouncyMenuTap();
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => {
          if (s >= 24) {
            mediaRecorderRef.current?.stop();
            return 25;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      stopMicResources();
      setIsRecording(false);
      setStatusMessage('Please allow microphone permission to record your story voice.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      stopMicResources();
      setIsRecording(false);
    }
  };

  const playPageVoice = async (page: CustomStoryPage, onDone?: () => void) => {
    playbackRef.current?.stop();
    stopSpeaking();

    if (page.audioDataUrl) {
      try {
        setIsPlayingPreview(true);
        playbackRef.current = await playBlobWithVoiceEffect(
          page.audioDataUrl,
          page.effectId,
          () => {
            setIsPlayingPreview(false);
            onDone?.();
          }
        );
        return;
      } catch {
        setIsPlayingPreview(false);
      }
    }

    const hero = STORY_CHARACTERS.find((c) => c.id === page.heroId);
    setIsPlayingPreview(true);
    speakText(page.caption || 'Once upon a time!', {
      voiceRole: hero?.roleVoice || 'child',
      onEnd: () => {
        setIsPlayingPreview(false);
        onDone?.();
      },
    });
  };

  const handleSaveBook = () => {
    const cleanTitle = bookTitle.trim() || 'My Magical Storybook';
    const newBook: SavedCustomBook = {
      id: `book_${Date.now()}`,
      title: cleanTitle,
      pages: pages.map((p) => ({ ...p })),
      createdAt: Date.now(),
    };
    const nextList = [newBook, ...savedBooks].slice(0, 8);
    persistBooks(nextList);

    sounds.playMissionCompleteCheer();
    sounds.playCartoonChime();
    onStarEarned(10);
    recordMissionProgress('explorer', 1);

    try {
      confetti({
        particleCount: 100,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#EC4899', '#8B5CF6', '#10B981', '#38BDF8'],
      });
    } catch {
      // ignore
    }

    triggerCelebration({
      title: 'Storybook Published!',
      subtitle: `"${cleanTitle}" saved with ${pages.length} interactive pages!`,
      icon: '📖',
      stars: 10,
    });
    speakText(`Shabash! Tumhari storybook ${cleanTitle} save ho gayi! Das bonus stars mile!`);
  };

  const handleMagicShufflePage = () => {
    sounds.playCartoonChime();
    const bg = STORY_BACKGROUNDS[Math.floor(Math.random() * STORY_BACKGROUNDS.length)];
    const hero = STORY_CHARACTERS[Math.floor(Math.random() * STORY_CHARACTERS.length)];
    const otherChars = STORY_CHARACTERS.filter((c) => c.id !== hero.id);
    const friend = otherChars[Math.floor(Math.random() * otherChars.length)];
    const caption = QUICK_STORY_STARTERS[Math.floor(Math.random() * QUICK_STORY_STARTERS.length)];
    updateCurrentPage({
      backgroundId: bg.id,
      heroId: hero.id,
      friendId: friend.id,
      caption,
    });
    speakText(`Wah! ${hero.name} aur ${friend.name} ki nayi kahani ready hai!`);
  };

  const playTheaterSequence = (book: SavedCustomBook, startIdx = 0) => {
    const runId = ++theaterRunRef.current;
    setIsTheaterPlaying(true);

    const step = (idx: number) => {
      if (theaterRunRef.current !== runId) return;
      if (idx >= book.pages.length) {
        setIsTheaterPlaying(false);
        sounds.playCartoonChime();
        try {
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.62 } });
        } catch {
          // ignore
        }
        return;
      }
      setTheaterPageIdx(idx);
      const pg = book.pages[idx];
      playPageVoice(pg, () => {
        if (theaterRunRef.current !== runId) return;
        window.setTimeout(() => {
          if (theaterRunRef.current === runId) {
            step(idx + 1);
          }
        }, 450);
      });
    };

    step(startIdx);
  };

  const openTheater = (book: SavedCustomBook) => {
    sounds.playCartoonChime();
    setTheaterBook(book);
    setTheaterPageIdx(0);
    setIsTheaterOpen(true);
    playTheaterSequence(book, 0);
  };

  const closeTheater = () => {
    theaterRunRef.current += 1;
    playbackRef.current?.stop();
    stopSpeaking();
    setIsPlayingPreview(false);
    setIsTheaterPlaying(false);
    setIsTheaterOpen(false);
  };

  const addPage = () => {
    if (pages.length >= 4) {
      sounds.playBoing();
      setStatusMessage('Max 4 pages per custom storybook so your recordings stay speedy!');
      return;
    }
    sounds.playBouncyMenuTap();
    const nextPages = [...pages, createDefaultPage(pages.length)];
    setPages(nextPages);
    setActivePageIdx(nextPages.length - 1);
  };

  const deleteCurrentPage = () => {
    if (pages.length <= 1) {
      sounds.playBoing();
      return;
    }
    sounds.playPop();
    const filtered = pages.filter((_, idx) => idx !== activePageIdx);
    setPages(filtered);
    setActivePageIdx(Math.max(0, activePageIdx - 1));
  };

  return (
    <div
      className="flex-1 w-full ui-8d-canvas text-[#263650] p-3 sm:p-4 flex flex-col gap-3 overflow-y-auto select-none"
      style={{ fontFamily: "'Nunito', 'Noto Sans Devanagari', sans-serif" }}
    >
      {/* 3D Cartoon Hero Banner */}
      <div className="max-w-xl w-full mx-auto">
        <GameHeroBanner
          compact
          imageSrc={ui8dStoryMaker}
          imageAlt="3D panda and bunny creating a pop-up storybook together"
          kicker="LIVE 8D STORY MAKER"
          title="Build & Voice Your Book"
          subtitle="Heroes chuno, Magic Shuffle dabao aur apni awaaz mein kahani sunao!"
          voiceGuide="Kid Story Maker Studio mein swagat hai! Apna hero chuno, scene banao aur apni awaaz record karo!"
          borderClassName="border-purple-200"
          bgClassName="bg-gradient-to-br from-fuchsia-200 to-indigo-200"
          rightSlot={
            <button
              type="button"
              onClick={() =>
                openTheater({
                  id: 'preview_draft',
                  title: bookTitle || 'My Storybook',
                  pages,
                  createdAt: Date.now(),
                })
              }
              className="min-h-[44px] px-3.5 rounded-[16px] bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 text-xs font-black border-b-[3px] border-amber-700 shadow-md flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Book</span>
            </button>
          }
        />
      </div>

      {/* Book Title & Page Tabs */}
      <div className="max-w-xl w-full mx-auto ui-8d-surface rounded-3xl p-3.5 border-2 border-amber-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <input
            type="text"
            value={bookTitle}
            maxLength={48}
            onChange={(e) => setBookTitle(e.target.value)}
            aria-label="Storybook Title"
            placeholder="Name your storybook..."
            className="flex-1 px-3.5 py-2 rounded-2xl bg-amber-50/70 border-2 border-amber-200 text-sm font-black text-slate-900 focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            onClick={handleSaveBook}
            className="cartoon-btn-3d min-h-[42px] px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black border-b-3 border-teal-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>Save Book (+10 ⭐)</span>
          </button>
        </div>

        {/* Multi-page tabs */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {pages.map((pg, idx) => (
              <button
                key={pg.id}
                type="button"
                onClick={() => {
                  sounds.playBouncyMenuTap();
                  setActivePageIdx(idx);
                }}
                className={`cartoon-btn-3d px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap border-b-2 ${
                  idx === activePageIdx
                    ? 'bg-indigo-600 text-white border-indigo-900'
                    : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-indigo-50'
                }`}
              >
                <span>Page {idx + 1}</span>
                {pg.audioDataUrl && <span>🎙️</span>}
              </button>
            ))}
            {pages.length < 4 && (
              <button
                type="button"
                onClick={addPage}
                className="cartoon-btn-3d px-2.5 py-1.5 rounded-xl text-xs font-black bg-amber-100 hover:bg-amber-200 text-amber-950 border-b-2 border-amber-300 flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Page</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleMagicShufflePage}
              className="cartoon-btn-3d px-2.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white border-b-2 border-purple-900 flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              title="Create a surprise story page"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Magic</span>
            </button>
          </div>

          {pages.length > 1 && (
            <button
              type="button"
              onClick={deleteCurrentPage}
              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer shrink-0"
              aria-label="Delete current page"
              title="Delete Page"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Live 3D Animated Storybook Stage Preview */}
      <div className="max-w-xl w-full mx-auto ui-8d-surface rounded-3xl p-4 border-2 border-purple-200 space-y-3">
        <div
          className={`relative w-full h-48 sm:h-56 rounded-2xl overflow-hidden border-2 border-white shadow-[0_12px_22px_-6px_rgba(79,70,229,0.28)] bg-gradient-to-br ${currentBg.gradient}`}
        >
          {!bgFailedMap[currentBg.id] && currentBg.imgSrc ? (
            <img
              src={currentBg.imgSrc}
              alt={currentBg.label}
              referrerPolicy="no-referrer"
              onError={() =>
                setBgFailedMap((prev) => ({ ...prev, [currentBg.id]: true }))
              }
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              {currentBg.emoji}
            </div>
          )}

          {/* Soft readability scrim at bottom */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />

          {/* Animated Selected Characters on Stage */}
          <motion.div
            key={`${currentPage.id}-hero-${currentHero.id}`}
            initial={{ y: 16, scale: 0.85, opacity: 0 }}
            animate={{ y: [0, -8, 0], scale: 1, opacity: 1 }}
            transition={{ y: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' } }}
            className="absolute bottom-14 left-6 sm:left-10 flex flex-col items-center pointer-events-none"
          >
            <span className="text-5xl sm:text-6xl drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
              {currentHero.emoji}
            </span>
            <span className="mt-0.5 px-2 py-0.5 rounded-lg bg-white/90 text-[10px] font-black text-slate-900 shadow-xs">
              {currentHero.name}
            </span>
          </motion.div>

          <motion.div
            key={`${currentPage.id}-friend-${currentFriend.id}`}
            initial={{ y: 16, scale: 0.85, opacity: 0 }}
            animate={{ y: [0, -6, 0], scale: 1, opacity: 1 }}
            transition={{ y: { repeat: Infinity, duration: 2.6, ease: 'easeInOut', delay: 0.3 } }}
            className="absolute bottom-14 right-6 sm:right-10 flex flex-col items-center pointer-events-none"
          >
            <span className="text-5xl sm:text-6xl drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
              {currentFriend.emoji}
            </span>
            <span className="mt-0.5 px-2 py-0.5 rounded-lg bg-white/90 text-[10px] font-black text-slate-900 shadow-xs">
              {currentFriend.name}
            </span>
          </motion.div>

          {/* Bottom Story Caption Strip */}
          <div className="absolute bottom-2 inset-x-3 bg-white/95 rounded-xl px-3 py-1.5 border border-amber-200 shadow-sm">
            <p className="text-xs sm:text-sm font-black text-slate-800 text-center line-clamp-2">
              {currentPage.caption}
            </p>
          </div>
        </div>

        {/* 1. Background Picker */}
        <div className="space-y-1.5">
          <div className="text-xs font-black text-slate-800">Choose Background Scene:</div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {STORY_BACKGROUNDS.map((bg) => {
              const active = currentPage.backgroundId === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    sounds.playBouncyMenuTap();
                    updateCurrentPage({ backgroundId: bg.id });
                  }}
                  className={`px-3 py-1.5 rounded-2xl border-2 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-all ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-indigo-50'
                  }`}
                >
                  <span>{bg.emoji}</span>
                  <span>{bg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Hero & Friend Character Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="text-xs font-black text-slate-800">Main Hero (Left):</div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {STORY_CHARACTERS.map((ch) => {
                const active = currentPage.heroId === ch.id;
                return (
                  <button
                    key={`hero-${ch.id}`}
                    type="button"
                    onClick={() => {
                      sounds.playBouncyMenuTap();
                      updateCurrentPage({ heroId: ch.id });
                    }}
                    className={`min-w-[44px] min-h-[44px] px-2 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer shrink-0 transition-all ${
                      active
                        ? 'bg-amber-300 border-amber-600 scale-105 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:bg-amber-50'
                    }`}
                    title={ch.name}
                  >
                    <span className="text-xl">{ch.emoji}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-black text-slate-800">Story Friend (Right):</div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {STORY_CHARACTERS.map((ch) => {
                const active = currentPage.friendId === ch.id;
                return (
                  <button
                    key={`friend-${ch.id}`}
                    type="button"
                    onClick={() => {
                      sounds.playBouncyMenuTap();
                      updateCurrentPage({ friendId: ch.id });
                    }}
                    className={`min-w-[44px] min-h-[44px] px-2 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer shrink-0 transition-all ${
                      active
                        ? 'bg-pink-300 border-pink-600 scale-105 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:bg-pink-50'
                    }`}
                    title={ch.name}
                  >
                    <span className="text-xl">{ch.emoji}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Page Text & Quick Starter Chips */}
        <div className="space-y-1.5">
          <div className="text-xs font-black text-slate-800">Story Page Line:</div>
          <textarea
            rows={2}
            maxLength={140}
            value={currentPage.caption}
            onChange={(e) => updateCurrentPage({ caption: e.target.value })}
            aria-label="Story page line"
            className="w-full px-3 py-2 rounded-2xl bg-amber-50/60 border-2 border-amber-200 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500 resize-none"
          />
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_STORY_STARTERS.map((starter, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  updateCurrentPage({ caption: starter });
                }}
                className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-amber-100 text-[10px] font-bold text-slate-700 border border-slate-200 cursor-pointer shrink-0 whitespace-nowrap"
              >
                Idea {idx + 1} ✨
              </button>
            ))}
          </div>
        </div>

        {/* 4. Record Your Own Voice + Funny Voice Filter */}
        <div className="rounded-2xl p-3 bg-gradient-to-br from-fuchsia-50 via-purple-50 to-indigo-50 border-2 border-purple-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-purple-950 flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-fuchsia-600" />
              <span>Record Page {activePageIdx + 1} Voice</span>
            </span>
            {currentPage.audioDataUrl && (
              <span className="text-[11px] font-black text-emerald-700">
                Recorded ({currentPage.durationSec}s) ✓
              </span>
            )}
          </div>

          <SoundWaveVisualizer
            isActive={isRecording || isPlayingPreview}
            intensity={isRecording ? Math.max(25, Math.round(micLevel * 100)) : isPlayingPreview ? 75 : 20}
            colorScheme={isRecording ? 'amber' : 'rainbow'}
            label={isRecording ? 'Recording Voice...' : isPlayingPreview ? 'Playing Story Voice' : undefined}
          />

          {/* Funny Pitch Voice Effects */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {VOICE_EFFECTS.map((fx) => {
              const active = currentPage.effectId === fx.id;
              return (
                <button
                  key={fx.id}
                  type="button"
                  onClick={() => {
                    sounds.playBouncyMenuTap();
                    updateCurrentPage({ effectId: fx.id });
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap border ${
                    active
                      ? 'bg-fuchsia-600 text-white border-fuchsia-800 shadow-xs'
                      : 'bg-white text-slate-700 border-purple-200 hover:bg-purple-50'
                  }`}
                >
                  <span>{fx.emoji}</span>
                  <span>{fx.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`cartoon-btn-3d min-h-[44px] py-2 px-3 rounded-2xl text-xs font-black border-b-3 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                isRecording
                  ? 'bg-rose-600 text-white border-rose-900 animate-pulse'
                  : 'bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white border-rose-800'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop ({recordSeconds}s)</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>{currentPage.audioDataUrl ? 'Re-Record' : 'Record Voice'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => playPageVoice(currentPage)}
              className="cartoon-btn-3d min-h-[44px] py-2 px-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black border-b-3 border-indigo-900 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              <span>{currentPage.audioDataUrl ? 'Play Voice' : 'AI Read Aloud'}</span>
            </button>
          </div>

          {statusMessage && (
            <p className="text-[11px] font-bold text-purple-900 text-center">{statusMessage}</p>
          )}
        </div>
      </div>

      {/* Saved Custom Storybooks Shelf */}
      <div className="max-w-xl w-full mx-auto ui-8d-surface rounded-3xl p-4 border-2 border-amber-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span>My Custom Storybooks ({savedBooks.length})</span>
          </h3>
          <span className="text-[11px] font-bold text-slate-500">Tap to watch &amp; hear</span>
        </div>

        {savedBooks.length === 0 ? (
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-center text-xs font-bold text-slate-600">
            Design your pages above and tap "Save Book" to publish your first animated storybook!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {savedBooks.map((book) => {
              const coverBg =
                STORY_BACKGROUNDS.find((b) => b.id === book.pages[0]?.backgroundId) ||
                STORY_BACKGROUNDS[0];
              const coverHero =
                STORY_CHARACTERS.find((c) => c.id === book.pages[0]?.heroId) ||
                STORY_CHARACTERS[0];
              return (
                <div
                  key={book.id}
                  className="p-2.5 rounded-2xl bg-white border-2 border-amber-200 shadow-xs flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => openTheater(book)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${coverBg.gradient} border border-amber-300 flex items-center justify-center text-2xl shrink-0`}
                    >
                      {coverHero.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-slate-900 truncate">
                        {book.title}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500">
                        {book.pages.length} Pages · Play Theater
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      persistBooks(savedBooks.filter((b) => b.id !== book.id));
                    }}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer shrink-0"
                    aria-label={`Delete ${book.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen Animated Storybook Theater Player */}
      <AnimatePresence>
        {isTheaterOpen && theaterBook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          >
            {(() => {
              const pg = theaterBook.pages[theaterPageIdx] || theaterBook.pages[0];
              const bg =
                STORY_BACKGROUNDS.find((b) => b.id === pg.backgroundId) || STORY_BACKGROUNDS[0];
              const hero =
                STORY_CHARACTERS.find((c) => c.id === pg.heroId) || STORY_CHARACTERS[0];
              const friend =
                STORY_CHARACTERS.find((c) => c.id === pg.friendId) || STORY_CHARACTERS[1];

              return (
                <motion.div
                  initial={{ opacity: 0, scale: 0.84, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 12 }}
                  transition={BOUNCY_MODAL_SPRING}
                  className="bg-white rounded-3xl p-4 sm:p-5 max-w-md w-full border-4 border-amber-300 shadow-2xl space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-amber-700">
                        Page {theaterPageIdx + 1} of {theaterBook.pages.length}
                      </div>
                      <h3 className="text-base font-black text-slate-900 truncate">
                        {theaterBook.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={closeTheater}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer"
                    >
                      Close ✕
                    </button>
                  </div>

                  <div
                    className={`relative w-full h-56 rounded-2xl overflow-hidden border-2 border-amber-300 bg-gradient-to-br ${bg.gradient}`}
                  >
                    {bg.imgSrc ? (
                      <img
                        src={bg.imgSrc}
                        alt={bg.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

                    <motion.div
                      animate={{ y: [0, -10, 0], rotate: [-3, 3, -3] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute bottom-14 left-8 text-6xl drop-shadow-lg"
                    >
                      {hero.emoji}
                    </motion.div>

                    <motion.div
                      animate={{ y: [0, -8, 0], rotate: [3, -3, 3] }}
                      transition={{ repeat: Infinity, duration: 2.3, delay: 0.2 }}
                      className="absolute bottom-14 right-8 text-6xl drop-shadow-lg"
                    >
                      {friend.emoji}
                    </motion.div>

                    <div className="absolute bottom-2 inset-x-3 bg-white/95 rounded-xl p-2.5 border border-amber-200">
                      <p className="text-xs sm:text-sm font-black text-slate-900 text-center">
                        {pg.caption}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={theaterPageIdx === 0}
                      onClick={() => {
                        const prevIdx = Math.max(0, theaterPageIdx - 1);
                        theaterRunRef.current += 1;
                        setIsTheaterPlaying(false);
                        setTheaterPageIdx(prevIdx);
                        playPageVoice(theaterBook.pages[prevIdx]);
                      }}
                      className="cartoon-btn-3d px-3 py-2 rounded-xl bg-slate-100 disabled:opacity-40 text-slate-800 text-xs font-black border-b-2 border-slate-300 flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Prev</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isTheaterPlaying) {
                          theaterRunRef.current += 1;
                          playbackRef.current?.stop();
                          stopSpeaking();
                          setIsTheaterPlaying(false);
                        } else {
                          playTheaterSequence(theaterBook, theaterPageIdx);
                        }
                      }}
                      className={`cartoon-btn-3d px-4 py-2 rounded-xl text-xs font-black border-b-2 flex items-center gap-1.5 cursor-pointer ${
                        isTheaterPlaying
                          ? 'bg-rose-500 text-white border-rose-700'
                          : 'bg-amber-400 text-amber-950 border-amber-600'
                      }`}
                    >
                      {isTheaterPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Play From Here</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={theaterPageIdx >= theaterBook.pages.length - 1}
                      onClick={() => {
                        const nextIdx = Math.min(theaterBook.pages.length - 1, theaterPageIdx + 1);
                        theaterRunRef.current += 1;
                        setIsTheaterPlaying(false);
                        setTheaterPageIdx(nextIdx);
                        playPageVoice(theaterBook.pages[nextIdx]);
                      }}
                      className="cartoon-btn-3d px-3 py-2 rounded-xl bg-emerald-500 disabled:opacity-40 text-white text-xs font-black border-b-2 border-emerald-700 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
      <AdMobBanner className="mt-2" />
    </div>
  );
};
