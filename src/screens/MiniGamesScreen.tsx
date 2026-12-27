import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles, Play } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { StarCatcherGame } from '../components/StarCatcherGame';
import { ShapeFlashRushGame } from '../components/ShapeFlashRushGame';
import { ColorBubbleCatchGame } from '../components/ColorBubbleCatchGame';
import { NumberHopRaceGame } from '../components/NumberHopRaceGame';
import { FishOceanCatchGame } from '../components/FishOceanCatchGame';
import { DinoJumpDashGame } from '../components/DinoJumpDashGame';
import { BubbleShooterPopGame } from '../components/BubbleShooterPopGame';
import { MagicTilePianoGame } from '../components/MagicTilePianoGame';
import { TicTacToeJungleGame } from '../components/TicTacToeJungleGame';
import { AdMobBanner } from '../components/AdMobBanner';
import { NativeAdCard } from '../components/NativeAdCard';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { adMobService } from '../services/adMobService';
import { BOUNCY_TAP_SPRING } from '../components/SpringMotion';

import arcadeHeroPromax from '../assets/images/minigames_arcade_8d_promax_1798207482009.jpg';
import dailyBoostChestImg from '../assets/images/daily_boost_chest_promax_1797762060319.jpg';
import rocketArenaThumb from '../assets/images/game_arena_rocket_sky_8d_1798359493855.jpg';
import fruitArenaThumb from '../assets/images/game_arena_fruit_orchard_8d_1798359493830.jpg';
import burrowArenaThumb from '../assets/images/game_arena_garden_burrows_8d_1798359495163.jpg';
import highwayArenaThumb from '../assets/images/game_arena_turbo_highway_8d_1798359495533.jpg';
import oceanArenaThumb from '../assets/images/game_arena_ocean_reef_8d_1798360144834.jpg';
import dinoArenaThumb from '../assets/images/game_arena_dino_meadow_8d_1798360146381.jpg';
import bubbleArenaThumb from '../assets/images/game_arena_bubble_castle_8d_1798360145945.jpg';
import musicArenaThumb from '../assets/images/game_arena_music_stage_8d_1798360146134.jpg';
import tictactoeArenaThumb from '../assets/images/tictactoe_puppy_kitten_8d_1798362359275.jpg';

interface MiniGamesScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
  initialGame?: MiniGameId;
  onOpenBalloonCounting?: () => void;
  onOpenVoiceAnimalGuess?: () => void;
  onOpenVoiceStudio?: () => void;
}

export type MiniGameId =
  | 'starcatcher'
  | 'shaperush'
  | 'colorcatch'
  | 'numberhop'
  | 'oceanfish'
  | 'dinodash'
  | 'bubbleshoot'
  | 'musictiles'
  | 'tictactoe';

export const MINI_GAME_ORDER: MiniGameId[] = [
  'starcatcher',
  'shaperush',
  'colorcatch',
  'numberhop',
  'oceanfish',
  'dinodash',
  'bubbleshoot',
  'musictiles',
  'tictactoe',
];

const MINI_GAME_META: Record<
  MiniGameId,
  { emoji: string; name: string; full: string; tag: string; thumb: string; accent: string; voice: string }
