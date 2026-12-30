import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScreenType, UserProgress, LanguageCode, AppSettings } from '../types';
import type { MiniGameId } from './MiniGamesScreen';
import { sounds, speakMissionCheer, speakText, stopSpeaking } from '../services/soundEffects';
import { translations } from '../services/localization';
import {
  ChevronRight,
  BarChart3,
  Volume2,
  Play,
  SlidersHorizontal,
  Heart,
  Sparkles,
  Flame,
  LayoutGrid,
  Gift,
  Zap,
  Wand2,
  Search,
  X,
  Shirt,
  ArrowUpRight,
} from 'lucide-react';
import { getProgressSummary, subscribeProgressDatabase, ProgressSummary } from '../services/progressDatabase';
import { PRO_MAX_TINT_SURFACES, ProMaxTintKey } from '../theme/designSystem';

import { DailyCheckInModal } from '../components/DailyCheckInModal';
import { DailyWheelModal } from '../components/DailyWheelModal';
import { ChildProfileModal } from '../components/ChildProfileModal';
import { MagicianWandsModal } from '../components/MagicianWandsModal';
import { PetAvatarCustomizerModal } from '../components/PetAvatarCustomizerModal';
import { LayeredCartoonPet } from '../components/LayeredCartoonPet';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { fireWandConfetti, triggerCelebration } from '../components/ConfettiExplosion';
import { getActiveWandTheme, getMagicianRankInfo } from '../data/magicianWands';
import { AdMobBanner } from '../components/AdMobBanner';
import { NativeAdCard } from '../components/NativeAdCard';
import { adMobService } from '../services/adMobService';
import { getChildAvatarById } from '../data/childAvatars';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import {
  ALL_WORLDS_CATALOG,
  WORLD_ZONE_META,
  WorldCatalogEntry,
} from '../data/allWorldsCatalog';
import { PRO_MAX_MEDIA } from '../data/worldArtworkRegistry';
import {
  claimDailyMissionReward,
  recordScreenVisit,
  addPlayerStars,
  getCurrentDailyStreakSlot,
  toggleFavoriteCard,
  PET_CHARACTERS,
} from '../services/storage';
import {
  BOUNCY_CARD_SPRING,
  BOUNCY_CARD_PRESS_SPRING,
  BOUNCY_TAP_SPRING,
  BOUNCY_TAB_SPRING,
} from '../components/SpringMotion';
import {
  MagicSpellBurst,
  MagicBurstEvent,
  triggerMagicBurstFromElement,
} from '../components/MagicSpellBurst';

const TINT_BURST_COLORS: Record<ProMaxTintKey, string> = {
  peach: '#FF9B7A',
  mint: '#5AD69D',
  yellow: '#FFD24C',
  lavender: '#A98BFF',
  sky: '#5AAEFF',
};

const PROMO_CARD_RIMS: Record<ProMaxTintKey, { border: string; hoverBorder: string; lip: string; titleBar: string }> = {
  peach: {
    border: 'border-[#FFD4C2]',
    hoverBorder: 'hover:border-[#FF9F7A]',
    lip: 'rgba(255, 168, 134, 0.72)',
    titleBar: 'bg-gradient-to-b from-[#FFF8F5] to-[#FFF1EA]',
  },
  mint: {
    border: 'border-[#BCEBD0]',
    hoverBorder: 'hover:border-[#5AD69D]',
    lip: 'rgba(116, 214, 166, 0.72)',
    titleBar: 'bg-gradient-to-b from-[#F4FCF7] to-[#E8F9EF]',
  },
  yellow: {
    border: 'border-[#FDE39A]',
    hoverBorder: 'hover:border-[#F5B942]',
    lip: 'rgba(244, 198, 92, 0.76)',
    titleBar: 'bg-gradient-to-b from-[#FFFDF4] to-[#FFF6DB]',
  },
  lavender: {
    border: 'border-[#DDD0FF]',
    hoverBorder: 'hover:border-[#A98BFF]',
    lip: 'rgba(174, 146, 246, 0.74)',
    titleBar: 'bg-gradient-to-b from-[#F9F6FF] to-[#F1EBFF]',
  },
  sky: {
    border: 'border-[#C2E0FF]',
    hoverBorder: 'hover:border-[#5AAEFF]',
    lip: 'rgba(118, 184, 248, 0.74)',
    titleBar: 'bg-gradient-to-b from-[#F5FAFF] to-[#E9F4FF]',
  },
};

// Dedicated Ultra-HD 3D AI Cartoon Illustrations (cohesive Pixar-style 16:9 artwork)
import coloringStudioHero from '../assets/images/coloring_book_clear_1798355140817.jpg';
import abcWorldHero from '../assets/images/abc_world_hero_promax_1798031198059.jpg';
import numbersWorldHero from '../assets/images/numbers_100_promax_1798355166496.jpg';
import barakhadiHero from '../assets/images/barakhadi_8d_promax_1798207480006.jpg';
import storiesWorldHero from '../assets/images/stories_world_hero_promax_1798031200978.jpg';

import jigsawHero from '../assets/images/puzzle_world_clear_1798355143720.jpg';
import rocketArenaCardImg from '../assets/images/game_arena_rocket_sky_8d_1798359493855.jpg';
import fruitArenaCardImg from '../assets/images/game_arena_fruit_orchard_8d_1798359493830.jpg';
import burrowArenaCardImg from '../assets/images/game_arena_garden_burrows_8d_1798359495163.jpg';
import highwayArenaCardImg from '../assets/images/game_arena_turbo_highway_8d_1798359495533.jpg';
import oceanArenaCardImg from '../assets/images/game_arena_ocean_reef_8d_1798360144834.jpg';
import dinoArenaCardImg from '../assets/images/game_arena_dino_meadow_8d_1798360146381.jpg';
import bubbleArenaCardImg from '../assets/images/game_arena_bubble_castle_8d_1798360145945.jpg';
import musicArenaCardImg from '../assets/images/game_arena_music_stage_8d_1798360146134.jpg';
import tictactoeArenaCardImg from '../assets/images/tictactoe_puppy_kitten_8d_1798362359275.jpg';

import magicStickerBook from '../assets/images/studio_promax_sticker_book_1798361932688.jpg';
import pianoBandHero from '../assets/images/studio_promax_piano_1798361934278.jpg';
import soundboardSongbirdStudio from '../assets/images/studio_promax_soundboard_1798361952786.jpg';
import ui8dVoiceStudio from '../assets/images/studio_promax_voice_studio_1798361955604.jpg';
import spaceDinoHero from '../assets/images/studio_promax_space_dino_1798361954280.jpg';
import scienceLabHero from '../assets/images/studio_promax_science_lab_1798361957380.jpg';
import ui8dStickerStudio from '../assets/images/studio_promax_sticker_maker_1798361934243.jpg';
import partyDecorPromaxCardImg from '../assets/images/studio_promax_party_decor_1798361931453.jpg';

import myArtworkGalleryEasel from '../assets/images/reward_promax_my_artwork_1798362359741.jpg';
import rewardsHero from '../assets/images/reward_promax_trophy_room_1798362358240.jpg';
import dailyRewardsTreasureBox from '../assets/images/reward_promax_daily_gifts_1798362360342.jpg';
import dailyQuestsPromaxCardImg from '../assets/images/reward_promax_daily_quests_1798362391728.jpg';
import stickerAlbumBook from '../assets/images/reward_promax_sticker_album_1798362389502.jpg';
import luckyPrizeWheel from '../assets/images/lucky_prize_wheel_1797584554261.jpg';
import petBuddyRoomHero from '../assets/images/reward_promax_pet_buddy_1798362360537.jpg';
import dailyBoostChestImg from '../assets/images/daily_boost_chest_promax_1797762060319.jpg';
import magicianHeroShowcase from '../assets/images/magician_hero_showcase_1798035061896.jpg';
import storyMakerArt from '../assets/images/learn_promax_story_maker_1798362392678.jpg';
import balloonCountingArt from '../assets/images/live_balloon_monkey_8d_1798358837337.jpg';
import miniGamesArcadeArt from '../assets/images/learn_promax_live_games_1798362393409.jpg';
import stickerStoreArt from '../assets/images/sticker_shop_clean_8d_1798362435965.jpg';

interface HomeScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onOpenMiniGame?: (gameId: MiniGameId) => void;
  progress: UserProgress;
  onOpenParentGate: () => void;
  onOpenAllWorlds?: () => void;
  onOpenAndroidCode?: () => void;
  language?: LanguageCode;
  showDailyStreak?: boolean;
  settings?: AppSettings;
  onUpdateSettings?: (updated: AppSettings) => void;
}

type HomeZoneTab = 'all' | 'learning' | 'adventures' | 'playroom' | 'rewards';

interface ActivityCardConfig {
  id: string;
  targetScreen?: ScreenType;
  onAction?: () => void;
  title: string;
  subtitle: string;
  spokenGuide: string;
  imgSrc: string;
  imgAlt: string;
  fallbackEmoji: string;
  tint: ProMaxTintKey;
}

