import React, { useState, useMemo } from 'react';
import { Volume2, Lightbulb, Flame, Sparkles, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import clockTimeHeroBuddy from '../assets/images/live_clock_owl_8d_1798358837048.jpg';

interface ClockGameScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

interface RoutinePreset {
  label: string;
  emoji: string;
  hour: number; // 1-12
  minute: number; // 0 or 30
  period: 'AM' | 'PM';
  story: string;
}

const ROUTINE_PRESETS: RoutinePreset[] = [
  { label: 'Breakfast', emoji: '🥞', hour: 7, minute: 0, period: 'AM', story: 'Subah 7 baje! Yummy nashte ka time!' },
  { label: 'School', emoji: '🎒', hour: 9, minute: 0, period: 'AM', story: 'Subah 9 baje! School aur masti ka time!' },
  { label: 'Lunch', emoji: '🥪', hour: 12, minute: 0, period: 'PM', story: 'Dopahar 12 baje! Tasty lunch ka time!' },
  { label: 'Playtime', emoji: '⚽', hour: 4, minute: 30, period: 'PM', story: 'Shaam 4 bajkar 30 minute! Khelne ka time!' },
  { label: 'Bedtime', emoji: '🌙', hour: 8, minute: 0, period: 'PM', story: 'Raat 8 baje! Meethe sapno aur sone ka time!' },
];

interface QuizTimeQuestion {
  hour: number;
  minute: number;
  display: string;
  spoken: string;
  choices: string[];
}

function formatClock(hour: number, minute: number): string {
  return `${hour}:${minute === 0 ? '00' : '30'}`;
}

function speakClockTime(hour: number, minute: number): string {
  return minute === 0 ? `${hour} o'clock` : `${hour} thirty`;
}

function generateTimeQuiz(): QuizTimeQuestion {
  const hour = Math.floor(Math.random() * 12) + 1;
  const minute = Math.random() > 0.45 ? 0 : 30;
  const answer = formatClock(hour, minute);
  const choices = new Set<string>([answer]);
  while (choices.size < 3) {
    const h = Math.floor(Math.random() * 12) + 1;
    const m = Math.random() > 0.5 ? 0 : 30;
    choices.add(formatClock(h, m));
  }
  return {
    hour,
    minute,
    display: answer,
    spoken: speakClockTime(hour, minute),
    choices: Array.from(choices).sort(() => Math.random() - 0.5),
  };
}

const AnalogClockFace: React.FC<{ hour: number; minute: number; isNight?: boolean }> = ({
  hour,
  minute,
  isNight = false,
}) => {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;

  return (
    <svg viewBox="0 0 220 220" className="w-48 h-48 sm:w-56 sm:h-56 drop-shadow-[0_14px_24px_rgba(38,54,80,0.22)] select-none">
      <defs>
        <linearGradient id="clockGlassSheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Outer Rim */}
      <circle
        cx="110"
        cy="110"
        r="102"
        fill={isNight ? '#1E293B' : '#FFFDF8'}
        stroke={isNight ? '#818CF8' : '#FB7185'}
        strokeWidth="10"
      />
      {/* Inner Accent Ring */}
      <circle
        cx="110"
        cy="110"
        r="90"
        fill="none"
        stroke={isNight ? '#334155' : '#FDE68A'}
        strokeWidth="2.5"
        strokeDasharray="4 4"
      />
      {/* Soft Glossy Glass Arc */}
      <ellipse cx="110" cy="68" rx="68" ry="38" fill="url(#clockGlassSheen)" />

      {/* Numbers 1-12 */}
      {Array.from({ length: 12 }, (_, idx) => {
        const num = idx + 1;
        const angle = ((num * 30 - 90) * Math.PI) / 180;
        const x = 110 + Math.cos(angle) * 73;
        const y = 110 + Math.sin(angle) * 73;
        return (
          <text
            key={num}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={isNight ? '#F8FAFC' : '#1E293B'}
            fontSize="16"
            fontWeight="700"
            style={{ fontFamily: 'Fredoka, Nunito, sans-serif' }}
          >
            {num}
          </text>
        );
      })}

      {/* Cute Smiling Face */}
      <circle cx="96" cy="98" r="3.5" fill={isNight ? '#CBD5E1' : '#334155'} />
      <circle cx="124" cy="98" r="3.5" fill={isNight ? '#CBD5E1' : '#334155'} />
      <path
        d="M 100 124 Q 110 133 120 124"
        fill="none"
        stroke={isNight ? '#F472B6' : '#FB7185'}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Short Coral Hour Hand */}
      <g transform={`rotate(${hourAngle} 110 110)`}>
        <line
          x1="110"
          y1="114"
          x2="110"
          y2="66"
          stroke="#F43F5E"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
      </g>

      {/* Long Sky-Blue Minute Hand */}
      <g transform={`rotate(${minuteAngle} 110 110)`}>
        <line
          x1="110"
          y1="116"
          x2="110"
          y2="42"
          stroke="#0284C7"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </g>

      {/* Center Pin */}
      <circle cx="110" cy="110" r="8.5" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
    </svg>
  );
};

