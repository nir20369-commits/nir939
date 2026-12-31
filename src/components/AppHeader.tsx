import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Volume2, VolumeX, ShieldCheck, Sparkles, LayoutGrid, Maximize2, Minimize2 } from 'lucide-react';
import { ScreenType } from '../types';
import { sounds } from '../services/soundEffects';
import { adMobService } from '../services/adMobService';
import { BOUNCY_TAP_SPRING } from './SpringMotion';
import { PWAInstallButton } from './PWAInstallButton';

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
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [isPhoneScreen, setIsPhoneScreen] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    const sw = Math.min(window.screen.width || 0, window.screen.height || 0);
    return (sw > 0 && sw < 600) || window.innerWidth < 768;
  });

  React.useEffect(() => {
    let timeoutId: number | undefined;
    const handleStarArrived = () => {
      setStarPop(true);
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setStarPop(false), 380);
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const updateIsPhone = () => {
      const sw = Math.min(window.screen.width || 0, window.screen.height || 0);
      setIsPhoneScreen((sw > 0 && sw < 600) || window.innerWidth < 768);
    };
    updateIsPhone();
    window.addEventListener('resize', updateIsPhone);
    window.addEventListener('orientationchange', updateIsPhone);
    window.addEventListener('kids-star-arrived', handleStarArrived);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      window.removeEventListener('resize', updateIsPhone);
      window.removeEventListener('orientationchange', updateIsPhone);
      window.removeEventListener('kids-star-arrived', handleStarArrived);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (timeoutId) window.clearTimeout(timeoutId);
      unsubBoost();
    };
  }, []);

  const handleToggleFullscreen = async () => {
    sounds.playPop();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (mode: string) => Promise<void>;
        };
        await orientation?.lock?.('landscape')?.catch(() => {});
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Fullscreen or orientation lock not supported in this browser/iframe
    }
  };

  const welcomeSubtitle = childName?.trim()
    ? `Hi, ${childName.trim()}!`
    : 'Play, Color & Learn';

  return (
    <header
      id="app-header"
      className="sticky top-0 z-40 w-full select-none text-[#1A2B49] glass-header-frosted pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
    >
      {/* Clean Single-Row Frosted Glass Header (Zero nested blur traps, >=44px touch targets, zero overlap) */}
      <div className="w-full max-w-7xl mx-auto px-2 sm:px-5 lg:px-6 h-[56px] sm:h-[66px] flex items-center justify-between gap-1 sm:gap-3">
        {/* ZONE 1: Brand Identity (Home) OR Tactile Home Back Button (Sub-screen) */}
        <div className="flex items-center min-w-0 shrink">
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
              className="min-h-[44px] h-11 px-3 sm:px-4 inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-[#55A4FF] to-[#2F7FE3] text-white font-extrabold text-xs sm:text-sm rounded-[14px] sm:rounded-[15px] border border-[#6FB2FF] border-b-[3px] border-b-[#1F5CB2] shadow-[0_6px_14px_-6px_rgba(47,127,227,0.45)] cursor-pointer whitespace-nowrap shrink-0 leading-none focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span className="hidden min-[360px]:inline leading-none">Home</span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="Kids Coloring & Learning Games — Scroll to top"
              className="min-h-[44px] min-w-0 inline-flex items-center gap-2 sm:gap-2.5 text-left cursor-pointer rounded-[15px] pr-1 focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
            >
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-[12px] sm:rounded-[15px] bg-gradient-to-br from-[#FFF0BE] via-[#FFD878] to-[#FCE8DE] border-2 border-white border-b-[3px] border-b-[#E7B552] inline-flex items-center justify-center shadow-[0_4px_10px_-4px_rgba(38,54,80,0.2)] shrink-0 text-base sm:text-xl leading-none">
                {childAvatarEmoji ? (
                  childAvatarEmoji
                ) : (
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#1E2F4A] fill-white" />
                )}
              </span>
              <span className="min-w-0 flex flex-col justify-center leading-none">
                <span className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-[13.5px] min-[400px]:text-[15px] sm:text-[17px] xl:text-[18px] font-bold text-[#111F38] tracking-tight truncate leading-none max-w-[116px] min-[400px]:max-w-[148px] md:max-w-[175px] lg:max-w-[220px] xl:max-w-[290px]">
                  <span className="md:hidden">Kids Color</span>
                  <span className="hidden md:inline xl:hidden">Kids Coloring &amp; Learning</span>
                  <span className="hidden xl:inline">Kids Coloring &amp; Learning Games</span>
                </span>
                <span className="hidden min-[380px]:block text-[10.5px] sm:text-[11.5px] font-bold text-[#435775] truncate leading-none mt-1 max-w-[116px] min-[400px]:max-w-[148px] md:max-w-none">
                  {welcomeSubtitle}
                </span>
              </span>
            </button>
          )}
        </div>

        {/* ZONE 2: Clean Frosted Nav Capsule (Home lg+) OR Sub-screen Title */}
        <div className="min-w-0 flex-1 flex items-center justify-center">
          {isHomeScreen ? (
            <>
              <nav
                aria-label="Main Navigation"
                className="hidden lg:flex items-center gap-1 p-1 rounded-[16px] bg-[#F5F9FF] border border-[#D4E2F6]"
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
                    className={`h-9 inline-flex items-center justify-center gap-1.5 text-[13px] font-extrabold px-3.5 rounded-[12px] transition-colors cursor-pointer whitespace-nowrap leading-none focus-visible:outline-2 focus-visible:outline-[#3B82F6] focus-visible:outline-offset-2 ${
                      item.openAll
                        ? 'bg-[#E6F1FF] text-[#1D4ED8] hover:bg-[#D4E7FF] border border-[#BED8FC]'
                        : 'text-[#111F38] hover:text-[#1D4ED8] hover:bg-white border border-transparent'
                    }`}
                  >
                    {item.openAll && <LayoutGrid className="w-3.5 h-3.5 shrink-0" />}
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>

              {onOpenAllWorlds && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playBouncyMenuTap();
                    onOpenAllWorlds();
                  }}
                  className="hidden md:inline-flex lg:hidden min-h-[44px] items-center gap-1.5 px-3 rounded-[13px] text-xs font-extrabold text-[#1D4ED8] bg-[#E6F1FF] hover:bg-[#D4E7FF] border border-[#BED8FC] cursor-pointer whitespace-nowrap leading-none"
                  aria-label="Open All Learning Worlds"
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                  <span>All Worlds</span>
                </motion.button>
              )}
            </>
          ) : (
            <div className="min-w-0 max-w-full flex items-center justify-center gap-1.5 sm:gap-2.5 px-1">
              <h1 className="font-['Fredoka','Nunito','Noto_Sans_Devanagari',sans-serif] text-[14px] sm:text-base lg:text-lg font-bold text-[#111F38] tracking-tight truncate text-center leading-none">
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
                  className="hidden sm:inline-flex h-10 items-center gap-1.5 px-3 rounded-[12px] text-xs font-extrabold text-[#1A4E99] bg-[#DCEEFF] hover:bg-[#CBE3FF] border border-[#B0D4FF] border-b-2 border-b-[#94C3FA] shadow-2xs cursor-pointer whitespace-nowrap shrink-0 leading-none focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
                  title="Explore All Learning Worlds"
                  aria-label="Explore All Learning Worlds"
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                  <span>Worlds</span>
                </motion.button>
              )}
            </div>
          )}
        </div>

        {/* ZONE 3: Aligned Star Badge Counter + Audio Toggle + Parents Button */}
        <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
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
            className={`min-h-[40px] h-10 sm:min-h-[44px] sm:h-11 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 font-extrabold text-[12px] sm:text-sm px-2.5 sm:px-3.5 rounded-full border border-b-[3px] cursor-pointer whitespace-nowrap shrink-0 tabular-nums leading-none transition-colors focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2 ${
              starPop
                ? 'bg-[#FFE5A5] text-[#182A48] border-[#D99B16] border-b-[#B57B00] ring-2 ring-[#FFE5A5]'
                : 'bg-gradient-to-b from-[#FFFEF8] to-[#FFE6A3] hover:to-[#FFDA7D] text-[#182A48] border-[#F0C25B] border-b-[#D4971B] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_4px_12px_-5px_rgba(217,155,22,0.42)]'
            }`}
            title={`You have ${stars} stars — Open Rewards`}
            aria-label={`Stars: ${stars}. Open Rewards`}
          >
            <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-[#FFE055] to-[#F59E0B] border border-white inline-flex items-center justify-center shadow-2xs shrink-0">
              <Star
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white text-white shrink-0 transition-transform duration-200 ${
                  starPop ? 'scale-125' : ''
                }`}
              />
            </span>
            <span className="inline-flex items-center leading-none tracking-tight">
              {stars.toLocaleString()}
            </span>
            {boostRemainingSec > 0 && (
              <span
                aria-label="2x Stars active"
                className="inline-flex items-center justify-center px-1.5 h-[18px] rounded-full bg-gradient-to-r from-[#8664E3] to-[#3B8BF0] text-white text-[9px] font-extrabold leading-none border border-white/90 shrink-0"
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
            className="min-h-[40px] min-w-[40px] h-10 w-10 sm:min-h-[44px] sm:min-w-[44px] sm:h-11 sm:w-11 rounded-[12px] sm:rounded-[15px] bg-white hover:bg-[#F5F9FF] text-[#243652] border border-[#DCE6F7] border-b-[3px] border-b-[#C4D5F0] inline-flex items-center justify-center cursor-pointer shrink-0 shadow-[0_4px_10px_-6px_rgba(24,54,108,0.18)] transition-colors focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
            aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? (
              <VolumeX className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-[#E55353] shrink-0" />
            ) : (
              <Volume2 className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-[#3B8BF0] shrink-0" />
            )}
          </button>

          {isPhoneScreen && (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="hidden min-[360px]:inline-flex min-h-[40px] min-w-[40px] h-10 w-10 sm:min-h-[44px] sm:min-w-[44px] sm:h-11 sm:w-11 rounded-[12px] sm:rounded-[15px] bg-white hover:bg-[#F5F9FF] text-[#243652] border border-[#DCE6F7] border-b-[3px] border-b-[#C4D5F0] items-center justify-center cursor-pointer shrink-0 shadow-[0_4px_10px_-6px_rgba(24,54,108,0.18)] transition-colors focus-visible:outline-2 focus-visible:outline-[#4C91E8] focus-visible:outline-offset-2"
              aria-label={isFullscreen ? 'Exit Full Screen' : 'Enter Landscape Full Screen'}
              title={isFullscreen ? 'Exit Full Screen' : 'Landscape Full Screen'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-[18px] h-[18px] text-[#0284C7] shrink-0" />
              ) : (
                <Maximize2 className="w-[18px] h-[18px] text-[#0284C7] shrink-0" />
              )}
            </button>
          )}

          {isHomeScreen && <PWAInstallButton />}

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playTap();
              onOpenParentGate();
            }}
            className="min-h-[40px] min-w-[40px] h-10 sm:min-h-[44px] sm:min-w-[44px] sm:h-11 px-2 min-[460px]:px-3.5 inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-[#9678EE] to-[#7757D4] text-white font-extrabold text-xs sm:text-sm rounded-[12px] sm:rounded-[15px] border border-[#A58BF5] border-b-[3px] border-b-[#553AB0] shadow-[0_6px_14px_-6px_rgba(125,94,219,0.45)] cursor-pointer whitespace-nowrap shrink-0 leading-none focus-visible:outline-2 focus-visible:outline-[#9274E8] focus-visible:outline-offset-2"
            title="Parent Zone & Settings"
            aria-label="Parent Zone"
          >
            <ShieldCheck className="w-4 h-4 stroke-[2.3] shrink-0" />
            <span className="hidden min-[460px]:inline leading-none">Parents</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
};