const IllustratedThumb: React.FC<{
  src: string;
  alt: string;
  fallbackEmoji: string;
  tintBg: string;
}> = React.memo(({ src, alt, fallbackEmoji, tintBg }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`card-8d-media-frame w-full aspect-[16/10] rounded-[16px] overflow-hidden bg-gradient-to-br ${tintBg} relative flex items-center justify-center`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.06] saturate-[1.08] transition-transform duration-200 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <span className="text-4xl transition-transform duration-200 group-hover:scale-110">{fallbackEmoji}</span>
      )}
      <div aria-hidden="true" className="card-8d-gloss" />
      <span
        aria-hidden="true"
        className="card-8d-play-jewel pointer-events-none absolute right-2 bottom-2 w-8 h-8 rounded-full bg-white/95 border border-[#C6DDFC] flex items-center justify-center text-[#2563EB] opacity-95 transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#2563EB] group-hover:text-white group-hover:border-[#1D4ED8] z-[3]"
      >
        <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" />
      </span>
    </div>
  );
});

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onOpenMiniGame,
  progress,
  onOpenAllWorlds,
  language = 'en',
  showDailyStreak = true,
  settings,
  onUpdateSettings,
}) => {
  const [summary, setSummary] = useState<ProgressSummary>(() => getProgressSummary());
  const [localProgress, setLocalProgress] = useState<UserProgress>(progress);
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState(false);
  const [isWheelModalOpen, setIsWheelModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isWandsModalOpen, setIsWandsModalOpen] = useState(false);
  const [isPetCustomizerOpen, setIsPetCustomizerOpen] = useState(false);
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [activeZone, setActiveZone] = useState<HomeZoneTab>('all');
  const [expandedZones, setExpandedZones] = useState<Record<string, boolean>>({});
  const toggleZoneExpand = (key: string) => {
    sounds.playPop();
    setExpandedZones((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const FOCUSED_SECTION_LIMIT = 4;
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);
  const [voiceToast, setVoiceToast] = useState<{
    id: string;
    emoji: string;
    title: string;
    guide: string;
    targetScreen?: ScreenType;
    onAction?: () => void;
  } | null>(null);
  const pendingNavTimerRef = useRef<number | null>(null);
  const voiceToastTimerRef = useRef<number | null>(null);
  const [magicBurst, setMagicBurst] = useState<MagicBurstEvent | null>(null);
  const [wandGlow, setWandGlow] = useState(false);
  const [spellStep, setSpellStep] = useState(0);
  const [dailyTrickClaimed, setDailyTrickClaimed] = useState(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      return localStorage.getItem('kids_magician_trick_date') === today;
    } catch {
      return false;
    }
  });

  const activeWand = getActiveWandTheme(localProgress);

  const SPELL_EFFECTS = [
    { label: 'Star Shower', badge: '✨ Star Magic!', voice: activeWand.cheerHindi },
    { label: 'Rainbow Burst', badge: '🌈 Rainbow Spell!', voice: 'Wah! Dekho jaadui indradhanush sparkles!' },
    { label: 'Golden Sparkle', badge: '🪄 Abracadabra!', voice: 'Chhoo mantar! Jaadu ki chhadi chamak rahi hai!' },
  ];

  const castMagicSpell = (e?: React.MouseEvent<HTMLElement>, silent = false) => {
    const rect = e?.currentTarget.getBoundingClientRect();
    const x = rect ? ((rect.left + rect.width / 2) / window.innerWidth) * 100 : 55;
    const y = rect ? ((rect.top + rect.height / 2) / window.innerHeight) * 100 : 30;
    const nextStep = (spellStep + 1) % SPELL_EFFECTS.length;
    setSpellStep(nextStep);
    setMagicBurst({ id: Date.now(), x: Math.min(88, Math.max(12, x)), y: Math.min(82, Math.max(14, y)) });
    setWandGlow(true);
    window.setTimeout(() => setWandGlow(false), 950);
    sounds.playStarPopBurst(1.15);

    fireWandConfetti(
      {
        particleCount: 42,
        spread: 85,
        origin: {
          x: Math.max(0.2, Math.min(0.8, x / 100)),
          y: Math.max(0.2, Math.min(0.6, y / 100)),
        },
      },
      false
    );

    if (!dailyTrickClaimed) {
      setDailyTrickClaimed(true);
      try {
        localStorage.setItem('kids_magician_trick_date', new Date().toISOString().slice(0, 10));
      } catch {}
      const updated = addPlayerStars(3);
      setLocalProgress(updated);
      triggerStarFlight({ amount: 3, sourceElement: e?.currentTarget, label: 'Magic!' });
    }

    if (!silent) {
      const spell = SPELL_EFFECTS[nextStep];
      speakText(
        `Abracadabra ${childNickname}! ${spell.voice}`,
        { rate: isToddlerMode ? 0.88 : 0.96 }
      );
    }
  };

  const t = translations[language] || translations.en;
  const isToddlerMode = settings?.ageGroup === 'toddler';
  const activeAvatar = getChildAvatarById(settings?.childAvatarId);
  const childNickname = settings?.childName?.trim() || 'Little Star';

  useEffect(() => {
    setLocalProgress(progress);
  }, [progress]);

  useEffect(() => {
    const unsubProgress = subscribeProgressDatabase(() => {
      setSummary(getProgressSummary());
    });
    const unsubAds = adMobService.subscribeAdsEnabled(setAdsEnabled);
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      unsubProgress();
      unsubAds();
      unsubBoost();
    };
  }, []);

  useEffect(() => {
    const handleOutsidePointer = (ev: PointerEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(ev.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointer);
      if (pendingNavTimerRef.current) window.clearTimeout(pendingNavTimerRef.current);
      if (voiceToastTimerRef.current) window.clearTimeout(voiceToastTimerRef.current);
    };
  }, []);

  const boostActive = boostRemainingSec > 0;
  const boostCountdown = `${Math.floor(boostRemainingSec / 60)}:${String(boostRemainingSec % 60).padStart(2, '0')}`;

  const handleNav = (screen: ScreenType, skipSound = false) => {
    recordScreenVisit(screen);
    if (!skipSound) sounds.playBouncyMenuTap();
    onNavigate(screen);
  };

  const showVoiceFeedback = (card: ActivityCardConfig, durationMs = 2800) => {
    setSpeakingCardId(card.id);
    setVoiceToast({
      id: card.id,
      emoji: card.fallbackEmoji,
      title: card.title,
      guide: card.spokenGuide,
      targetScreen: card.targetScreen,
      onAction: card.onAction,
    });
    if (voiceToastTimerRef.current) window.clearTimeout(voiceToastTimerRef.current);
    voiceToastTimerRef.current = window.setTimeout(() => {
      setSpeakingCardId((cur) => (cur === card.id ? null : cur));
      setVoiceToast((cur) => (cur?.id === card.id ? null : cur));
    }, durationMs);
  };

  const handleCardActivate = (
    card: ActivityCardConfig,
    idx: number,
    e: React.MouseEvent<HTMLElement>
  ) => {
    triggerMagicBurstFromElement(
      e.currentTarget,
      'card',
      TINT_BURST_COLORS[card.tint],
      { x: e.clientX, y: e.clientY }
    );
    sounds.playCardThemeSfx(card.id, idx);
    showVoiceFeedback(card, 1800);
    speakText(card.spokenGuide, { rate: isToddlerMode ? 0.88 : 0.96 });

    if (pendingNavTimerRef.current) window.clearTimeout(pendingNavTimerRef.current);
    pendingNavTimerRef.current = window.setTimeout(() => {
      if (card.onAction) card.onAction();
      else if (card.targetScreen) handleNav(card.targetScreen, true);
    }, 320);
  };

  const handleZoneChange = (zone: HomeZoneTab) => {
    sounds.playCartoonChime();
    setActiveZone(zone);
    const voiceGuide: Record<HomeZoneTab, string> = {
      all: 'Sabhi Kids Coloring and Learning Games sections ek saath!',
      learning: 'Explore Learning Worlds! Coloring Book, ABC, Numbers, Barakhadi aur Puzzles!',
      adventures: 'Live 8D Cartoon Games! Rocket Dino, Fruit Splash, Critter Pop, Turbo Race, Ocean Fish, Dino Dash, Bubble Pop aur Magic Tiles!',
      playroom: 'Creative Playroom! Animal Piano, Stickers, Voice Studio aur Space Lab!',
      rewards: 'Pet Buddy and Rewards! Apna Pet, Artwork Gallery, Trophies aur Daily Rewards!',
    };
    speakText(voiceGuide[zone]);
  };

  const handleToggleFavorite = (
    cardId: string,
    cardTitle: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const res = toggleFavoriteCard(cardId);
    setLocalProgress(res.progress);
    triggerMagicBurstFromElement(
      e.currentTarget,
      res.isFavorite ? 'card' : 'spark',
      res.isFavorite ? '#FF80A5' : '#94A3B8',
      { x: e.clientX, y: e.clientY }
    );
    if (res.isFavorite) {
      sounds.playStarPopBurst(1.15);
      speakText(`${cardTitle} saved in Favorites!`);
    } else {
      sounds.playTap();
    }
  };

  const handleSpeakCard = (
    card: ActivityCardConfig,
    idx: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    triggerMagicBurstFromElement(e.currentTarget, 'spark', TINT_BURST_COLORS[card.tint], {
      x: e.clientX,
      y: e.clientY,
    });
    sounds.playCardThemeSfx(card.id, idx, 0.56);
    showVoiceFeedback(card, 3200);
    speakText(card.spokenGuide, { rate: isToddlerMode ? 0.88 : 0.96 });
  };

  const handleClaimMission = (missionId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const sourceElement = e.currentTarget;
    sounds.playMissionCompleteCheer();
    const res = claimDailyMissionReward(missionId);
    setLocalProgress(res.progress);
    const claimed = res.progress.dailyMissions?.find((m) => m.id === missionId);
    if (res.rewardStars > 0) {
      triggerStarFlight({ amount: res.rewardStars, sourceElement, label: 'Mission!' });
      speakMissionCheer(claimed?.title || 'your daily mission', res.rewardStars);
      triggerCelebration({
        title: `Streak Goal Done! 🔥`,
        subtitle: `${claimed?.title || 'Daily Mission'} complete! +${res.rewardStars} Stars & a new sticker!`,
        icon: '🌟',
        stars: res.rewardStars,
        streakCount: res.progress.dailyStreak || 1,
        unlockSticker: true,
        duration: 4200,
      });
    }
  };

  const totalStars = localProgress.totalStars || 0;
  const rank = getMagicianRankInfo(totalStars);
  const rankPct = rank.pct;
  const rankLeft = rank.starsLeft;

  const nextSuggestedScreen: ScreenType =
    summary.items.coloring.completed < 2
      ? 'coloring'
      : summary.items.abc.completed < 5
      ? 'abc'
      : summary.items.numbers.completed < 5
      ? 'numbers'
      : 'stories_poems';

  // C. EXPLORE LEARNING WORLDS (8 Balanced Cards — 4×2 Desktop, 2×4 Tablet)
  const learningWorldCards: ActivityCardConfig[] = [
    {
      id: 'coloring',
      targetScreen: 'coloring',
      title: 'Coloring Book',
      subtitle: `265 Pages · ${summary.items.coloring.completed} Done`,
      spokenGuide: 'Coloring Book! 265 pictures aur 48 real cartoon pages me sundar rang bharo!',
      imgSrc: coloringStudioHero,
      imgAlt: '3D Open Spiral Coloring Book with Half Rainbow Painted Butterfly and Crayons',
      fallbackEmoji: '🎨',
      tint: 'peach',
    },
    {
      id: 'abc',
      targetScreen: 'abc',
      title: 'ABC Phonics',
      subtitle: `A–Z · ${summary.items.abc.completed}/26`,
      spokenGuide: 'ABC Phonics! A se Apple, B se Ball! Tap karke seekho aur trace karo!',
      imgSrc: abcWorldHero,
      imgAlt: '3D Cartoon ABC Wooden Blocks',
      fallbackEmoji: '🍎',
      tint: 'mint',
    },
    {
      id: 'numbers',
      targetScreen: 'numbers',
      title: 'Numbers 1–100',
      subtitle: `Count · ${summary.items.numbers.completed}/100`,
      spokenGuide: 'Numbers and Counting! 1 2 3 ginti gino, fruits count karo aur trace karo!',
      imgSrc: numbersWorldHero,
      imgAlt: '3D Baby Elephant with Rainbow Abacus and 1 2 3 and 100 Toy Blocks',
      fallbackEmoji: '🔢',
      tint: 'yellow',
    },
    {
      id: 'barakhadi',
      targetScreen: 'barakhadi',
      title: 'Hindi Barakhadi',
      subtitle: 'क का कि की',
      spokenGuide: 'Hindi Barakhadi! Ka, Kaa, Ki, Kee! Hindi akshar suno aur likhna seekho!',
      imgSrc: barakhadiHero,
      imgAlt: '3D Smiling Pink Lotus with Hindi Wooden Blocks',
      fallbackEmoji: '🪷',
      tint: 'peach',
    },
    {
      id: 'stories_poems',
      targetScreen: 'stories_poems',
      title: 'Stories & Poems',
      subtitle: 'Tales & Rhymes',
      spokenGuide: 'Stories and Poems! Pyari kahaniyan aur kavitaayein suno!',
      imgSrc: storiesWorldHero,
      imgAlt: '3D Magical Open Storybook with Cute Owl and Castle',
      fallbackEmoji: '📖',
      tint: 'lavender',
    },
    {
      id: 'jigsaw',
      targetScreen: 'jigsaw',
      title: 'Puzzle World',
      subtitle: `${summary.items.jigsaw.completed} Solved`,
      spokenGuide: 'Puzzle World! Tukde jodo aur cute cartoon pictures complete karo!',
      imgSrc: jigsawHero,
      imgAlt: '3D Colorful Jigsaw Puzzle of Smiling Puppy and Rainbow with Kitten Snapping Last Piece',
      fallbackEmoji: '🧩',
      tint: 'sky',
    },
    {
      id: 'kid_story_maker',
      targetScreen: 'kid_story_maker',
      title: 'Story Maker',
      subtitle: 'Create Tales',
      spokenGuide: 'Magic Story Maker! Apni khud ki pyari kahaniyan banao!',
      imgSrc: storyMakerArt,
      imgAlt: '3D Panda and Bunny Making a Pop-Up Storybook',
      fallbackEmoji: '🪄',
      tint: 'lavender',
    },
    {
      id: 'balloon_counting',
      targetScreen: 'balloon_counting',
      title: 'Balloon Pop',
      subtitle: 'Pop & Count',
      spokenGuide: 'Balloon Pop Count! Rang-birange balloons fodo aur ginti seekho!',
      imgSrc: balloonCountingArt,
      imgAlt: '3D Cartoon Iridescent Bubbles and Balloons',
      fallbackEmoji: '🎈',
      tint: 'sky',
    },
  ];

  // D. LIVE 8D CARTOON GAMES (8 Brand-New 60fps Live Games)
  const launchLiveGame = (gameId: MiniGameId) => {
    if (onOpenMiniGame) onOpenMiniGame(gameId);
    else onNavigate('minigames');
  };

  const adventureCards: ActivityCardConfig[] = [
    {
      id: 'live_rocket_dino',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('starcatcher'),
      title: 'Rocket Dino',
      subtitle: 'Fly & Grab Stars',
      spokenGuide: 'Sky Rocket Dino Runner! Upar neeche udo aur golden stars pakdo!',
      imgSrc: rocketArenaCardImg,
      imgAlt: '3D Sky Rocket Dino Runner Live Game Arena',
      fallbackEmoji: '🚀',
      tint: 'sky',
    },
    {
      id: 'live_fruit_splash',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('shaperush'),
      title: 'Fruit Splash',
      subtitle: 'Swipe & Slice',
      spokenGuide: 'Fruit Splash Ninja Live! Udte fruits ko swipe karke kaato!',
      imgSrc: fruitArenaCardImg,
      imgAlt: '3D Fruit Splash Ninja Live Orchard Arena',
      fallbackEmoji: '🍉',
      tint: 'peach',
    },
    {
      id: 'live_critter_pop',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('colorcatch'),
      title: 'Critter Pop',
      subtitle: 'Pop & Fever 2×',
      spokenGuide: 'Giggle Critter Pop Live! Cute bunny aur animals ko jaldi tap karo!',
      imgSrc: burrowArenaCardImg,
      imgAlt: '3D Garden Burrows Critter Pop Live Arena',
      fallbackEmoji: '🐰',
      tint: 'mint',
    },
    {
      id: 'live_turbo_race',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('numberhop'),
      title: 'Turbo Race',
      subtitle: '3D Highway Coins',
      spokenGuide: 'Turbo Coin Race Live! Car left right chalao aur coins jeeto!',
      imgSrc: highwayArenaCardImg,
      imgAlt: '3D Turbo Coin Race Highway Live Arena',
      fallbackEmoji: '🏎️',
      tint: 'yellow',
    },
    {
      id: 'live_ocean_fish',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('oceanfish'),
      title: 'Ocean Fish',
      subtitle: 'Submarine Catch',
      spokenGuide: 'Ocean Fish Catch Live! Yellow submarine se rang-birangi machliyan pakdo!',
      imgSrc: oceanArenaCardImg,
      imgAlt: '3D Underwater Coral Reef Ocean Fish Catch Live Arena',
      fallbackEmoji: '🐠',
      tint: 'sky',
    },
    {
      id: 'live_dino_dash',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('dinodash'),
      title: 'Dino Dash',
      subtitle: 'Double Jump Run',
      spokenGuide: 'Dino Jump Dash Live! Cupcakes ke upar jump lagao aur stars pakdo!',
      imgSrc: dinoArenaCardImg,
      imgAlt: '3D Prehistoric Candy Meadow Dino Jump Dash Live Arena',
      fallbackEmoji: '🦕',
      tint: 'mint',
    },
    {
      id: 'live_bubble_pop',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('bubbleshoot'),
      title: 'Bubble Pop',
      subtitle: 'Aim & Rainbow',
      spokenGuide: 'Bubble Pop Castle Live! Aim karo aur same color bubbles phodo!',
      imgSrc: bubbleArenaCardImg,
      imgAlt: '3D Bubble Pop Castle Shooter Live Arena',
      fallbackEmoji: '🫧',
      tint: 'lavender',
    },
    {
      id: 'live_magic_tiles',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('musictiles'),
      title: 'Magic Tiles',
      subtitle: 'Sa-Re-Ga-Ma Beat',
      spokenGuide: 'Magic Rhythm Tiles Live! Glowing Sa Re Ga Ma tiles tap karo aur music banao!',
      imgSrc: musicArenaCardImg,
      imgAlt: '3D Magic Rhythm Piano Stage Live Arena',
      fallbackEmoji: '🎹',
      tint: 'peach',
    },
    {
      id: 'live_tic_tac_toe',
      targetScreen: 'minigames',
      onAction: () => launchLiveGame('tictactoe'),
      title: 'Tic Tac Toe',
      subtitle: 'Puppy vs Kitten',
      spokenGuide: 'Tic Tac Toe Live! Cute Puppy, Kitten, Lion aur Panda ke saath khelo aur star burst jeeto!',
      imgSrc: tictactoeArenaCardImg,
      imgAlt: '3D Puppy vs Kitten Rainbow Meadow Tic Tac Toe Live Game',
      fallbackEmoji: '🐶',
      tint: 'peach',
    },
  ];

  // E. CREATIVE PLAYROOM (8 Cards)
  const playroomCards: ActivityCardConfig[] = [
    {
      id: 'music_piano',
      targetScreen: 'music_piano',
      title: 'Animal Piano',
      subtitle: 'Music & Notes',
      spokenGuide: 'Animal Piano! Sa Re Ga Ma piano bajao aur pyari dhun record karo!',
      imgSrc: pianoBandHero,
      imgAlt: '3D Cartoon Bunny Playing Rainbow Toy Piano',
      fallbackEmoji: '🎹',
      tint: 'lavender',
    },
    {
      id: 'magical_sticker_book',
      targetScreen: 'magical_sticker_book',
      title: 'Sticker Book',
      subtitle: 'Magic Scenes',
      spokenGuide: 'Magical Sticker Book! Unicorn aur rocket stickers lagakar apna scene sajhao!',
      imgSrc: magicStickerBook,
      imgAlt: '3D Open Magic Sticker Book with Unicorn and Rocket',
      fallbackEmoji: '✨',
      tint: 'sky',
    },
    {
      id: 'party_decor',
      targetScreen: 'party_decor',
      title: 'Party Decor',
      subtitle: 'Cake & Balloons',
      spokenGuide: 'Party Decor Studio! Birthday cake, balloons aur stickers se party room sajao!',
      imgSrc: partyDecorPromaxCardImg,
      imgAlt: '3D Cartoon Rainbow Birthday Cake, Balloons and Teddy Bear Party Room',
      fallbackEmoji: '🎉',
      tint: 'peach',
    },
    {
      id: 'sticker_designer',
      targetScreen: 'sticker_designer',
      title: 'Sticker Maker',
      subtitle: 'Design Art',
      spokenGuide: 'Custom Sticker Studio! Rang aur stars se apne khud ke stickers design karo!',
      imgSrc: ui8dStickerStudio,
      imgAlt: '3D Cartoon Magic Sticker Wand and Crown Stickers',
      fallbackEmoji: '🪄',
      tint: 'yellow',
    },
    {
      id: 'voice_studio',
      targetScreen: 'voice_studio',
      title: 'Voice Studio',
      subtitle: 'Funny Voices',
      spokenGuide: 'Voice Studio! Apni awaaz record karo aur Chipmunk ya Robot voice me suno!',
      imgSrc: ui8dVoiceStudio,
      imgAlt: '3D Cartoon Lion Cub Singing at Golden Microphone',
      fallbackEmoji: '🎙️',
      tint: 'lavender',
    },
    {
      id: 'soundboard',
      targetScreen: 'soundboard',
      title: 'Soundboard',
      subtitle: 'Toy Sounds',
      spokenGuide: 'Soundboard! Cute animals aur toys ki mazedar awaazein suno!',
      imgSrc: soundboardSongbirdStudio,
      imgAlt: '3D Cartoon Blue Songbird with Rainbow Sound Buttons',
      fallbackEmoji: '🔊',
      tint: 'sky',
    },
    {
      id: 'space_dino',
      targetScreen: 'space_dino',
      title: 'Space & Dino',
      subtitle: 'Rockets & Dinos',
      spokenGuide: 'Space and Dino Quiz! Planets, rockets aur dinosaurs ke baare me jaano!',
      imgSrc: spaceDinoHero,
      imgAlt: '3D Cartoon Space Rocket Adventure',
      fallbackEmoji: '🚀',
      tint: 'sky',
    },
    {
      id: 'science_lab',
      targetScreen: 'science_lab',
      title: 'Science Lab',
      subtitle: 'Plants & Eco',
      spokenGuide: 'Nature and Science Lab! Paudhon ko paani do aur nature ke secrets seekho!',
      imgSrc: scienceLabHero,
      imgAlt: '3D Cartoon Green Plant Sprout with Watering Can and Butterfly',
      fallbackEmoji: '🌱',
      tint: 'mint',
    },
  ];

  // F. PET BUDDY AND REWARDS (8 Cards)
  const rewardCards: ActivityCardConfig[] = [
    {
      id: 'pet_buddy',
      targetScreen: 'pet_buddy',
      title: 'My Pet Buddy',
      subtitle: 'Feed & Play',
      spokenGuide: 'My Pet Buddy! Apne cute pet ko khana khilao aur uske room me apni art dekho!',
      imgSrc: petBuddyRoomHero,
      imgAlt: '3D Smiling Baby Lion Cub Wearing Crown and Bowtie with Apple and Cupcake',
      fallbackEmoji: '🐾',
      tint: 'peach',
    },
    {
      id: 'my_artwork',
      targetScreen: 'my_artwork',
      title: 'My Artwork',
      subtitle: 'Saved Art',
      spokenGuide: 'My Artwork Gallery! Aapne jitni bhi drawings color ki hain woh sab yahan hain!',
      imgSrc: myArtworkGalleryEasel,
      imgAlt: '3D Kids Art Gallery Easel with Pastel Paintings',
      fallbackEmoji: '🖼️',
      tint: 'mint',
    },
    {
      id: 'trophy_room',
      targetScreen: 'trophy_room',
      title: 'Trophy Room',
      subtitle: 'Medals & Stars',
      spokenGuide: 'Trophy Room! Apni jeeti hui golden trophies aur badges dekho!',
      imgSrc: rewardsHero,
      imgAlt: '3D Golden Star Trophy and Treasure Chest',
      fallbackEmoji: '🏆',
      tint: 'yellow',
    },
    {
      id: 'daily_rewards',
      targetScreen: 'daily_rewards',
      title: 'Daily Gifts',
      subtitle: '7-Day Chest',
      spokenGuide: 'Daily Rewards! Roz app kholo aur free bonus stars pao!',
      imgSrc: dailyRewardsTreasureBox,
      imgAlt: '3D Golden Treasure Chest Overflowing with Star Coins',
      fallbackEmoji: '🎁',
      tint: 'yellow',
    },
    {
      id: 'daily_missions',
      targetScreen: 'daily_missions',
      title: 'Daily Quests',
      subtitle: 'Win Bonus ★',
      spokenGuide: 'Daily Missions! Chhote quests complete karo aur extra stars jeeto!',
      imgSrc: dailyQuestsPromaxCardImg,
      imgAlt: '3D Cartoon Baby Fox Explorer with Golden Star Compass',
      fallbackEmoji: '🗺️',
      tint: 'sky',
    },
    {
      id: 'sticker_album',
      targetScreen: 'sticker_album',
      title: 'Sticker Album',
      subtitle: 'My Stickers',
      spokenGuide: 'Sticker Album! Apne saare collected stickers yahan dekh sakte ho!',
      imgSrc: stickerAlbumBook,
      imgAlt: '3D Open Pastel Sticker Album with Unicorn and Rocket Stickers',
      fallbackEmoji: '📒',
      tint: 'lavender',
    },
    {
      id: 'minigames',
      targetScreen: 'minigames',
      title: 'Live 8D Games',
      subtitle: 'Rocket · Fruit · Race',
      spokenGuide: 'Naye Live 8D Games! Rocket Dino, Fruit Splash, Critter Pop aur Turbo Race khelo!',
      imgSrc: miniGamesArcadeArt,
      imgAlt: '3D Cartoon Toy Arcade Console with Golden Stars',
      fallbackEmoji: '🎮',
      tint: 'sky',
    },
    {
      id: 'sticker_store',
      targetScreen: 'sticker_store',
      title: 'Sticker Shop',
      subtitle: 'Unlock Packs',
      spokenGuide: 'Magic Sticker Shop! Apne stars se naye magical stickers kharido!',
      imgSrc: stickerStoreArt,
      imgAlt: '3D Pastel Toy Sticker Shop with Stars',
      fallbackEmoji: '🛍️',
      tint: 'peach',
    },
  ];

  const allCards = [...learningWorldCards, ...adventureCards, ...playroomCards, ...rewardCards];
  const normalizedQuery = searchTerm.trim().toLowerCase();
  const matchesQuery = (c: ActivityCardConfig) =>
    !normalizedQuery ||
    c.title.toLowerCase().includes(normalizedQuery) ||
    c.subtitle.toLowerCase().includes(normalizedQuery) ||
    c.spokenGuide.toLowerCase().includes(normalizedQuery) ||
    c.id.toLowerCase().includes(normalizedQuery);
  const filteredLearningCards = learningWorldCards.filter(matchesQuery);
  const filteredAdventureCards = adventureCards.filter(matchesQuery);
  const filteredPlayroomCards = playroomCards.filter(matchesQuery);
  const filteredRewardCards = rewardCards.filter(matchesQuery);
  const totalSearchMatches =
    filteredLearningCards.length +
    filteredAdventureCards.length +
    filteredPlayroomCards.length +
    filteredRewardCards.length;

  const autoCompleteResults = useMemo<WorldCatalogEntry[]>(() => {
    const q = normalizedQuery;
    if (!q) {
      return ALL_WORLDS_CATALOG.slice(0, 6);
    }
    const scored = ALL_WORLDS_CATALOG.map((entry) => {
      const titleLower = entry.title.toLowerCase();
      const descLower = entry.shortDesc.toLowerCase();
      const guideLower = entry.spokenGuide.toLowerCase();
      const zoneLabel =
        WORLD_ZONE_META.find((z) => z.id === entry.zone)?.label.toLowerCase() || '';
      let score = 0;
      if (titleLower.startsWith(q)) score = 4;
      else if (titleLower.includes(q)) score = 3;
      else if (descLower.includes(q) || zoneLabel.includes(q)) score = 2;
      else if (guideLower.includes(q) || entry.id.toLowerCase().includes(q)) score = 1;
      return { entry, score };
    })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 6).map((item) => item.entry);
  }, [normalizedQuery]);

  useEffect(() => {
    setHighlightedIdx(0);
  }, [normalizedQuery, isSearchFocused]);

  const handleLaunchAutoCompleteEntry = (
    entry: WorldCatalogEntry,
    sourceEl?: HTMLElement | null
  ) => {
    if (sourceEl) {
      triggerMagicBurstFromElement(sourceEl, 'card', '#5AAEFF');
    }
    sounds.playCardThemeSfx(entry.id, 0);
    speakText(entry.spokenGuide, { rate: isToddlerMode ? 0.88 : 0.96 });
    setIsSearchFocused(false);
    if (pendingNavTimerRef.current) window.clearTimeout(pendingNavTimerRef.current);
    pendingNavTimerRef.current = window.setTimeout(() => {
      handleNav(entry.screen, true);
    }, 240);
  };

  const favoriteIds = localProgress.favoriteCardIds || [];
  const favoriteCards = favoriteIds
    .map((id) => allCards.find((c) => c.id === id))
    .filter((c): c is ActivityCardConfig => Boolean(c));

  const activePetState = localProgress.petBuddy || {
    petId: 'lion' as const,
    hunger: 75,
    happiness: 80,
    energy: 85,
    hatId: null,
    outfitId: 'bowtie_red',
    glassesId: null,
    unlockedItems: ['bowtie_red', 'party_cap'],
    treatsFedCount: 0,
  };
  const activePetDef =
    PET_CHARACTERS.find((p) => p.id === activePetState.petId) || PET_CHARACTERS[0];

  const missions = localProgress.dailyMissions || [];
  const missionsDoneCount = missions.filter((m) => m.isCompleted).length;
  const claimableMission = missions.find((m) => m.isCompleted && !m.isClaimed);
  const slot = getCurrentDailyStreakSlot(localProgress);

  const renderCardGrid = (cards: ActivityCardConfig[]) => (
    <div
      className={`grid gap-3.5 sm:gap-4 items-stretch ${
        isToddlerMode
          ? 'grid-cols-1 sm:grid-cols-2'
          : 'grid-cols-1 min-[440px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
      }`}
    >
      {cards.map((card, idx) => {
        const isFav = favoriteIds.includes(card.id);
        const isSpeaking = speakingCardId === card.id;
        const tintStyle = PRO_MAX_TINT_SURFACES[card.tint];
        const rim = PROMO_CARD_RIMS[card.tint];
        return (
          <motion.div
            key={card.id}
            whileHover={{ y: -3, scale: 1.012, transition: BOUNCY_CARD_SPRING }}
            whileTap={{ y: 2, scale: 0.985, transition: BOUNCY_CARD_PRESS_SPRING }}
            style={{ ['--promo-lip' as string]: rim.lip }}
            className={`promo-card-frame magic-glow-border group h-full rounded-[22px] sm:rounded-[24px] border-2 ${
              isSpeaking ? 'promo-card-speaking border-[#3B82F6]' : `${rim.border} ${rim.hoverBorder}`
            } flex flex-col overflow-hidden`}
          >
            {/* 8D Stepped Diorama Stage — Crisp Centered Art + Crystal Play Jewel */}
            <div className="relative w-full shrink-0 p-2.5 pb-0">
              <button
                type="button"
                data-magic-fx="card"
                onClick={(e) => handleCardActivate(card, idx, e)}
                className="relative w-full text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3B82F6] focus-visible:outline-offset-2 rounded-[16px] overflow-hidden border-2 border-[#D4E3FA] bg-white"
              >
                <IllustratedThumb
                  src={card.imgSrc}
                  alt={card.imgAlt}
                  fallbackEmoji={card.fallbackEmoji}
                  tintBg={tintStyle.tintBg}
                />
              </button>
            </div>

            {/* Clean 2-Row Non-Truncating Caption & Action Bar */}
            <div className={`flex flex-col mt-auto shrink-0 ${rim.titleBar}`}>
              <button
                type="button"
                data-magic-fx="card"
                onClick={(e) => handleCardActivate(card, idx, e)}
                className="w-full flex items-center gap-2.5 px-3 pt-2.5 pb-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3B82F6] rounded-[12px]"
              >
                <span
                  aria-hidden="true"
                  className={`ui-promax-medallion w-10 h-10 rounded-[13px] bg-white border-2 border-[#D4E2F6] flex items-center justify-center text-xl shrink-0 transition-transform duration-200 ${
                    isSpeaking ? 'scale-110 -rotate-3' : 'group-hover:scale-110 group-hover:-rotate-3'
                  }`}
                >
                  {card.fallbackEmoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-['Fredoka','Nunito',sans-serif] text-[15.5px] sm:text-[16px] font-bold text-[#111F38] leading-[1.18] truncate">
                    {card.title}
                  </div>
                  <div className="text-[11.5px] sm:text-[12px] font-bold text-[#435775] leading-[1.25] truncate mt-0.5 tabular-nums">
                    {card.subtitle}
                  </div>
                </div>
              </button>

              <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-[#E6EFFC]">
                <button
                  type="button"
                  data-magic-fx="card"
                  onClick={(e) => handleCardActivate(card, idx, e)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer whitespace-nowrap min-h-[36px] pr-2"
                >
                  <span>{isSpeaking ? 'Opening...' : 'Play'}</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    data-magic-fx="custom"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(card.id, card.title, e);
                    }}
                    aria-label={isFav ? `Remove ${card.title} from Favorites` : `Pin ${card.title} to Favorites`}
                    title={isFav ? 'Remove Favorite' : 'Save Favorite'}
                    className={`w-9 h-9 rounded-[11px] flex items-center justify-center cursor-pointer transition-transform active:scale-90 border focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
                      isFav
                        ? 'bg-[#FCE8DE] text-[#DC2626] border-[#F7B9A4]'
                        : 'bg-white hover:bg-[#FFF1F2] text-[#435775] hover:text-[#DC2626] border-[#DCE6F7]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-[#DC2626]' : ''}`} />
                  </button>

                  <button
                    type="button"
                    data-magic-fx="custom"
                    onClick={(e) => handleSpeakCard(card, idx, e)}
                    aria-label={`Listen to ${card.title}`}
                    title="Hear name & sound"
                    className={`h-9 px-2.5 rounded-[11px] inline-flex items-center gap-1 cursor-pointer transition-colors active:scale-90 border focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
                      isSpeaking
                        ? 'bg-gradient-to-b from-[#3B82F6] to-[#2563EB] text-white border-[#1D4ED8] shadow-xs'
                        : 'bg-white hover:bg-[#E6F1FF] text-[#1D4ED8] border-[#DCE6F7]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    {isSpeaking && (
                      <span className="inline-flex items-end gap-[2px] h-3.5" aria-hidden="true">
                        <span className="w-[2.5px] rounded-full bg-white wave-bar-1" />
                        <span className="w-[2.5px] rounded-full bg-white wave-bar-2" />
                        <span className="w-[2.5px] rounded-full bg-white wave-bar-3" />
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-3 pt-4 pb-8 sm:px-6 sm:pt-6 sm:pb-12 flex flex-col gap-4 sm:gap-6 select-none">
      {/* BAND 1: CRISP MAGICIAN HERO SHOWCASE — Balanced 2-Column Stage */}
      <section className="promo-hero-frame magic-glow-border rounded-[24px] sm:rounded-[28px] overflow-hidden border-2 border-[#BED8FC]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* LEFT: Crisp High-Contrast Hero Copy & 2 Uniform Actions */}
          <div className="md:col-span-6 p-5 sm:p-7 lg:p-8 flex flex-col justify-center gap-3.5 bg-white">
            <div className="flex items-center flex-wrap gap-2 text-xs sm:text-sm font-extrabold text-[#1D4ED8]">
              <span className="text-lg leading-none shrink-0">{activeAvatar.emoji}</span>
              <span className="text-[#111F38] truncate max-w-[180px]">Hi, {childNickname}!</span>
              <span className="text-[#94A3B8]" aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{isToddlerMode ? 'Ages 2–4 Easy' : 'Ages 5–8 Explorer'}</span>
            </div>

            <h1 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-[26px] sm:text-[34px] lg:text-[40px] font-bold text-[#111F38] leading-[1.09] tracking-tight [text-wrap:balance]">
              Kids Coloring &amp;{' '}
              <span className="text-[#2563EB]">Learning Games</span>
              <Sparkles className="inline-block align-middle w-5 h-5 sm:w-7 sm:h-7 ml-1.5 sm:ml-2 text-[#F59E0B] fill-[#FFE17D] magic-wand-bob" />
            </h1>

            <p className="text-[13.5px] sm:text-[15.5px] font-semibold text-[#435775] leading-[1.55] max-w-[44ch]">
              {isToddlerMode
                ? 'Big crisp buttons, voice-guided ABCs, counting, and 265 coloring pages made for little hands.'
                : 'Color 265 HD pages, learn ABCs & numbers, play mini-games, and cast sparkling magician spells.'}
            </p>

            <div className="pt-0.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.96, y: 1.5 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  speakText('Chalo jaadui safar shuru karein!');
                  handleNav(nextSuggestedScreen);
                }}
                className="ui-hero-shine group h-12 px-5 sm:px-6 rounded-[15px] bg-gradient-to-b from-[#3B82F6] to-[#2563EB] text-white font-extrabold text-[13.5px] sm:text-[15px] border border-[#60A5FA] border-b-[4px] border-b-[#1D4ED8] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(37,99,235,0.48)]"
              >
                <Play className="w-4 h-4 fill-white shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                <span>Start Magic</span>
              </motion.button>

              <motion.button
                type="button"
                data-magic-fx="custom"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.96, y: 1.5 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => castMagicSpell(e)}
                className="ui-hero-shine group h-12 px-5 sm:px-6 rounded-[15px] bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white font-extrabold text-[13.5px] sm:text-[15px] border border-[#A78BFA] border-b-[4px] border-b-[#4C1D95] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(109,40,217,0.42)]"
              >
                <Wand2 className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-rotate-12" />
                <span>Cast Spell</span>
              </motion.button>
            </div>
          </div>

          {/* RIGHT: Crisp 16:10 Interactive Animated Magician Stage */}
          <div className="md:col-span-6 min-w-0 p-3.5 sm:p-5 bg-[#F2F7FF] flex items-center justify-center border-t md:border-t-0 md:border-l border-[#E2ECFA]">
            <button
              type="button"
              data-magic-fx="custom"
              onClick={(e) => castMagicSpell(e)}
              aria-label="Tap the magician lion cub to cast sparkles"
              className={`relative block w-full aspect-[16/10] rounded-[20px] overflow-hidden border-[3px] border-white cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#6D28D9] transition-shadow ${
                wandGlow
                  ? 'shadow-[0_0_0_4px_rgba(255,216,92,0.95),0_16px_32px_-8px_rgba(109,40,217,0.4)]'
                  : 'shadow-[0_12px_26px_-10px_rgba(20,48,98,0.25)]'
              }`}
            >
              {!heroImgFailed ? (
                <img
                  src={magicianHeroShowcase}
                  alt="3D Cartoon Baby Lion Cub Magician Waving Magic Wand Beside Smiling White Bunny in Top Hat"
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.04] saturate-[1.06] transition-transform duration-500 group-hover:scale-[1.025]"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center gap-4 text-5xl bg-gradient-to-br from-[#DCEEFF] to-[#EFE9FF]">
                  <span>🦁</span>
                  <span>🎩</span>
                  <span>🐰</span>
                </div>
              )}

              {/* Animated Magician Corner Twinkles */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-6 h-6 absolute top-3 left-3 pointer-events-none magic-sparkle-twinkle"
                fill="#FFE885"
              >
                <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{ animationDelay: '1.2s' }}
                className="w-5 h-5 absolute top-3 right-3 pointer-events-none magic-sparkle-twinkle"
                fill="#FFFFFF"
              >
                <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
              </svg>

              {wandGlow && (
                <motion.div
                  initial={{ scale: 0.78, opacity: 0, y: 8 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#F4C86A] shadow-lg text-xs font-extrabold text-[#111F38] whitespace-nowrap pointer-events-none"
                >
                  {SPELL_EFFECTS[spellStep]?.badge || '✨ Magic Spell!'}
                </motion.div>
              )}
            </button>
          </div>
        </div>

        {/* Clean Responsive Magician Rank & Wands Footer Bar */}
        <div className="bg-[#F8FBFF] px-4 sm:px-7 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 border-t border-[#E2ECFA]">
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              setIsWandsModalOpen(true);
            }}
            aria-label={`Open Magician Ranks and Wands (${rank.title})`}
            className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer group rounded-[12px] py-1 px-2 -mx-2 hover:bg-white transition-colors"
          >
            <span className="text-xs sm:text-sm font-extrabold text-[#111F38] flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <span className="text-base leading-none shrink-0">{rank.emoji}</span>
              <span>{rank.title}</span>
            </span>
            <div className="flex-1 min-w-[60px] h-2.5 sm:h-3 rounded-full bg-white overflow-hidden border border-[#CFE0F7]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] transition-[width] duration-300"
                style={{ width: `${rankPct}%` }}
              />
            </div>
            <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap shrink-0">
              {rank.isMaxRank ? 'Max Rank' : `${rankLeft} ★ left`}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playCartoonChime();
                speakText(`Aapke paas ${activeWand.name} hai! Naye wands dekhein.`);
                setIsWandsModalOpen(true);
              }}
              className="h-10 px-4 rounded-[12px] bg-[#F4EFFF] hover:bg-[#EAE0FF] text-[#5B35BA] border border-[#D4C0FC] border-b-[3px] border-b-[#B597F6] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="text-sm leading-none">{activeWand.wandEmoji}</span>
              <span>Magic Wands</span>
            </motion.button>
          </div>
        </div>
      </section>

      {/* BAND 2: SYMMETRICAL 3-CARD KID COMPANION ROW */}
      <section
        className={`grid gap-3.5 sm:gap-4 items-stretch ${
          showDailyStreak ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {/* 1. Profile & Age Mode */}
        <motion.div
          whileHover={{ y: -3, transition: BOUNCY_CARD_SPRING }}
          className="ui-8d-card-spring rounded-[20px] sm:rounded-[22px] border-2 border-[#D5E3F8] p-4 h-full flex flex-col justify-between gap-3"
        >
          {settings && onUpdateSettings && (
            <>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setIsProfileModalOpen(true);
                }}
                className="w-full min-h-[48px] flex items-center justify-between gap-2.5 text-left cursor-pointer group rounded-[12px] hover:bg-[#F4F8FF] px-1.5 -mx-1.5 py-0.5 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-11 h-11 rounded-[14px] bg-gradient-to-br ${activeAvatar.bgGradient} border-2 border-white shadow-xs flex items-center justify-center text-2xl shrink-0 transition-transform duration-200 group-hover:scale-105`}
                  >
                    {activeAvatar.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[15px] font-extrabold text-[#111F38] truncate leading-tight">
                      {childNickname}
                    </div>
                    <div className="text-xs font-bold text-[#2563EB] truncate leading-tight mt-0.5">
                      Switch kid profile
                    </div>
                  </div>
                </div>
                <SlidersHorizontal className="w-4 h-4 text-[#435775] shrink-0" />
              </button>

              <div className="h-[42px] grid grid-cols-2 gap-1.5 bg-[#EFF4FC] p-1 rounded-[12px] border border-[#D4E2F6] items-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    onUpdateSettings({ ...settings, ageGroup: 'toddler', speechRate: 0.88 });
                    speakText('Ages 2 to 4 Easy Mode! Bade cards aur aasan awaaz ready hai!', { rate: 0.88 });
                  }}
                  className={`h-full px-2 rounded-[9px] text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    isToddlerMode
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-[#435775] hover:text-[#111F38]'
                  }`}
                >
                  Ages 2–4
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    onUpdateSettings({ ...settings, ageGroup: 'preschool', speechRate: 0.96 });
                    speakText('Ages 5 to 8 Explorer Mode! Sabhi mazedaar games aur quizzes ready hain!', { rate: 0.96 });
                  }}
                  className={`h-full px-2 rounded-[9px] text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    !isToddlerMode
                      ? 'bg-[#7C3AED] text-white shadow-xs'
                      : 'text-[#435775] hover:text-[#111F38]'
                  }`}
                >
                  Ages 5–8
                </motion.button>
              </div>
            </>
          )}
        </motion.div>

        {/* 2. Daily Streak Check-In */}
        {showDailyStreak && (
          <motion.button
            type="button"
            whileHover={{ y: -3, transition: BOUNCY_CARD_SPRING }}
            whileTap={{ y: 1.5, scale: 0.98, transition: BOUNCY_CARD_PRESS_SPRING }}
            onClick={() => {
              sounds.playPop();
              setIsCheckInModalOpen(true);
            }}
            className="ui-8d-card-spring rounded-[20px] sm:rounded-[22px] border-2 border-[#D5E3F8] p-4 h-full flex flex-col justify-between gap-3 text-left cursor-pointer group hover:border-[#F59E0B]"
          >
            <div className="w-full min-h-[48px] flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-11 h-11 rounded-[14px] bg-gradient-to-br from-[#FFF0BE] to-[#FFD97D] border-2 border-white shadow-xs text-[#92400E] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <Flame className="w-5 h-5 fill-[#F59E0B] text-[#D97706]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-extrabold text-[#111F38] tabular-nums leading-tight truncate">
                    {slot.streakCount}-Day Streak
                  </div>
                  <div className="text-xs font-bold text-[#B45309] truncate leading-tight mt-0.5">
                    {slot.claimedToday ? 'Gift claimed today' : 'Tap to claim reward'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#435775] group-hover:text-[#D97706] group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>

            <div className="h-[42px] px-3 rounded-[12px] bg-[#FFF8E5] border border-[#F5D687] flex items-center justify-between gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const filled = day <= Math.min(7, slot.streakCount);
                return (
                  <span
                    key={day}
                    className={`h-2.5 flex-1 rounded-full transition-colors ${
                      filled ? 'bg-gradient-to-r from-[#FBBF24] to-[#D97706]' : 'bg-[#EFE0B8]'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
          </motion.button>
        )}

        {/* 3. Overall Learning Progress */}
        <motion.button
          type="button"
          whileHover={{ y: -3, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 1.5, scale: 0.98, transition: BOUNCY_CARD_PRESS_SPRING }}
          onClick={() => handleNav('progress')}
          className="ui-8d-card-spring rounded-[20px] sm:rounded-[22px] border-2 border-[#D5E3F8] p-4 h-full flex flex-col justify-between gap-3 text-left cursor-pointer group hover:border-[#3B82F6]"
        >
          <div className="w-full min-h-[48px] flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-[14px] bg-[#E6F1FF] border-2 border-white shadow-xs text-[#2563EB] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                <BarChart3 className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[15px] font-extrabold text-[#111F38] leading-tight truncate">
                  {t.stats}
                </div>
                <div className="text-xs font-bold text-[#2563EB] truncate leading-tight mt-0.5">
                  Charts &amp; trophies
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#435775] group-hover:text-[#2563EB] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </div>

          <div className="h-[42px] px-3 rounded-[12px] bg-[#EFF4FC] border border-[#D4E2F6] flex items-center gap-2.5">
            <div className="flex-1 h-2.5 rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] transition-[width] duration-300"
                style={{ width: `${summary.overallPercentage}%` }}
              />
            </div>
            <span className="text-xs font-extrabold text-[#1D4ED8] tabular-nums whitespace-nowrap shrink-0">
              {summary.overallPercentage}%
            </span>
          </div>
        </motion.button>
      </section>

      {/* SYMMETRICAL 4-CARD MAGICAL BONUS ROW (eliminates duplicate photo dock) */}
      <section className="grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        {/* Card 1: Lucky Wheel */}
        <motion.button
          type="button"
          data-magic-fx="card"
          whileHover={{ y: -4, scale: 1.015, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.975, transition: BOUNCY_CARD_PRESS_SPRING }}
          onClick={(e) => {
            triggerMagicBurstFromElement(e.currentTarget, 'card', '#A98BFF', {
              x: e.clientX,
              y: e.clientY,
            });
            sounds.playMagicCardTap(4);
            setIsWheelModalOpen(true);
          }}
          className="ui-8d-card-spring min-h-[84px] h-full rounded-[20px] p-3 border-2 border-[#D5E3F8] hover:border-[#8B5CF6] flex items-center gap-3 text-left cursor-pointer group"
        >
          <div className="w-14 h-14 rounded-[14px] overflow-hidden bg-[#FFE5A5] border border-[#F5D687] shrink-0 relative flex items-center justify-center">
            <img
              src={luckyPrizeWheel}
              alt="3D Rainbow Lucky Prize Wheel"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover contrast-[1.04] transition-transform duration-300 group-hover:scale-[1.08]"
            />
          </div>
          <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
            <div className="text-[11px] font-extrabold text-[#6D28D9] flex items-center gap-1 leading-tight">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Bonus Spin</span>
            </div>
            <div className="text-[14.5px] font-extrabold text-[#111F38] leading-tight truncate">
              Lucky Wheel
            </div>
            <div className="text-xs font-semibold text-[#435775] leading-tight truncate">
              Spin for free stars
            </div>
          </div>
        </motion.button>

        {/* Card 2: 2× Star Chest */}
        <motion.button
          type="button"
          data-magic-fx="card"
          whileHover={{ y: -4, scale: 1.015, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.975, transition: BOUNCY_CARD_PRESS_SPRING }}
          onClick={(e) => {
            triggerMagicBurstFromElement(e.currentTarget, 'card', '#FFD24C', {
              x: e.clientX,
              y: e.clientY,
            });
            sounds.playMagicCardTap(5);
            if (adsEnabled) {
              setIsRewardedAdOpen(true);
            } else {
              handleNav('daily_rewards', true);
            }
          }}
          className={`ui-8d-card-spring min-h-[84px] h-full rounded-[20px] p-3 border-2 flex items-center gap-3 text-left cursor-pointer group ${
            boostActive
              ? 'bg-gradient-to-br from-[#FFF9E6] to-[#FFE9AD] border-[#EAB308] ks-boost-glow'
              : 'border-[#D5E3F8] hover:border-[#F59E0B]'
          }`}
        >
          <div className="w-14 h-14 rounded-[14px] overflow-hidden bg-[#FFF2C6] border border-[#F5D687] shrink-0 relative flex items-center justify-center">
            <img
              src={dailyBoostChestImg}
              alt="3D Golden 2x Star Boost Chest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover contrast-[1.04] transition-transform duration-300 group-hover:scale-[1.08]"
            />
          </div>
          <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
            <div className="text-[11px] font-extrabold text-[#B45309] flex items-center gap-1 leading-tight">
              {boostActive ? (
                <>
                  <Zap className="w-3.5 h-3.5 fill-[#F59E0B] text-[#D97706] shrink-0" />
                  <span className="tabular-nums truncate">2× · {boostCountdown}</span>
                </>
              ) : (
                <>
                  <Gift className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{adsEnabled ? 'Free Boost' : 'Daily Gift'}</span>
                </>
              )}
            </div>
            <div className="text-[14.5px] font-extrabold text-[#111F38] leading-tight truncate">
              {adsEnabled ? '2× Star Chest' : 'Daily Chest'}
            </div>
            <div className="text-xs font-semibold text-[#435775] leading-tight truncate">
              {adsEnabled ? '+50 ★ & 10m 2×' : 'Open treasure'}
            </div>
          </div>
        </motion.button>

        {/* Card 3: Pet Buddy with Live Avatar + Quick Customizer Modal */}
        <motion.div
          whileHover={{ y: -4, scale: 1.015, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.975, transition: BOUNCY_CARD_PRESS_SPRING }}
          className="ui-8d-card-spring min-h-[84px] h-full rounded-[20px] p-3 border-2 border-[#F7C7B2] hover:border-[#F97316] flex items-center justify-between gap-2 group"
        >
          <button
            type="button"
            data-magic-fx="card"
            onClick={(e) => {
              triggerMagicBurstFromElement(e.currentTarget, 'card', '#FF9B7A', {
                x: e.clientX,
                y: e.clientY,
              });
              sounds.playMagicCardTap(2);
              handleNav('pet_buddy', true);
            }}
            className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
          >
            <div className={`w-14 h-14 rounded-[14px] overflow-hidden bg-gradient-to-br ${activePetDef.bgGradient} border border-[#F7C7B2] shrink-0 relative flex items-center justify-center`}>
              <LayeredCartoonPet
                petId={activePetState.petId}
                hatId={activePetState.hatId}
                outfitId={activePetState.outfitId}
                glassesId={activePetState.glassesId}
                className="w-14 h-14"
              />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
              <div className="text-[11px] font-extrabold text-[#C2410C] leading-tight truncate">
                Pet Companion
              </div>
              <div className="text-[14.5px] font-extrabold text-[#111F38] leading-tight truncate">
                {activePetDef.name}
              </div>
              <div className="text-xs font-semibold text-[#435775] tabular-nums leading-tight truncate">
                Happy {activePetState.happiness}% · {activePetState.hunger}%
              </div>
            </div>
          </button>

          <motion.button
            type="button"
            data-magic-fx="custom"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={(e) => {
              e.stopPropagation();
              triggerMagicBurstFromElement(e.currentTarget, 'spell', '#8B5CF6', {
                x: e.clientX,
                y: e.clientY,
              });
              sounds.playPop();
              setIsPetCustomizerOpen(true);
            }}
            aria-label="Customize Pet Hats, Glasses, and Outfits"
            title="Customize Pet Hats, Glasses & Outfits"
            className="h-10 px-2.5 rounded-[12px] bg-[#F4EFFF] hover:bg-[#EAE0FF] text-[#5B35BA] border border-[#D4C0FC] border-b-[3px] border-b-[#B597F6] font-extrabold text-[11px] inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
          >
            <Shirt className="w-3.5 h-3.5 shrink-0" />
            <span>Style</span>
          </motion.button>
        </motion.div>

        {/* Card 4: Daily Missions */}
        <motion.div
          whileHover={{ y: -4, scale: 1.015, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.975, transition: BOUNCY_CARD_PRESS_SPRING }}
          className="ui-8d-card-spring min-h-[84px] h-full rounded-[20px] p-3 border-2 border-[#D5E3F8] hover:border-[#2563EB] flex items-center justify-between gap-2.5 group"
        >
          <button
            type="button"
            data-magic-fx="card"
            onClick={(e) => {
              triggerMagicBurstFromElement(e.currentTarget, 'card', '#5AD69D', {
                x: e.clientX,
                y: e.clientY,
              });
              sounds.playMagicCardTap(3);
              handleNav('daily_missions', true);
            }}
            className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-[14px] overflow-hidden bg-[#E3F6E8] border border-[#BBE7C9] shrink-0 relative flex items-center justify-center">
              <img
                src={PRO_MAX_MEDIA.dailyMissionsQuestHero}
                alt="3D Cartoon Baby Fox Explorer with Golden Star Compass"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover contrast-[1.04] transition-transform duration-300 group-hover:scale-[1.08]"
              />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
              <span className="text-[11px] font-extrabold text-[#1D4ED8] leading-tight truncate">
                Daily Quests
              </span>
              <div className="text-[14.5px] font-extrabold text-[#111F38] tabular-nums leading-tight truncate">
                {missionsDoneCount}/{Math.max(1, missions.length)} Done
              </div>
              <div className="text-xs font-semibold text-[#435775] leading-tight truncate">
                {claimableMission ? `+${claimableMission.rewardStars} ★ ready!` : 'Earn bonus stars'}
              </div>
            </div>
          </button>

          {claimableMission && (
            <button
              type="button"
              data-magic-fx="custom"
              onClick={(e) => {
                e.stopPropagation();
                triggerMagicBurstFromElement(e.currentTarget, 'spell', '#FFD24C', {
                  x: e.clientX,
                  y: e.clientY,
                });
                handleClaimMission(claimableMission.id, e);
              }}
              className="h-9 px-2.5 rounded-[10px] bg-[#FFE5A5] hover:bg-[#FBD77C] text-[#111F38] font-extrabold text-[11px] border border-[#E5B84B] cursor-pointer shrink-0 transition-colors"
            >
              Claim
            </button>
          )}
        </motion.div>
      </section>

      {/* BAND 3: CLEAN CATEGORY NAVIGATOR + QUICK-LAUNCH SEARCH BAR */}
      <section className="ks-home-section-glass rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-3">
            <span className="w-11 h-11 rounded-[14px] bg-[#E8F2FF] border border-[#C6DDFC] flex items-center justify-center text-2xl shrink-0">
              🧭
            </span>
            <div className="min-w-0">
              <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-xl sm:text-2xl font-bold text-[#111F38] tracking-tight leading-tight">
                Pick a World ({allCards.length})
              </h2>
              <p className="text-xs font-semibold text-[#435775] truncate">
                Choose a category or search any learning world
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter Kids Coloring & Learning Games Sections"
            className="grid grid-cols-5 gap-1 p-1 bg-[#EFF5FF] rounded-[16px] border border-[#CFE0F7] w-full lg:w-auto lg:min-w-[520px]"
          >
            {[
              { id: 'all', icon: '✨', label: 'All', count: allCards.length },
              { id: 'learning', icon: '📚', label: 'Learn', count: learningWorldCards.length },
              { id: 'adventures', icon: '🎮', label: 'Games', count: adventureCards.length },
              { id: 'playroom', icon: '🎨', label: 'Studio', count: playroomCards.length },
              { id: 'rewards', icon: '🏆', label: 'Prizes', count: rewardCards.length },
            ].map((tab) => {
              const active = activeZone === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => handleZoneChange(tab.id as HomeZoneTab)}
                  className={`relative min-h-[52px] px-1.5 sm:px-2.5 py-1.5 rounded-[12px] text-[11px] sm:text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-[#111F38] hover:bg-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="homeActiveZonePill"
                      transition={BOUNCY_TAB_SPRING}
                      className="absolute inset-0 rounded-[12px] bg-gradient-to-b from-[#3B82F6] to-[#2563EB] shadow-sm"
                    />
                  )}
                  <span className="relative z-10 text-base sm:text-lg leading-none" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span className="relative z-10 tabular-nums">
                    {tab.label} · {tab.count}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Quick-Launch Instant Auto-Complete Search + All Worlds Launcher */}
        <div ref={searchBoxRef} className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div
            className={`relative flex-1 flex items-center rounded-[16px] transition-shadow ${
              isSearchFocused
                ? 'magic-glow-border shadow-[0_12px_26px_-10px_rgba(37,99,235,0.32)]'
                : ''
            }`}
          >
            <Search className="w-4 h-4 text-[#2563EB] absolute left-3.5 z-10 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setIsSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (!isSearchFocused || autoCompleteResults.length === 0) return;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setHighlightedIdx((prev) => (prev + 1) % autoCompleteResults.length);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setHighlightedIdx(
                    (prev) => (prev - 1 + autoCompleteResults.length) % autoCompleteResults.length
                  );
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  const chosen = autoCompleteResults[highlightedIdx] || autoCompleteResults[0];
                  if (chosen) handleLaunchAutoCompleteEntry(chosen, e.currentTarget);
                } else if (e.key === 'Escape') {
                  setIsSearchFocused(false);
                }
              }}
              placeholder="Search Color, ABC, 123, Hindi, Quiz, Piano..."
              aria-label="Search Kids Coloring & Learning Games Worlds"
              aria-expanded={isSearchFocused}
              className="w-full min-h-[48px] pl-10 pr-24 py-2 rounded-[16px] bg-[#F4F8FF] border-2 border-[#C8DCF8] focus:border-[#3B82F6] focus:bg-white text-xs sm:text-sm font-bold text-[#111F38] placeholder:text-[#5B6E8C] outline-none transition-colors"
            />
            {normalizedQuery && (
              <span className="absolute right-11 text-[11px] font-extrabold text-[#2563EB] tabular-nums pointer-events-none">
                {autoCompleteResults.length} found
              </span>
            )}
            {searchTerm && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playTap();
                  setSearchTerm('');
                }}
                aria-label="Clear search"
                className="absolute right-1.5 w-9 h-9 rounded-[11px] hover:bg-[#DCEEFF] text-[#435775] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}

            {/* Instant Auto-Complete Popover */}
            <AnimatePresence>
              {isSearchFocused && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={BOUNCY_CARD_SPRING}
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-[20px] bg-white border-2 border-[#B8D8FF] shadow-[0_20px_42px_-12px_rgba(17,31,56,0.28),0_5px_0_rgba(162,196,242,0.85)] overflow-hidden p-2 space-y-1"
                >
                  <div className="px-2.5 py-1 flex items-center justify-between text-[11px] font-extrabold text-[#435775]">
                    <span>
                      {normalizedQuery
                        ? `Instant Quick-Launch (${autoCompleteResults.length} matches)`
                        : 'Popular Quick-Launch Picks'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSearchFocused(false)}
                      className="text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {autoCompleteResults.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs font-bold text-[#435775]">
                      No worlds found for &ldquo;{searchTerm}&rdquo;. Try ABC, Color, Hindi, or Pet!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {autoCompleteResults.map((entry, idx) => {
                        const isHighlighted = idx === highlightedIdx;
                        const zoneInfo = WORLD_ZONE_META.find((z) => z.id === entry.zone);
                        return (
                          <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, y: 6, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ ...BOUNCY_CARD_SPRING, delay: idx * 0.02 }}
                            className={`flex items-center justify-between gap-2 p-2 rounded-[14px] border-2 transition-colors ${
                              isHighlighted
                                ? 'bg-[#EDF4FF] border-[#60A5FA]'
                                : 'bg-[#F8FBFF] border-[#E2ECFA] hover:bg-[#EDF4FF] hover:border-[#93C5FD]'
                            }`}
                          >
                            <button
                              type="button"
                              onMouseEnter={() => setHighlightedIdx(idx)}
                              onClick={(e) => handleLaunchAutoCompleteEntry(entry, e.currentTarget)}
                              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <span className="w-11 h-11 rounded-[11px] bg-white border border-[#D4E2F6] overflow-hidden flex items-center justify-center text-xl shrink-0">
                                {entry.imgSrc ? (
                                  <img
                                    src={entry.imgSrc}
                                    alt={entry.imgAlt || entry.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover contrast-[1.05]"
                                  />
                                ) : (
                                  entry.emoji
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-extrabold text-[#111F38] truncate leading-tight">
                                  {entry.title}
                                </div>
                                <div className="text-[11px] font-semibold text-[#435775] truncate leading-tight mt-0.5">
                                  {zoneInfo ? `${zoneInfo.label.split(' ')[0]} · ` : ''}
                                  {entry.shortDesc}
                                </div>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  sounds.playPop();
                                  speakText(entry.spokenGuide);
                                }}
                                aria-label={`Listen to ${entry.title}`}
                                className="w-9 h-9 rounded-[10px] bg-white hover:bg-[#DCEEFF] text-[#1D4ED8] border border-[#CFE0F7] flex items-center justify-center cursor-pointer"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleLaunchAutoCompleteEntry(entry, e.currentTarget)}
                                aria-label={`Open ${entry.title}`}
                                className="w-9 h-9 rounded-[10px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center cursor-pointer"
                              >
                                <ArrowUpRight className="w-4 h-4" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {onOpenAllWorlds && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playCartoonChime();
                onOpenAllWorlds();
              }}
              className="min-h-[48px] px-4 rounded-[16px] bg-[#E6F1FF] hover:bg-[#D4E7FF] text-[#1D4ED8] border-2 border-[#BED8FC] border-b-[4px] border-b-[#93BDF7] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>All {ALL_WORLDS_CATALOG.length}</span>
            </motion.button>
          )}
        </div>

        {/* One-Tap Bouncy Visual Quick Filters */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { query: 'color', emoji: '🎨', label: 'Art' },
            { query: 'abc', emoji: '🍎', label: 'ABC' },
            { query: 'number', emoji: '🔢', label: '123' },
            { query: 'hindi', emoji: '🪷', label: 'Hindi' },
            { query: 'quiz', emoji: '🧠', label: 'Quiz' },
            { query: 'puzzle', emoji: '🧩', label: 'Puzzle' },
            { query: 'piano', emoji: '🎹', label: 'Music' },
            { query: 'pet', emoji: '🐾', label: 'Pet' },
            { query: 'sticker', emoji: '✨', label: 'Stickers' },
          ].map((chip) => {
            const isSelected = normalizedQuery === chip.query;
            return (
              <motion.button
                key={chip.query}
                type="button"
                whileHover={{ y: -2, scale: 1.04 }}
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => {
                  sounds.playTap();
                  triggerMagicBurstFromElement(e.currentTarget, 'spark', '#3B82F6');
                  setSearchTerm(isSelected ? '' : chip.query);
                  if (!isSelected) setActiveZone('all');
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-[12px] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border-2 border-b-[3px] transition-colors ${
                  isSelected
                    ? 'bg-[#2563EB] text-white border-[#1D4ED8] border-b-[#1E3A8A] shadow-xs'
                    : 'bg-[#F8FBFF] hover:bg-[#E6F1FF] text-[#111F38] border-[#C8DCF8] border-b-[#A5C2ED]'
                }`}
              >
                <span className="text-base leading-none" aria-hidden="true">{chip.emoji}</span>
                <span>{chip.label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {normalizedQuery && totalSearchMatches === 0 && (
        <div className="ks-home-section-glass rounded-[24px] p-8 text-center space-y-2.5">
          <div className="text-4xl">🔍</div>
          <h3 className="text-lg font-extrabold text-[#111F38]">
            No worlds matched &ldquo;{searchTerm}&rdquo;
          </h3>
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              setSearchTerm('');
              setActiveZone('all');
            }}
            className="cartoon-btn-3d min-h-[44px] px-5 py-2 rounded-[14px] bg-[#2563EB] text-white font-extrabold text-xs sm:text-sm border-b-[3px] border-b-[#1D4ED8] cursor-pointer"
          >
            Show All {allCards.length} Worlds
          </button>
        </div>
      )}

      {/* Optional Pinned Favorites Row */}
      {favoriteCards.length > 0 && activeZone === 'all' && !normalizedQuery && (
        <section className="space-y-3.5">
          <div className="ks-section-title-bar rounded-[18px] px-4 py-3 sm:px-5 flex items-center justify-between gap-3">
            <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#111F38] flex items-center gap-2 shrink-0">
              <Heart className="w-5 h-5 text-[#DC2626] fill-[#DC2626]" />
              <span>Favorites</span>
            </h3>
            <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap">
              {favoriteCards.length} saved
            </span>
          </div>
          {renderCardGrid(favoriteCards)}
        </section>
      )}

      {/* C. LEARN WORLDS */}
      {(activeZone === 'learning' || activeZone === 'all') && filteredLearningCards.length > 0 && (() => {
        const shouldCap = activeZone === 'all' && !normalizedQuery && !expandedZones.learning && filteredLearningCards.length > FOCUSED_SECTION_LIMIT;
        const visibleCards = shouldCap ? filteredLearningCards.slice(0, FOCUSED_SECTION_LIMIT) : filteredLearningCards;
        return (
          <section className="space-y-3.5">
            <div className="ks-section-title-bar rounded-[18px] px-4 py-3 sm:px-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#111F38] flex items-center gap-2 shrink-0">
                  <span className="text-xl leading-none" aria-hidden="true">📚</span>
                  <span>Learn Worlds</span>
                </h3>
                <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap hidden sm:inline">
                  · {filteredLearningCards.length} worlds
                </span>
              </div>
              {activeZone === 'all' && !normalizedQuery && filteredLearningCards.length > FOCUSED_SECTION_LIMIT ? (
                <button
                  type="button"
                  onClick={() => toggleZoneExpand('learning')}
                  className="min-h-[36px] px-3 rounded-[11px] bg-[#E6F1FF] hover:bg-[#D4E7FF] text-[#1D4ED8] border border-[#BED8FC] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{expandedZones.learning ? 'Show less' : `View all ${filteredLearningCards.length}`}</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expandedZones.learning ? '-rotate-90' : ''}`} />
                </button>
              ) : (
                <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap">
                  {filteredLearningCards.length} worlds
                </span>
              )}
            </div>
            {renderCardGrid(visibleCards)}
          </section>
        );
      })()}

      {/* COPPA-Safe Native Sponsored Partner Card */}
      {activeZone === 'all' && !normalizedQuery && <NativeAdCard />}

      {/* D. GAMES & QUIZZES */}
      {(activeZone === 'adventures' || activeZone === 'all') && filteredAdventureCards.length > 0 && (() => {
        const shouldCap = activeZone === 'all' && !normalizedQuery && !expandedZones.adventures && filteredAdventureCards.length > FOCUSED_SECTION_LIMIT;
        const visibleCards = shouldCap ? filteredAdventureCards.slice(0, FOCUSED_SECTION_LIMIT) : filteredAdventureCards;
        return (
          <section className="space-y-3.5 ks-lazy-section">
            <div className="ks-section-title-bar rounded-[18px] px-4 py-3 sm:px-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#111F38] flex items-center gap-2 shrink-0">
                  <span className="text-xl leading-none" aria-hidden="true">🎮</span>
                  <span>Live 8D Cartoon Games</span>
                </h3>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap hidden sm:inline">
                  {filteredAdventureCards.length} live games
                </span>
              </div>
              {activeZone === 'all' && !normalizedQuery && filteredAdventureCards.length > FOCUSED_SECTION_LIMIT ? (
                <button
                  type="button"
                  onClick={() => toggleZoneExpand('adventures')}
                  className="min-h-[36px] px-3 rounded-[11px] bg-[#E6F1FF] hover:bg-[#D4E7FF] text-[#1D4ED8] border border-[#BED8FC] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{expandedZones.adventures ? 'Show less' : `View all ${filteredAdventureCards.length}`}</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expandedZones.adventures ? '-rotate-90' : ''}`} />
                </button>
              ) : (
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap">
                  {filteredAdventureCards.length} live games
                </span>
              )}
            </div>
            {renderCardGrid(visibleCards)}
          </section>
        );
      })()}

      {/* E. CREATIVE STUDIOS */}
      {(activeZone === 'playroom' || activeZone === 'all') && filteredPlayroomCards.length > 0 && (() => {
        const shouldCap = activeZone === 'all' && !normalizedQuery && !expandedZones.playroom && filteredPlayroomCards.length > FOCUSED_SECTION_LIMIT;
        const visibleCards = shouldCap ? filteredPlayroomCards.slice(0, FOCUSED_SECTION_LIMIT) : filteredPlayroomCards;
        return (
          <section className="space-y-3.5 ks-lazy-section">
            <div className="ks-section-title-bar rounded-[18px] px-4 py-3 sm:px-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#111F38] flex items-center gap-2 shrink-0">
                  <span className="text-xl leading-none" aria-hidden="true">🎨</span>
                  <span>Creative Studio</span>
                </h3>
                <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap hidden sm:inline">
                  · {filteredPlayroomCards.length} studios
                </span>
              </div>
              {activeZone === 'all' && !normalizedQuery && filteredPlayroomCards.length > FOCUSED_SECTION_LIMIT ? (
                <button
                  type="button"
                  onClick={() => toggleZoneExpand('playroom')}
                  className="min-h-[36px] px-3 rounded-[11px] bg-[#E6F1FF] hover:bg-[#D4E7FF] text-[#1D4ED8] border border-[#BED8FC] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{expandedZones.playroom ? 'Show less' : `View all ${filteredPlayroomCards.length}`}</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expandedZones.playroom ? '-rotate-90' : ''}`} />
                </button>
              ) : (
                <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap">
                  {filteredPlayroomCards.length} studios
                </span>
              )}
            </div>
            {renderCardGrid(visibleCards)}
          </section>
        );
      })()}

      {/* F. PET BUDDY & REWARDS */}
      {(activeZone === 'rewards' || activeZone === 'all') && filteredRewardCards.length > 0 && (() => {
        const shouldCap = activeZone === 'all' && !normalizedQuery && !expandedZones.rewards && filteredRewardCards.length > FOCUSED_SECTION_LIMIT;
        const visibleCards = shouldCap ? filteredRewardCards.slice(0, FOCUSED_SECTION_LIMIT) : filteredRewardCards;
        return (
          <section className="space-y-3.5 ks-lazy-section">
            <div className="ks-section-title-bar rounded-[18px] px-4 py-3 sm:px-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#111F38] flex items-center gap-2 shrink-0">
                  <span className="text-xl leading-none" aria-hidden="true">🏆</span>
                  <span>Pet &amp; Rewards</span>
                </h3>
                <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap hidden sm:inline">
                  · {filteredRewardCards.length} rewards
                </span>
              </div>
              {activeZone === 'all' && !normalizedQuery && filteredRewardCards.length > FOCUSED_SECTION_LIMIT ? (
                <button
                  type="button"
                  onClick={() => toggleZoneExpand('rewards')}
                  className="min-h-[36px] px-3 rounded-[11px] bg-[#E6F1FF] hover:bg-[#D4E7FF] text-[#1D4ED8] border border-[#BED8FC] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{expandedZones.rewards ? 'Show less' : `View all ${filteredRewardCards.length}`}</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expandedZones.rewards ? '-rotate-90' : ''}`} />
                </button>
              ) : (
                <span className="text-xs font-extrabold text-[#435775] tabular-nums whitespace-nowrap">
                  {filteredRewardCards.length} rewards
                </span>
              )}
            </div>
            {renderCardGrid(visibleCards)}
          </section>
        );
      })()}

      {/* COPPA-Safe Family Banner Ad (controlled by Parent Dashboard Ads toggle) */}
      <AdMobBanner />

      {/* Modals */}
      <RewardedAdModal
        isOpen={isRewardedAdOpen}
        onClose={() => setIsRewardedAdOpen(false)}
        onRewardEarned={(stars) => {
          const updated = addPlayerStars(stars, { skipMultiplier: true });
          setLocalProgress(updated);
          triggerStarFlight({ amount: stars, label: 'Bonus + 2×!' });
          speakText(`Yay! Aapne ${stars} bonus stars aur 10 minute 2x booster jeet liye!`);
        }}
        rewardTitle="50 Bonus Stars + 10m 2× Stars"
        rewardStars={50}
        boostMinutes={10}
      />

      {settings && onUpdateSettings && (
        <ChildProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          progress={localProgress}
          onSwitchProfile={(prof) => {
            setLocalProgress(prof.progress);
          }}
        />
      )}

      <DailyCheckInModal
        isOpen={isCheckInModalOpen}
        onClose={() => setIsCheckInModalOpen(false)}
        progress={localProgress}
        onProgressUpdate={(updated) => setLocalProgress(updated)}
      />

      <DailyWheelModal
        isOpen={isWheelModalOpen}
        onClose={() => setIsWheelModalOpen(false)}
        onAwardStars={(stars) => {
          const updated = addPlayerStars(stars);
          setLocalProgress(updated);
          triggerStarFlight({ amount: stars, label: 'Wheel Win!' });
        }}
      />

      <MagicSpellBurst
        burst={magicBurst}
        onComplete={(id) => setMagicBurst((cur) => (cur?.id === id ? null : cur))}
      />

      <MagicianWandsModal
        isOpen={isWandsModalOpen}
        onClose={() => setIsWandsModalOpen(false)}
        progress={localProgress}
        onProgressUpdate={(updated) => setLocalProgress(updated)}
      />

      <PetAvatarCustomizerModal
        isOpen={isPetCustomizerOpen}
        onClose={() => setIsPetCustomizerOpen(false)}
        progress={localProgress}
        onProgressUpdate={(updated) => setLocalProgress(updated)}
        onOpenPetRoom={() => handleNav('pet_buddy')}
      />

      {/* Interactive Floating Voice Feedback Toast */}
      <AnimatePresence>
        {voiceToast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.92 }}
            transition={BOUNCY_CARD_SPRING}
            role="status"
            aria-live="polite"
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,440px)] bg-white border-2 border-[#3B82F6] rounded-[20px] p-3 shadow-[0_18px_40px_-10px_rgba(17,31,56,0.34),0_5px_0_rgba(59,130,246,0.4)] flex items-center gap-3"
          >
            <span className="w-11 h-11 rounded-[14px] bg-[#E8F2FF] border-2 border-[#BFDBFE] flex items-center justify-center text-2xl shrink-0">
              {voiceToast.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-['Fredoka','Nunito',sans-serif] text-sm font-bold text-[#111F38] truncate">
                  {voiceToast.title}
                </span>
                <span className="inline-flex items-end gap-[2px] h-3.5 shrink-0" aria-hidden="true">
                  <span className="w-[3px] rounded-full bg-[#2563EB] wave-bar-1" />
                  <span className="w-[3px] rounded-full bg-[#8B5CF6] wave-bar-2" />
                  <span className="w-[3px] rounded-full bg-[#F59E0B] wave-bar-3" />
                </span>
              </div>
              <p className="text-[11.5px] font-semibold text-[#435775] truncate mt-0.5">
                {voiceToast.guide}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(voiceToast.targetScreen || voiceToast.onAction) && (
                <button
                  type="button"
                  onClick={() => {
                    const toast = voiceToast;
                    setVoiceToast(null);
                    setSpeakingCardId(null);
                    if (toast.onAction) toast.onAction();
                    else if (toast.targetScreen) handleNav(toast.targetScreen, true);
                  }}
                  className="h-9 px-3 rounded-[11px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs cursor-pointer whitespace-nowrap"
                >
                  Open
                </button>
              )}
              <button
                type="button"
                aria-label="Stop voice guide"
                onClick={() => {
                  stopSpeaking();
                  setVoiceToast(null);
                  setSpeakingCardId(null);
                }}
                className="w-9 h-9 rounded-[11px] bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#435775] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
