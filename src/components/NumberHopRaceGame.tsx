import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Trophy, Volume2, Star } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import numberHopHeroImg from '../assets/images/games_number_hop_hero_1797766651921.jpg';

interface NumberHopRaceGameProps {
  onStarEarned: (count: number) => void;
}

const HIGH_SCORE_KEY = 'kids_number_hop_streak_v1';

function buildStepChoices(correct: number, step: number): number[] {
  const choices = new Set<number>([correct]);
  while (choices.size < 4) {
    const delta = (Math.floor(Math.random() * 5) - 2) * step;
    const candidate = correct + (delta === 0 ? step * (choices.size + 1) : delta);
    if (candidate > 0 && candidate !== correct) {
      choices.add(candidate);
    }
  }
  return Array.from(choices).sort((a, b) => a - b);
}

export const NumberHopRaceGame: React.FC<NumberHopRaceGameProps> = ({ onStarEarned }) => {
  const [mode, setMode] = useState<'ones' | 'twos'>('ones');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrongVal, setWrongVal] = useState<number | null>(null);
  const [choices, setChoices] = useState<number[]>(() => buildStepChoices(1, 1));
  const [bestWins, setBestWins] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });

  const stepSize = mode === 'ones' ? 1 : 2;
  const totalSteps = 10;
  const sequence = Array.from({ length: totalSteps }, (_, idx) => (idx + 1) * stepSize);
  const targetNum = sequence[currentStepIdx] ?? sequence[sequence.length - 1];

  const startRace = (nextMode: 'ones' | 'twos' = mode) => {
    const sz = nextMode === 'ones' ? 1 : 2;
    sounds.playCartoonChime();
    setMode(nextMode);
    setCurrentStepIdx(0);
    setMistakes(0);
    setWrongVal(null);
    setChoices(buildStepChoices(sz, sz));
    setPhase('playing');
    speakText(
      nextMode === 'ones'
        ? 'Help the bunny hop from 1 to 10! Tap number 1!'
        : 'Skip count by twos! Tap number 2!'
    );
  };

  const handlePickNumber = (val: number) => {
    if (phase !== 'playing') return;
    if (val === targetNum) {
      sounds.playStarPopBurst(1 + currentStepIdx * 0.05);
      const nextIdx = currentStepIdx + 1;
      if (nextIdx >= totalSteps) {
        setCurrentStepIdx(totalSteps);
        setPhase('done');
        const starsReward = mistakes === 0 ? 25 : 15;
        onStarEarned(starsReward);
        markActivityCompleted('minigame_number_hop', 'minigames', 'Mini Game: Number Hop Race');
        const nextWins = bestWins + 1;
        setBestWins(nextWins);
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(nextWins));
        } catch {
          // Storage fallback
        }
        sounds.playMissionCompleteCheer();
        triggerCelebration({
          title: 'Bunny Wins!',
          subtitle: `You earned +${starsReward} Stars!`,
          icon: '🐰',
          stars: starsReward,
        });
        try {
          confetti({ particleCount: 80, spread: 95, origin: { y: 0.58 } });
        } catch {
          // Confetti fallback
        }
        speakText(`Yay! Bunny crossed the stream! You won ${starsReward} bonus stars!`);
      } else {
        setCurrentStepIdx(nextIdx);
        const upcoming = sequence[nextIdx];
        setChoices(buildStepChoices(upcoming, stepSize));
        speakText(`${val}! Next, tap ${upcoming}!`);
      }
    } else {
      sounds.playBoing();
      setMistakes((m) => m + 1);
      setWrongVal(val);
      speakText(`Try again! Find number ${targetNum}!`);
      window.setTimeout(() => setWrongVal(null), 400);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-[28px] bg-white border-2 border-[#DCE6F7] shadow-[0_14px_30px_-14px_rgba(38,54,80,0.18)] overflow-hidden">
      {/* Fresh 3D Cartoon Hero Banner */}
      <div className="relative h-36 sm:h-44 overflow-hidden bg-gradient-to-br from-[#E3F6E8] to-[#DCEEFF]">
        <img
          src={numberHopHeroImg}
          alt="Cute 3D bunny hopping across colorful stepping stones"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2438]/75 via-[#1A2438]/20 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end p-4 sm:p-5 text-white">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                Number Hop Race
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-white/90">
                Tap the next stepping stone to help Bunny hop home!
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-xs font-extrabold flex items-center gap-1.5 shrink-0 tabular-nums">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span>{bestWins} Wins</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-4">
        {phase === 'ready' && (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 bg-[#F5F8FF] p-1.5 rounded-2xl border border-[#DCE6F7] max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setMode('ones');
                }}
                className={`flex-1 min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  mode === 'ones'
                    ? 'bg-[#34A853] text-white shadow-xs'
                    : 'text-[#77859A] hover:text-[#263650]'
                }`}
              >
                Easy (1 to 10)
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setMode('twos');
                }}
                className={`flex-1 min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  mode === 'twos'
                    ? 'bg-[#9274E8] text-white shadow-xs'
                    : 'text-[#77859A] hover:text-[#263650]'
                }`}
              >
                Count by 2s
              </button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startRace(mode)}
              className="cartoon-btn-3d min-h-[52px] px-8 py-3 rounded-[18px] bg-gradient-to-b from-[#34A853] to-[#278B42] text-white font-black text-base border-b-[4px] border-b-[#1E6C33] inline-flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Start Hop Race</span>
            </motion.button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="space-y-4">
            {/* Meadow Stepping Stones Progress */}
            <div className="p-3.5 rounded-3xl bg-gradient-to-r from-[#E3F6E8] via-[#DCEEFF] to-[#FFF5D6] border-2 border-[#C8E7D2]">
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 items-center justify-items-center">
                {sequence.map((num, idx) => {
                  const done = idx < currentStepIdx;
                  const active = idx === currentStepIdx;
                  return (
                    <div
                      key={num}
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs tabular-nums border-2 transition-all relative ${
                        done
                          ? 'bg-[#34A853] text-white border-[#227A3A]'
                          : active
                          ? 'bg-white text-[#263650] border-[#4C91E8] scale-110 shadow-md ring-2 ring-[#4C91E8]/35'
                          : 'bg-white/60 text-[#77859A] border-[#CBD9F0]'
                      }`}
                    >
                      {active ? (
                        <motion.span
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.9, repeat: Infinity }}
                          className="text-base"
                        >
                          🐰
                        </motion.span>
                      ) : (
                        num
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prompt Bar */}
            <div className="flex items-center justify-between gap-3 bg-[#F5F8FF] border border-[#DCE6F7] rounded-2xl p-3">
              <div>
                <div className="text-[11px] font-bold text-[#77859A]">
                  {mode === 'ones' ? 'Count in Order' : 'Skip Count by 2s'}
                </div>
                <div className="text-base sm:text-lg font-black text-[#263650]">
                  Tap the Next Number: <span className="text-[#4C91E8] tabular-nums">?</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakText(`Tap number ${targetNum}!`)}
                className="min-h-[44px] px-4 rounded-xl bg-[#DCEEFF] hover:bg-[#CDE4FF] text-[#2459A6] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hint</span>
              </button>
            </div>

            {/* 4 Chunky Stepping Stone Choices */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {choices.map((val) => (
                <motion.button
                  key={val}
                  type="button"
                  animate={wrongVal === val ? { x: [-6, 6, -4, 0] } : { x: 0 }}
                  transition={{ type: 'tween', duration: 0.25 }}
                  whileHover={{ y: -3, scale: 1.03 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handlePickNumber(val)}
                  className={`min-h-[84px] rounded-[22px] border-2 border-b-[5px] font-black text-3xl tabular-nums cursor-pointer shadow-sm transition-colors ${
                    wrongVal === val
                      ? 'bg-rose-100 border-rose-400 border-b-rose-600 text-rose-800'
                      : 'bg-white hover:bg-[#DCEEFF]/60 border-[#DCE6F7] border-b-[#B5CDEA] text-[#263650]'
                  }`}
                >
                  {val}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="text-center space-y-4 py-2">
            <div className="w-16 h-16 rounded-2xl bg-[#E3F6E8] border-2 border-[#34A853] mx-auto flex items-center justify-center">
              <Star className="w-9 h-9 text-[#EAB308] fill-[#FACC15]" />
            </div>
            <div>
              <h4 className="text-2xl font-black text-[#263650]">Bunny Crossed the Stream!</h4>
              <p className="text-sm font-bold text-[#77859A] mt-1 tabular-nums">
                {mistakes === 0 ? 'Perfect zero-mistake run!' : `Finished with ${mistakes} try${mistakes > 1 ? 's' : ''}!`} · Earned{' '}
                <span className="text-[#D97706] font-black">+{mistakes === 0 ? 25 : 15} ★</span>
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startRace(mode)}
              className="cartoon-btn-3d min-h-[50px] px-7 py-3 rounded-[18px] bg-[#4C91E8] hover:bg-[#3A7FD6] text-white font-black text-sm border-b-[4px] border-b-[#2B64B0] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Race Again</span>
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};
