import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Volume2, VolumeX, ShieldCheck, Sparkles, LayoutGrid } from 'lucide-react';
import { ScreenType } from '../types';
import { sounds } from '../services/soundEffects';
import { BOUNCY_TAP_SPRING } from './SpringMotion';

interface AppHeaderProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  stars: number;
  dailyStreak?: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenParentGate: () => void;
  onOpenAllWorlds?: () => void;
  screenTitle?: string;
  childAvatarEmoji?: string;
  childName?: string;
}

const HEADER_NAV_LINKS: { screen?: ScreenType; openAll?: boolean; label: string }[] = [
  { screen: 'abc', label: 'Learn' },
  { screen: 'coloring', label: 'Color' },
  { screen: 'minigames', label: 'Arcade' },
  { screen: 'rewards', label: 'Rewards' },
  { openAll: true, label: 'Worlds' },
];

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentScreen,
  onNavigate,
  stars,
  isMuted,
  onToggleMute,
  onOpenParentGate,
  onOpenAllWorlds,
  screenTitle,
  childAvatarEmoji,
  childName,
}) => {
  const isHomeScreen = currentScreen === 'home';
  const [starPop, setStarPop] = React.useState(false);
  const [boostRemainingSec, setBoostRemainingSec] = React.useState(0);

  React.useEffect(() => {
    let timeoutId: number | undefined;
    const handleStarArrived = () => {
      setStarPop(true);
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setStarPop(false), 380);
    };
    window.addEventListener('kids-star-arrived', handleStarArrived);
    let unsubBoost: (() => void) | undefined;
    import('../services/adMobService').then(({ adMobService }) => {
      unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    });
    return () => {
      window.removeEventListener('kids-star-arrived', handleStarArrived);
      if (timeoutId) window.clearTimeout(timeoutId);
      if (unsubBoost) unsubBoost();
    };
  }, []);

  const welcomeSubtitle = childName?.trim()
    ? `Hi, ${childName.trim()}!`
    : 'Play, Color & Learn';

  return (
    <header
      id="app-header"
      className="sticky top-0 z-40 w-full select-none text-[#263650] glass-header-frosted pt-[env(safe-area-inset-top)]"
    >
      {/* Locked 3-Column Grid: Prevents ANY horizontal collision or vertical shift from 320px → 1440px */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-5 lg:px-6 h-[56px] sm:h-[72px] grid grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] items-center gap-1.5 sm:gap-3.5">
        {/* ZONE 1: Brand Identity (Home) OR Home Back Button (Sub-screen) */}
        <div className="flex items-center min-w-0">
          {!isHomeScreen ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                onNavigate('home');
              }}
              className="h-10 sm:h-12 min-w-[42px] px-2 sm:px-4 inline-flex items-center justify-center gap-1 sm:gap-1.5 bg-gradient-to-b from-[#55A4FF] to-[#2F7FE3] text-white font-extrabold text-xs sm:text-sm rounded-[14px] sm:rounded-[16px] border border-[#6FB2FF] border-b-[3px] border-b-[#1F5CB2] shadow-[0_6px_14px_-6px_rgba(47,127,227,0.52)] cursor-pointer whitespace-nowrap leading-none focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span className="hidden min-[340px]:inline leading-none">Home</span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="h-10 sm:h-12 min-w-0 inline-flex items-center gap-2 sm:gap-2.5 text-left cursor-pointer rounded-[16px] pr-1 focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
            >
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-[13px] sm:rounded-[15px] bg-gradient-to-br from-[#FFF0BE] via-[#FFD878] to-[#FCE8DE] border-2 border-white border-b-[3px] border-b-[#E7B552] inline-flex items-center justify-center shadow-[0_4px_12px_-4px_rgba(38,54,80,0.22)] shrink-0 text-base sm:text-xl leading-none">
                {childAvatarEmoji ? (
                  childAvatarEmoji
                ) : (
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#1E2F4A] fill-white" />
                )}
              </span>
              <span className="min-w-0 flex flex-col justify-center leading-none">
                <span className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-[14px] sm:text-[19px] font-bold text-[#1A2B49] tracking-tight truncate leading-none">
                  Kids Studio
                </span>
                <span className="text-[9.5px] sm:text-[11px] font-bold text-[#526582] truncate leading-none mt-0.5 sm:mt-1 max-w-[115px] sm:max-w-none">
                  {welcomeSubtitle}
                </span>
              </span>
            </button>
          )}
        </div>

        {/* ZONE 2: Frosted Nav Capsule (Home lg+) OR Centered Screen Title (Sub-screen) */}
        <div className="min-w-0 flex items-center justify-center">
          {isHomeScreen ? (
            <nav
              aria-label="Main Navigation"
              className="hidden lg:flex items-center gap-1 p-1 rounded-[16px] bg-white/70 border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_-8px_rgba(20,56,112,0.2)] backdrop-blur-lg"
            >
              {HEADER_NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    sounds.playBouncyMenuTap();
                    if (item.openAll && onOpenAllWorlds) {
                      onOpenAllWorlds();
                    } else if (item.screen) {
                      onNavigate(item.screen);
                    }
                  }}
                  className={`h-10 inline-flex items-center justify-center gap-1.5 text-[13px] font-extrabold px-3.5 rounded-[12px] transition-all cursor-pointer whitespace-nowrap leading-none focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2 ${
                    item.openAll
                      ? 'bg-gradient-to-b from-[#E3F1FF] to-[#CBE3FF] text-[#1A4E99] hover:to-[#BBD9FF] border border-[#B0D4FF]'
                      : 'text-[#243652] hover:text-[#2369C7] hover:bg-white/95 border border-transparent'
                  }`}
                >
                  {item.openAll && <LayoutGrid className="w-3.5 h-3.5 shrink-0" />}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          ) : (
            <div className="min-w-0 max-w-full flex items-center justify-center gap-1.5 sm:gap-2.5 px-0.5 sm:px-1">
              <h1 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-[12.5px] sm:text-base lg:text-lg font-bold text-[#1A2B49] tracking-tight truncate text-center leading-none">
                {screenTitle || 'Playroom'}
              </h1>
              {onOpenAllWorlds && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playBouncyMenuTap();
                    onOpenAllWorlds();
                  }}
                  className="inline-flex h-9 sm:h-10 items-center gap-1 sm:gap-1.5 px-2 sm:px-3 rounded-[11px] sm:rounded-[12px] text-[11px] sm:text-xs font-extrabold text-[#1A4E99] bg-[#DCEEFF] hover:bg-[#CBE3FF] border border-[#B0D4FF] border-b-2 border-b-[#94C3FA] shadow-2xs cursor-pointer whitespace-nowrap shrink-0 leading-none focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
                  title="Explore All Learning Worlds"
                  aria-label="Explore All Learning Worlds"
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden min-[360px]:inline leading-none">Worlds</span>
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* ZONE 3: Seamlessly Aligned Star Badge Counter + Audio Toggle + Parents Button */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            id="header-star-counter"
            data-star-target="true"
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playCartoonChime();
              onNavigate('rewards');
            }}
            className={`h-10 sm:h-12 min-w-[58px] sm:min-w-[88px] inline-flex items-center justify-center gap-1 sm:gap-1.5 font-extrabold text-[12.5px] sm:text-sm px-2.5 sm:px-3.5 rounded-full border border-b-[3px] cursor-pointer whitespace-nowrap tabular-nums leading-none transition-all focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2 ${
              starPop
                ? 'bg-[#FFE5A5] text-[#1A2B49] border-[#D99B16] border-b-[#B57B00] ring-2 ring-[#FFE5A5]'
                : 'bg-gradient-to-b from-[#FFFEF8]/95 to-[#FFE6A3]/95 hover:to-[#FFDA7D] text-[#1A2B49] border-[#F0C25B] border-b-[#D4971B] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_5px_14px_-5px_rgba(217,155,22,0.42)] backdrop-blur-md'
            }`}
            title={`You have ${stars} stars — Open Rewards`}
            aria-label={`Stars: ${stars}. Open Rewards`}
          >
            <span className="w-4.5 h-4.5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-[#FFE055] to-[#F59E0B] border border-white inline-flex items-center justify-center shadow-2xs shrink-0">
              <Star
                className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 fill-white text-white shrink-0 transition-transform duration-200 ${
                  starPop ? 'scale-125' : ''
                }`}
              />
            </span>
            <span className="leading-none tracking-tight inline-flex items-center">{stars.toLocaleString()}</span>
            {boostRemainingSec > 0 && (
              <span
                aria-label="2x Stars active"
                className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#8664E3] to-[#3B8BF0] text-white text-[9px] font-extrabold leading-none border border-white/85 shrink-0"
              >
                2×
              </span>
            )}
          </motion.button>

          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              onToggleMute();
            }}
            className="h-10 w-10 sm:h-12 sm:w-12 rounded-[14px] sm:rounded-[16px] bg-white/88 hover:bg-white text-[#243652] border border-white border-b-[3px] border-b-[#C4D5F0] inline-flex items-center justify-center cursor-pointer shrink-0 shadow-[0_4px_12px_-6px_rgba(24,54,108,0.22)] backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
            aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? (
              <VolumeX className="w-[17px] h-[17px] sm:w-5 sm:h-5 text-[#E55353] shrink-0" />
            ) : (
              <Volume2 className="w-[17px] h-[17px] sm:w-5 sm:h-5 text-[#3B8BF0] shrink-0" />
            )}
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playTap();
              onOpenParentGate();
            }}
            className="h-10 sm:h-12 min-w-[40px] sm:min-w-[48px] px-2.5 sm:px-3.5 inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-[#9678EE] to-[#7757D4] text-white font-extrabold text-[11.5px] sm:text-sm rounded-[14px] sm:rounded-[16px] border border-[#A58BF5] border-b-[3px] border-b-[#553AB0] shadow-[0_6px_14px_-6px_rgba(125,94,219,0.52)] cursor-pointer whitespace-nowrap leading-none focus-visible:outline-2 focus-visible:outline-[#9274E8] focus-visible:outline-offset-2"
            title="Parent Zone & Settings"
            aria-label="Parent Zone"
          >
            <ShieldCheck className="w-4 h-4 stroke-[2.3] shrink-0" />
            <span className="hidden min-[380px]:inline leading-none">Parents</span>
          </motion.button>
        </div>
      </div>

      {/* Unified Compact Nav Capsule for Mobile & Tablet Home (identical look to Desktop Header Nav) */}
      {isHomeScreen && (
        <div className="lg:hidden px-2.5 pb-1.5 pt-0.5 flex justify-center">
          <nav
            aria-label="Quick Header Navigation"
            className="w-full max-w-xl grid grid-cols-5 items-center gap-1 p-1 rounded-[14px] bg-white/74 border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_12px_-8px_rgba(20,56,112,0.18)] backdrop-blur-lg"
          >
            {HEADER_NAV_LINKS.map((item) => (
              <button
                key={`compact-${item.label}`}
                type="button"
                onClick={() => {
                  sounds.playBouncyMenuTap();
                  if (item.openAll && onOpenAllWorlds) {
                    onOpenAllWorlds();
                  } else if (item.screen) {
                    onNavigate(item.screen);
                  }
                }}
                className={`h-8 inline-flex items-center justify-center gap-1 text-[11px] sm:text-xs font-extrabold px-1.5 rounded-[10px] transition-all cursor-pointer whitespace-nowrap leading-none ${
                  item.openAll
                    ? 'bg-gradient-to-b from-[#E3F1FF] to-[#CBE3FF] text-[#1A4E99] border border-[#B0D4FF]'
                    : 'text-[#243652] hover:text-[#2369C7] hover:bg-white/95 border border-transparent'
                }`}
              >
                {item.openAll && <LayoutGrid className="w-3 h-3 shrink-0" />}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
