import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { FloatingBackButton } from '../components/FloatingBackButton';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import {
  Mic,
  Square,
  Play,
  Save,
  Trash2,
  Sparkles,
  Music,
  BookOpen,
  Radio,
  ChevronRight,
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import {
  VOICE_EFFECTS,
  VoiceEffectId,
  playBlobWithVoiceEffect,
  PlaybackHandle,
} from '../services/voiceEffects';
import ui8dVoiceStudio from '../assets/images/ui_8d_voice_studio_1797424479983.jpg';
import { SoundWaveVisualizer } from '../components/SoundWaveVisualizer';

interface VoiceRecordingStudioScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

interface SavedVoiceClip {
  id: string;
  title: string;
  category: string;
  emoji: string;
  effectId: VoiceEffectId;
  durationSec: number;
  audioDataUrl: string;
  createdAt: number;
}

const STUDIO_STORAGE_KEY = 'kids_voice_studio_recordings_v1';

const STORY_PROMPTS = [
  {
    id: 'story',
    label: 'My Custom Story',
    emoji: '📖',
    prompt: 'Tell an exciting story about a magical forest, a friendly dragon, or a brave lion!',
  },
  {
    id: 'song',
    label: 'Sing a Song',
    emoji: '🎵',
    prompt: 'Sing Twinkle Twinkle, Machli Jal Ki Rani Hai, or invent your own happy melody!',
  },
  {
    id: 'animals',
    label: 'Animal Show',
    emoji: '🦁',
    prompt: 'Make funny animal voices — roar like a lion, moo like a cow, or quack like a duck!',
  },
  {
    id: 'radio',
    label: 'Funny News',
    emoji: '📻',
    prompt: 'Pretend to be a space reporter sharing breaking news from Planet Rainbow!',
  },
];

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to encode audio'));
    reader.readAsDataURL(blob);
  });
}

