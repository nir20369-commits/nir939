import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { RotateCcw, Sparkles, Trophy, Volume2, Users, Bot } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { markActivityCompleted } from '../services/progressDatabase';
import { triggerCelebration } from './ConfettiExplosion';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import puppyKittenBg from '../assets/images/tictactoe_puppy_kitten_8d_1798362359275.jpg';
import lionPandaBg from '../assets/images/game_arena_tictactoe_8d_1798361933555.jpg';

type Cell = 'X' | 'O' | null;
type GameMode = 'ai' | 'pvp';
type AiLevel = 'easy' | 'smart';
type MatchupId = 'puppy_kitten' | 'lion_panda' | 'bunny_fox';

interface MatchupTheme {
  id: MatchupId;
  label: string;
  bg: string;
  p1Name: string;
  p1Emoji: string;
  p1Color: string;
  p2Name: string;
  p2Emoji: string;
  p2Color: string;
  borderClass: string;
}

const MATCHUPS: MatchupTheme[] = [
  {
    id: 'puppy_kitten',
    label: 'Puppy vs Kitten',
    bg: puppyKittenBg,
    p1Name: 'Puppy',
    p1Emoji: '🐶',
    p1Color: 'text-rose-500',
    p2Name: 'Kitten',
    p2Emoji: '🐱',
    p2Color: 'text-sky-500',
    borderClass: 'border-rose-300',
  },
  {
    id: 'lion_panda',
    label: 'Lion vs Panda',
    bg: lionPandaBg,
    p1Name: 'Lion',
    p1Emoji: '🦁',
    p1Color: 'text-amber-500',
    p2Name: 'Panda',
    p2Emoji: '🐼',
    p2Color: 'text-sky-600',
    borderClass: 'border-emerald-300',
  },
  {
    id: 'bunny_fox',
    label: 'Bunny vs Fox',
    bg: puppyKittenBg,
    p1Name: 'Bunny',
    p1Emoji: '🐰',
    p1Color: 'text-pink-500',
    p2Name: 'Fox',
    p2Emoji: '🦊',
    p2Color: 'text-orange-500',
    borderClass: 'border-violet-300',
  },
];

const WIN_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const CELL_CENTERS: [number, number][] = [
  [16.6, 16.6],
  [50, 16.6],
  [83.3, 16.6],
  [16.6, 50],
  [50, 50],
  [83.3, 50],
  [16.6, 83.3],
  [50, 83.3],
  [83.3, 83.3],
];

const STATS_KEY = 'kids_jungle_tictactoe_stats_v1';

interface SavedStats {
  wins: number;
  bestStreak: number;
}

function loadStats(): SavedStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { wins: 0, bestStreak: 0 };
    const parsed = JSON.parse(raw);
    return {
      wins: Number(parsed.wins || 0) || 0,
      bestStreak: Number(parsed.bestStreak || 0) || 0,
    };
  } catch {
    return { wins: 0, bestStreak: 0 };
  }
}

function findWinner(board: Cell[]): { winner: 'X' | 'O'; line: [number, number, number] } | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as 'X' | 'O', line };
    }
  }
  return null;
}

function pickAiMove(board: Cell[], level: AiLevel): number {
  const empty = board
    .map((v, idx) => (v === null ? idx : -1))
    .filter((i) => i >= 0);
  if (empty.length === 0) return -1;

  if (level === 'easy' && Math.random() < 0.72) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'O';
    if (findWinner(copy)?.winner === 'O') return idx;
  }
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'X';
    if (findWinner(copy)?.winner === 'X') return idx;
  }
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