export const ClockGameScreen: React.FC<ClockGameScreenProps> = ({ onBack, onStarEarned }) => {
  const [mode, setMode] = useState<'explore' | 'quiz'>('explore');
  const [hour, setHour] = useState<number>(9);
  const [minute, setMinute] = useState<number>(0);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');


  const [quiz, setQuiz] = useState<QuizTimeQuestion>(() => generateTimeQuiz());
  const [quizStatus, setQuizStatus] = useState<'playing' | 'won' | 'wrong'>('playing');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const activeTimeLabel = useMemo(() => `${formatClock(hour, minute)} ${period}`, [hour, minute, period]);
  const isNight = period === 'PM' && (hour >= 7 && hour < 12);

  const stepHour = (delta: number) => {
    sounds.playPop();
    let next = hour + delta;
    if (next > 12) next -= 12;
    if (next < 1) next += 12;
    setHour(next);
    speakText(`Ab ghadi mein ${speakClockTime(next, minute)} baje hain!`);
  };

  const toggleHalfHour = () => {
    sounds.playPop();
    const nextMin = minute === 0 ? 30 : 0;
    setMinute(nextMin);
    speakText(`Ab ghadi mein ${speakClockTime(hour, nextMin)} baje hain!`);
  };

  const handleQuizPick = (choice: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (quizStatus === 'won') return;
    setSelectedChoice(choice);

    if (choice === quiz.display) {
      setQuizStatus('won');
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setSolvedCount((p) => p + 1);
      const isBonus = nextStreak % 3 === 0;
      const reward = isBonus ? 5 : 3;

      sounds.playFanfare();
      confetti({ particleCount: isBonus ? 75 : 48, spread: 70, origin: { y: 0.62 } });
      onStarEarned(reward);
      recordMissionProgress('numbers', 1);
      triggerStarFlight({
        amount: reward,
        sourceElement: e.currentTarget,
        label: isBonus ? 'Time Streak!' : 'Time Hero!',
      });
      speakText(`Shabash! Bilkul sahi time: ${quiz.spoken}!`);

      setTimeout(() => {
        setQuiz(generateTimeQuiz());
        setQuizStatus('playing');
        setSelectedChoice(null);
        setShowHint(false);
      }, 1500);
    } else {
      setQuizStatus('wrong');
      setStreak(0);
      setShowHint(true);
      sounds.playBoing();
      speakText(`Arre nahi! ${choice} nahi hai. Chhota coral hand dekho!`);
      setTimeout(() => setQuizStatus('playing'), 650);
    }
  };

  return (
    <div className="flex-1 w-full bg-transparent text-[#263650] p-3 sm:p-5 flex flex-col overflow-y-auto select-none">
      <div className="max-w-5xl w-full mx-auto space-y-3.5 pb-4">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={clockTimeHeroBuddy}
        imageAlt="Friendly 3D cartoon owl beside a magical wooden cuckoo clock"
        kicker="TELL THE TIME"
        title="Clock & Time Hero"
        subtitle={
          mode === 'explore'
            ? 'Move the clock hands to learn analog & digital time!'
            : `Clocks Solved: ${solvedCount} · Read the hands and pick the right time!`
        }
        voiceGuide="Clock and Time Hero mein swagat hai! Ghadi ki sooi hilao aur sahi time seekho!"
        borderClassName="border-white/90"
        bgClassName="bg-gradient-to-br from-rose-100 to-amber-100"
        rightSlot={
          <div className="min-h-[44px] px-3.5 rounded-[16px] bg-gradient-to-b from-amber-200 to-amber-400 border border-amber-300 border-b-[3px] border-b-amber-600 text-amber-950 font-black text-xs flex items-center gap-1.5 shadow-md tabular-nums">
            <Flame className="w-4 h-4 text-orange-600 fill-orange-500" />
            <span>{streak}</span>
          </div>
        }
      />

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-[22px] border-2 border-rose-100 shadow-[0_8px_20px_-10px_rgba(38,54,80,0.18)] shrink-0">
        <button
          onClick={() => {
            sounds.playPop();
            setMode('explore');
          }}
          className={`min-h-[44px] rounded-[16px] text-xs sm:text-sm font-black transition-all cursor-pointer ${
            mode === 'explore'
              ? 'bg-gradient-to-b from-rose-400 to-pink-600 text-white border-b-[3px] border-pink-800 shadow-sm'
              : 'text-[#263650] hover:bg-rose-50/80'
          }`}
        >
          🕰️ Explore Clock
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            const q = generateTimeQuiz();
            setQuiz(q);
            setQuizStatus('playing');
            setSelectedChoice(null);
            setShowHint(false);
            setMode('quiz');
            speakText('Ghadi mein kitne baje hain? Sahi time chuno!');
          }}
          className={`min-h-[44px] rounded-[16px] text-xs sm:text-sm font-black transition-all cursor-pointer ${
            mode === 'quiz'
              ? 'bg-gradient-to-b from-indigo-400 to-violet-600 text-white border-b-[3px] border-violet-800 shadow-sm'
              : 'text-[#263650] hover:bg-rose-50/80'
          }`}
        >
          🎯 Time Challenge
        </button>
      </div>

      {mode === 'explore' ? (
        <div className="ks-home-section-glass rounded-[30px] p-4 sm:p-6 border-2 border-white/95 shadow-[0_16px_34px_-16px_rgba(38,54,80,0.2)] flex-1 flex flex-col justify-between items-center gap-3.5">
          {/* Hand Guide Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-black bg-white/85 px-4 py-1.5 rounded-full border border-white/95 shadow-xs">
            <span className="flex items-center gap-1.5 text-rose-700">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block shadow-xs" /> Short = Hour
            </span>
            <span className="flex items-center gap-1.5 text-sky-700">
              <span className="w-3 h-3 rounded-full bg-sky-600 inline-block shadow-xs" /> Long = Minute
            </span>
          </div>

          <AnalogClockFace hour={hour} minute={minute} isNight={isNight} />

          {/* Digital Readout + Speak */}
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-b from-slate-800 to-slate-950 text-amber-300 font-bold font-['Fredoka',sans-serif] text-2xl sm:text-3xl px-6 py-2 rounded-[20px] border-2 border-slate-600/80 tracking-wider tabular-nums shadow-[inset_0_2px_8px_rgba(0,0,0,0.45),0_8px_18px_-8px_rgba(15,23,42,0.5)]">
              {activeTimeLabel}
            </div>
            <button
              onClick={() => {
                sounds.playPop();
                speakText(`It is ${speakClockTime(hour, minute)} ${period === 'AM' ? 'in the morning' : 'in the afternoon'}`);
              }}
              className="cartoon-btn-3d w-12 h-12 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center border-b-3 border-sky-700 cursor-pointer"
              aria-label="Speak time"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Hour & Minute Controls */}
          <div className="w-full grid grid-cols-4 gap-2">
            <button
              onClick={() => stepHour(-1)}
              className="cartoon-btn-3d min-h-[44px] rounded-2xl bg-rose-100 hover:bg-rose-200 text-rose-950 font-black text-xs border-b-2 border-rose-300 cursor-pointer"
            >
              -1 Hr
            </button>
            <button
              onClick={() => stepHour(1)}
              className="cartoon-btn-3d min-h-[44px] rounded-2xl bg-rose-100 hover:bg-rose-200 text-rose-950 font-black text-xs border-b-2 border-rose-300 cursor-pointer"
            >
              +1 Hr
            </button>
            <button
              onClick={toggleHalfHour}
              className="cartoon-btn-3d min-h-[44px] rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-950 font-black text-xs border-b-2 border-sky-300 cursor-pointer"
            >
              :{minute === 0 ? '30' : '00'}
            </button>
            <button
              onClick={() => {
                sounds.playTap();
                setPeriod((p) => (p === 'AM' ? 'PM' : 'AM'));
              }}
              className="cartoon-btn-3d min-h-[44px] rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs border-b-2 border-amber-300 cursor-pointer"
            >
              {period === 'AM' ? '☀️ AM' : '🌙 PM'}
            </button>
          </div>

          {/* Daily Routine Quick Buttons */}
          <div className="w-full space-y-1.5">
            <p className="text-[11px] font-black text-slate-600 text-center">Daily Routines</p>
            <div className="grid grid-cols-5 gap-1.5">
              {ROUTINE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => {
                    sounds.playChime();
                    setHour(preset.hour);
                    setMinute(preset.minute);
                    setPeriod(preset.period);
                    speakText(preset.story);
                  }}
                  className="cartoon-btn-3d p-1.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex flex-col items-center text-center cursor-pointer min-h-[58px] justify-center"
                >
                  <span className="text-xl">{preset.emoji}</span>
                  <span className="text-[9px] font-black text-amber-950 mt-0.5 truncate max-w-full">
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Prev / Next Routine & Mode Switch */}
          <div className="w-full pt-2.5 border-t border-white/80 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.playChime();
                const idx = ROUTINE_PRESETS.findIndex((p) => p.hour === hour && p.minute === minute && p.period === period);
                const prevIdx = idx <= 0 ? ROUTINE_PRESETS.length - 1 : idx - 1;
                const preset = ROUTINE_PRESETS[prevIdx];
                setHour(preset.hour);
                setMinute(preset.minute);
                setPeriod(preset.period);
                speakText(preset.story);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 min-w-[120px] px-3 py-2 rounded-2xl bg-white/95 hover:bg-amber-50 text-amber-950 font-black text-xs border border-amber-200 border-b-[3px] border-b-amber-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>Prev Routine</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playChime();
                const idx = ROUTINE_PRESETS.findIndex((p) => p.hour === hour && p.minute === minute && p.period === period);
                const nextIdx = (idx + 1) % ROUTINE_PRESETS.length;
                const preset = ROUTINE_PRESETS[nextIdx];
                setHour(preset.hour);
                setMinute(preset.minute);
                setPeriod(preset.period);
                speakText(preset.story);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 min-w-[120px] px-3 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-amber-950 font-black text-xs border border-amber-200 border-b-[3px] border-b-orange-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Next Routine</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setMode('quiz');
                speakText(`Ghadi mein kitne baje hain? Sahi time chuno!`);
              }}
              className="cartoon-btn-3d min-h-[44px] w-full sm:w-auto px-4 py-2 rounded-2xl bg-gradient-to-b from-indigo-400 to-indigo-600 hover:from-indigo-300 hover:to-indigo-500 text-white font-black text-xs border border-indigo-300 border-b-[3px] border-b-indigo-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Next: Quiz</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      ) : (
        <div className="ks-home-section-glass rounded-[30px] p-4 sm:p-6 border-2 border-white/95 shadow-[0_16px_34px_-16px_rgba(38,54,80,0.2)] flex-1 flex flex-col justify-between items-center gap-4">
          <div className="w-full flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-black text-indigo-950 bg-white/90 px-3.5 py-1.5 rounded-full border border-indigo-200 shadow-xs flex items-center gap-1.5">
              <Clock className="w-4 h-4 shrink-0 text-indigo-600" /> What time is it?
            </span>
            <button
              onClick={() => {
                sounds.playChime();
                setShowHint(true);
                speakText(`Dekho! Chhota coral hand ${quiz.hour} ke paas hai!`);
              }}
              className={`cartoon-btn-3d min-h-[44px] px-4 py-1.5 rounded-full border border-b-[3px] text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                showHint
                  ? 'bg-amber-300 text-amber-950 border-amber-500 border-b-amber-700'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300 border-b-amber-400'
              }`}
            >
              <Lightbulb className="w-4 h-4 shrink-0" />
              <span>Hint</span>
            </button>
          </div>

          <AnalogClockFace hour={quiz.hour} minute={quiz.minute} />

          {showHint && (
            <div className="w-full bg-amber-50/95 border-2 border-amber-300 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-black text-amber-950 text-center shadow-xs">
              💡 Short hand points near <strong>{quiz.hour}</strong>, long hand points to{' '}
              <strong>{quiz.minute === 0 ? '12 (:00)' : '6 (:30)'}</strong>!
            </div>
          )}

          <div className="w-full grid grid-cols-3 gap-2.5 sm:gap-3.5">
            {quiz.choices.map((choice) => {
              const isSelected = selectedChoice === choice;
              const isRight = quizStatus === 'won' && choice === quiz.display;
              const isWrong = quizStatus === 'wrong' && isSelected;
              return (
                <button
                  key={choice}
                  disabled={quizStatus === 'won'}
                  onClick={(e) => handleQuizPick(choice, e)}
                  className={`cartoon-btn-3d min-h-[72px] rounded-[22px] border-2 font-bold font-['Fredoka',sans-serif] text-xl sm:text-2xl tabular-nums transition-all cursor-pointer ${
                    isRight
                      ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-emerald-200 border-b-4 border-b-emerald-800 text-white shadow-md scale-105'
                      : isWrong
                      ? 'bg-rose-100 border-rose-500 border-b-4 border-b-rose-600 text-rose-900 animate-shake'
                      : 'bg-gradient-to-b from-white via-indigo-50/70 to-violet-100/80 border-indigo-300 border-b-4 border-b-indigo-600 text-indigo-950 shadow-[0_8px_16px_-8px_rgba(79,70,229,0.4)]'
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              sounds.playPop();
              setQuiz(generateTimeQuiz());
              setQuizStatus('playing');
              setSelectedChoice(null);
              setShowHint(false);
            }}
            className="cartoon-btn-3d w-full min-h-[48px] rounded-[20px] bg-gradient-to-b from-indigo-400 to-violet-600 hover:from-indigo-300 hover:to-violet-500 text-white font-black text-sm border border-indigo-200 border-b-4 border-b-indigo-800 flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>Next Clock Challenge</span>
          </button>
        </div>
      )}
      <AdMobBanner className="mt-2" />
      </div>
    </div>
  );
};