> = {
  starcatcher: {
    emoji: '🚀',
    name: 'Rocket Dino',
    full: '🚀 Sky Rocket Dino Runner',
    tag: 'Fly & Dodge',
    thumb: rocketArenaThumb,
    accent: 'from-sky-500 to-indigo-600',
    voice: 'Sky Rocket Dino Runner! Upar neeche udo aur golden stars pakdo!',
  },
  shaperush: {
    emoji: '🍉',
    name: 'Fruit Splash',
    full: '🍉 Fruit Splash Ninja Live',
    tag: 'Swipe Slice',
    thumb: fruitArenaThumb,
    accent: 'from-rose-500 to-orange-500',
    voice: 'Fruit Splash Ninja! Udte fruits ko swipe karke kaato!',
  },
  colorcatch: {
    emoji: '🐰',
    name: 'Critter Pop',
    full: '🐰 Giggle Critter Pop Live',
    tag: 'Pop & Score',
    thumb: burrowArenaThumb,
    accent: 'from-emerald-500 to-teal-600',
    voice: 'Giggle Critter Pop! Cute bunny aur animals ko jaldi se tap karo!',
  },
  numberhop: {
    emoji: '🏎️',
    name: 'Turbo Race',
    full: '🏎️ Turbo Coin Race Live',
    tag: '3D Highway',
    thumb: highwayArenaThumb,
    accent: 'from-amber-500 to-red-500',
    voice: 'Turbo Coin Race! Car left right chalao aur coins jeeto!',
  },
  oceanfish: {
    emoji: '🐠',
    name: 'Ocean Fish',
    full: '🐠 Ocean Fish Catch Live',
    tag: 'Submarine',
    thumb: oceanArenaThumb,
    accent: 'from-cyan-500 to-blue-600',
    voice: 'Ocean Fish Catch! Yellow submarine se rang-birangi machliyan pakdo!',
  },
  dinodash: {
    emoji: '🦕',
    name: 'Dino Dash',
    full: '🦕 Dino Jump Dash Live',
    tag: 'Double Jump',
    thumb: dinoArenaThumb,
    accent: 'from-lime-500 to-emerald-600',
    voice: 'Dino Jump Dash! Cupcakes ke upar jump lagao aur stars pakdo!',
  },
  bubbleshoot: {
    emoji: '🫧',
    name: 'Bubble Pop',
    full: '🫧 Bubble Pop Castle Live',
    tag: 'Aim & Shoot',
    thumb: bubbleArenaThumb,
    accent: 'from-pink-500 to-fuchsia-600',
    voice: 'Bubble Pop Castle! Aim karo aur same color bubbles phodo!',
  },
  musictiles: {
    emoji: '🎹',
    name: 'Magic Tiles',
    full: '🎹 Magic Rhythm Tiles Live',
    tag: 'Piano Beats',
    thumb: musicArenaThumb,
    accent: 'from-violet-600 to-purple-600',
    voice: 'Magic Rhythm Tiles! Glowing Sa Re Ga Ma tiles tap karo aur music banao!',
  },
  tictactoe: {
    emoji: '🐶',
    name: 'Tic Tac Toe',
    full: '🐶🐱 Puppy vs Kitten Tic Tac Toe',
    tag: 'Puppy vs Kit',
    thumb: tictactoeArenaThumb,
    accent: 'from-rose-500 to-sky-500',
    voice: 'Tic Tac Toe! Cute Puppy aur Kitten ke saath khelo aur star burst jeeto!',
  },
};

function formatBoostTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MiniGamesScreen: React.FC<MiniGamesScreenProps> = ({
  onStarEarned,
  initialGame,
  onOpenBalloonCounting,
  onOpenVoiceAnimalGuess,
  onOpenVoiceStudio,
}) => {
  const [activeGame, setActiveGame] = useState<MiniGameId>(initialGame || 'starcatcher');
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);
  const [boostChestConfig, setBoostChestConfig] = useState({
    rewardTitle: '30 Stars + 10m 2× Booster',
    rewardStars: 30,
    boostMinutes: 10,
  });
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());

  useEffect(() => {
    if (initialGame && MINI_GAME_ORDER.includes(initialGame)) {
      setActiveGame(initialGame);
    }
  }, [initialGame]);

  useEffect(() => {
    const unsubAds = adMobService.subscribeAdsEnabled(setAdsEnabled);
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      unsubAds();
      unsubBoost();
    };
  }, []);

  const activeMeta = MINI_GAME_META[activeGame];

  const handleSelectGame = (id: MiniGameId) => {
    sounds.playTap();
    setActiveGame(id);
    speakText(MINI_GAME_META[id].voice);
  };

  return (
    <div className="ui-8d-canvas flex-1 w-full flex flex-col gap-3 px-2.5 sm:px-4 py-3 pb-24 max-w-5xl mx-auto">
      {/* Ultra-HD Live 8D Arcade Hero Banner */}
      <GameHeroBanner
        title="Live 8D Cartoon Games"
        subtitle="9 brand-new real-time 60fps games including Jungle Tic Tac Toe! Tap any world to play."
        imageSrc={arcadeHeroPromax}
        imageAlt="Ultra-HD 8D Cartoon Live Games Arcade Hub"
        kicker="🎮 9 Live 60fps Arcade Worlds"
        voiceGuide="Live 8D Cartoon Games! Rocket Dino, Fruit Splash, Critter Pop, Turbo Race, Ocean Fish, Dino Dash, Bubble Pop, Magic Tiles aur naya Jungle Tic Tac Toe!"
      />

      {/* 9 Brand-New Live 8D Cartoon Game Selector Cards */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {MINI_GAME_ORDER.map((id) => {
          const item = MINI_GAME_META[id];
          const isActive = activeGame === id;
          return (
            <motion.button
              key={id}
              type="button"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => handleSelectGame(id)}
              className={`magic-glow-border group relative rounded-[20px] overflow-hidden border-[3px] text-left cursor-pointer shadow-sm transition-shadow ${
                isActive
                  ? 'border-amber-400 ring-2 ring-amber-300 shadow-lg'
                  : 'border-white hover:border-sky-300 bg-white'
              }`}
            >
              <div className="relative w-full aspect-[16/10] bg-slate-900 overflow-hidden">
                {item.thumb ? (
                  <img
                    src={item.thumb}
                    alt={item.full}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/95 text-[10px] font-black text-slate-900 shadow-xs">
                  {item.emoji} {item.tag}
                </span>
                {isActive && (
                  <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-amber-400 text-[10px] font-black text-amber-950 shadow-xs">
                    LIVE
                  </span>
                )}
                <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between gap-1">
                  <span className="text-white font-black text-xs sm:text-sm drop-shadow truncate">
                    {item.name}
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full bg-gradient-to-br ${item.accent} text-white flex items-center justify-center shrink-0 shadow`}
                  >
                    <Play className="w-3 h-3 fill-current translate-x-[0.5px]" />
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Dedicated Live Game Navigation Bar */}
      <div className="w-full flex items-center justify-between gap-2 bg-white p-2 rounded-[22px] border border-[#DCE6F7] shadow-xs">
        <button
          type="button"
          onClick={() => {
            const idx = MINI_GAME_ORDER.indexOf(activeGame);
            const prev = MINI_GAME_ORDER[idx > 0 ? idx - 1 : MINI_GAME_ORDER.length - 1];
            handleSelectGame(prev);
          }}
          className="cartoon-btn-3d min-h-[44px] flex items-center gap-1 px-3.5 py-2 rounded-[14px] bg-[#F5F8FF] hover:bg-[#DCEEFF] text-[#263650] text-xs font-extrabold border border-[#DCE6F7] cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Game</span>
        </button>

        <div className="text-center min-w-0 px-1">
          <span className="text-xs sm:text-sm font-black text-[#182A48] truncate block">
            {activeMeta.full}
          </span>
          <span className="text-[10px] font-bold text-emerald-600 flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3" /> Live 60fps · Game {MINI_GAME_ORDER.indexOf(activeGame) + 1} of{' '}
            {MINI_GAME_ORDER.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            const idx = MINI_GAME_ORDER.indexOf(activeGame);
            const next = MINI_GAME_ORDER[(idx + 1) % MINI_GAME_ORDER.length];
            handleSelectGame(next);
          }}
          className="cartoon-btn-3d min-h-[44px] flex items-center gap-1 px-3.5 py-2 rounded-[14px] bg-gradient-to-b from-[#9274E8] to-[#7B5CD6] text-white text-xs font-extrabold border border-[#7B5CD6] border-b-[3px] border-b-[#5A3FB5] cursor-pointer whitespace-nowrap"
        >
          <span>Next Game</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Main Live 8D Game Stage */}
      <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col justify-center my-1">
        {activeGame === 'starcatcher' && <StarCatcherGame onStarEarned={onStarEarned} />}
        {activeGame === 'shaperush' && <ShapeFlashRushGame onStarEarned={onStarEarned} />}
        {activeGame === 'colorcatch' && <ColorBubbleCatchGame onStarEarned={onStarEarned} />}
        {activeGame === 'numberhop' && <NumberHopRaceGame onStarEarned={onStarEarned} />}
        {activeGame === 'oceanfish' && <FishOceanCatchGame onStarEarned={onStarEarned} />}
        {activeGame === 'dinodash' && <DinoJumpDashGame onStarEarned={onStarEarned} />}
        {activeGame === 'bubbleshoot' && <BubbleShooterPopGame onStarEarned={onStarEarned} />}
        {activeGame === 'musictiles' && <MagicTilePianoGame onStarEarned={onStarEarned} />}
        {activeGame === 'tictactoe' && <TicTacToeJungleGame onStarEarned={onStarEarned} />}
      </div>

      {/* Optional Quick Jump to Voice & Physics Studios */}
      {(onOpenBalloonCounting || onOpenVoiceAnimalGuess || onOpenVoiceStudio) && (
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2">
          {onOpenBalloonCounting && (
            <button
              type="button"
              onClick={() => {
                sounds.playBalloonPopCartoon(1);
                onOpenBalloonCounting();
              }}
              className="p-2.5 px-3 rounded-2xl bg-gradient-to-r from-sky-100 via-cyan-100 to-indigo-100 border-2 border-sky-300 shadow-xs flex items-center justify-between gap-2 cursor-pointer hover:border-sky-400 transition-all"
            >
              <div className="flex items-center gap-2 text-left min-w-0">
                <span className="text-xl shrink-0">🎈</span>
                <div className="min-w-0">
                  <span className="text-xs font-black text-sky-950 block truncate">Balloon &amp; Bubble Count</span>
                  <span className="text-[10px] font-bold text-sky-700 block truncate">Bouncy physics &amp; stars</span>
                </div>
              </div>
              <span className="px-2 py-1 rounded-xl bg-sky-600 text-white text-[11px] font-black shrink-0 whitespace-nowrap">
                Play ▶
              </span>
            </button>
          )}

          {onOpenVoiceAnimalGuess && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onOpenVoiceAnimalGuess();
              }}
              className="p-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-100 via-orange-100 to-yellow-100 border-2 border-amber-300 shadow-xs flex items-center justify-between gap-2 cursor-pointer hover:border-amber-400 transition-all"
            >
              <div className="flex items-center gap-2 text-left min-w-0">
                <span className="text-xl shrink-0">🦁</span>
                <div className="min-w-0">
                  <span className="text-xs font-black text-amber-950 block truncate">Voice Animal Guess</span>
                  <span className="text-[10px] font-bold text-amber-800 block truncate">Roar, moo &amp; funny voices</span>
                </div>
              </div>
              <span className="px-2 py-1 rounded-xl bg-amber-600 text-white text-[11px] font-black shrink-0 whitespace-nowrap">
                Mic ▶
              </span>
            </button>
          )}

          {onOpenVoiceStudio && (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onOpenVoiceStudio();
              }}
              className="p-2.5 px-3 rounded-2xl bg-gradient-to-r from-violet-100 via-purple-100 to-fuchsia-100 border-2 border-purple-300 shadow-xs flex items-center justify-between gap-2 cursor-pointer hover:border-purple-400 transition-all"
            >
              <div className="flex items-center gap-2 text-left min-w-0">
                <span className="text-xl shrink-0">🎙️</span>
                <div className="min-w-0">
                  <span className="text-xs font-black text-purple-950 block truncate">Voice Studio</span>
                  <span className="text-[10px] font-bold text-purple-800 block truncate">Record stories &amp; songs</span>
                </div>
              </div>
              <span className="px-2 py-1 rounded-xl bg-purple-600 text-white text-[11px] font-black shrink-0 whitespace-nowrap">
                Rec ▶
              </span>
            </button>
          )}
        </div>
      )}

      {/* Opt-In Arcade Bonus Star Chests Strip */}
      {adsEnabled && (
        <div className="w-full rounded-[22px] bg-gradient-to-r from-[#FFFBEB] via-white to-[#EEF5FF] border border-amber-200 shadow-xs p-3 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={dailyBoostChestImg}
              alt="Arcade Bonus Chest"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover border border-amber-300 shrink-0"
            />
            <div className="min-w-0 text-left">
              <div className="text-xs font-black text-[#182A48] leading-tight">Arcade Bonus Star Chests</div>
              <div className="text-[11px] font-semibold text-[#526582] truncate">
                {boostRemainingSec > 0
                  ? `2× Stars active · ${formatBoostTimer(boostRemainingSec)} left`
                  : 'Optional short clip for bonus stars & double score'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setBoostChestConfig({
                  rewardTitle: '30 Stars + 10m 2× Booster',
                  rewardStars: 30,
                  boostMinutes: 10,
                });
                setIsBoostModalOpen(true);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 sm:flex-none px-3.5 rounded-[13px] bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-extrabold text-[11px] border-b-[3px] border-amber-700 cursor-pointer whitespace-nowrap"
            >
              +30 ★ &amp; 10m 2×
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setBoostChestConfig({
                  rewardTitle: '60 Super Stars + 15m 2× Booster',
                  rewardStars: 60,
                  boostMinutes: 15,
                });
                setIsBoostModalOpen(true);
              }}
              className="cartoon-btn-3d min-h-[44px] flex-1 sm:flex-none px-3.5 rounded-[13px] bg-gradient-to-b from-violet-500 to-indigo-600 text-white font-extrabold text-[11px] border-b-[3px] border-indigo-800 cursor-pointer whitespace-nowrap"
            >
              +60 ★ &amp; 15m 2×
            </button>
          </div>
        </div>
      )}

      {/* COPPA-Safe Family Native & Banner Ads */}
      <NativeAdCard className="mt-1" />
      <AdMobBanner className="mt-1" />

      {/* 2x Star Booster Rewarded Clip Modal */}
      <RewardedAdModal
        isOpen={isBoostModalOpen}
        onClose={() => setIsBoostModalOpen(false)}
        onRewardEarned={(stars) => {
          onStarEarned(stars);
          speakText(`Wah! 2x stars aur ${stars} bonus stars unlock ho gaye!`);
        }}
        rewardTitle={boostChestConfig.rewardTitle}
        rewardStars={boostChestConfig.rewardStars}
        boostMinutes={boostChestConfig.boostMinutes}
      />
    </div>
  );
};
