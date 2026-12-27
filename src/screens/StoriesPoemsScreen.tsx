import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Music,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Mic,
  Sparkles,
  Play,
  Square,
  Globe,
  Users,
} from 'lucide-react';
import {
  sounds,
  speakText,
  stopSpeaking,
  tokenizeSpeechWords,
  VOICE_CHARACTER_PROFILES,
  VoiceCharacterRole,
} from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import storiesWorldHeroPromax from '../assets/images/stories_world_hero_promax_1798031200978.jpg';
import {
  KIDS_STORIES,
  KIDS_POEMS,
  STORY_LANGUAGES,
  StoryLangCode,
  StoryNarrationBeat,
} from '../data/storiesPoemsData';
import { StorySceneIllustration } from '../components/StorySceneIllustration';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';

interface StoriesPoemsScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  onOpenVoiceStudio?: () => void;
  onOpenStoryMaker?: () => void;
  language?: string;
}

const VALID_LANGS: StoryLangCode[] = ['hi', 'en', 'mr', 'es', 'fr'];

interface StoryKaraokeState {
  beatIndex: number;
  wordIndex: number;
  role: VoiceCharacterRole;
}

interface PoemKaraokeState {
  lineIndex: number;
  wordIndex: number;
  role: VoiceCharacterRole;
}

