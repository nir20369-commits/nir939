import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Sparkles, BookOpen, PenTool, HelpCircle, Play, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { GuidedTracingPad } from '../components/GuidedTracingPad';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { fireWandConfetti } from '../components/ConfettiExplosion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import {
  SWAR_LIST,
  CONSONANTS_LIST,
  buildBarakhadiRow,
  ConsonantItem,
} from '../data/barakhadiData';
import barakhadiHeroBanner from '../assets/images/barakhadi_hero_banner_1797418903504.jpg';

interface BarakhadiScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

type BarakhadiTab = 'barakhadi' | 'swar' | 'trace' | 'quiz';
type BarakhadiAudioMode = 'hi' | 'bilingual' | 'en';

export const BarakhadiScreen: React.FC<BarakhadiScreenProps> = ({ onStarEarned }) => {
  const [activeTab, setActiveTab] = useState<BarakhadiTab>('barakhadi');
  const [audioMode, setAudioMode] = useState<BarakhadiAudioMode>('hi');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeMatraIdx, setActiveMatraIdx] = useState(0);
  const [isAutoPlayingRow, setIsAutoPlayingRow] = useState(false);

  // Guided tracing mode toggle (Barakhadi syllables vs Swar vowels)
  const [traceMode, setTraceMode] = useState<'syllable' | 'swar'>('syllable');
  const [selectedSwarIdx, setSelectedSwarIdx] = useState(0);

  // Quiz state
  const [quizTarget, setQuizTarget] = useState<{ syllable: string; roman: string } | null>(null);
  const [quizOptions, setQuizOptions] = useState<{ syllable: string; roman: string }[]>([]);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const activeConsonant: ConsonantItem = CONSONANTS_LIST[selectedIdx] || CONSONANTS_LIST[0];
  const barakhadiRow = buildBarakhadiRow(activeConsonant);
  const currentSyllable = barakhadiRow[activeMatraIdx] || barakhadiRow[0];

  const speakHindi = (hindiText: string, englishFallback?: string) => {
    if (audioMode === 'en' && englishFallback) {
      speakText(englishFallback, { lang: 'en-US', pitch: 1.05, rate: 0.92 });
      return;
    }
    if (audioMode === 'bilingual' && englishFallback) {
      speakText(hindiText, {
        lang: 'hi-IN',
        pitch: 1.04,
        rate: 0.88,
        onEnd: () => {
          speakText(englishFallback, { lang: 'en-US', pitch: 1.05, rate: 0.94 });
        },
      });
      return;
    }
    speakText(hindiText, { lang: 'hi-IN', pitch: 1.04, rate: 0.88 });
  };

  useEffect(() => {
    setActiveMatraIdx(0);
  }, [selectedIdx]);

  // Auto-play full 12-syllable Barakhadi sequence
  useEffect(() => {
    if (!isAutoPlayingRow) return;
    let idx = 0;
    setActiveMatraIdx(0);
    speakHindi(barakhadiRow[0].syllable);

    const timer = window.setInterval(() => {
      idx += 1;
      if (idx >= barakhadiRow.length) {
        window.clearInterval(timer);
        setIsAutoPlayingRow(false);
        sounds.playChime();
        fireWandConfetti({ particleCount: 45, spread: 70, origin: { y: 0.62 } });
        onStarEarned(3);
        recordMissionProgress('abc', 1);
        return;
      }
      setActiveMatraIdx(idx);
      sounds.playTap();
      speakHindi(barakhadiRow[idx].syllable);
    }, 1050);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoPlayingRow, selectedIdx]);

  // Quiz Setup
  const setupQuiz = () => {
    const row = buildBarakhadiRow(activeConsonant);
    const target = row[Math.floor(Math.random() * row.length)];
    const pool = new Set([target]);
    while (pool.size < 4) {
      pool.add(row[Math.floor(Math.random() * row.length)]);
    }
    const opts = Array.from(pool).sort(() => Math.random() - 0.5);
    setQuizTarget(target);
    setQuizOptions(opts);
    setQuizFeedback(null);
    speakHindi(`पहचानो ${target.syllable}`);
  };

  useEffect(() => {
    if (activeTab === 'quiz') {
      setupQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedIdx]);

  const handleQuizPick = (
    opt: { syllable: string; roman: string },
    e?: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!quizTarget) return;
    if (opt.syllable === quizTarget.syllable) {
      sounds.playFanfare();
      onStarEarned(4);
      recordMissionProgress('abc', 1);
      if (e?.currentTarget) {
        triggerMagicBurstFromElement(e.currentTarget, 'spell', '#F97316', {
          x: e.clientX,
          y: e.clientY,
        });
      }
      setQuizFeedback({
        ok: true,
        msg: `शाबाश! सही जवाब "${opt.syllable}" (${opt.roman})! +4 Stars`,
      });
      speakHindi(`शाबाश! ${opt.syllable}`);
      fireWandConfetti({ particleCount: 55, spread: 68, origin: { y: 0.65 } });
      window.setTimeout(setupQuiz, 1500);
    } else {
      sounds.playBoing();
      setQuizFeedback({
        ok: false,
        msg: `यह "${opt.syllable}" (${opt.roman}) है! फिर से सुनकर सही अक्षर चुनें।`,
      });
      speakHindi(`यह ${opt.syllable} है`);
    }
  };

  const activeSwar = SWAR_LIST[selectedSwarIdx] || SWAR_LIST[0];

  const handleNextTraceGlyph = () => {
    if (traceMode === 'swar') {
      const nextS = (selectedSwarIdx + 1) % SWAR_LIST.length;
      setSelectedSwarIdx(nextS);
      speakHindi(SWAR_LIST[nextS].vowel, SWAR_LIST[nextS].roman);
    } else if (activeMatraIdx + 1 < barakhadiRow.length) {
      const nextM = activeMatraIdx + 1;
      setActiveMatraIdx(nextM);
      speakHindi(barakhadiRow[nextM].syllable, barakhadiRow[nextM].roman);
    } else {
      const nextIdx = (selectedIdx + 1) % CONSONANTS_LIST.length;
      setSelectedIdx(nextIdx);
      speakHindi(CONSONANTS_LIST[nextIdx].char);
    }
  };

  return (
    <div
      className="flex-1 w-full text-[#263650] p-3.5 sm:p-6 overflow-y-auto select-none"
      style={{ fontFamily: "'Nunito', 'Noto Sans Devanagari', sans-serif" }}
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* LEFT COLUMN: Lotus Banner, Voice Language Toggle & Active Consonant Spotlight */}
        <div className="lg:col-span-5 flex flex-col gap-3.5 sm:gap-4">
          <GameHeroBanner
            compact
            imageSrc={barakhadiHeroBanner}
            imageAlt="3D smiling cartoon kids learning Hindi Barakhadi letters"
            kicker="हिंदी बारहखड़ी · SWAR & VYANJAN"
            title="Hindi Barakhadi Studio"
            subtitle="Tap letters to listen clearly and trace every stroke with your finger!"
            voiceGuide={`${activeConsonant.char} से ${activeConsonant.word}. Tap any matra card to hear the sound!`}
            borderClassName="border-orange-200/90"
            bgClassName="bg-gradient-to-br from-orange-200 to-amber-200"
          />

          {/* Language Audio Mode Selector */}
          <div className="ks-home-section-glass rounded-[22px] p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-slate-700 flex items-center gap-1.5 pl-1">
              <Globe className="w-4 h-4 text-orange-600" />
              <span>Voice:</span>
            </span>
            <div className="grid grid-cols-3 gap-1.5 flex-1 min-w-[220px]">
              {[
                { id: 'hi', label: '🇮🇳 हिन्दी' },
                { id: 'bilingual', label: '🇮🇳+🇺🇸 Mix' },
                { id: 'en', label: '🇺🇸 English' },
              ].map((opt) => (
                <motion.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    setAudioMode(opt.id as BarakhadiAudioMode);
                  }}
                  className={`ui-option-tile min-h-[42px] px-2 py-1.5 rounded-xl text-xs font-black cursor-pointer flex items-center justify-center whitespace-nowrap border-2 border-b-4 ${
                    audioMode === opt.id
                      ? 'ui-option-tile-active bg-gradient-to-b from-orange-400 to-orange-600 text-white border-orange-800 shadow-sm'
                      : 'bg-white/90 hover:bg-orange-50 text-slate-800 border-orange-200/90'
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Active Consonant Spotlight Card */}
          <div className="ui-8d-card-spring rounded-[28px] p-4 sm:p-5 border border-white/95 space-y-4">
            <div className="flex items-center gap-3.5">
              <motion.button
                type="button"
                data-magic-fx="custom"
                whileHover={{ scale: 1.06, rotate: -2 }}
                whileTap={{ scale: 0.9 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => {
                  sounds.playPop();
                  triggerMagicBurstFromElement(e.currentTarget, 'card', '#F97316', {
                    x: e.clientX,
                    y: e.clientY,
                  });
                  speakHindi(
                    `${activeConsonant.char}, ${activeConsonant.char} से ${activeConsonant.word}`,
                    `${activeConsonant.romanBase}, ${activeConsonant.word} means ${activeConsonant.meaning}`
                  );
                }}
                className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 via-orange-500 to-amber-500 text-white font-black text-4xl flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(249,115,22,0.5)] border-2 border-white/80 cursor-pointer shrink-0"
                title="Tap to Hear Letter"
              >
                {currentSyllable.syllable}
              </motion.button>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-orange-800 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200/90 mb-1">
                  <span>{activeConsonant.group}</span>
                  <span>·</span>
                  <span>{currentSyllable.label}</span>
                </div>
                <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] leading-snug">
                  {activeConsonant.char} से {activeConsonant.word} ({activeConsonant.meaning}) {activeConsonant.emoji}
                </h3>
                <p className="text-xs font-extrabold text-orange-700 mt-0.5">
                  Sound: &quot;{currentSyllable.roman}&quot; · Vowel: {currentSyllable.vowel}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  speakHindi(currentSyllable.syllable, currentSyllable.roman);
                }}
                className="cartoon-btn-3d min-h-[44px] px-3 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs sm:text-sm font-black border-b-3 border-amber-300 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>Speak</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  setIsAutoPlayingRow((p) => !p);
                }}
                className={`cartoon-btn-3d min-h-[44px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-black border-b-3 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isAutoPlayingRow
                    ? 'bg-rose-500 text-white border-rose-700'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isAutoPlayingRow ? 'Stop Song' : 'Play All 12'}</span>
              </motion.button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Mode Tabs & Interactive Learning Stage */}
        <div className="lg:col-span-7 flex flex-col gap-3.5">
          {/* 8D Mode Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 ks-home-section-glass p-1.5 rounded-[22px] w-full">
            {[
              { id: 'barakhadi', label: 'Barakhadi', icon: BookOpen },
              { id: 'swar', label: 'Swar (अ-अः)', icon: Sparkles },
              { id: 'trace', label: 'Trace', icon: PenTool },
              { id: 'quiz', label: 'Quiz', icon: HelpCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setIsAutoPlayingRow(false);
                    setActiveTab(tab.id as BarakhadiTab);
                  }}
                  className={`cartoon-btn-3d min-h-[44px] px-2.5 py-1.5 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-b from-orange-400 to-orange-600 text-white border-b-3 border-orange-800 shadow-sm'
                      : 'text-slate-700 bg-white/95 hover:bg-orange-50 border border-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* TAB 1: BARAKHADI INTERACTIVE GRID */}
          {activeTab === 'barakhadi' && (
            <div className="w-full space-y-3.5">
              {/* 12 Barakhadi Tiles */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {barakhadiRow.map((tile, idx) => {
                  const active = idx === activeMatraIdx;
                  return (
                    <motion.button
                      key={tile.syllable}
                      type="button"
                      data-magic-fx="custom"
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.92 }}
                      transition={BOUNCY_CARD_SPRING}
                      onClick={(e) => {
                        setIsAutoPlayingRow(false);
                        setActiveMatraIdx(idx);
                        sounds.playPop();
                        triggerMagicBurstFromElement(e.currentTarget, 'spark', '#FB923C', {
                          x: e.clientX,
                          y: e.clientY,
                        });
                        speakHindi(tile.syllable, tile.roman);
                      }}
                      className={`ui-8d-card-spring p-3 rounded-[22px] border flex flex-col items-center justify-center cursor-pointer ${
                        active
                          ? 'bg-gradient-to-br from-orange-500 to-rose-500 text-white border-orange-300 shadow-[0_12px_24px_-8px_rgba(249,115,22,0.55)] ring-2 ring-orange-300'
                          : 'bg-white/95 hover:bg-orange-50/95 text-[#1A2B49] border-white/95'
                      }`}
                    >
                      <span className="text-3xl font-black leading-none">{tile.syllable}</span>
                      <span
                        className={`text-xs font-extrabold mt-1.5 ${
                          active ? 'text-amber-100' : 'text-orange-700'
                        }`}
                      >
                        {tile.roman} ({tile.vowel})
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Consonants Picker (क to ज्ञ) */}
              <div className="ks-home-section-glass rounded-[26px] p-3.5 space-y-2.5">
                <div className="text-xs font-black text-[#1A2B49] px-1">
                  Select Consonant (व्यंजन चुनें — {CONSONANTS_LIST.length} Letters):
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-11 gap-1.5">
                  {CONSONANTS_LIST.map((c, idx) => {
                    const isSel = idx === selectedIdx;
                    return (
                      <motion.button
                        key={c.char}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        transition={BOUNCY_TAP_SPRING}
                        onClick={() => {
                          setIsAutoPlayingRow(false);
                          setSelectedIdx(idx);
                          sounds.playTap();
                          speakHindi(c.char);
                        }}
                        className={`min-h-[42px] rounded-xl font-black text-lg cursor-pointer border transition-colors ${
                          isSel
                            ? 'bg-gradient-to-b from-orange-400 to-orange-600 text-white border-orange-700 shadow-sm scale-[1.04]'
                            : 'bg-white/90 hover:bg-orange-50 text-slate-800 border-orange-200/80'
                        }`}
                      >
                        {c.char}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SWAR (VOWELS) */}
          {activeTab === 'swar' && (
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SWAR_LIST.map((s) => (
                <motion.button
                  key={s.vowel}
                  type="button"
                  data-magic-fx="custom"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_CARD_SPRING}
                  onClick={(e) => {
                    sounds.playPop();
                    triggerMagicBurstFromElement(e.currentTarget, 'card', '#F59E0B', {
                      x: e.clientX,
                      y: e.clientY,
                    });
                    speakHindi(`${s.vowel}, ${s.vowel} से ${s.word}`, `${s.roman}, ${s.meaning}`);
                  }}
                  className="ui-8d-card-spring bg-white/95 hover:bg-amber-50/95 p-3 rounded-[22px] border border-white/95 flex items-center gap-3 text-left cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-sm">
                    {s.vowel}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-[#1A2B49] truncate">
                      {s.word} {s.emoji}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 truncate">
                      {s.meaning} · Matra: {s.matra || '—'}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {/* TAB 3: GUIDED FINGER TRACING (BARAKHADI & SWAR) */}
          {activeTab === 'trace' && (
            <div className="ui-8d-card-spring max-w-lg w-full mx-auto rounded-[28px] p-4 sm:p-5 border border-white/95 flex flex-col items-center space-y-3.5">
              {/* Switcher between Barakhadi syllables & Swar vowels */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 bg-orange-50/90 p-1 rounded-2xl border border-orange-200">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setTraceMode('syllable');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                      traceMode === 'syllable'
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'text-orange-900 hover:bg-orange-100'
                    }`}
                  >
                    Barakhadi ({activeConsonant.char})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setTraceMode('swar');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                      traceMode === 'swar'
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'text-orange-900 hover:bg-orange-100'
                    }`}
                  >
                    Swar (अ–अः)
                  </button>
                </div>
                <span className="text-xs font-black text-orange-800">
                  {traceMode === 'swar'
                    ? `${activeSwar.vowel} se ${activeSwar.word} ${activeSwar.emoji}`
                    : `${currentSyllable.syllable} (${currentSyllable.roman})`}
                </span>
              </div>

              <GuidedTracingPad
                glyph={traceMode === 'swar' ? activeSwar.vowel : currentSyllable.syllable}
                accentColor="#EA580C"
                fontFamily='"Noto Sans Devanagari", "Nunito", sans-serif'
                speechLang={audioMode === 'en' ? 'en-US' : 'hi-IN'}
                promptHint={
                  traceMode === 'swar'
                    ? `Green 1 se shuru karke "${activeSwar.vowel}" (${activeSwar.word}) trace karo!`
                    : `Green 1 se shuru karke "${currentSyllable.syllable}" (${currentSyllable.roman}) trace karo!`
                }
                offPathHint="Dotted Hindi akshar par ungli chalao — follow the green 1!"
                phonicsSpeech={
                  traceMode === 'swar'
                    ? audioMode === 'en'
                      ? `${activeSwar.roman}, ${activeSwar.meaning}`
                      : `${activeSwar.vowel}, ${activeSwar.vowel} से ${activeSwar.word}`
                    : audioMode === 'en'
                    ? currentSyllable.roman
                    : currentSyllable.syllable
                }
                praiseSpeech={
                  traceMode === 'swar'
                    ? audioMode === 'en'
                      ? `Shabash! Wonderful tracing of ${activeSwar.roman}! Plus 3 stars!`
                      : `शाबाश! बहुत सुंदर लिखा ${activeSwar.vowel}!`
                    : audioMode === 'en'
                    ? `Shabash! Wonderful tracing of ${currentSyllable.roman}! Plus 3 stars!`
                    : `शाबाश! बहुत सुंदर लिखा ${currentSyllable.syllable}!`
                }
                rewardStars={3}
                onComplete={(stars) => {
                  onStarEarned(stars);
                  recordMissionProgress('abc', 1);
                }}
                onNextAction={handleNextTraceGlyph}
                nextButtonLabel={traceMode === 'swar' ? 'Next Swar' : 'Next Syllable'}
              />

              {/* Quick Syllable / Swar Picker Strip */}
              <div className="w-full pt-2 border-t border-orange-100">
                <div className="grid grid-cols-6 gap-1.5">
                  {traceMode === 'swar'
                    ? SWAR_LIST.map((s, idx) => (
                        <button
                          key={s.vowel}
                          type="button"
                          onClick={() => {
                            sounds.playTap();
                            setSelectedSwarIdx(idx);
                            speakHindi(s.vowel, s.roman);
                          }}
                          className={`h-10 rounded-xl font-black text-lg cursor-pointer border transition-all ${
                            idx === selectedSwarIdx
                              ? 'bg-orange-500 text-white border-orange-600 shadow-xs'
                              : 'bg-orange-50 hover:bg-orange-100 text-slate-800 border-orange-200'
                          }`}
                        >
                          {s.vowel}
                        </button>
                      ))
                    : barakhadiRow.map((tile, idx) => (
                        <button
                          key={tile.syllable}
                          type="button"
                          onClick={() => {
                            sounds.playTap();
                            setActiveMatraIdx(idx);
                            speakHindi(tile.syllable, tile.roman);
                          }}
                          className={`h-10 rounded-xl font-black text-lg cursor-pointer border transition-all ${
                            idx === activeMatraIdx
                              ? 'bg-orange-500 text-white border-orange-600 shadow-xs'
                              : 'bg-orange-50 hover:bg-orange-100 text-slate-800 border-orange-200'
                          }`}
                        >
                          {tile.syllable}
                        </button>
                      ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AUDIO LISTENING QUIZ */}
          {activeTab === 'quiz' && quizTarget && (
            <div className="ui-8d-card-spring max-w-md w-full mx-auto rounded-[28px] p-5 border border-white/95 flex flex-col items-center text-center space-y-4">
              <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-base sm:text-lg font-bold text-[#1A2B49]">
                Listen &amp; Pick the Matching Barakhadi Letter!
              </h3>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  speakHindi(quizTarget.syllable);
                }}
                className="cartoon-btn-3d px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-sm flex items-center gap-2 border-b-3 border-orange-700 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                <span>Hear Sound ({quizTarget.roman})</span>
              </motion.button>

              <div className="grid grid-cols-2 gap-3 w-full">
                {quizOptions.map((opt) => (
                  <motion.button
                    key={opt.syllable}
                    type="button"
                    data-magic-fx="custom"
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.92 }}
                    transition={BOUNCY_CARD_SPRING}
                    onClick={(e) => handleQuizPick(opt, e)}
                    className="ui-8d-card-spring py-5 rounded-2xl bg-orange-50/90 hover:bg-orange-100 border-2 border-orange-300 text-[#1A2B49] font-black text-4xl cursor-pointer"
                  >
                    {opt.syllable}
                  </motion.button>
                ))}
              </div>

              {quizFeedback && (
                <div
                  className={`w-full p-2.5 rounded-xl text-xs font-black border ${
                    quizFeedback.ok
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {quizFeedback.msg}
                </div>
              )}
            </div>
          )}

          {/* Persistent Bottom Prev / Next Bar */}
          <div className="ks-home-section-glass w-full p-2 rounded-[22px] flex items-center justify-between gap-2 shrink-0 mt-auto">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                if (activeTab === 'trace') {
                  if (traceMode === 'swar') {
                    const prevS = (selectedSwarIdx - 1 + SWAR_LIST.length) % SWAR_LIST.length;
                    setSelectedSwarIdx(prevS);
                    speakHindi(SWAR_LIST[prevS].vowel, SWAR_LIST[prevS].roman);
                  } else if (activeMatraIdx > 0) {
                    const prevM = activeMatraIdx - 1;
                    setActiveMatraIdx(prevM);
                    speakHindi(barakhadiRow[prevM].syllable);
                  } else {
                    const prevIdx = (selectedIdx - 1 + CONSONANTS_LIST.length) % CONSONANTS_LIST.length;
                    setSelectedIdx(prevIdx);
                    speakHindi(CONSONANTS_LIST[prevIdx].char);
                  }
                } else if (activeTab === 'swar') {
                  setActiveTab('barakhadi');
                } else {
                  const prevIdx = (selectedIdx - 1 + CONSONANTS_LIST.length) % CONSONANTS_LIST.length;
                  setSelectedIdx(prevIdx);
                  speakHindi(CONSONANTS_LIST[prevIdx].char);
                }
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-white/95 hover:bg-orange-50 text-orange-950 font-black text-xs border border-orange-200 border-b-2 border-b-orange-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>{activeTab === 'swar' ? 'Barakhadi' : activeTab === 'trace' ? (traceMode === 'swar' ? 'Prev Swar' : 'Prev Syllable') : 'Prev Letter'}</span>
            </motion.button>

            <span className="text-xs font-black text-[#1A2B49] px-2 tabular-nums whitespace-nowrap">
              {activeTab === 'swar'
                ? `${SWAR_LIST.length} Swar`
                : activeTab === 'trace'
                ? traceMode === 'swar'
                  ? `${activeSwar.vowel} (${selectedSwarIdx + 1}/${SWAR_LIST.length})`
                  : `${currentSyllable.syllable} (${activeMatraIdx + 1}/${barakhadiRow.length})`
                : `${activeConsonant.char} (${selectedIdx + 1}/${CONSONANTS_LIST.length})`}
            </span>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                if (activeTab === 'trace') {
                  handleNextTraceGlyph();
                } else if (activeTab === 'quiz') {
                  setupQuiz();
                } else if (activeTab === 'swar') {
                  setActiveTab('trace');
                } else {
                  const nextIdx = (selectedIdx + 1) % CONSONANTS_LIST.length;
                  setSelectedIdx(nextIdx);
                  speakHindi(CONSONANTS_LIST[nextIdx].char);
                }
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-black text-xs border-b-2 border-orange-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>
                {activeTab === 'quiz'
                  ? 'Next Quiz'
                  : activeTab === 'trace'
                  ? 'Next Syllable'
                  : activeTab === 'swar'
                  ? 'Next: Trace'
                  : 'Next Letter'}
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </motion.button>
          </div>
          <AdMobBanner className="mt-1" />
        </div>
      </div>
    </div>
  );
};