export const VoiceRecordingStudioScreen: React.FC<VoiceRecordingStudioScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [selectedPrompt, setSelectedPrompt] = useState(STORY_PROMPTS[0]);
  const [customTitle, setCustomTitle] = useState('My Awesome Voice Story');
  const [selectedEffect, setSelectedEffect] = useState<VoiceEffectId>('chipmunk');

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [draftAudioDataUrl, setDraftAudioDataUrl] = useState<string | null>(null);
  const [draftDuration, setDraftDuration] = useState(0);
  const [playingClipId, setPlayingClipId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const [savedClips, setSavedClips] = useState<SavedVoiceClip[]>(() => {
    try {
      const raw = localStorage.getItem(STUDIO_STORAGE_KEY);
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
  const playbackHandleRef = useRef<PlaybackHandle | null>(null);

  const persistClips = (next: SavedVoiceClip[]) => {
    setSavedClips(next);
    try {
      localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      try {
        localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(next.slice(0, 6)));
      } catch {
        // ignore
      }
    }
  };

  const stopMeterAndStream = () => {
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
      playbackHandleRef.current?.stop();
      stopMeterAndStream();
    };
  }, []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    stopMeterAndStream();
    setIsRecording(false);
  };

  const handleToggleRecord = async () => {
    if (isRecording) {
      sounds.playPop();
      stopRecording();
      return;
    }

    sounds.playPop();
    playbackHandleRef.current?.stop();
    setPlayingClipId(null);
    setStatusNote(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setStatusNote('Microphone recording is not available in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        ctxRef.current = ctx;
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
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      let elapsed = 0;
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          try {
            const dataUrl = await blobToDataUrl(blob);
            setDraftAudioDataUrl(dataUrl);
            setDraftDuration(Math.max(1, elapsed));
            sounds.playChime();
            setStatusNote('Recording ready! Pick any funny voice filter and tap Preview or Save!');
          } catch {
            setStatusNote('Could not process audio recording. Try again!');
          }
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      setDraftAudioDataUrl(null);

      timerRef.current = window.setInterval(() => {
        elapsed += 1;
        setRecordSeconds(elapsed);
        if (elapsed >= 30) {
          stopRecording();
        }
      }, 1000);
    } catch {
      stopMeterAndStream();
      setIsRecording(false);
      setStatusNote('Please allow microphone permission to record your story or song!');
    }
  };

  const playClipWithEffect = async (
    clipId: string,
    audioUrl: string,
    effectId: VoiceEffectId
  ) => {
    sounds.playTap();
    playbackHandleRef.current?.stop();
    if (playingClipId === clipId) {
      setPlayingClipId(null);
      return;
    }

    setPlayingClipId(clipId);
    try {
      const handle = await playBlobWithVoiceEffect(audioUrl, effectId, () => {
        setPlayingClipId(null);
        playbackHandleRef.current = null;
      });
      playbackHandleRef.current = handle;
    } catch {
      setPlayingClipId(null);
    }
  };

  const handleSaveDraft = () => {
    if (!draftAudioDataUrl) return;
    const newClip: SavedVoiceClip = {
      id: `clip_${Date.now()}`,
      title: customTitle.trim() || selectedPrompt.label,
      category: selectedPrompt.label,
      emoji: selectedPrompt.emoji,
      effectId: selectedEffect,
      durationSec: draftDuration,
      audioDataUrl: draftAudioDataUrl,
      createdAt: Date.now(),
    };

    const next = [newClip, ...savedClips].slice(0, 12);
    persistClips(next);
    setDraftAudioDataUrl(null);
    sounds.playFanfare();
    onStarEarned(5);
    recordMissionProgress('music', 1);
    setStatusNote(`Saved "${newClip.title}" to your Voice Studio Library! +5 Stars`);
    speakText(`Awesome! Your voice recording is saved!`, { pitch: 1.05, rate: 0.94 });
    try {
      confetti({ particleCount: 55, spread: 75, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
  };

  const handleDeleteClip = (id: string) => {
    sounds.playBoing();
    if (playingClipId === id) {
      playbackHandleRef.current?.stop();
      setPlayingClipId(null);
    }
    persistClips(savedClips.filter((c) => c.id !== id));
  };

  const activeEffectMeta = VOICE_EFFECTS.find((e) => e.id === selectedEffect) || VOICE_EFFECTS[0];

  return (
    <div className="relative flex-1 w-full bg-gradient-to-br from-[#F7E5FF]/90 via-[#EFEAFF]/85 to-[#E5EEFF]/90 flex flex-col overflow-y-auto select-none">
      {/* Ambient frosted 8D orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-fuchsia-300/35 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-purple-300/30 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-indigo-300/30 blur-3xl" />
      </div>

      {/* Full-Screen Floating Back Button + Saved Count */}
      <FloatingBackButton
        onBack={onBack}
        label="Home"
        rightSlot={
          <div className="min-h-[44px] px-3.5 rounded-full bg-white/80 backdrop-blur-xl border-2 border-white/95 shadow-[0_8px_22px_-10px_rgba(22,56,110,0.35),inset_0_1.5px_0_rgba(255,255,255,1)] flex items-center gap-1.5 text-xs font-black text-fuchsia-900 tabular-nums">
            <Mic className="w-3.5 h-3.5 text-fuchsia-600" />
            <span>{savedClips.length} Saved</span>
          </div>
        }
      />

      <div className="relative z-10 max-w-2xl w-full mx-auto px-3 sm:px-5 pt-16 sm:pt-20 pb-5 flex flex-col gap-3">
        {/* 3D Cartoon Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={BOUNCY_CARD_SPRING}
        >
          <GameHeroBanner
            compact
            imageSrc={ui8dVoiceStudio}
            imageAlt="3D cartoon lion cub singing happily at a golden studio microphone"
            kicker="FUN VOICE STUDIO"
            title="Voice Recording Studio"
            subtitle={`${savedClips.length} Saved · Record stories & songs with chipmunk or robot voices!`}
            voiceGuide="Welcome to Voice Recording Studio! Tap record to sing or tell a story, then add a funny voice effect!"
            borderClassName="border-white/90"
            bgClassName="bg-gradient-to-br from-violet-200 to-fuchsia-200"
          />
        </motion.div>

        {/* Studio Recorder Card (Frosted 8D Glass) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...BOUNCY_CARD_SPRING, delay: 0.04 }}
          className="ks-home-section-glass rounded-[30px] p-4 sm:p-5 space-y-4 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/50 to-transparent" />

          {/* Recording Prompts */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STORY_PROMPTS.map((p) => {
              const active = selectedPrompt.id === p.id;
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setSelectedPrompt(p);
                    setCustomTitle(p.label);
                  }}
                  className={`min-h-[44px] p-2 rounded-2xl border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shadow-xs ${
                    active
                      ? 'bg-gradient-to-b from-fuchsia-500 to-purple-600 text-white border-white/80 shadow-[0_4px_0_rgba(134,25,143,0.45)]'
                      : 'bg-white/75 hover:bg-fuchsia-50 text-slate-700 border-white/95'
                  }`}
                >
                  <span>{p.emoji}</span>
                  <span className="truncate">{p.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Creative Idea Callout */}
          <div className="relative z-10 p-3 rounded-2xl bg-amber-50/85 backdrop-blur-md border border-amber-200/90 text-xs font-bold text-amber-950 flex items-center gap-2 shadow-inner">
            {selectedPrompt.id === 'song' ? (
              <Music className="w-4 h-4 text-amber-700 shrink-0" />
            ) : selectedPrompt.id === 'radio' ? (
              <Radio className="w-4 h-4 text-amber-700 shrink-0" />
            ) : (
              <BookOpen className="w-4 h-4 text-amber-700 shrink-0" />
            )}
            <span>Idea: {selectedPrompt.prompt}</span>
          </div>

          {/* Title Field */}
          <div className="relative z-10 space-y-1">
            <label className="text-[11px] font-black text-slate-600 block uppercase tracking-wide">
              Recording Title
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              maxLength={40}
              placeholder="Name your story or song..."
              className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-white/95 bg-white/80 backdrop-blur-md text-sm font-bold text-slate-800 shadow-inner focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
            />
          </div>

          {/* Funny Pitch-Shifting Effect Picker */}
          <div className="relative z-10 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 gap-2">
              <span className="font-black uppercase tracking-wide">Voice Effect Filter</span>
              <span className="truncate">{activeEffectMeta.description}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {VOICE_EFFECTS.map((fx) => {
                const selected = selectedEffect === fx.id;
                return (
                  <motion.button
                    key={fx.id}
                    type="button"
                    whileHover={{ y: -2, scale: 1.04 }}
                    whileTap={{ scale: 0.9 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      sounds.playPop();
                      setSelectedEffect(fx.id);
                      if (draftAudioDataUrl) {
                        void playClipWithEffect('draft', draftAudioDataUrl, fx.id);
                      }
                    }}
                    className={`min-h-[42px] px-3 py-1.5 rounded-2xl text-xs font-black border-2 border-b-4 cursor-pointer whitespace-nowrap flex items-center gap-1.5 shadow-xs ${
                      selected
                        ? fx.badgeClass + ' ring-2 ring-white shadow-sm'
                        : 'bg-white/75 hover:bg-white text-slate-700 border-white/95 border-b-slate-200'
                    }`}
                  >
                    <span className="text-base leading-none">{fx.emoji}</span>
                    <span>{fx.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Waveform & Record Button */}
          <div className="relative z-10 space-y-2.5">
            <div className="rounded-2xl bg-white/65 backdrop-blur-md border border-white/90 p-1.5">
              <SoundWaveVisualizer
                isActive={isRecording || playingClipId === 'draft'}
                intensity={isRecording ? (micLevel || 35) : 80}
                label={
                  isRecording
                    ? `Recording ${recordSeconds}s / 30s`
                    : playingClipId === 'draft'
                    ? `Playing ${activeEffectMeta.emoji} ${activeEffectMeta.label}`
                    : `Ready · ${activeEffectMeta.emoji} ${activeEffectMeta.label} filter`
                }
                colorScheme="rainbow"
              />
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={handleToggleRecord}
              className={`w-full min-h-[54px] py-3.5 px-5 rounded-2xl font-black text-base flex items-center justify-center gap-2 border-2 border-white/50 border-b-[5px] cursor-pointer shadow-md ${
                isRecording
                  ? 'bg-gradient-to-b from-rose-500 to-rose-600 text-white border-b-rose-800'
                  : 'bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 text-white border-b-indigo-900'
              }`}
            >
              {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
              <span>{isRecording ? 'Stop Recording' : 'Start Recording Voice'}</span>
            </motion.button>

            {/* Draft Preview & Save Controls */}
            <AnimatePresence>
              {draftAudioDataUrl && !isRecording && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={BOUNCY_CARD_SPRING}
                  className="grid grid-cols-2 gap-2 pt-1"
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.93 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => void playClipWithEffect('draft', draftAudioDataUrl, selectedEffect)}
                    className="min-h-[46px] py-2.5 px-3 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 text-white font-black text-xs border-b-4 border-sky-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      {playingClipId === 'draft'
                        ? 'Stop Preview'
                        : `Preview (${activeEffectMeta.emoji} ${activeEffectMeta.label})`}
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.93 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={handleSaveDraft}
                    className="min-h-[46px] py-2.5 px-3 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white font-black text-xs border-b-4 border-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save &amp; Earn +5 Stars</span>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {statusNote && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={BOUNCY_TAP_SPRING}
                  className="p-2.5 rounded-2xl bg-emerald-50/90 backdrop-blur-md border border-emerald-200 text-xs font-black text-emerald-900 text-center flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{statusNote}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Saved Recordings Library (Frosted 8D Card) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...BOUNCY_CARD_SPRING, delay: 0.08 }}
          className="ks-home-section-glass rounded-[30px] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-black text-slate-900">
              My Saved Stories &amp; Songs
            </h2>
            <span className="text-[11px] font-bold text-slate-600">
              Filter: {activeEffectMeta.emoji}
            </span>
          </div>

          {savedClips.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-white/65 backdrop-blur-md border border-white/90 text-xs font-bold text-slate-600">
              No saved recordings yet. Tap &quot;Start Recording Voice&quot; above to create your first story or song!
            </div>
          ) : (
            <div className="space-y-2">
              {savedClips.map((clip) => {
                const isPlaying = playingClipId === clip.id;
                const fx = VOICE_EFFECTS.find((e) => e.id === selectedEffect) || VOICE_EFFECTS[0];
                return (
                  <motion.div
                    key={clip.id}
                    whileHover={{ y: -2, scale: 1.01 }}
                    transition={BOUNCY_TAP_SPRING}
                    className="p-3 rounded-2xl bg-white/75 backdrop-blur-md border-2 border-white/95 flex items-center justify-between gap-2 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-fuchsia-50 border border-fuchsia-100 flex items-center justify-center text-2xl shrink-0">
                        {clip.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-slate-900 truncate">{clip.title}</div>
                        <div className="text-[11px] font-bold text-slate-500 tabular-nums">
                          {clip.category} · {clip.durationSec}s
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        transition={BOUNCY_TAP_SPRING}
                        onClick={() => void playClipWithEffect(clip.id, clip.audioDataUrl, selectedEffect)}
                        className={`px-3 py-2 rounded-xl text-xs font-black border-b-2 flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-xs ${
                          isPlaying
                            ? 'bg-rose-500 text-white border-rose-700'
                            : 'bg-gradient-to-b from-fuchsia-500 to-purple-600 text-white border-fuchsia-800'
                        }`}
                      >
                        {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                        <span>{isPlaying ? 'Stop' : `Play ${fx.emoji}`}</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        transition={BOUNCY_TAP_SPRING}
                        onClick={() => handleDeleteClip(clip.id)}
                        className="p-2 rounded-xl bg-white/90 hover:bg-rose-50 text-rose-600 border border-rose-200 cursor-pointer"
                        aria-label={`Delete ${clip.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Bottom Next Idea / Next Voice Filter Bar (Frosted 8D Dock) */}
        <div className="ks-home-section-glass rounded-[24px] p-2.5 flex items-center justify-between gap-2 pb-2 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playTap();
              const idx = STORY_PROMPTS.findIndex((p) => p.id === selectedPrompt.id);
              const next = STORY_PROMPTS[(idx + 1) % STORY_PROMPTS.length];
              setSelectedPrompt(next);
              speakText(next.prompt, { pitch: 1.08 });
            }}
            className="min-h-[46px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-black border-b-3 border-indigo-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>Next Story Idea</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              const idx = VOICE_EFFECTS.findIndex((e) => e.id === selectedEffect);
              const next = VOICE_EFFECTS[(idx + 1) % VOICE_EFFECTS.length];
              setSelectedEffect(next.id);
            }}
            className="min-h-[46px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-400 text-amber-950 text-xs font-black border-b-3 border-amber-600 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>Next Voice Filter</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </motion.button>
        </div>

        <AdMobBanner className="mt-1" />
      </div>
    </div>
  );
};
