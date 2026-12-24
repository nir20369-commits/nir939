import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ScreenType, UserProgress, LanguageCode, AppSettings } from '../types';
import { sounds, speakMissionCheer, speakText } from '../services/soundEffects';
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
} from 'lucide-react';
import { getProgressSummary, subscribeProgressDatabase, ProgressSummary } from '../services/progressDatabase';
import { PRO_MAX_TINT_SURFACES, ProMaxTintKey } from '../theme/designSystem';

import { DailyCheckInModal } from '../components/DailyCheckInModal';
import { DailyWheelModal } from '../components/DailyWheelModal';
import { ChildProfileModal } from '../components/ChildProfileModal';
import { MagicianWandsModal } from '../components/MagicianWandsModal';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { fireWandConfetti } from '../components/ConfettiExplosion';
import { getActiveWandTheme, getMagicianRankInfo } from '../data/magicianWands';
import { AdMobBanner } from '../components/AdMobBanner';
import { NativeAdCard } from '../components/NativeAdCard';
import { adMobService } from '../services/adMobService';
import { getChildAvatarById } from '../data/childAvatars';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { ALL_WORLDS_CATALOG } from '../data/allWorldsCatalog';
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

// Dedicated Ultra-HD 3D AI Cartoon Illustrations (cohesive Pixar-style 16:9 artwork)
import coloringStudioHero from '../assets/images/coloring_studio_hero_promax_1798031200519.jpg';
import abcWorldHero from '../assets/images/abc_world_hero_promax_1798031198059.jpg';
import numbersWorldHero from '../assets/images/numbers_world_hero_clean_1798031220509.jpg';
import barakhadiHero from '../assets/images/barakhadi_hero_banner_1797418903504.jpg';
import storiesWorldHero from '../assets/images/stories_world_hero_promax_1798031200978.jpg';

import jigsawHero from '../assets/images/jigsaw_hero_promax_1797763055592.jpg';
import shapesColorsHero from '../assets/images/shapes_colors_hero_promax_1798030792209.jpg';
import matchingGameHero from '../assets/images/matching_game_hero_promax_1798030794168.jpg';
import memoryGameHero from '../assets/images/memory_game_hero_promax_1798030794937.jpg';
import wordBuilderOwl from '../assets/images/word_builder_owl_1797506431063.jpg';
import ui8dWordPattern from '../assets/images/ui_8d_word_pattern_1797424483206.jpg';
import clockTimeHeroBuddy from '../assets/images/clock_time_hero_buddy_1797584555004.jpg';
import quizOwlStarStage from '../assets/images/quiz_owl_star_stage_1797507937319.jpg';
import animalSoundQuizStage from '../assets/images/animal_sound_quiz_stage_1797584898375.jpg';

import magicStickerBook from '../assets/images/magic_sticker_book_1797506431542.jpg';
import pianoBandHero from '../assets/images/piano_band_hero_promax_1798030794148.jpg';
import soundboardSongbirdStudio from '../assets/images/soundboard_songbird_studio_1797506430263.jpg';
import ui8dVoiceStudio from '../assets/images/ui_8d_voice_studio_1797424479983.jpg';
import spaceDinoHero from '../assets/images/space_dino_hero_promax_1798030796747.jpg';
import scienceLabHero from '../assets/images/science_lab_hero_promax_1798030796821.jpg';
import ui8dStickerStudio from '../assets/images/ui_8d_sticker_studio_1797424482538.jpg';

import myArtworkGalleryEasel from '../assets/images/my_artwork_gallery_easel_1797507938144.jpg';
import rewardsHero from '../assets/images/rewards_hero_promax_1797763056974.jpg';
import dailyRewardsTreasureBox from '../assets/images/daily_rewards_treasure_box_1797507938144.jpg';
import stickerAlbumBook from '../assets/images/sticker_album_book_1797584553814.jpg';
import luckyPrizeWheel from '../assets/images/lucky_prize_wheel_1797584554261.jpg';
import petBuddyRoomHero from '../assets/images/pet_buddy_room_hero_1797675678372.jpg';
import dailyBoostChestImg from '../assets/images/daily_boost_chest_promax_1797762060319.jpg';
import magicianHeroShowcase from '../assets/images/magician_hero_showcase_1798035061896.jpg';
import storyMakerArt from '../assets/images/ui_8d_story_maker_1797501859360.jpg';
import balloonCountingArt from '../assets/images/ui_8d_balloon_pop_1797424483228.jpg';
import miniGamesArcadeArt from '../assets/images/mini_games_toy_arcade_1797507937568.jpg';
import stickerStoreArt from '../assets/images/sticker_store_pastel_shop_1797507938956.jpg';