export const TicTacToeJungleGame: React.FC<{ onStarEarned: (count: number) => void }> = ({
  onStarEarned,
}) => {
  const [matchupId, setMatchupId] = useState<MatchupId>('puppy_kitten');
  const [mode, setMode] = useState<GameMode>('ai');
  const [aiLevel, setAiLevel] = useState<AiLevel>('easy');
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [winInfo, setWinInfo] = useState<{ winner: 'X' | 'O'; line: [number, number, number] } | null>(
    null
  );
  const [isDraw, setIsDraw] = useState(false);
  const [streak, setStreak] = useState(0);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [stats, setStats] = useState<SavedStats>(() => loadStats());
  const aiTimerRef = useRef<number | null>(null);

  const matchup = MATCHUPS.find((m) => m.id === matchupId) || MATCHUPS[0];

  const clearAiTimer = () => {
    if (aiTimerRef.current) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  };

  useEffect(() => () => clearAiTimer(), []);

  const persistWin = useCallback((nextStreak: number) => {
    setStats((prev) => {
      const updated = {
        wins: prev.wins + 1,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  const concludeMatch = useCallback(
    (nextBoard: Cell[]) => {
      const result = findWinner(nextBoard);
      if (result) {
        setWinInfo(result);
        setScores((s) => ({ ...s, [result.winner]: s[result.winner] + 1 }));
        markActivityCompleted('minigame_tictactoe_jungle', 'minigames', 'Live Game: Puppy vs Kitten Tic Tac Toe');

        const winnerName = result.winner === 'X' ? matchup.p1Name : matchup.p2Name;
        const winnerEmoji = result.winner === 'X' ? matchup.p1Emoji : matchup.p2Emoji;

        if (result.winner === 'X' || mode === 'pvp') {
          const nextStreak = streak + 1;
          setStreak(nextStreak);
          persistWin(nextStreak);
          const starsEarned = Math.min(20, 8 + nextStreak * 2);
          onStarEarned(starsEarned);

          sounds.playFanfare();
          try {
            confetti({ particleCount: 95, spread: 105, origin: { y: 0.52 }, shapes: ['star', 'circle'] });
          } catch {
            // ignore
          }

          triggerCelebration({
            title: `${winnerEmoji} ${winnerName} Wins!`,
            subtitle:
              nextStreak >= 2
                ? `🔥 ${nextStreak} Win Streak! +${starsEarned} Stars & a new Sticker!`
                : `Shabash Champion! +${starsEarned} Stars & a new Sticker unlocked!`,
            icon: winnerEmoji,
            stars: starsEarned,
            streakCount: nextStreak,
            unlockSticker: true,
            duration: 4200,
          });
          speakText(
            nextStreak >= 2
              ? `Wah! ${winnerName} jeet gaya! ${nextStreak} ki winning streak!`
              : `Hooray! ${winnerName} jeet gaya! Naya sticker unlock hua!`
          );
        } else {
          setStreak(0);
          onStarEarned(3);
          sounds.playPop();
          speakText(`${matchup.p2Name} ne smart move khela! Phir se try karo! +3 bonus stars!`);
        }
        return true;
      }

      if (nextBoard.every((cell) => cell !== null)) {
        setIsDraw(true);
        setScores((s) => ({ ...s, draws: s.draws + 1 }));
        onStarEarned(5);
        sounds.playCartoonChime();
        try {
          confetti({ particleCount: 45, spread: 75, origin: { y: 0.56 }, shapes: ['star'] });
        } catch {
          // ignore
        }
        triggerCelebration({
          title: 'Friendly Tie! 🤝',
          subtitle: `${matchup.p1Emoji} aur ${matchup.p2Emoji} dono champions! +5 Stars & sticker reward!`,
          icon: '⭐',
          stars: 5,
          unlockSticker: true,
          duration: 3400,
        });
        speakText('Wow! Match draw ho gaya! Dono superstars ho!');
        return true;
      }
      return false;
    },
    [matchup, mode, onStarEarned, persistWin, streak]
  );

  const handleCellTap = useCallback(
    (index: number) => {
      if (winInfo || isDraw || board[index] !== null) return;
      if (mode === 'ai' && turn !== 'X') return;

      sounds.playPop();
      const nextBoard = [...board];
      nextBoard[index] = turn;
      setBoard(nextBoard);

      if (concludeMatch(nextBoard)) return;

      const nextTurn = turn === 'X' ? 'O' : 'X';
      setTurn(nextTurn);

      if (mode === 'ai' && nextTurn === 'O') {
        clearAiTimer();
        aiTimerRef.current = window.setTimeout(() => {
          const aiIdx = pickAiMove(nextBoard, aiLevel);
          if (aiIdx >= 0) {
            const afterAi = [...nextBoard];
            afterAi[aiIdx] = 'O';
            sounds.playTap();
            setBoard(afterAi);
            if (!concludeMatch(afterAi)) {
              setTurn('X');
            }
          }
        }, 460);
      }
    },
    [aiLevel, board, concludeMatch, isDraw, mode, turn, winInfo]
  );

  const resetRound = useCallback(
    (bonusReplay = false) => {
      clearAiTimer();
      sounds.playTap();
      setBoard(Array(9).fill(null));
      setTurn('X');
      setWinInfo(null);
      setIsDraw(false);
      if (bonusReplay) {
        onStarEarned(5);
        speakText(`New round! +5 Replay Stars mile! ${matchup.p1Name} ki turn hai!`);
      }
    },
    [matchup.p1Name, onStarEarned]
  );

  const switchMode = (newMode: GameMode) => {
    setMode(newMode);
    resetRound(false);
    speakText(
      newMode === 'ai'
        ? `${matchup.p1Name} versus ${matchup.p2Name} AI mode! Chalo khelte hain!`
        : 'Two Player mode! Dost ya mummy papa ke saath khelo!'
    );
  };

  const handleSelectMatchup = (m: MatchupTheme) => {
    setMatchupId(m.id);
    clearAiTimer();
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinInfo(null);
    setIsDraw(false);
    sounds.playCartoonChime();
    speakText(`${m.p1Name} versus ${m.p2Name}! Chalo shuru karein!`);
  };

  return (
    <div className={`magic-glow-border bg-white rounded-[28px] border-[3px] ${matchup.borderClass} shadow-xl overflow-hidden`}>
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-rose-50 via-amber-50 to-sky-50 border-b border-rose-100">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{matchup.p1Emoji}{matchup.p2Emoji}</span>
          <div>
            <h3 className="font-black text-slate-900 text-base sm:text-lg leading-tight">
              Tic Tac Toe Live: {matchup.label}
            </h3>
            <p className="text-[11px] font-bold text-rose-600">
              {matchup.p1Name} (X) vs {matchup.p2Name} (O) · 3 in a row to win!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-black">
          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Best Streak {stats.bestStreak}
          </span>
          {streak > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-orange-500 text-white animate-pulse">
              🔥 {streak}
            </span>
          )}
          <button
            type="button"
            onClick={() =>
              speakText(
                `Tic Tac Toe ${matchup.label}! Apna pasandida animal chuno aur ek line mein teen lagakar jeeto star burst aur naya sticker!`
              )
            }
            className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-rose-50 cursor-pointer"
            title="Hear Instructions"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Avatar Matchup Picker */}
      <div className="px-4 py-2 bg-gradient-to-r from-white via-amber-50/40 to-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {MATCHUPS.map((m) => {
            const active = m.id === matchupId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMatchup(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer transition-all flex items-center gap-1 ${
                  active
                    ? 'bg-gradient-to-r from-amber-300 to-rose-300 text-slate-900 border-amber-500 shadow-xs scale-[1.02]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300'
                }`}
              >
                <span>{m.p1Emoji}</span>
                <span className="text-[10px] opacity-70">vs</span>
                <span>{m.p2Emoji}</span>
                <span className="hidden sm:inline ml-0.5">{m.p1Name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs font-black">
          <span className="px-2 py-1 rounded-lg bg-rose-100 text-rose-900">
            {matchup.p1Emoji} {scores.X}
          </span>
          <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600">🤝 {scores.draws}</span>
          <span className="px-2 py-1 rounded-lg bg-sky-100 text-sky-900">
            {matchup.p2Emoji} {scores.O}
          </span>
        </div>
      </div>

      {/* Mode & Difficulty Controls */}
      <div className="px-4 py-2 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => switchMode('ai')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer transition-colors ${
              mode === 'ai' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> vs {matchup.p2Name} AI
          </button>
          <button
            type="button"
            onClick={() => switchMode('pvp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer transition-colors ${
              mode === 'pvp' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 2 Players
          </button>
        </div>

        {mode === 'ai' && (
          <div className="flex items-center gap-1 bg-amber-50 p-1 rounded-xl border border-amber-200">
            <button
              type="button"
              onClick={() => {
                setAiLevel('easy');
                resetRound(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
                aiLevel === 'easy' ? 'bg-amber-400 text-amber-950 shadow-xs' : 'text-amber-800'
              }`}
            >
              🌱 Fun Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setAiLevel('smart');
                resetRound(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
                aiLevel === 'smart' ? 'bg-emerald-500 text-white shadow-xs' : 'text-emerald-800'
              }`}
            >
              🚀 Smart AI
            </button>
          </div>
        )}
      </div>

      {/* Live 3D Animated Backdrop Arena */}
      <div className="relative w-full min-h-[375px] sm:min-h-[435px] flex flex-col items-center justify-center p-4 overflow-hidden select-none">
        {matchup.bg ? (
          <motion.img
            key={matchup.bg}
            src={matchup.bg}
            alt={`3D ${matchup.label} Tic Tac Toe Arena`}
            referrerPolicy="no-referrer"
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-cover will-change-transform"
          />
        ) : null}
        <div className="absolute inset-0 bg-slate-950/24 pointer-events-none" />

        {/* Turn Status Pill */}
        <motion.div
          key={`${matchupId}-${turn}-${winInfo?.winner || (isDraw ? 'draw' : 'play')}`}
          initial={{ scale: 0.9, y: -4, opacity: 0.85 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          className="relative z-10 mb-3 px-4 py-1.5 rounded-full bg-white/95 border-2 border-amber-300 shadow-lg text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2"
        >
          {winInfo ? (
            <>
              <span>
                {winInfo.winner === 'X'
                  ? `${matchup.p1Emoji} ${matchup.p1Name} Won!`
                  : `${matchup.p2Emoji} ${matchup.p2Name} Won!`}
              </span>
              <span className="text-amber-600">✨ Star Burst!</span>
            </>
          ) : isDraw ? (
            <span>🤝 Friendly Draw! Both Win!</span>
          ) : (
            <>
              <span className="text-lg">{turn === 'X' ? matchup.p1Emoji : matchup.p2Emoji}</span>
              <span>
                {turn === 'X'
                  ? `${matchup.p1Name}'s Turn (X)`
                  : mode === 'ai'
                  ? `${matchup.p2Name} AI thinking...`
                  : `${matchup.p2Name}'s Turn (O)`}
              </span>
            </>
          )}
        </motion.div>

        {/* Glossy 3×3 Board with Magical Glowing Border */}
        <div className="magic-glow-border relative z-10 w-[268px] h-[268px] sm:w-[306px] sm:h-[306px] p-2.5 rounded-[28px] bg-[#FFFDF4]/95 border-[5px] border-amber-300 shadow-[0_16px_34px_-8px_rgba(15,23,42,0.52),0_6px_0_#B45309]">
          <div className="relative w-full h-full grid grid-cols-3 grid-rows-3 gap-2.5">
            {board.map((cell, idx) => {
              const isWinCell = winInfo?.line.includes(idx);
              return (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={!cell && !winInfo && !isDraw ? { scale: 1.05 } : undefined}
                  whileTap={!cell && !winInfo && !isDraw ? { scale: 0.92 } : undefined}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => handleCellTap(idx)}
                  aria-label={`Cell ${idx + 1} ${cell || 'empty'}`}
                  className={`relative rounded-[18px] border-[3px] flex items-center justify-center cursor-pointer transition-colors shadow-inner ${
                    isWinCell
                      ? 'bg-gradient-to-br from-amber-200 to-yellow-300 border-amber-500 shadow-md'
                      : cell
                      ? 'bg-white border-amber-200'
                      : 'bg-sky-50/90 hover:bg-amber-50 border-sky-200 hover:border-amber-400'
                  }`}
                >
                  <AnimatePresence>
                    {cell && (
                      <motion.div
                        initial={{ scale: 0, rotate: cell === 'X' ? -35 : 35 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                        className="flex flex-col items-center justify-center leading-none"
                      >
                        <span className="text-4xl sm:text-5xl drop-shadow-sm">
                          {cell === 'X' ? matchup.p1Emoji : matchup.p2Emoji}
                        </span>
                        <span
                          className={`text-[11px] font-black -mt-0.5 ${
                            cell === 'X' ? matchup.p1Color : matchup.p2Color
                          }`}
                        >
                          {cell === 'X' ? 'X' : 'O'}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}

            {/* Animated Rainbow Laser Strike on Win */}
            {winInfo && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full z-20"
              >
                <defs>
                  <linearGradient id="tttWinLine" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FACC15" />
                    <stop offset="50%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                <motion.line
                  x1={CELL_CENTERS[winInfo.line[0]][0]}
                  y1={CELL_CENTERS[winInfo.line[0]][1]}
                  x2={CELL_CENTERS[winInfo.line[2]][0]}
                  y2={CELL_CENTERS[winInfo.line[2]][1]}
                  stroke="url(#tttWinLine)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                />
              </svg>
            )}
          </div>
        </div>

        {/* Reset / Play Again Button */}
        <div className="relative z-10 mt-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => resetRound(Boolean(winInfo || isDraw))}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-400 to-sky-500 text-white font-black text-sm shadow-lg border-b-[3px] border-rose-700 flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{winInfo || isDraw ? 'Play Again (+5 ★ Bonus)' : 'Restart Board'}</span>
          </motion.button>
        </div>
      </div>

      <div className="px-4 py-2.5 bg-gradient-to-r from-rose-50 via-amber-50 to-sky-50 border-t border-rose-100 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-800">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" /> Switch avatars anytime · Win to unlock new stickers!
        </span>
        <span>Total Wins: {stats.wins}</span>
      </div>
    </div>
  );
};