export const StoriesPoemsScreen: React.FC<StoriesPoemsScreenProps> = ({
  onStarEarned,
  onOpenVoiceStudio,
  onOpenStoryMaker,
  language,
}) => {
  const [mode, setMode] = useState<'stories' | 'poems'>('stories');
  const [selectedLang, setSelectedLang] = useState<StoryLangCode>(() => {
    if (language && VALID_LANGS.includes(language as StoryLangCode)) {
      return language as StoryLangCode;
    }
    return 'hi';
  });
  const [multiVoiceEnabled, setMultiVoiceEnabled] = useState(true);

  // Story reader state
  const [storyIdx, setStoryIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [isAutoReading, setIsAutoReading] = useState(false);
  const [isReadingPage, setIsReadingPage] = useState(false);
  const [storyKaraoke, setStoryKaraoke] = useState<StoryKaraokeState | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Poem reader state
  const [poemIdx, setPoemIdx] = useState(0);
  const [poemKaraoke, setPoemKaraoke] = useState<PoemKaraokeState | null>(null);
  const [isRecitingPoem, setIsRecitingPoem] = useState(false);

  // Reading speed & end-of-story interactive quiz
  const [readingSpeed, setReadingSpeed] = useState<number>(0.96);
  const [quizAnswerIdx, setQuizAnswerIdx] = useState<number | null>(null);
  const [quizSolvedKey, setQuizSolvedKey] = useState<string | null>(null);

  // Prevents stale callbacks from cancelled utterances advancing auto-read or beats
  const playbackRunRef = useRef(0);
  const autoReadRef = useRef(false);
  autoReadRef.current = isAutoReading;

  const langInfo =
    STORY_LANGUAGES.find((l) => l.code === selectedLang) || STORY_LANGUAGES[0];

  const story = KIDS_STORIES[storyIdx] || KIDS_STORIES[0];
  const localizedStory = story.translations[selectedLang] || story.translations.en;
  const pageVisual = story.pageVisuals[pageIdx] || story.pageVisuals[0];
  const pageBeats: StoryNarrationBeat[] =
    localizedStory.pageBeats?.[pageIdx] || [
      { role: 'narrator', text: localizedStory.pages[pageIdx] || localizedStory.pages[0] },
    ];

  const poem = KIDS_POEMS[poemIdx] || KIDS_POEMS[0];
  const localizedPoem = poem.translations[selectedLang] || poem.translations.en;

  const cancelAllPlayback = () => {
    playbackRunRef.current += 1;
    stopSpeaking();
    setIsReadingPage(false);
    setStoryKaraoke(null);
    setIsRecitingPoem(false);
    setPoemKaraoke(null);
  };

  useEffect(() => {
    return () => {
      playbackRunRef.current += 1;
      stopSpeaking();
    };
  }, []);

  const playPageSoundCue = (soundCue?: 'chime' | 'pop' | 'lion' | 'bird') => {
    if (soundCue === 'lion') sounds.playAnimalSynth('lion');
    else if (soundCue === 'bird') sounds.playAnimalSynth('bird');
    else if (soundCue === 'chime') sounds.playChime();
    else sounds.playPop();
  };

  const finishStoryCheer = (finishedStory = story, langCode = selectedLang) => {
    const loc = finishedStory.translations[langCode] || finishedStory.translations.en;
    const targetLangMeta =
      STORY_LANGUAGES.find((l) => l.code === langCode) || STORY_LANGUAGES[0];

    cancelAllPlayback();
    setIsAutoReading(false);
    sounds.playFanfare();
    onStarEarned(5);
    recordMissionProgress('abc', 1);
    triggerCelebration({
      title: 'Story Complete!',
      subtitle: loc.moral,
      icon: finishedStory.emoji,
      stars: 5,
    });
    speakText(
      langCode === 'hi'
        ? `कहानी पूरी हुई! सीख: ${loc.moral}`
        : `${loc.title}! ${loc.moral}`,
      { lang: targetLangMeta.locale, voiceRole: 'narrator', pitch: 1.05, rate: 0.94 }
    );
  };

  /**
   * Narrate either all beats sequentially on the page (startBeatIdx = 0, playSequence = true)
   * or a single tapped character dialogue beat (playSequence = false).
   */
  const narrateStoryPage = (
    sIdx = storyIdx,
    pIdx = pageIdx,
    langCode: StoryLangCode = selectedLang,
    startBeatIdx = 0,
    playSequence = true
  ) => {
    const s = KIDS_STORIES[sIdx];
    if (!s) return;
    const loc = s.translations[langCode] || s.translations.en;
    const visual = s.pageVisuals[pIdx];
    const beats: StoryNarrationBeat[] =
      loc.pageBeats?.[pIdx] || [{ role: 'narrator', text: loc.pages[pIdx] || '' }];
    const targetLangMeta =
      STORY_LANGUAGES.find((l) => l.code === langCode) || STORY_LANGUAGES[0];

    if (!visual || beats.length === 0) return;

    const runId = ++playbackRunRef.current;
    stopSpeaking();
    if (startBeatIdx === 0) {
      playPageSoundCue(visual.soundCue);
    } else {
      sounds.playTap();
    }
    setIsReadingPage(true);

    const speakBeat = (bIdx: number) => {
      if (playbackRunRef.current !== runId) return;
      if (bIdx >= beats.length) {
        setIsReadingPage(false);
        setStoryKaraoke(null);
        if (autoReadRef.current) {
          if (pIdx < s.pageVisuals.length - 1) {
            setPageIdx(pIdx + 1);
          } else {
            setIsAutoReading(false);
            finishStoryCheer(s, langCode);
          }
        }
        return;
      }

      const beat = beats[bIdx];
      const effectiveRole: VoiceCharacterRole = multiVoiceEnabled ? beat.role : 'narrator';
      setStoryKaraoke({ beatIndex: bIdx, wordIndex: 0, role: effectiveRole });

      speakText(beat.text, {
        lang: targetLangMeta.locale,
        voiceRole: effectiveRole,
        rate: readingSpeed,
        onStart: () => {
          if (playbackRunRef.current !== runId) return;
          setStoryKaraoke({ beatIndex: bIdx, wordIndex: 0, role: effectiveRole });
        },
        onWordBoundary: (wordIndex) => {
          if (playbackRunRef.current !== runId) return;
          setStoryKaraoke({ beatIndex: bIdx, wordIndex, role: effectiveRole });
        },
        onEnd: () => {
          if (playbackRunRef.current !== runId) return;
          if (playSequence) {
            window.setTimeout(() => {
              if (playbackRunRef.current === runId) {
                speakBeat(bIdx + 1);
              }
            }, 140);
          } else {
            setIsReadingPage(false);
            setStoryKaraoke(null);
          }
        },
      });
    };

    speakBeat(startBeatIdx);
  };

  useEffect(() => {
    if (mode === 'stories' && isAutoReading) {
      narrateStoryPage(storyIdx, pageIdx, selectedLang, 0, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIdx, isAutoReading]);

  /**
   * Recite poem line-by-line or a single tapped line with multi-voice roles & word karaoke
   */
  const playPoemLine = (lineIndex: number, playSequence: boolean, runId?: number) => {
    const activeRunId = runId ?? ++playbackRunRef.current;
    if (playbackRunRef.current !== activeRunId) return;

    if (lineIndex >= localizedPoem.lines.length) {
      setIsRecitingPoem(false);
      setPoemKaraoke(null);
      sounds.playFanfare();
      onStarEarned(4);
      recordMissionProgress('music', 1);
      fireWandConfetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
      return;
    }

    const rawRole = poem.lineRoles[lineIndex % poem.lineRoles.length] || 'narrator';
    const effectiveRole: VoiceCharacterRole = multiVoiceEnabled ? rawRole : 'narrator';
    const note = poem.melodyNotes[lineIndex % poem.melodyNotes.length];
    sounds.playMusicalNote(note, 'triangle', 0.35);

    setPoemKaraoke({ lineIndex, wordIndex: 0, role: effectiveRole });

    speakText(localizedPoem.lines[lineIndex], {
      lang: langInfo.locale,
      voiceRole: effectiveRole,
      onStart: () => {
        if (playbackRunRef.current !== activeRunId) return;
        setPoemKaraoke({ lineIndex, wordIndex: 0, role: effectiveRole });
      },
      onWordBoundary: (wordIndex) => {
        if (playbackRunRef.current !== activeRunId) return;
        setPoemKaraoke({ lineIndex, wordIndex, role: effectiveRole });
      },
      onEnd: () => {
        if (playbackRunRef.current !== activeRunId) return;
        if (playSequence) {
          window.setTimeout(() => {
            if (playbackRunRef.current === activeRunId) {
              playPoemLine(lineIndex + 1, true, activeRunId);
            }
          }, 160);
        } else {
          setPoemKaraoke(null);
        }
      },
    });
  };

  const startPoemRecitation = () => {
    if (isRecitingPoem) {
      cancelAllPlayback();
      return;
    }
    const runId = ++playbackRunRef.current;
    stopSpeaking();
    setIsRecitingPoem(true);
    playPoemLine(0, true, runId);
  };

  const renderKaraokeWords = (text: string, activeWordIdx: number, isLineActive: boolean) => {
    const tokens = tokenizeSpeechWords(text);
    return tokens.map((token, wIdx) => {
      const isCurrent = isLineActive && wIdx === activeWordIdx;
      const isSpokenPast = isLineActive && wIdx < activeWordIdx;
      return (
        <React.Fragment key={`${token.start}-${wIdx}`}>
          <span
            className={`inline-block transition-all duration-150 ${
              isCurrent
                ? 'bg-amber-300 text-amber-950 font-black px-1.5 py-0.5 rounded-lg shadow-xs scale-[1.06]'
                : isSpokenPast
                ? 'text-slate-900 font-bold'
                : isLineActive
                ? 'text-slate-600'
                : 'text-slate-800'
            }`}
          >
            {token.word}
          </span>
          {wIdx < tokens.length - 1 ? ' ' : ''}
        </React.Fragment>
      );
    });
  };

  const pageImageKey = `${story.id}_p${pageIdx}`;
  const activeSpeakerProfile = storyKaraoke
    ? VOICE_CHARACTER_PROFILES[storyKaraoke.role]
    : null;

  return (
    <div
      className="flex-1 w-full text-[#263650] p-3.5 sm:p-5 flex flex-col gap-3.5 overflow-y-auto select-none"
      style={{ fontFamily: "'Nunito', 'Noto Sans Devanagari', sans-serif" }}
    >
      {/* Ultra-HD Pro Max Stories & Poems Hero Banner */}
      <div className="max-w-6xl w-full mx-auto">
        <GameHeroBanner
          compact
          imageSrc={storiesWorldHeroPromax}
          imageAlt="Sleepy 3D bear cub and owl watching glowing fairy lights rise from a magical open storybook"
          kicker="ENCHANTED STORY GARDEN"
          title="Stories & Rhymes Studio"
          subtitle="Read-aloud bedtime tales, singing poems & multi-voice karaoke!"
          voiceGuide="Welcome to Stories and Rhymes Studio! Choose a magical story or happy poem to listen and read along!"
          borderClassName="border-indigo-200/90"
          bgClassName="bg-gradient-to-br from-indigo-200 to-purple-200"
        />
      </div>

      {/* Top Tabs & Record Own Story CTA */}
      <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 ks-home-section-glass p-1.5 rounded-[20px]">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playTap();
              cancelAllPlayback();
              setIsAutoReading(false);
              setMode('stories');
            }}
            className={`cartoon-btn-3d min-h-[40px] px-3.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'stories'
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-b-3 border-amber-700 shadow-sm'
                : 'text-slate-700 bg-white/95 hover:bg-amber-50 border border-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Storytelling</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playTap();
              cancelAllPlayback();
              setIsAutoReading(false);
              setMode('poems');
            }}
            className={`cartoon-btn-3d min-h-[40px] px-3.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'poems'
                ? 'bg-gradient-to-b from-indigo-500 to-indigo-700 text-white border-b-3 border-indigo-900 shadow-sm'
                : 'text-slate-700 bg-white/95 hover:bg-indigo-50 border border-white'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>Poems &amp; Rhymes</span>
          </motion.button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              setMultiVoiceEnabled((prev) => !prev);
            }}
            aria-pressed={multiVoiceEnabled}
            className={`cartoon-btn-3d min-h-[40px] px-3 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap border ${
              multiVoiceEnabled
                ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-emerald-700'
                : 'bg-white/95 text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>{multiVoiceEnabled ? 'Multi-Voice: ON' : 'Single Voice'}</span>
          </motion.button>

          {onOpenStoryMaker && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playCartoonChime();
                cancelAllPlayback();
                setIsAutoReading(false);
                onOpenStoryMaker();
              }}
              className="cartoon-btn-3d min-h-[40px] px-3 py-1.5 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 text-amber-950 text-xs font-black border-b-3 border-orange-700 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Make Story</span>
            </motion.button>
          )}

          {onOpenVoiceStudio && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playBouncyMenuTap();
                cancelAllPlayback();
                setIsAutoReading(false);
                onOpenVoiceStudio();
              }}
              className="cartoon-btn-3d min-h-[40px] px-3.5 py-1.5 rounded-2xl bg-gradient-to-b from-fuchsia-500 to-rose-600 text-white text-xs font-black border-b-3 border-rose-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-4 h-4" />
              <span>Record</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Multi-Language Audio & Reading Selector */}
      <div className="max-w-6xl w-full mx-auto ks-home-section-glass rounded-[22px] p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-black text-slate-700 flex items-center gap-1 shrink-0 pl-1">
          <Globe className="w-4 h-4 text-indigo-600" />
          <span>Language (Bhasha):</span>
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {STORY_LANGUAGES.map((langItem) => {
            const active = selectedLang === langItem.code;
            return (
              <motion.button
                key={langItem.code}
                type="button"
                whileTap={{ scale: 0.93 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  cancelAllPlayback();
                  setIsAutoReading(false);
                  setSelectedLang(langItem.code);
                }}
                className={`ui-option-tile min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer whitespace-nowrap border-2 border-b-4 ${
                  active
                    ? 'ui-option-tile-active bg-gradient-to-b from-indigo-500 to-indigo-700 text-white border-indigo-900'
                    : 'bg-white/90 hover:bg-indigo-50 text-slate-700 border-slate-200'
                }`}
              >
                <span className="ui-option-icon">{langItem.flag}</span>
                <span>{langItem.nativeLabel}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* MODE 1: STORYTELLING PICTURE BOOK */}
      {mode === 'stories' && (
        <div className="max-w-6xl w-full mx-auto space-y-3.5">
          {/* All Stories Visible Together (Animated Grid) */}
          <div className="flex flex-wrap items-center gap-2 pb-1">
            {KIDS_STORIES.map((s, idx) => {
              const selected = idx === storyIdx;
              const sLoc = s.translations[selectedLang] || s.translations.en;
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  data-magic-fx="custom"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.93 }}
                  transition={BOUNCY_CARD_SPRING}
                  onClick={(e) => {
                    sounds.playTap();
                    cancelAllPlayback();
                    setIsAutoReading(false);
                    setStoryIdx(idx);
                    setPageIdx(0);
                    triggerMagicBurstFromElement(e.currentTarget, 'spark', '#F59E0B', {
                      x: e.clientX,
                      y: e.clientY,
                    });
                  }}
                  className={`ui-option-tile min-h-[44px] px-3 py-2 rounded-2xl border-2 border-b-4 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'ui-option-tile-active bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-amber-700 shadow-sm'
                      : 'bg-white/92 text-slate-700 border-white hover:bg-amber-50'
                  }`}
                >
                  <span>{s.emoji}</span>
                  <span>{sLoc.title}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Storybook Two-Column Open Book Spread */}
          <div className="ui-8d-card-spring rounded-[30px] p-4 sm:p-5 border border-white/95 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-500">
                  Page {pageIdx + 1} of {story.pageVisuals.length} · {langInfo.nativeLabel}{' '}
                  {multiVoiceEnabled ? 'Multi-Voice' : 'Audio'} · Tap any line to hear!
                </div>
                <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] truncate">
                  {localizedStory.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isAutoReading) {
                    setIsAutoReading(false);
                    cancelAllPlayback();
                  } else {
                    setIsAutoReading(true);
                  }
                }}
                className={`cartoon-btn-3d px-3 py-2 rounded-xl text-xs font-black border-b-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  isAutoReading
                    ? 'bg-rose-500 text-white border-rose-700'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
                }`}
              >
                {isAutoReading ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>{isAutoReading ? 'Stop Auto' : 'Auto Read'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Left Book Page: Scene Illustration + Interactive Cast */}
              <div className="lg:col-span-6 space-y-3">
                <motion.div
                  key={pageImageKey}
                  initial={{ opacity: 1, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Tap story scene to hear ${localizedStory.title} page ${pageIdx + 1}`}
                  onClick={(e) => {
                    setIsAutoReading(false);
                    triggerMagicBurstFromElement(e.currentTarget, 'spark', '#F59E0B', {
                      x: e.clientX,
                      y: e.clientY,
                    });
                    narrateStoryPage(storyIdx, pageIdx, selectedLang, 0, true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setIsAutoReading(false);
                      narrateStoryPage(storyIdx, pageIdx, selectedLang, 0, true);
                    }
                  }}
                  className={`relative w-full h-56 sm:h-72 lg:h-80 rounded-2xl overflow-hidden border-2 shadow-md cursor-pointer group bg-gradient-to-br ${story.gradient} ${
                    isReadingPage ? 'border-amber-500 ring-2 ring-amber-300/80' : 'border-amber-300 hover:border-amber-400'
                  }`}
                >
                  {pageVisual.pageImage && !failedImages[pageImageKey] ? (
                    <img
                      src={pageVisual.pageImage}
                      alt={`${localizedStory.title} - Page ${pageIdx + 1}`}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((p) => ({ ...p, [pageImageKey]: true }))
                      }
                      className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${pageVisual.imageClassName || 'object-center'}`}
                    />
                  ) : pageVisual.svgScene ? (
                    <StorySceneIllustration
                      sceneId={pageVisual.svgScene}
                      title={`${localizedStory.title} - Page ${pageIdx + 1}`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">
                      {pageVisual.sceneEmoji}
                    </div>
                  )}

                  {/* Interactive Tap-to-Hear Scene Badge */}
                  <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 bg-white/95 text-[#182A48] px-2.5 py-1 rounded-full border border-amber-200 shadow-sm text-[11px] font-black pointer-events-none">
                    <Volume2 className={`w-3.5 h-3.5 text-amber-600 ${isReadingPage ? 'animate-bounce' : ''}`} />
                    <span>{isReadingPage ? 'Playing Scene...' : 'Tap Scene to Hear'}</span>
                  </div>

                  {/* Live Character Speech Bubble Pop */}
                  {activeSpeakerProfile && storyKaraoke && (
                    <motion.div
                      key={`${pageImageKey}-bubble-${storyKaraoke.beatIndex}`}
                      initial={{ opacity: 0, y: 8, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute bottom-2.5 left-2.5 right-14 z-10 bg-white/95 border-2 border-amber-300 rounded-2xl px-3 py-1.5 shadow-lg pointer-events-none"
                    >
                      <div className="text-[10px] font-black text-amber-800 flex items-center gap-1 leading-none">
                        <span>{activeSpeakerProfile.emoji}</span>
                        <span>{activeSpeakerProfile.label}</span>
                      </div>
                      <p className="text-[11px] sm:text-xs font-extrabold text-[#182A48] line-clamp-1 mt-0.5 leading-snug">
                        {pageBeats[storyKaraoke.beatIndex]?.text || ''}
                      </p>
                    </motion.div>
                  )}

                  <div className="absolute bottom-2.5 right-2.5 z-10 bg-white/95 px-2.5 py-1 rounded-xl border border-amber-200 text-lg shadow-xs pointer-events-none">
                    {pageVisual.sceneEmoji}
                  </div>
                </motion.div>

                {/* Interactive Story Cast Row */}
                <div className="flex items-center justify-between gap-2 bg-amber-50/70 rounded-2xl px-3 py-2 border border-amber-200">
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {story.castRoles.map((roleId) => {
                      const prof = VOICE_CHARACTER_PROFILES[roleId];
                      const isSpeakingRole = storyKaraoke?.role === roleId;
                      const matchingBeatIdx = pageBeats.findIndex((b) => b.role === roleId);
                      return (
                        <button
                          key={roleId}
                          type="button"
                          onClick={() => {
                            setIsAutoReading(false);
                            if (matchingBeatIdx >= 0) {
                              narrateStoryPage(storyIdx, pageIdx, selectedLang, matchingBeatIdx, false);
                            } else {
                              const targetLangMeta =
                                STORY_LANGUAGES.find((l) => l.code === selectedLang) ||
                                STORY_LANGUAGES[0];
                              cancelAllPlayback();
                              speakText(prof.label, {
                                lang: targetLangMeta.locale,
                                voiceRole: multiVoiceEnabled ? roleId : 'narrator',
                              });
                            }
                          }}
                          className={`px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer transition-all shrink-0 whitespace-nowrap border ${
                            isSpeakingRole
                              ? 'bg-amber-400 text-amber-950 border-amber-600 shadow-xs scale-[1.03]'
                              : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          <span>{prof.emoji}</span>
                          <span>{prof.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {activeSpeakerProfile && (
                    <span className="text-[11px] font-black text-amber-900 shrink-0 whitespace-nowrap">
                      Speaking: {activeSpeakerProfile.emoji}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Book Page: Word-by-Word Karaoke Character Beats */}
              <div className="lg:col-span-6 space-y-2.5">
              {pageBeats.map((beat, bIdx) => {
                const effectiveRole = multiVoiceEnabled ? beat.role : 'narrator';
                const profile = VOICE_CHARACTER_PROFILES[effectiveRole];
                const isActiveBeat = storyKaraoke?.beatIndex === bIdx;
                const activeWord = isActiveBeat && storyKaraoke ? storyKaraoke.wordIndex : -1;

                return (
                  <button
                    key={`${pageImageKey}-b${bIdx}`}
                    type="button"
                    onClick={() => {
                      setIsAutoReading(false);
                      narrateStoryPage(storyIdx, pageIdx, selectedLang, bIdx, false);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                      isActiveBeat
                        ? 'bg-amber-100/95 border-amber-400 shadow-xs'
                        : 'bg-amber-50/75 hover:bg-amber-100/60 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black text-amber-950 flex items-center gap-1.5">
                        <span className="text-sm">{profile.emoji}</span>
                        <span>{profile.label}</span>
                      </span>
                      <Volume2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActiveBeat ? 'text-amber-700' : 'text-slate-400'
                        }`}
                      />
                    </div>
                    <p className="text-sm sm:text-base font-bold leading-relaxed">
                      {renderKaraokeWords(beat.text, activeWord, isActiveBeat)}
                    </p>
                  </button>
                );
              })}

              {pageIdx === story.pageVisuals.length - 1 && (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{localizedStory.moral}</span>
                  </div>

                  {/* Interactive End-of-Story Quiz */}
                  {(() => {
                    const correctStory = story;
                    const distractors = KIDS_STORIES.filter((s) => s.id !== correctStory.id).slice(0, 2);
                    const options = [correctStory, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
                    const storyQuizKey = `${correctStory.id}_${selectedLang}`;
                    const solved = quizSolvedKey === storyQuizKey;
                    const promptLabel =
                      selectedLang === 'hi'
                        ? 'सही कहानी का चित्र चुनें! (+5 ⭐)'
                        : 'Quick Quiz: Who starred in this story? (+5 ⭐)';

                    return (
                      <div className="p-3.5 rounded-2xl bg-indigo-50/80 border-2 border-indigo-200 space-y-2">
                        <div className="text-xs font-black text-indigo-950 flex items-center justify-between gap-2">
                          <span>🧠 {promptLabel}</span>
                          {solved && <span className="text-emerald-700">✓ +5 Stars!</span>}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {options.map((opt, oIdx) => {
                            const optLoc = opt.translations[selectedLang] || opt.translations.en;
                            const isCorrect = opt.id === correctStory.id;
                            const isPicked = quizAnswerIdx === oIdx;
                            return (
                              <motion.button
                                key={opt.id}
                                type="button"
                                data-magic-fx="custom"
                                whileHover={{ y: -2, scale: 1.03 }}
                                whileTap={{ scale: 0.92 }}
                                transition={BOUNCY_CARD_SPRING}
                                onClick={(e) => {
                                  setQuizAnswerIdx(oIdx);
                                  if (isCorrect) {
                                    sounds.playFanfare();
                                    triggerMagicBurstFromElement(e.currentTarget, 'spell', '#10B981', {
                                      x: e.clientX,
                                      y: e.clientY,
                                    });
                                    fireWandConfetti({ particleCount: 50, spread: 68, origin: { y: 0.7 } });
                                    if (!solved) {
                                      setQuizSolvedKey(storyQuizKey);
                                      onStarEarned(5);
                                    }
                                    speakText(
                                      selectedLang === 'hi'
                                        ? `शाबाश! बिल्कुल सही जवाब!`
                                        : `Shabash! Yes, ${optLoc.title}! Plus 5 stars!`,
                                      { lang: langInfo.locale }
                                    );
                                  } else {
                                    sounds.playBoing();
                                    speakText(
                                      selectedLang === 'hi'
                                        ? 'फिर से कोशिश करो!'
                                        : 'Nice try! Tap the matching hero!',
                                      { lang: langInfo.locale }
                                    );
                                  }
                                }}
                                className={`cartoon-btn-3d p-2 rounded-xl border-2 text-center flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                                  isPicked && isCorrect
                                    ? 'bg-emerald-500 text-white border-emerald-700'
                                    : isPicked && !isCorrect
                                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                                    : 'bg-white text-slate-800 border-indigo-200 hover:bg-indigo-100/60'
                                }`}
                              >
                                <span className="text-2xl">{opt.emoji}</span>
                                <span className="text-[10px] font-black leading-tight line-clamp-2">
                                  {optLoc.title}
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
              </div>
            </div>

            {/* Reading Speed Control */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/70 px-3 py-2 rounded-2xl border border-amber-200">
              <span className="text-[11px] font-black text-amber-950">
                Reading Speed:
              </span>
              <div className="flex items-center gap-1.5">
                {[
                  { rate: 0.8, label: '🐢 Slow' },
                  { rate: 0.96, label: '🐰 Normal' },
                  { rate: 1.15, label: '🚀 Fun Fast' },
                ].map((spd) => (
                  <button
                    key={spd.rate}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setReadingSpeed(spd.rate);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                      readingSpeed === spd.rate
                        ? 'bg-amber-400 text-amber-950 border-amber-600 shadow-xs'
                        : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {spd.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reader Controls */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (pageIdx > 0) {
                    setIsAutoReading(false);
                    cancelAllPlayback();
                    sounds.playTap();
                    setPageIdx((p) => p - 1);
                  }
                }}
                disabled={pageIdx === 0}
                className="cartoon-btn-3d px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-black border-b-2 border-slate-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev Page</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isReadingPage && !isAutoReading) {
                    cancelAllPlayback();
                  } else {
                    setIsAutoReading(false);
                    narrateStoryPage(storyIdx, pageIdx, selectedLang, 0, true);
                  }
                }}
                className={`cartoon-btn-3d px-4 py-2.5 rounded-2xl text-xs font-black border-b-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isReadingPage && !isAutoReading
                    ? 'bg-rose-500 text-white border-rose-700'
                    : 'bg-amber-400 hover:bg-amber-300 text-amber-950 border-amber-600'
                }`}
              >
                {isReadingPage && !isAutoReading ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Read ({langInfo.nativeLabel})</span>
                  </>
                )}
              </button>

              {pageIdx < story.pageVisuals.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoReading(false);
                    cancelAllPlayback();
                    sounds.playTap();
                    setPageIdx((p) => p + 1);
                  }}
                  className="cartoon-btn-3d px-3.5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black border-b-2 border-emerald-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Next Page</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishStoryCheer(story, selectedLang)}
                  className="cartoon-btn-3d px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-black border-b-2 border-orange-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Finish (+5 ⭐)</span>
                </button>
              )}
            </div>

            {/* Bottom Prev / Next Story Bar */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-100">
              <button
                type="button"
                onClick={() => {
                  setIsAutoReading(false);
                  cancelAllPlayback();
                  sounds.playTap();
                  setStoryIdx((i) => (i - 1 + KIDS_STORIES.length) % KIDS_STORIES.length);
                  setPageIdx(0);
                }}
                className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-black border-b-2 border-amber-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Prev Story</span>
              </button>
              <span className="text-xs font-black text-amber-900 px-2 tabular-nums whitespace-nowrap">
                Story {storyIdx + 1} / {KIDS_STORIES.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsAutoReading(false);
                  cancelAllPlayback();
                  sounds.playTap();
                  setStoryIdx((i) => (i + 1) % KIDS_STORIES.length);
                  setPageIdx(0);
                }}
                className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-amber-950 text-xs font-black border-b-2 border-orange-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Next Story</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: POEMS & RHYMES */}
      {mode === 'poems' && (
        <div className="max-w-6xl w-full mx-auto space-y-3.5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {KIDS_POEMS.map((pm, idx) => {
              const selected = idx === poemIdx;
              const pLoc = pm.translations[selectedLang] || pm.translations.en;
              return (
                <motion.button
                  key={pm.id}
                  type="button"
                  data-magic-fx="custom"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.93 }}
                  transition={BOUNCY_CARD_SPRING}
                  onClick={(e) => {
                    sounds.playTap();
                    cancelAllPlayback();
                    setPoemIdx(idx);
                    triggerMagicBurstFromElement(e.currentTarget, 'spark', '#6366F1', {
                      x: e.clientX,
                      y: e.clientY,
                    });
                  }}
                  className={`px-3.5 py-2 rounded-2xl border-2 border-b-4 text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-gradient-to-b from-indigo-500 to-indigo-700 text-white border-indigo-900 shadow-sm'
                      : 'bg-white/92 text-slate-700 border-white hover:bg-indigo-50'
                  }`}
                >
                  <span>{pm.emoji}</span>
                  <span>{pLoc.title}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="ui-8d-card-spring rounded-[30px] p-4 sm:p-5 border border-white/95 space-y-4">
            <div
              className={`p-4 rounded-2xl bg-gradient-to-r ${poem.gradient} border border-white/90 shadow-xs flex items-center justify-between gap-3`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-4xl shrink-0">{poem.emoji}</span>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-slate-600">
                    {langInfo.flag} {langInfo.nativeLabel}{' '}
                    {multiVoiceEnabled ? 'Multi-Voice Karaoke' : 'Poem & Rhyme'}
                  </div>
                  <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg font-bold text-[#1A2B49] truncate">
                    {localizedPoem.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={startPoemRecitation}
                className={`cartoon-btn-3d px-4 py-2.5 rounded-2xl text-xs font-black border-b-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  isRecitingPoem
                    ? 'bg-rose-500 text-white border-rose-700'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-800'
                }`}
              >
                {isRecitingPoem ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>{isRecitingPoem ? 'Stop Poem' : 'Recite Poem'}</span>
              </button>
            </div>

            {/* Two-Column Poem Stage */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {(poem.poemSvgScene || (poem.poemImage && !failedImages[`poem_${poem.id}`])) && (
                <motion.div
                  key={`poem-art-${poem.id}`}
                  initial={{ opacity: 1, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`lg:col-span-5 relative w-full h-52 sm:h-64 lg:h-72 rounded-2xl overflow-hidden border-2 border-indigo-200 shadow-sm bg-gradient-to-br ${poem.gradient}`}
                >
                  {poem.poemImage && !failedImages[`poem_${poem.id}`] ? (
                    <img
                      src={poem.poemImage}
                      alt={localizedPoem.title}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((p) => ({ ...p, [`poem_${poem.id}`]: true }))
                      }
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                  ) : poem.poemSvgScene ? (
                    <StorySceneIllustration
                      sceneId={poem.poemSvgScene}
                      title={localizedPoem.title}
                    />
                  ) : null}
                  <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
                </motion.div>
              )}

              {/* Interactive Karaoke Poem Lines */}
              <div className={`${(poem.poemSvgScene || (poem.poemImage && !failedImages[`poem_${poem.id}`])) ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-2`}>
                {localizedPoem.lines.map((line, idx) => {
                  const rawRole = poem.lineRoles[idx % poem.lineRoles.length] || 'narrator';
                  const effectiveRole = multiVoiceEnabled ? rawRole : 'narrator';
                  const roleProfile = VOICE_CHARACTER_PROFILES[effectiveRole];
                  const isLineActive = poemKaraoke?.lineIndex === idx;
                  const activeWord = isLineActive && poemKaraoke ? poemKaraoke.wordIndex : -1;

                  return (
                    <button
                      key={`${poem.id}-l${idx}`}
                      type="button"
                      onClick={() => {
                        setIsRecitingPoem(false);
                        playPoemLine(idx, false);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isLineActive
                          ? 'bg-amber-100 border-amber-400 text-amber-950 scale-[1.01] shadow-xs'
                          : 'bg-slate-50/80 hover:bg-indigo-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="text-[10px] font-black text-indigo-700 flex items-center gap-1">
                          <span>{roleProfile.emoji}</span>
                          <span>{roleProfile.label}</span>
                        </div>
                        <div className="text-sm sm:text-base font-bold leading-snug">
                          {renderKaraokeWords(line, activeWord, isLineActive)}
                        </div>
                      </div>
                      <Volume2
                        className={`w-4 h-4 shrink-0 ${
                          isLineActive ? 'text-amber-700' : 'text-slate-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Prev / Next Poem Bar */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-indigo-100">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  cancelAllPlayback();
                  setPoemIdx((p) => (p - 1 + KIDS_POEMS.length) % KIDS_POEMS.length);
                }}
                className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-950 text-xs font-black border-b-2 border-indigo-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Prev Poem</span>
              </button>
              <span className="text-xs font-black text-indigo-900 px-2 tabular-nums whitespace-nowrap">
                Poem {poemIdx + 1} / {KIDS_POEMS.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  cancelAllPlayback();
                  setPoemIdx((p) => (p + 1) % KIDS_POEMS.length);
                }}
                className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black border-b-2 border-indigo-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Next Poem</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
      <AdMobBanner className="mt-3" />
    </div>
  );
};