interface HomeScreenProps {
  onNavigate: (screen: ScreenType) => void;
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
}> = ({ src, alt, fallbackEmoji, tintBg }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`w-full aspect-[16/10] rounded-[14px] overflow-hidden bg-gradient-to-br ${tintBg} relative flex items-center justify-center`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="sync"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
        />
      ) : (
        <span className="text-4xl transition-transform duration-300 group-hover:scale-110">{fallbackEmoji}</span>
      )}
      <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
    </div>
  );
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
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
  const [isRewardedAdOpen, setIsRewardedAdOpen] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(() => adMobService.getAdsEnabled());
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [activeZone, setActiveZone] = useState<HomeZoneTab>('all');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);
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

  const boostActive = boostRemainingSec > 0;
  const boostCountdown = `${Math.floor(boostRemainingSec / 60)}:${String(boostRemainingSec % 60).padStart(2, '0')}`;

  const handleNav = (screen: ScreenType, skipSound = false) => {
    recordScreenVisit(screen);
    if (!skipSound) sounds.playBouncyMenuTap();
    onNavigate(screen);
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
    sounds.playMagicCardTap(idx);
    speakText(card.spokenGuide, { rate: isToddlerMode ? 0.88 : 0.96 });
    if (card.onAction) card.onAction();
    else if (card.targetScreen) handleNav(card.targetScreen, true);
  };

  const handleZoneChange = (zone: HomeZoneTab) => {
    sounds.playCartoonChime();
    setActiveZone(zone);
    const voiceGuide: Record<HomeZoneTab, string> = {
      all: 'Sabhi Kids Studio sections ek saath!',
      learning: 'Explore Learning Worlds! Coloring Book, ABC, Numbers, Barakhadi aur Puzzles!',
      adventures: 'More Adventures! Shapes, Animal Match, Memory aur Word Builder!',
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

  const handleSpeakCard = (card: ActivityCardConfig, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    triggerMagicBurstFromElement(e.currentTarget, 'spark', '#55A4FF', {
      x: e.clientX,
      y: e.clientY,
    });
    sounds.playCartoonChime();
    setSpeakingCardId(card.id);
    speakText(card.spokenGuide, { rate: isToddlerMode ? 0.88 : 0.96 });
    window.setTimeout(() => {
      setSpeakingCardId((cur) => (cur === card.id ? null : cur));
    }, 1800);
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
      subtitle: `265 Pages · 48 HD Art · ${summary.items.coloring.completed} Done`,
      spokenGuide: 'Coloring Book! 265 pictures aur 48 real cartoon pages me sundar rang bharo!',
      imgSrc: coloringStudioHero,
      imgAlt: '3D Cartoon Art Easel and Rainbow Paintbrush',
      fallbackEmoji: '🎨',
      tint: 'peach',
    },
    {
      id: 'abc',
      targetScreen: 'abc',
      title: 'ABC Phonics',
      subtitle: `A–Z Trace & Sounds · ${summary.items.abc.completed}/26`,
      spokenGuide: 'ABC Phonics! A se Apple, B se Ball! Tap karke seekho aur trace karo!',
      imgSrc: abcWorldHero,
      imgAlt: '3D Cartoon ABC Wooden Blocks',
      fallbackEmoji: '🍎',
      tint: 'mint',
    },
    {
      id: 'numbers',
      targetScreen: 'numbers',
      title: 'Numbers & Counting',
      subtitle: `Count & Trace 1–100 · ${summary.items.numbers.completed}/100`,
      spokenGuide: 'Numbers and Counting! 1 2 3 ginti gino, fruits count karo aur trace karo!',
      imgSrc: numbersWorldHero,
      imgAlt: '3D Baby Elephant Counting 1 2 3 Wooden Blocks',
      fallbackEmoji: '🔢',
      tint: 'yellow',
    },
    {
      id: 'barakhadi',
      targetScreen: 'barakhadi',
      title: 'Hindi Barakhadi',
      subtitle: 'क का कि की · Listen & Trace',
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
      subtitle: 'Read-Aloud Tales & Rhymes',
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
      subtitle: `Drag & Snap Pieces · ${summary.items.jigsaw.completed} Solved`,
      spokenGuide: 'Puzzle World! Tukde jodo aur cute cartoon pictures complete karo!',
      imgSrc: jigsawHero,
      imgAlt: '3D Cartoon Jigsaw Puzzle Pieces',
      fallbackEmoji: '🧩',
      tint: 'sky',
    },
    {
      id: 'kid_story_maker',
      targetScreen: 'kid_story_maker',
      title: 'Magic Story Maker',
      subtitle: 'Build Your Own Tales',
      spokenGuide: 'Magic Story Maker! Apni khud ki pyari kahaniyan banao!',
      imgSrc: storyMakerArt,
      imgAlt: '3D Panda and Bunny Making a Pop-Up Storybook',
      fallbackEmoji: '🪄',
      tint: 'lavender',
    },
    {
      id: 'balloon_counting',
      targetScreen: 'balloon_counting',
      title: 'Balloon Pop Count',
      subtitle: 'Pop & Learn Numbers',
      spokenGuide: 'Balloon Pop Count! Rang-birange balloons fodo aur ginti seekho!',
      imgSrc: balloonCountingArt,
      imgAlt: '3D Cartoon Iridescent Bubbles and Balloons',
      fallbackEmoji: '🎈',
      tint: 'sky',
    },
  ];

  // D. MORE ADVENTURES (8 Cards)
  const adventureCards: ActivityCardConfig[] = [
    {
      id: 'shapes',
      targetScreen: 'shapes',
      title: 'Shapes & Colors',
      subtitle: 'Circles, Stars & Rainbow Colors',
      spokenGuide: 'Shapes and Colors! Circle, Square aur Triangle aur sundar rang pehchano!',
      imgSrc: shapesColorsHero,
      imgAlt: '3D Smiling Cartoon Geometric Shapes',
      fallbackEmoji: '🔺',
      tint: 'yellow',
    },
    {
      id: 'matching',
      targetScreen: 'matching',
      title: 'Animal Matching',
      subtitle: 'Match Cute Animal Pairs',
      spokenGuide: 'Animal Matching! Cute animals aur fruits ki sahi jodi milao!',
      imgSrc: matchingGameHero,
      imgAlt: '3D Cartoon Puppy and Duckling Matching Picture Cards',
      fallbackEmoji: '🐶',
      tint: 'mint',
    },
    {
      id: 'memory',
      targetScreen: 'memory',
      title: 'Memory Games',
      subtitle: 'Flip Cards & Win Stars',
      spokenGuide: 'Memory Games! Cards palto, yaad rakho aur pairs jeeto!',
      imgSrc: memoryGameHero,
      imgAlt: '3D Floating Cartoon Memory Flip Cards',
      fallbackEmoji: '🎴',
      tint: 'lavender',
    },
    {
      id: 'word_builder',
      targetScreen: 'word_builder',
      title: 'Word Builder',
      subtitle: 'Build Words · C-A-T Phonics',
      spokenGuide: 'Word Builder! Blocks lagakar C A T Cat jaise naye words banao!',
      imgSrc: wordBuilderOwl,
      imgAlt: '3D Cartoon Owl Spelling Words with Blocks',
      fallbackEmoji: '🦉',
      tint: 'yellow',
    },
    {
      id: 'pattern_train',
      targetScreen: 'pattern_train',
      title: 'Pattern Train',
      subtitle: 'Logic Sequence Express',
      spokenGuide: 'Pattern Train! Chhuk chhuk train me agla sahi dabba lagao!',
      imgSrc: ui8dWordPattern,
      imgAlt: '3D Cartoon Express Train on Rainbow Clouds',
      fallbackEmoji: '🚂',
      tint: 'sky',
    },
    {
      id: 'clock_game',
      targetScreen: 'clock_game',
      title: 'Clock & Time',
      subtitle: 'Learn Hours & Routines',
      spokenGuide: 'Clock and Time! Ghadi dekhna aur sahi time batana seekho!',
      imgSrc: clockTimeHeroBuddy,
      imgAlt: '3D Smiling Cartoon Toy Clock Character with Wooden Number Blocks',
      fallbackEmoji: '⏰',
      tint: 'peach',
    },
    {
      id: 'animal_sound_quiz',
      targetScreen: 'animal_sound_quiz',
      title: 'Animal Sound Quiz',
      subtitle: 'Hear Sound & Pick Animal',
      spokenGuide: 'Animal Sound Quiz! Sher, puppy aur duck ki awaaz suno aur sahi animal dabao!',
      imgSrc: animalSoundQuizStage,
      imgAlt: '3D Cartoon Lion Cub, Puppy, Frog and Duckling Listening to Sound Button',
      fallbackEmoji: '🐾',
      tint: 'mint',
    },
    {
      id: 'quiz_mode',
      targetScreen: 'quiz_mode',
      title: 'Voice Quiz',
      subtitle: 'Listen & Tap Right Answer',
      spokenGuide: 'Voice Quiz! Sawaal suno aur sahi star button dabao!',
      imgSrc: quizOwlStarStage,
      imgAlt: '3D Baby Owl Quiz Stage with Golden Star Buttons',
      fallbackEmoji: '🧠',
      tint: 'lavender',
    },
  ];

  // E. CREATIVE PLAYROOM (8 Cards)
  const playroomCards: ActivityCardConfig[] = [
    {
      id: 'music_piano',
      targetScreen: 'music_piano',
      title: 'Animal Piano',
      subtitle: 'Play Notes & Record Songs',
      spokenGuide: 'Animal Piano! Sa Re Ga Ma piano bajao aur pyari dhun record karo!',
      imgSrc: pianoBandHero,
      imgAlt: '3D Cartoon Bunny Playing Rainbow Toy Piano',
      fallbackEmoji: '🎹',
      tint: 'lavender',
    },
    {
      id: 'magical_sticker_book',
      targetScreen: 'magical_sticker_book',
      title: 'Magical Sticker Book',
      subtitle: 'Drag & Drop Sticker Scenes',
      spokenGuide: 'Magical Sticker Book! Unicorn aur rocket stickers lagakar apna scene sajhao!',
      imgSrc: magicStickerBook,
      imgAlt: '3D Open Magic Sticker Book with Unicorn and Rocket',
      fallbackEmoji: '✨',
      tint: 'sky',
    },
    {
      id: 'party_decor',
      targetScreen: 'party_decor',
      title: 'Party Decor Studio',
      subtitle: 'Balloons, Cake & Room Design',
      spokenGuide: 'Party Decor Studio! Birthday cake, balloons aur stickers se party room sajao!',
      imgSrc: PRO_MAX_MEDIA.partyDecorStudioHero,
      imgAlt: '3D Cartoon Rainbow Birthday Cake, Balloons and Teddy Bear Party Room',
      fallbackEmoji: '🎉',
      tint: 'peach',
    },
    {
      id: 'sticker_designer',
      targetScreen: 'sticker_designer',
      title: 'Custom Sticker Studio',
      subtitle: 'Create Your Own Stickers',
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
      subtitle: 'Chipmunk & Robot Effects',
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
      subtitle: 'Tap Animal & Toy Sounds',
      spokenGuide: 'Soundboard! Cute animals aur toys ki mazedar awaazein suno!',
      imgSrc: soundboardSongbirdStudio,
      imgAlt: '3D Cartoon Blue Songbird with Rainbow Sound Buttons',
      fallbackEmoji: '🔊',
      tint: 'sky',
    },
    {
      id: 'space_dino',
      targetScreen: 'space_dino',
      title: 'Space & Dino Quiz',
      subtitle: 'Planets, Rockets & Dinosaurs',
      spokenGuide: 'Space and Dino Quiz! Planets, rockets aur dinosaurs ke baare me jaano!',
      imgSrc: spaceDinoHero,
      imgAlt: '3D Cartoon Space Rocket Adventure',
      fallbackEmoji: '🚀',
      tint: 'sky',
    },
    {
      id: 'science_lab',
      targetScreen: 'science_lab',
      title: 'Nature & Science Lab',
      subtitle: 'Plants, Water & Eco Discoveries',
      spokenGuide: 'Nature and Science Lab! Paudhon ko paani do aur nature ke secrets seekho!',
      imgSrc: scienceLabHero,
      imgAlt: '3D Cartoon Green Plant Sprout with Watering Can and Butterfly',
      fallbackEmoji: '🌱',
      tint: 'mint',
    },
  ];

  // F. PET BUDDY AND REWARDS (6 Cards)
  const rewardCards: ActivityCardConfig[] = [
    {
      id: 'pet_buddy',
      targetScreen: 'pet_buddy',
      title: 'My Pet Buddy',
      subtitle: 'Feed Treats & Dress Up!',
      spokenGuide: 'My Pet Buddy! Apne cute pet ko khana khilao aur uske room me apni art dekho!',
      imgSrc: petBuddyRoomHero,
      imgAlt: '3D Smiling Baby Lion Cub Wearing Crown and Bowtie with Apple and Cupcake',
      fallbackEmoji: '🐾',
      tint: 'peach',
    },
    {
      id: 'my_artwork',
      targetScreen: 'my_artwork',
      title: 'My Artwork Gallery',
      subtitle: 'Saved Drawings & Paintings',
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
      subtitle: 'Unlocked Medals & Badges',
      spokenGuide: 'Trophy Room! Apni jeeti hui golden trophies aur badges dekho!',
      imgSrc: rewardsHero,
      imgAlt: '3D Golden Star Trophy and Treasure Chest',
      fallbackEmoji: '🏆',
      tint: 'yellow',
    },
    {
      id: 'daily_rewards',
      targetScreen: 'daily_rewards',
      title: 'Daily Rewards',
      subtitle: '7-Day Streak Treasure Gifts',
      spokenGuide: 'Daily Rewards! Roz app kholo aur free bonus stars pao!',
      imgSrc: dailyRewardsTreasureBox,
      imgAlt: '3D Golden Treasure Chest Overflowing with Star Coins',
      fallbackEmoji: '🎁',
      tint: 'yellow',
    },
    {
      id: 'daily_missions',
      targetScreen: 'daily_missions',
      title: 'Daily Missions',
      subtitle: 'Complete Quests & Earn Stars',
      spokenGuide: 'Daily Missions! Chhote quests complete karo aur extra stars jeeto!',
      imgSrc: PRO_MAX_MEDIA.dailyMissionsQuestHero,
      imgAlt: '3D Cartoon Baby Fox Explorer with Golden Star Compass',
      fallbackEmoji: '🗺️',
      tint: 'sky',
    },
    {
      id: 'sticker_album',
      targetScreen: 'sticker_album',
      title: 'Sticker Album',
      subtitle: 'My Collected Stickers',
      spokenGuide: 'Sticker Album! Apne saare collected stickers yahan dekh sakte ho!',
      imgSrc: stickerAlbumBook,
      imgAlt: '3D Open Pastel Sticker Album with Unicorn and Rocket Stickers',
      fallbackEmoji: '📒',
      tint: 'lavender',
    },
    {
      id: 'minigames',
      targetScreen: 'minigames',
      title: 'Mini Games Arcade',
      subtitle: 'Fun Quick Star Games',
      spokenGuide: 'Mini Games Arcade! Mazedaar arcade games khelkar stars jeeto!',
      imgSrc: miniGamesArcadeArt,
      imgAlt: '3D Cartoon Toy Arcade Console with Golden Stars',
      fallbackEmoji: '🎮',
      tint: 'sky',
    },
    {
      id: 'sticker_store',
      targetScreen: 'sticker_store',
      title: 'Magic Sticker Shop',
      subtitle: 'Unlock With Your Stars',
      spokenGuide: 'Magic Sticker Shop! Apne stars se naye magical stickers kharido!',
      imgSrc: stickerStoreArt,
      imgAlt: '3D Pastel Toy Sticker Shop with Stars',
      fallbackEmoji: '🛍️',
      tint: 'peach',
    },
  ];

  const allCards = [...learningWorldCards, ...adventureCards, ...playroomCards, ...rewardCards];
  const favoriteIds = localProgress.favoriteCardIds || [];
  const favoriteCards = favoriteIds
    .map((id) => allCards.find((c) => c.id === id))
    .filter((c): c is ActivityCardConfig => Boolean(c));

  const activePetState = localProgress.petBuddy || {
    petId: 'lion' as const,
    hunger: 75,
    happiness: 80,
    energy: 85,
  };
  const activePetDef =
    PET_CHARACTERS.find((p) => p.id === activePetState.petId) || PET_CHARACTERS[0];

  const missions = localProgress.dailyMissions || [];
  const missionsDoneCount = missions.filter((m) => m.isCompleted).length;
  const claimableMission = missions.find((m) => m.isCompleted && !m.isClaimed);
  const slot = getCurrentDailyStreakSlot(localProgress);

  const quickLaunchWorlds: {
    id: string;
    label: string;
    emoji: string;
    screen: ScreenType;
    iconBg: string;
    spoken: string;
  }[] = [
    { id: 'ql_color', label: 'Color', emoji: '🎨', screen: 'coloring', iconBg: 'bg-gradient-to-br from-[#FFF0E8] to-[#FBD5C6]', spoken: 'Coloring Book! Sundar rang bharo!' },
    { id: 'ql_abc', label: 'ABC', emoji: '🍎', screen: 'abc', iconBg: 'bg-gradient-to-br from-[#EAF9EE] to-[#C8EED3]', spoken: 'ABC Phonics! A se Apple seekho!' },
    { id: 'ql_123', label: '123', emoji: '🔢', screen: 'numbers', iconBg: 'bg-gradient-to-br from-[#FFF9E0] to-[#FCE49C]', spoken: 'Numbers and Counting! Ginti seekho!' },
    { id: 'ql_hindi', label: 'Hindi', emoji: '🪷', screen: 'barakhadi', iconBg: 'bg-gradient-to-br from-[#FFF0F6] to-[#FAD0E3]', spoken: 'Hindi Barakhadi! Ka Kha Ga seekho!' },
    { id: 'ql_stories', label: 'Stories', emoji: '📖', screen: 'stories_poems', iconBg: 'bg-gradient-to-br from-[#F3EFFF] to-[#DCD0FD]', spoken: 'Stories and Poems! Kahaniyan suno!' },
    { id: 'ql_puzzles', label: 'Puzzles', emoji: '🧩', screen: 'jigsaw', iconBg: 'bg-gradient-to-br from-[#EAF4FF] to-[#C7E2FF]', spoken: 'Puzzle World! Pieces jodo!' },
    { id: 'ql_arcade', label: 'Arcade', emoji: '🎮', screen: 'minigames', iconBg: 'bg-gradient-to-br from-[#EEF1FF] to-[#CFD7FC]', spoken: 'Mini Games Arcade! Fun games khelo!' },
    { id: 'ql_pet', label: 'My Pet', emoji: '🐾', screen: 'pet_buddy', iconBg: 'bg-gradient-to-br from-[#E9F9F6] to-[#C2ECE5]', spoken: 'My Pet Buddy! Apne cute pet se milo!' },
  ];

  const renderCardGrid = (cards: ActivityCardConfig[]) => (
    <div
      className={`grid gap-2.5 sm:gap-5 items-stretch ${
        isToddlerMode
          ? 'grid-cols-2'
          : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
      }`}
    >
      {cards.map((card, idx) => {
        const isFav = favoriteIds.includes(card.id);
        const isSpeaking = speakingCardId === card.id;
        const tintStyle = PRO_MAX_TINT_SURFACES[card.tint];
        const hoverTilt = idx % 2 === 0 ? -0.45 : 0.45;
        return (
          <motion.div
            key={card.id}
            whileHover={{ y: -6, scale: 1.022, rotate: hoverTilt, transition: BOUNCY_CARD_SPRING }}
            whileTap={{ y: 2, scale: 0.972, rotate: 0, transition: BOUNCY_CARD_PRESS_SPRING }}
            className="ui-8d-card-spring group h-full rounded-[20px] sm:rounded-[24px] border border-white/95 hover:border-[#9EC4FA] p-2.5 sm:p-3.5 flex flex-col gap-2 sm:gap-3"
          >
            {/* Uniform 16:10 Illustrated Artwork with Proportioned Floating Favorite Pin */}
            <div className="relative w-full shrink-0">
              <button
                type="button"
                data-magic-fx="card"
                onClick={(e) => handleCardActivate(card, idx, e)}
                className="w-full text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2 rounded-[14px]"
              >
                <IllustratedThumb
                  src={card.imgSrc}
                  alt={card.imgAlt}
                  fallbackEmoji={card.fallbackEmoji}
                  tintBg={tintStyle.tintBg}
                />
              </button>

              <motion.button
                type="button"
                data-magic-fx="custom"
                whileHover={{ scale: 1.12, rotate: isFav ? -8 : 8 }}
                whileTap={{ scale: 0.86 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleFavorite(card.id, card.title, e);
                }}
                aria-label={isFav ? `Remove ${card.title} from Favorites` : `Pin ${card.title} to Favorites`}
                title={isFav ? 'Remove Favorite' : 'Save to Favorites'}
                className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors shadow-[0_6px_14px_-4px_rgba(24,54,108,0.22)] backdrop-blur-md border focus-visible:outline-2 focus-visible:outline-[#4C91E8] ${
                  isFav
                    ? 'bg-[#FCE8DE]/95 text-[#D94F3D] border-[#F5B7A3]'
                    : 'bg-white/94 hover:bg-white text-[#64748B] hover:text-[#D94F3D] border-white'
                }`}
              >
                <Heart className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${isFav ? 'fill-[#D94F3D]' : ''}`} />
              </motion.button>
            </div>

            {/* Balanced Bottom Row — clear readable 2-line titles on mobile & clean desktop fit */}
            <div className="flex items-center justify-between gap-1.5 sm:gap-2.5 min-h-[52px] sm:min-h-[54px] mt-auto px-0.5 py-0.5 shrink-0">
              <button
                type="button"
                data-magic-fx="card"
                onClick={(e) => handleCardActivate(card, idx, e)}
                className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4C91E8] rounded-[10px]"
              >
                <div className="text-[13px] sm:text-[15px] font-extrabold text-[#182A48] leading-[1.2] line-clamp-2">
                  {card.title}
                </div>
                <div className="text-[10.5px] sm:text-[12px] font-semibold text-[#546785] leading-[1.28] line-clamp-1 mt-0.5 sm:mt-1">
                  {card.subtitle}
                </div>
              </button>

              <motion.button
                type="button"
                data-magic-fx="custom"
                whileHover={{ scale: 1.09, y: -1 }}
                whileTap={{ scale: 0.9 }}
                animate={{ scale: isSpeaking ? 1.08 : 1 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => handleSpeakCard(card, e)}
                aria-label={`Listen to ${card.title}`}
                title="Tap to hear aloud"
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] sm:rounded-[14px] flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#4C91E8] ${
                  isSpeaking
                    ? 'bg-[#2F7FE3] text-white shadow-[0_6px_14px_-4px_rgba(47,127,227,0.55)]'
                    : 'bg-[#E6F1FF] hover:bg-[#D4E7FF] text-[#2459A6]'
                }`}
              >
                <Volume2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </motion.button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-3 pt-4 pb-8 sm:px-6 sm:pt-6 sm:pb-12 flex flex-col gap-4 sm:gap-7 select-none">
      {/* B. MAGICAL MAGICIAN HERO SHOWCASE — Zero overflow/collision across 320px → 1440px */}
      <section className="ui-promax-panel rounded-[24px] sm:rounded-[28px] overflow-hidden border border-white/95 backdrop-blur-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          {/* LEFT: Crisp Bright Copy Zone (Zero Image Behind Text) */}
          <div className="md:col-span-6 p-4 sm:p-7 lg:p-9 flex flex-col justify-center gap-3 sm:gap-4 bg-gradient-to-br from-white via-[#FBFDFF] to-[#EEF5FF] self-stretch">
            <div className="flex items-center flex-wrap gap-2 text-xs sm:text-sm font-bold text-[#2B7DE0]">
              <span className="text-lg leading-none shrink-0">{activeAvatar.emoji}</span>
              <span className="text-[#1A2B49] truncate max-w-[180px]">Hi, {childNickname}!</span>
              <span className="text-[#B8CBE8]" aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{isToddlerMode ? 'Ages 2–4 Easy' : 'Ages 5–8 Explorer'}</span>
            </div>

            <h1 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-[26px] sm:text-[36px] lg:text-[44px] font-bold text-[#1A2B49] leading-[1.08] tracking-tight [text-wrap:balance]">
              Magical{' '}
              <span className="text-[#2B7DE0]">Kids Studio</span>
              <Sparkles className="inline-block align-middle w-5 h-5 sm:w-7 sm:h-7 ml-1.5 sm:ml-2 text-[#F59E0B] fill-[#FFE17D] magic-wand-bob" />
            </h1>

            <p className="text-[13px] sm:text-[15.5px] font-semibold text-[#566985] leading-[1.52] sm:leading-[1.58] max-w-[44ch]">
              {isToddlerMode
                ? 'Big friendly buttons, voice-guided ABCs, counting, and 265 coloring pages made for little hands.'
                : 'Step into our enchanted learning show—play ABCs, puzzles, piano, and cast sparkling magic with your Pet Buddy.'}
            </p>

            <div className="pt-0.5 sm:pt-1 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.035, y: -2.5 }}
                whileTap={{ scale: 0.955, y: 1.5 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  speakText('Chalo jaadui safar shuru karein!');
                  handleNav(nextSuggestedScreen);
                }}
                className="ui-hero-shine group h-11 sm:h-12 px-4 sm:px-6 rounded-[15px] sm:rounded-[16px] bg-gradient-to-b from-[#55A4FF] to-[#2B7AE0] text-white font-extrabold text-[13px] sm:text-[15px] border border-[#6FB2FF] border-b-[4px] border-b-[#1B53A0] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_10px_22px_-6px_rgba(43,122,224,0.52)]"
              >
                <Play className="w-4 h-4 fill-white shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                <span>Start Magic</span>
              </motion.button>

              <motion.button
                type="button"
                data-magic-fx="custom"
                whileHover={{ scale: 1.035, y: -2.5 }}
                whileTap={{ scale: 0.955, y: 1.5 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={(e) => castMagicSpell(e)}
                className="ui-hero-shine group h-11 sm:h-12 px-4 sm:px-6 rounded-[15px] sm:rounded-[16px] bg-gradient-to-b from-[#A88BFF] to-[#7B59DC] text-white font-extrabold text-[13px] sm:text-[15px] border border-[#BCA6FF] border-b-[4px] border-b-[#5436B0] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_10px_22px_-6px_rgba(123,89,220,0.48)]"
              >
                <Wand2 className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-rotate-12" />
                <span>Cast Spell</span>
              </motion.button>
            </div>
          </div>

          {/* RIGHT: Locked 16:10 Full-Brightness Interactive Magician Showcase (zero stretch/overflow) */}
          <div className="md:col-span-6 min-w-0 min-h-0 p-3 sm:p-4 lg:p-5 bg-gradient-to-br from-[#ECF4FF] via-[#F2ECFF] to-[#E8F8EE] self-stretch flex items-center justify-center">
            <button
              type="button"
              data-magic-fx="custom"
              onClick={(e) => castMagicSpell(e)}
              aria-label="Tap the magician lion cub to cast sparkles"
              className={`relative block w-full aspect-[16/10] rounded-[22px] overflow-hidden border-[3px] border-white cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#7B59DC] transition-shadow ${
                wandGlow
                  ? 'shadow-[0_0_0_4px_rgba(255,222,120,0.9),0_18px_36px_-10px_rgba(123,89,220,0.45)]'
                  : 'shadow-[0_14px_30px_-12px_rgba(24,54,108,0.28)]'
              }`}
            >
              {!heroImgFailed ? (
                <img
                  src={magicianHeroShowcase}
                  alt="3D Cartoon Baby Lion Cub Magician Waving Magic Wand Beside Smiling White Bunny in Top Hat"
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center gap-4 text-5xl bg-gradient-to-br from-[#DCEEFF] to-[#EFE9FF]">
                  <span>🦁</span>
                  <span>🎩</span>
                  <span>🐰</span>
                </div>
              )}

              {/* Animated Golden Corner Sparkles & Interactive Spell Status */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-6 h-6 absolute top-3 left-3 pointer-events-none magic-sparkle-twinkle drop-shadow-[0_0_8px_rgba(255,232,125,0.95)]"
                fill="#FFE885"
              >
                <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{ animationDelay: '1.3s' }}
                className="w-5 h-5 absolute top-3 right-3 pointer-events-none magic-sparkle-twinkle drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]"
                fill="#FFFFFF"
              >
                <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
              </svg>

              {wandGlow && (
                <motion.div
                  initial={{ scale: 0.75, opacity: 0, y: 8 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#F4C86A] shadow-lg text-[11px] sm:text-xs font-extrabold text-[#1A2B49] whitespace-nowrap pointer-events-none"
                >
                  {SPELL_EFFECTS[spellStep]?.badge || '✨ Magic Spell!'}
                </motion.div>
              )}

              <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
            </button>
          </div>
        </div>

        {/* Clean Responsive Explorer Rank & Magician Wand Footer Bar — stacked 2-row on mobile so zero text clips! */}
        <div className="bg-white/96 px-3.5 sm:px-7 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3.5 border-t border-[#E6EEF9]">
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              setIsWandsModalOpen(true);
            }}
            aria-label={`Open Magician Ranks and Wands (${rank.title})`}
            className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0 text-left cursor-pointer group rounded-[12px] py-1 px-1.5 -mx-1.5 hover:bg-[#F3F8FF] transition-colors"
          >
            <span className="text-xs sm:text-sm font-extrabold text-[#1A2B49] flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <span className="text-base leading-none shrink-0">{rank.emoji}</span>
              <span>{rank.title}</span>
            </span>
            <div className="flex-1 min-w-[44px] h-2.5 sm:h-3 rounded-full bg-[#EFF4FC] overflow-hidden border border-[#DCE6F7]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4FA1FF] via-[#6D82EA] to-[#9274E8] transition-all duration-300"
                style={{ width: `${rankPct}%` }}
              />
            </div>
            <span className="text-xs font-extrabold text-[#526582] tabular-nums whitespace-nowrap shrink-0">
              {rank.isMaxRank ? 'Max Rank' : `${rankLeft} ★ left`}
            </span>
          </button>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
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
              className="h-11 sm:h-10 px-3 sm:px-3.5 rounded-[12px] bg-[#F4EFFF] hover:bg-[#EAE0FF] text-[#5B35BA] border border-[#DCCBFF] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="text-sm leading-none">{activeWand.wandEmoji}</span>
              <span>Magic Wands</span>
            </motion.button>

            {onOpenAllWorlds && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playCartoonChime();
                  speakText(`Dekho sabhi ${ALL_WORLDS_CATALOG.length} kids games aur learning worlds ek saath!`);
                  onOpenAllWorlds();
                }}
                className="h-11 sm:h-10 px-3 sm:px-4 rounded-[12px] bg-[#E6F1FF] hover:bg-[#D4E7FF] text-[#1F539E] border border-[#C6DDFC] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span>All {ALL_WORLDS_CATALOG.length} Worlds</span>
              </motion.button>
            )}
          </div>
        </div>
      </section>

      {/* SYMMETRICAL KID COMPANION STRIP — clean 1-col mobile (zero truncation), 2-col tablet, 3-col desktop */}
      <section
        className={`grid gap-3 sm:gap-5 items-stretch ${
          showDailyStreak ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {/* 1. Profile & Age Mode */}
        <motion.div
          whileHover={{ y: -3, transition: BOUNCY_CARD_SPRING }}
          className={`ui-8d-card-spring rounded-[20px] sm:rounded-[24px] border border-white/95 p-4 sm:p-5 h-full flex flex-col justify-between gap-3 sm:gap-3.5 ${
            showDailyStreak ? 'sm:col-span-2 md:col-span-1' : 'col-span-1'
          }`}
        >
          {settings && onUpdateSettings && (
            <>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setIsProfileModalOpen(true);
                }}
                className="w-full min-h-[48px] flex items-center justify-between gap-2.5 text-left cursor-pointer group rounded-[14px] hover:bg-[#F4F8FF] px-1.5 -mx-1.5 py-0.5 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-11 h-11 rounded-[14px] bg-gradient-to-br ${activeAvatar.bgGradient} border-2 border-white shadow-xs flex items-center justify-center text-2xl shrink-0 transition-transform duration-200 group-hover:scale-105`}
                  >
                    {activeAvatar.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[15px] font-extrabold text-[#1A2B49] truncate leading-tight">
                      {childNickname}
                    </div>
                    <div className="text-xs font-bold text-[#2F7FE3] truncate leading-tight mt-0.5">
                      Switch kid profile
                    </div>
                  </div>
                </div>
                <SlidersHorizontal className="w-4 h-4 text-[#6E7E94] shrink-0" />
              </button>

              <div className="h-[44px] grid grid-cols-2 gap-1.5 bg-[#EFF4FC] p-1 rounded-[14px] border border-[#DCE6F7] items-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    onUpdateSettings({ ...settings, ageGroup: 'toddler', speechRate: 0.88 });
                    speakText('Ages 2 to 4 Easy Mode! Bade cards aur aasan awaaz ready hai!', { rate: 0.88 });
                  }}
                  className={`h-full px-2 rounded-[10px] text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    isToddlerMode
                      ? 'bg-[#2F7FE3] text-white shadow-xs'
                      : 'text-[#5B6D87] hover:text-[#1A2B49]'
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
                  className={`h-full px-2 rounded-[10px] text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    !isToddlerMode
                      ? 'bg-[#8664E3] text-white shadow-xs'
                      : 'text-[#5B6D87] hover:text-[#1A2B49]'
                  }`}
                >
                  Ages 5–8
                </motion.button>
              </div>
            </>
          )}
        </motion.div>

        {/* 2. Daily Streak Check-In — identical 48px top + 44px bottom rows */}
        {showDailyStreak && (
          <motion.button
            type="button"
            whileHover={{ y: -4, scale: 1.015, transition: BOUNCY_CARD_SPRING }}
            whileTap={{ y: 1.5, scale: 0.978, transition: BOUNCY_CARD_PRESS_SPRING }}
            onClick={() => {
              sounds.playPop();
              setIsCheckInModalOpen(true);
            }}
            className="ui-8d-card-spring rounded-[24px] border border-white/95 p-4 sm:p-5 h-full flex flex-col justify-between gap-3.5 text-left cursor-pointer group hover:border-[#F4C86A]"
          >
            <div className="w-full min-h-[48px] flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-11 h-11 rounded-[14px] bg-gradient-to-br from-[#FFF0BE] to-[#FFD97D] border-2 border-white shadow-xs text-[#A16207] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <Flame className="w-5 h-5 fill-[#F59E0B] text-[#D97706]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-extrabold text-[#1A2B49] tabular-nums leading-tight truncate">
                    {slot.streakCount}-Day Streak
                  </div>
                  <div className="text-xs font-bold text-[#B45309] truncate leading-tight mt-0.5">
                    {slot.claimedToday ? 'Gift claimed today' : 'Tap to claim reward'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#77859A] group-hover:text-[#D97706] group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>

            <div className="h-[44px] px-3 rounded-[14px] bg-[#FFF8E5] border border-[#F8DF9C] flex items-center justify-between gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const filled = day <= Math.min(7, slot.streakCount);
                return (
                  <span
                    key={day}
                    className={`h-2.5 flex-1 rounded-full transition-colors ${
                      filled ? 'bg-gradient-to-r from-[#FBBF24] to-[#F59E0B]' : 'bg-[#F0E2BE]'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
          </motion.button>
        )}

        {/* 3. Overall Learning Progress — identical 48px top + 44px bottom rows */}
        <motion.button
          type="button"
          whileHover={{ y: -4, scale: 1.015, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 1.5, scale: 0.978, transition: BOUNCY_CARD_PRESS_SPRING }}
          onClick={() => handleNav('progress')}
          className="ui-8d-card-spring rounded-[24px] border border-white/95 p-4 sm:p-5 h-full flex flex-col justify-between gap-3.5 text-left cursor-pointer group hover:border-[#9EC4FA]"
        >
          <div className="w-full min-h-[48px] flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-[14px] bg-[#E6F1FF] border-2 border-white shadow-xs text-[#2B7DE0] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                <BarChart3 className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[15px] font-extrabold text-[#1A2B49] leading-tight truncate">
                  {t.stats}
                </div>
                <div className="text-xs font-bold text-[#2F7FE3] truncate leading-tight mt-0.5">
                  Charts &amp; trophies
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77859A] group-hover:text-[#2B7DE0] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </div>

          <div className="h-[44px] px-3 rounded-[14px] bg-[#EFF4FC] border border-[#DCE6F7] flex items-center gap-2.5">
            <div className="flex-1 h-2.5 rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4FA1FF] via-[#6D82EA] to-[#9274E8] transition-all duration-300"
                style={{ width: `${summary.overallPercentage}%` }}
              />
            </div>
            <span className="text-xs font-extrabold text-[#1F539E] tabular-nums whitespace-nowrap shrink-0">
              {summary.overallPercentage}%
            </span>
          </div>
        </motion.button>
      </section>

      {/* QUICK LAUNCH 8-WORLD DOCK — Pixel-locked uniform frosted 8D spring tiles */}
      <section aria-label="Quick Launch Kids Worlds" className="grid grid-cols-4 md:grid-cols-8 gap-2 sm:gap-3.5">
        {quickLaunchWorlds.map((item, idx) => {
          const quickAccent = ['#FF9B7A', '#5AD69D', '#FFD24C', '#FF80A5', '#A98BFF', '#5AAEFF', '#818CF8', '#4DD0C4'][idx % 8];
          return (
            <motion.button
              key={item.id}
              type="button"
              data-magic-fx="card"
              whileHover={{ y: -5, scale: 1.045, transition: BOUNCY_CARD_SPRING }}
              whileTap={{ y: 2, scale: 0.93, transition: BOUNCY_CARD_PRESS_SPRING }}
              onClick={(e) => {
                triggerMagicBurstFromElement(e.currentTarget, 'card', quickAccent, {
                  x: e.clientX,
                  y: e.clientY,
                });
                sounds.playMagicCardTap(idx);
                speakText(item.spoken, { rate: isToddlerMode ? 0.88 : 0.96 });
                handleNav(item.screen, true);
              }}
              className="ui-8d-card-spring min-w-0 h-[88px] sm:h-[98px] px-1.5 sm:px-2 py-2 sm:py-2.5 rounded-[18px] sm:rounded-[22px] border border-white/95 hover:border-[#9EC4FA] flex flex-col items-center justify-center gap-1.5 sm:gap-2 cursor-pointer group"
            >
              <span
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] sm:rounded-[14px] ${item.iconBg} border border-white shadow-[0_4px_10px_-4px_rgba(24,54,108,0.16)] flex items-center justify-center text-xl sm:text-2xl leading-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-3`}
                aria-hidden="true"
              >
                {item.emoji}
              </span>
              <span className="text-[11px] sm:text-[12px] font-extrabold text-[#1E2F4A] leading-tight max-w-full truncate">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </section>

      {/* BALANCED 4-CARD QUICK HIGHLIGHT STRIP — Crisp 2x2 on Mobile & 4x1 on Desktop */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 items-stretch">
        {/* Card 1: Lucky Wheel */}
        <motion.button
          type="button"
          data-magic-fx="card"
          whileHover={{ y: -5, scale: 1.02, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.972, transition: BOUNCY_CARD_PRESS_SPRING }}
          onClick={(e) => {
            triggerMagicBurstFromElement(e.currentTarget, 'card', '#A98BFF', {
              x: e.clientX,
              y: e.clientY,
            });
            sounds.playMagicCardTap(4);
            setIsWheelModalOpen(true);
          }}
          className="ui-8d-card-spring min-h-[82px] sm:min-h-[92px] h-full rounded-[20px] sm:rounded-[24px] p-2.5 sm:p-3.5 border border-white/95 hover:border-[#9EC4FA] flex items-center gap-2.5 sm:gap-3.5 text-left cursor-pointer group"
        >
          <div className="w-11 h-11 sm:w-[60px] sm:h-[60px] rounded-[12px] sm:rounded-[14px] overflow-hidden bg-[#FFE5A5] shrink-0 relative flex items-center justify-center">
            <img
              src={luckyPrizeWheel}
              alt="3D Rainbow Lucky Prize Wheel"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
            />
            <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#7C5AD6] flex items-center gap-1 leading-tight">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">Bonus Spin</span>
            </div>
            <div className="text-[13px] sm:text-[15px] font-extrabold text-[#1E2F4A] leading-[1.2] line-clamp-1">
              Lucky Wheel
            </div>
            <div className="text-[10.5px] sm:text-xs font-medium text-[#5E708B] leading-[1.25] line-clamp-1">
              Spin for free stars
            </div>
          </div>
        </motion.button>

        {/* Card 2: 2× Star Chest (Rewarded Ad Booster or Daily Rewards in Ad-Free mode) */}
        <motion.button
          type="button"
          data-magic-fx="card"
          whileHover={{ y: -5, scale: 1.02, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.972, transition: BOUNCY_CARD_PRESS_SPRING }}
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
          className={`ui-8d-card-spring min-h-[82px] sm:min-h-[92px] h-full rounded-[20px] sm:rounded-[24px] p-2.5 sm:p-3.5 border flex items-center gap-2.5 sm:gap-3.5 text-left cursor-pointer group ${
            boostActive
              ? 'bg-gradient-to-br from-[#FFF9E6] to-[#FFE9AD] border-[#EAB308] ks-boost-glow'
              : 'border-white/95 hover:border-[#F4C86A]'
          }`}
        >
          <div className="w-11 h-11 sm:w-[60px] sm:h-[60px] rounded-[12px] sm:rounded-[14px] overflow-hidden bg-[#FFF2C6] shrink-0 relative flex items-center justify-center">
            <img
              src={dailyBoostChestImg}
              alt="3D Golden 2x Star Boost Chest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
            />
            <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#B45309] flex items-center gap-1 leading-tight">
              {boostActive ? (
                <>
                  <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#F59E0B] text-[#D97706] shrink-0" />
                  <span className="tabular-nums truncate">2× · {boostCountdown}</span>
                </>
              ) : (
                <>
                  <Gift className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="truncate">{adsEnabled ? 'Free Boost' : 'Daily Gift'}</span>
                </>
              )}
            </div>
            <div className="text-[13px] sm:text-[15px] font-extrabold text-[#1E2F4A] leading-[1.2] line-clamp-1">
              {adsEnabled ? '2× Star Chest' : 'Daily Chest'}
            </div>
            <div className="text-[10.5px] sm:text-xs font-medium text-[#5E708B] leading-[1.25] line-clamp-1">
              {adsEnabled ? '+50 ★ & 10m 2×' : 'Open treasure'}
            </div>
          </div>
        </motion.button>

        {/* Card 3: Pet Buddy */}
        <motion.button
          type="button"
          data-magic-fx="card"
          whileHover={{ y: -5, scale: 1.02, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.972, transition: BOUNCY_CARD_PRESS_SPRING }}
          onClick={(e) => {
            triggerMagicBurstFromElement(e.currentTarget, 'card', '#FF9B7A', {
              x: e.clientX,
              y: e.clientY,
            });
            sounds.playMagicCardTap(2);
            handleNav('pet_buddy', true);
          }}
          className="ui-8d-card-spring min-h-[82px] sm:min-h-[92px] h-full rounded-[20px] sm:rounded-[24px] p-2.5 sm:p-3.5 border border-white/95 hover:border-[#B6A0F5] flex items-center gap-2.5 sm:gap-3.5 text-left cursor-pointer group"
        >
          <div className="w-11 h-11 sm:w-[60px] sm:h-[60px] rounded-[12px] sm:rounded-[14px] overflow-hidden bg-[#FCE8DE] shrink-0 relative flex items-center justify-center">
            <img
              src={petBuddyRoomHero}
              alt="My Pet Buddy Care Room"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
            />
            <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#7C5AD6] leading-tight truncate">
              Pet Companion
            </div>
            <div className="text-[13px] sm:text-[15px] font-extrabold text-[#1E2F4A] leading-[1.2] line-clamp-1">
              {activePetDef.name}
            </div>
            <div className="text-[10.5px] sm:text-xs font-medium text-[#5E708B] tabular-nums leading-[1.25] line-clamp-1">
              Happy {activePetState.happiness}% · {activePetState.hunger}%
            </div>
          </div>
        </motion.button>

        {/* Card 4: Daily Missions (matching spring physics & clean inline Claim badge) */}
        <motion.div
          whileHover={{ y: -5, scale: 1.02, transition: BOUNCY_CARD_SPRING }}
          whileTap={{ y: 2, scale: 0.972, transition: BOUNCY_CARD_PRESS_SPRING }}
          className="ui-8d-card-spring min-h-[82px] sm:min-h-[92px] h-full rounded-[20px] sm:rounded-[24px] p-2.5 sm:p-3.5 border border-white/95 hover:border-[#9EC4FA] flex items-center gap-2.5 sm:gap-3.5 group"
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
            className="flex items-center gap-2.5 sm:gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
          >
            <div className="w-11 h-11 sm:w-[60px] sm:h-[60px] rounded-[12px] sm:rounded-[14px] overflow-hidden bg-[#E3F6E8] shrink-0 relative flex items-center justify-center">
              <img
                src={PRO_MAX_MEDIA.dailyMissionsQuestHero}
                alt="3D Cartoon Baby Fox Explorer with Golden Star Compass"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
              />
              <div className="ui-8d-gloss absolute inset-0 pointer-events-none" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
              <div className="flex items-center justify-between gap-1.5 min-h-[18px] leading-tight">
                <span className="text-[10px] sm:text-[11px] font-bold text-[#2B7DE0] truncate">
                  Missions
                </span>
                {claimableMission && (
                  <span
                    role="button"
                    tabIndex={0}
                    data-magic-fx="custom"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerMagicBurstFromElement(e.currentTarget, 'spell', '#FFD24C', {
                        x: e.clientX,
                        y: e.clientY,
                      });
                      handleClaimMission(claimableMission.id, e as unknown as React.MouseEvent<HTMLButtonElement>);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        handleClaimMission(claimableMission.id, e as unknown as React.MouseEvent<HTMLButtonElement>);
                      }
                    }}
                    className="px-2 py-0.5 rounded-full bg-[#FFE5A5] hover:bg-[#FBD77C] text-[#1E2F4A] font-extrabold text-[9.5px] sm:text-[10.5px] border border-[#E5B84B] cursor-pointer shrink-0 leading-none transition-colors shadow-xs"
                  >
                    Claim
                  </span>
                )}
              </div>
              <div className="text-[13px] sm:text-[15px] font-extrabold text-[#1E2F4A] tabular-nums leading-[1.2] line-clamp-1">
                {missionsDoneCount}/{Math.max(1, missions.length)} Done
              </div>
              <div className="text-[10.5px] sm:text-xs font-medium text-[#5E708B] leading-[1.25] line-clamp-1">
                {claimableMission ? `+${claimableMission.rewardStars} ★ ready!` : 'Earn bonus stars'}
              </div>
            </div>
          </button>
        </motion.div>
      </section>

      {/* CLEAN SYMMETRICAL FROSTED CATEGORY FILTER BAR — 5 equal columns with sliding spring highlight */}
      <section className="ks-home-section-glass rounded-[24px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-xl sm:text-2xl font-bold text-[#1A2B49] tracking-tight leading-snug">
            Kids Studio Worlds
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#5B6E8A] mt-0.5">
            Tap any card to play, heart to pin, or speaker to hear aloud
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter Kids Studio Sections"
          className="flex flex-wrap items-center justify-center sm:grid sm:grid-cols-5 gap-1.5 sm:gap-1 p-1.5 sm:p-1 bg-white/94 rounded-[16px] border border-[#DCE6F7] w-full lg:w-auto lg:min-w-[476px]"
        >
          {[
            { id: 'all', label: 'All' },
            { id: 'learning', label: 'Learning' },
            { id: 'adventures', label: 'Adventures' },
            { id: 'playroom', label: 'Playroom' },
            { id: 'rewards', label: 'Rewards' },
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
                className={`relative min-h-[42px] sm:min-h-[44px] px-3.5 sm:px-3.5 rounded-[12px] text-xs sm:text-sm font-bold flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-[#243652] hover:bg-[#EDF4FF]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="homeActiveZonePill"
                    transition={BOUNCY_TAB_SPRING}
                    className="absolute inset-0 rounded-[12px] bg-gradient-to-b from-[#4FA1FF] to-[#2B7AE0] shadow-[0_4px_12px_-4px_rgba(43,122,224,0.52)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Optional Pinned Favorites Row — clean single-level floating cards */}
      {favoriteCards.length > 0 && activeZone === 'all' && (
        <section className="space-y-4">
          <div className="ks-section-title-bar rounded-[20px] px-4 py-3 sm:px-5 flex items-center justify-between gap-3">
            <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] flex items-center gap-2 shrink-0">
              <Heart className="w-5 h-5 text-[#D94F3D] fill-[#D94F3D]" />
              <span>Pinned Favorites</span>
            </h3>
            <span className="text-xs font-bold text-[#526582] tabular-nums whitespace-nowrap">
              {favoriteCards.length} saved
            </span>
          </div>
          {renderCardGrid(favoriteCards)}
        </section>
      )}

      {/* C. EXPLORE LEARNING WORLDS (8 Balanced Cards — 4×2) */}
      {(activeZone === 'learning' || activeZone === 'all') && (
        <section className="space-y-4">
          <div className="ks-section-title-bar rounded-[20px] px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
            <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] shrink-0">
              Explore Learning Worlds
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-[#526582] truncate">
              Coloring · ABC · Numbers · Hindi · Stories · Puzzles · Story Maker · Balloons
            </span>
          </div>
          {renderCardGrid(learningWorldCards)}
        </section>
      )}

      {/* COPPA-Safe Native Sponsored Partner Card */}
      {activeZone === 'all' && <NativeAdCard />}

      {/* D. MORE ADVENTURES (8 Balanced Cards — 4×2) */}
      {(activeZone === 'adventures' || activeZone === 'all') && (
        <section className="space-y-4">
          <div className="ks-section-title-bar rounded-[20px] px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
            <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] shrink-0">
              More Adventures
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-[#526582] truncate">
              Shapes · Matching · Memory · Words · Pattern Train · Clock · Quizzes
            </span>
          </div>
          {renderCardGrid(adventureCards)}
        </section>
      )}

      {/* E. CREATIVE PLAYROOM (8 Balanced Cards — 4×2) */}
      {(activeZone === 'playroom' || activeZone === 'all') && (
        <section className="space-y-4">
          <div className="ks-section-title-bar rounded-[20px] px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
            <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] shrink-0">
              Creative Playroom
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-[#526582] truncate">
              Piano · Stickers · Party Decor · Voice · Soundboard · Space · Science
            </span>
          </div>
          {renderCardGrid(playroomCards)}
        </section>
      )}

      {/* F. PET BUDDY AND REWARDS (8 Balanced Cards — 4×2) */}
      {(activeZone === 'rewards' || activeZone === 'all') && (
        <section className="space-y-4">
          <div className="ks-section-title-bar rounded-[20px] px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
            <h3 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-lg sm:text-xl font-bold text-[#1A2B49] shrink-0">
              Pet Buddy &amp; Rewards
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-[#526582] truncate">
              Pet Buddy · Artwork · Trophies · Daily Rewards · Missions · Album · Arcade · Shop
            </span>
          </div>
          {renderCardGrid(rewardCards)}
        </section>
      )}

      {/* 2nd COPPA-Safe Native Sponsored Partner Card for High-Earning Multi-Slot Monetization */}
      {(activeZone === 'playroom' || activeZone === 'rewards' || activeZone === 'all') && (
        <NativeAdCard />
      )}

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
    </div>
  );
};
