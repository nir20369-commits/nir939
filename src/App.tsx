/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { ScreenType, AppSettings, UserProgress, SavedArtwork, CanvasSticker } from './types';
import type { MiniGameId } from './screens/MiniGamesScreen';
import {
  getStoredProgress,
  saveStoredProgress,
  addPlayerStars,
  getStoredSettings,
  saveStoredSettings,
} from './services/storage';
import { sounds, setGlobalAudioSettings, speakScreenWelcome, shouldSkipAutoWelcome } from './services/soundEffects';
import { translations } from './services/localization';
import { getChildAvatarById } from './data/childAvatars';
import { isWithinBedtimeWindow, syncActiveProfileSnapshot } from './services/profiles';

import { ErrorBoundary } from './components/ErrorBoundary';
import { AndroidFrame } from './components/AndroidFrame';
import { AppHeader } from './components/AppHeader';
import { ParentalGateModal } from './components/ParentalGateModal';
import { BedtimeLockOverlay } from './components/BedtimeLockOverlay';
import { ConfettiExplosion } from './components/ConfettiExplosion';
import { StarRewardOverlay, triggerStarFlight } from './components/StarRewardOverlay';
import { AdMobInterstitialModal } from './components/AdMobInterstitialModal';
import { AppOpenAdModal } from './components/AppOpenAdModal';
import { AllWorldsModal } from './components/AllWorldsModal';
import { adMobService } from './services/adMobService';
import { FirebaseProvider } from './contexts/FirebaseContext';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from './components/SpringMotion';

import { SplashScreen } from './screens/SplashScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MagicSkyBackdrop } from './components/MagicSkyBackdrop';
import { GlobalMagicTapFX } from './components/MagicSpellBurst';
import { OfflineIndicator } from './components/OfflineIndicator';
import { registerSW } from 'virtual:pwa-register';

const ColoringBookScreen = lazy(() => import('./screens/ColoringBookScreen').then((m) => ({ default: m.ColoringBookScreen })));
const ABCLearningScreen = lazy(() => import('./screens/ABCLearningScreen').then((m) => ({ default: m.ABCLearningScreen })));
const NumbersScreen = lazy(() => import('./screens/NumbersScreen').then((m) => ({ default: m.NumbersScreen })));
const ShapesColorsScreen = lazy(() => import('./screens/ShapesColorsScreen').then((m) => ({ default: m.ShapesColorsScreen })));
const JigsawPuzzleScreen = lazy(() => import('./screens/JigsawPuzzleScreen').then((m) => ({ default: m.JigsawPuzzleScreen })));
const MatchingGameScreen = lazy(() => import('./screens/MatchingGameScreen').then((m) => ({ default: m.MatchingGameScreen })));
const MemoryGameScreen = lazy(() => import('./screens/MemoryGameScreen').then((m) => ({ default: m.MemoryGameScreen })));
const MiniGamesScreen = lazy(() => import('./screens/MiniGamesScreen').then((m) => ({ default: m.MiniGamesScreen })));
const MyArtworkScreen = lazy(() => import('./screens/MyArtworkScreen').then((m) => ({ default: m.MyArtworkScreen })));
const RewardsScreen = lazy(() => import('./screens/RewardsScreen').then((m) => ({ default: m.RewardsScreen })));
const ParentDashboardScreen = lazy(() => import('./screens/ParentDashboardScreen').then((m) => ({ default: m.ParentDashboardScreen })));
const ProgressScreen = lazy(() => import('./screens/ProgressScreen').then((m) => ({ default: m.ProgressScreen })));
const MusicPianoScreen = lazy(() => import('./screens/MusicPianoScreen').then((m) => ({ default: m.MusicPianoScreen })));
const SpaceDinoScreen = lazy(() => import('./screens/SpaceDinoScreen').then((m) => ({ default: m.SpaceDinoScreen })));
const DailyRewardsScreen = lazy(() => import('./screens/DailyRewardsScreen').then((m) => ({ default: m.DailyRewardsScreen })));
const StickerAlbumScreen = lazy(() => import('./screens/StickerAlbumScreen').then((m) => ({ default: m.StickerAlbumScreen })));
const StickerStoreScreen = lazy(() => import('./screens/StickerStoreScreen').then((m) => ({ default: m.StickerStoreScreen })));
const DailyMissionsScreen = lazy(() => import('./screens/DailyMissionsScreen').then((m) => ({ default: m.DailyMissionsScreen })));
const SoundboardScreen = lazy(() => import('./screens/SoundboardScreen').then((m) => ({ default: m.SoundboardScreen })));
const QuizModeScreen = lazy(() => import('./screens/QuizModeScreen').then((m) => ({ default: m.QuizModeScreen })));
const WordBuilderScreen = lazy(() => import('./screens/WordBuilderScreen').then((m) => ({ default: m.WordBuilderScreen })));
const PatternTrainScreen = lazy(() => import('./screens/PatternTrainScreen').then((m) => ({ default: m.PatternTrainScreen })));
const ClockGameScreen = lazy(() => import('./screens/ClockGameScreen').then((m) => ({ default: m.ClockGameScreen })));
const ScienceLabScreen = lazy(() => import('./screens/ScienceLabScreen').then((m) => ({ default: m.ScienceLabScreen })));
const StickerDesignerScreen = lazy(() => import('./screens/StickerDesignerScreen').then((m) => ({ default: m.StickerDesignerScreen })));
const BalloonBubbleCountingScreen = lazy(() => import('./screens/BalloonBubbleCountingScreen').then((m) => ({ default: m.BalloonBubbleCountingScreen })));
const VoiceAnimalGuessGame = lazy(() => import('./screens/VoiceAnimalGuessGame').then((m) => ({ default: m.VoiceAnimalGuessGame })));
const BarakhadiScreen = lazy(() => import('./screens/BarakhadiScreen').then((m) => ({ default: m.BarakhadiScreen })));
const StoriesPoemsScreen = lazy(() => import('./screens/StoriesPoemsScreen').then((m) => ({ default: m.StoriesPoemsScreen })));
const VoiceRecordingStudioScreen = lazy(() => import('./screens/VoiceRecordingStudioScreen').then((m) => ({ default: m.VoiceRecordingStudioScreen })));
const MagicalStickerBookScreen = lazy(() => import('./screens/MagicalStickerBookScreen').then((m) => ({ default: m.MagicalStickerBookScreen })));
const KidStoryMakerScreen = lazy(() => import('./screens/KidStoryMakerScreen').then((m) => ({ default: m.KidStoryMakerScreen })));
const AnimalSoundQuizScreen = lazy(() => import('./screens/AnimalSoundQuizScreen').then((m) => ({ default: m.AnimalSoundQuizScreen })));
const PartyDecorScreen = lazy(() => import('./screens/PartyDecorScreen').then((m) => ({ default: m.PartyDecorScreen })));

const ScreenLoadingFallback: React.FC = () => (
  <div className="flex-1 w-full flex flex-col items-center justify-center p-8 gap-3 select-none ui-8d-canvas">
    <div className="w-16 h-16 rounded-[22px] bg-[#DCEEFF] border-2 border-[#B8D8FF] flex items-center justify-center text-3xl shadow-sm animate-float">
      ✨
    </div>
    <p className="text-sm font-extrabold text-[#263650]">Opening Playroom...</p>
  </div>
);

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>(() => {
    try {
      const sp = new URLSearchParams(window.location.search).get('screen');
      if (sp && ['splash', 'home', 'abc', 'numbers', 'barakhadi', 'coloring', 'stories_poems', 'magical_sticker_book', 'rewards', 'animal_sound_quiz', 'pet_buddy', 'party_decor', 'jigsaw', 'matching', 'memory', 'minigames', 'music_piano', 'soundboard', 'voice_studio', 'parent_dashboard'].includes(sp)) {
        return sp as ScreenType;
      }
    } catch {}
    return 'splash';
  });
  const [progress, setProgress] = useState<UserProgress>(() => getStoredProgress());
  const progressRef = useRef<UserProgress>(progress);
  const [settings, setSettings] = useState<AppSettings>(() => getStoredSettings());
  const [isParentGateOpen, setIsParentGateOpen] = useState(false);
  const [isAllWorldsOpen, setIsAllWorldsOpen] = useState(false);
  const [screenTimeAlert, setScreenTimeAlert] = useState(false);
  const [bedtimeSnoozeUntil, setBedtimeSnoozeUntil] = useState<number>(0);
  const [isBedtimeWindowActive, setIsBedtimeWindowActive] = useState<boolean>(false);
  const [pendingBedtimeUnlock, setPendingBedtimeUnlock] = useState(false);
  const [initialMiniGame, setInitialMiniGame] = useState<MiniGameId | undefined>(undefined);
  const hasInteractedRef = useRef(false);
  const lastAnnouncedScreenRef = useRef<ScreenType | null>(null);

  useEffect(() => {
    progressRef.current = progress;
    syncActiveProfileSnapshot(progress, settings);
  }, [progress, settings]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (window.location.hostname === 'appassets.androidplatform.net') return;
    try {
      registerSW({
        immediate: true,
        onRegisterError: () => {
          // Ignore service worker registration errors in restricted hosts/previews
        },
      });
    } catch {
      // Service worker registration skipped in unsupported environments
    }
  }, []);

  useEffect(() => {
    const checkBedtime = () => {
      const enabled = Boolean(settings.bedtimeLockEnabled);
      const forced = Boolean(settings.bedtimeForceLocked);
      if (forced) {
        setIsBedtimeWindowActive(true);
        return;
      }
      if (!enabled) {
        setIsBedtimeWindowActive(false);
        return;
      }
      if (Date.now() < bedtimeSnoozeUntil) {
        setIsBedtimeWindowActive(false);
        return;
      }
      setIsBedtimeWindowActive(
        isWithinBedtimeWindow(settings.bedtimeStartHour ?? 20, settings.bedtimeEndHour ?? 7)
      );
    };
    checkBedtime();
    const interval = window.setInterval(checkBedtime, 30000);
    return () => window.clearInterval(interval);
  }, [settings.bedtimeLockEnabled, settings.bedtimeStartHour, settings.bedtimeEndHour, settings.bedtimeForceLocked, bedtimeSnoozeUntil]);

  // Re-edit artwork state
  const [reEditArtData, setReEditArtData] = useState<{
    templateId?: string;
    drawingDataUrl?: string;
    stickers?: CanvasSticker[];
  } | undefined>(undefined);

  // Direct coloring navigation state (e.g. from ABC "Color This Picture")
  const [coloringInitialPageId, setColoringInitialPageId] = useState<string | undefined>(undefined);
  const [coloringReturnScreen, setColoringReturnScreen] = useState<ScreenType | undefined>(undefined);

  // Active letter in ABC lessons (persisted across app restarts)
  const [activeAbcLetter, setActiveAbcLetter] = useState<string>(() => {
    try {
      return localStorage.getItem('kids_active_abc_letter') || 'A';
    } catch {
      return 'A';
    }
  });

  const handleSetAbcLetter = (letter: string) => {
    const norm = letter.toUpperCase();
    setActiveAbcLetter(norm);
    try {
      localStorage.setItem('kids_active_abc_letter', norm);
    } catch {
      // Storage fallback
    }
  };

  const t = translations[settings.language] || translations.en;

  // Stable callbacks so FirebaseProvider snapshot listeners never re-subscribe on renders
  const handleCloudProgress = useCallback((cloudProgress: UserProgress) => {
    setProgress(cloudProgress);
  }, []);

  const handleCloudSettings = useCallback((cloudSettings: AppSettings) => {
    setSettings(cloudSettings);
  }, []);

  // Sync background music & global SFX/voice settings
  useEffect(() => {
    setGlobalAudioSettings({
      language: settings.language,
      sfxVolume: settings.sfxVolume,
      speechVolume: settings.speechVolume ?? 0.9,
      isMuted: settings.isMuted,
      speechEnabled: settings.speechEnabled,
      speechPitch: settings.speechPitch,
      speechRate: settings.speechRate,
    });
    adMobService.setAdsEnabled(settings.adsEnabled !== false);
    adMobService.setMinIntervalMinutes(settings.adFrequencyMinutes ?? 2);
    sounds.setMusicVolume(settings.musicVolume);
    if (!settings.isMuted && settings.musicVolume > 0.005) {
      sounds.startBackgroundMusic(settings.musicVolume);
    } else {
      sounds.stopBackgroundMusic();
    }
  }, [settings]);

  const settingsRef = useRef<AppSettings>(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    const syncAndResume = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const cur = settingsRef.current;
      sounds.resumeAfterRotation({
        language: cur.language,
        sfxVolume: cur.sfxVolume,
        speechVolume: cur.speechVolume ?? 0.9,
        musicVolume: cur.musicVolume,
        isMuted: cur.isMuted,
        speechEnabled: cur.speechEnabled,
        speechPitch: cur.speechPitch,
        speechRate: cur.speechRate,
      });
    };

    window.addEventListener('orientationchange', syncAndResume);
    window.addEventListener('focus', syncAndResume);
    document.addEventListener('visibilitychange', syncAndResume);
    document.addEventListener('fullscreenchange', syncAndResume);
    return () => {
      window.removeEventListener('orientationchange', syncAndResume);
      window.removeEventListener('focus', syncAndResume);
      document.removeEventListener('visibilitychange', syncAndResume);
      document.removeEventListener('fullscreenchange', syncAndResume);
      sounds.stopBackgroundMusic();
    };
  }, []);

  // Auto-speak friendly Hinglish & English welcome instruction when child enters a screen
  useEffect(() => {
    if (currentScreen === 'splash') return;
    if (!hasInteractedRef.current) return;
    if (lastAnnouncedScreenRef.current === currentScreen) return;
    lastAnnouncedScreenRef.current = currentScreen;
    if (!settings.speechEnabled || settings.isMuted) return;

    const timer = window.setTimeout(() => {
      if (shouldSkipAutoWelcome(3600)) return;
      speakScreenWelcome(currentScreen, settings.ageGroup);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [currentScreen, settings.ageGroup, settings.speechEnabled, settings.isMuted]);

  // Screen time counter ticker (every minute)
  useEffect(() => {
    const timer = setInterval(() => {
      const prev = progressRef.current;
      const nextMin = prev.minutesPlayedToday + 1;
      const updated = { ...prev, minutesPlayedToday: nextMin };
      progressRef.current = updated;
      setProgress(updated);
      saveStoredProgress(updated);

      // Check if screen time limit is hit
      if (
        settings.screenTimeLimitMinutes > 0 &&
        nextMin >= settings.screenTimeLimitMinutes
      ) {
        setScreenTimeAlert(true);
      }
    }, 60000);

    return () => clearInterval(timer);
  }, [settings.screenTimeLimitMinutes]);

  // Sync progress updates triggered from sub-screens or storage helpers
  useEffect(() => {
    const handleProgressUpdated = (e: Event) => {
      const updated = (e as CustomEvent<UserProgress>).detail;
      if (updated) {
        setProgress(updated);
      }
    };
    window.addEventListener('kids-progress-updated', handleProgressUpdated);
    return () => {
      window.removeEventListener('kids-progress-updated', handleProgressUpdated);
    };
  }, []);

  // Handle star awards
  const handleStarEarned = (amount: number) => {
    const updated = addPlayerStars(amount);
    setProgress(updated);
    triggerStarFlight({ amount });
  };

  // Sound mute toggle
  const handleToggleMute = () => {
    const updated = { ...settings, isMuted: !settings.isMuted };
    setSettings(updated);
    saveStoredSettings(updated);
  };

  // Android device frame toggle
  const handleToggleFrame = () => {
    const updated = { ...settings, deviceFrameMode: !settings.deviceFrameMode };
    setSettings(updated);
    saveStoredSettings(updated);
  };

  // Update full settings
  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  // Reset student progress
  const handleResetProgress = () => {
    sounds.playBoing();
    localStorage.removeItem('kids_game_progress_v2');
    localStorage.removeItem('kids_game_artworks_v2');
    const fresh = getStoredProgress();
    setProgress(fresh);
  };

  // Handle re-editing artwork from gallery
  const handleReEditArtwork = (art: SavedArtwork) => {
    setReEditArtData({
      templateId: art.templateId,
      drawingDataUrl: art.drawingDataUrl || art.dataUrl,
      stickers: art.stickers || [],
    });
    setCurrentScreen('coloring');
  };

  // Screen title lookup
  const getScreenTitle = (): string => {
    switch (currentScreen) {
      case 'coloring':
        return t.coloring;
      case 'abc':
        return t.abcLearning;
      case 'numbers':
        return t.numbers;
      case 'shapes':
        return t.shapes;
      case 'jigsaw':
        return t.puzzles;
      case 'matching':
        return t.matching;
      case 'memory':
        return t.memory;
      case 'minigames':
        return t.miniGames;
      case 'my_artwork':
        return 'My Artwork';
      case 'progress':
        return 'Learning Progress';
      case 'rewards':
        return t.rewards;
      case 'daily_rewards':
        return 'Daily Rewards';
      case 'sticker_album':
        return 'Sticker Album';
      case 'sticker_store':
        return 'Sticker Store';
      case 'music_piano':
        return 'Animal Piano Band';
      case 'space_dino':
        return 'Space & Dino Explorer';
      case 'daily_missions':
        return 'Daily Missions';
      case 'soundboard':
        return 'Soundboard';
      case 'quiz_mode':
        return 'Voice Quiz Mode';
      case 'word_builder':
        return 'Word Builder';
      case 'pattern_train':
        return 'Pattern Train';
      case 'clock_game':
        return 'Clock & Time Hero';
      case 'science_lab':
        return 'Nature & Science Lab';
      case 'sticker_designer':
        return 'Sticker Designer Studio';
      case 'balloon_counting':
        return 'Balloon & Bubble Count';
      case 'voice_animal_guess':
        return 'Voice Animal Guess';
      case 'barakhadi':
        return 'Hindi Barakhadi';
      case 'stories_poems':
        return 'Stories & Poems';
      case 'voice_studio':
        return 'Voice Recording Studio';
      case 'trophy_room':
        return 'Trophy Room';
      case 'magical_sticker_book':
        return 'Magical Sticker Book';
      case 'kid_story_maker':
        return 'Kid Story Maker';
      case 'animal_sound_quiz':
        return 'Animal Sound Quiz';
      case 'pet_buddy':
        return 'My Pet Buddy';
      case 'party_decor':
        return 'Party Decor Studio';
      case 'parent_dashboard':
        return t.parents;
      default:
        return '';
    }
  };

  const handleNavigateWithAd = (targetScreen: ScreenType) => {
    hasInteractedRef.current = true;
    if (targetScreen !== 'coloring') setReEditArtData(undefined);
    adMobService.triggerInterstitialIfReady(() => {
      setCurrentScreen(targetScreen);
    });
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <FirebaseProvider
          onCloudProgress={handleCloudProgress}
          onCloudSettings={handleCloudSettings}
        >
        <AndroidFrame
          isFrameActive={settings.deviceFrameMode}
          onToggleFrame={handleToggleFrame}
          isMuted={settings.isMuted}
          onToggleMute={handleToggleMute}
        >
          <ConfettiExplosion />
          <StarRewardOverlay />
          <GlobalMagicTapFX currentScreen={currentScreen} />
          <AdMobInterstitialModal />
          <AppOpenAdModal />
          <OfflineIndicator />

          {/* 8D HD Pro Max Animated Magical Sky World Background */}
          {currentScreen !== 'splash' && currentScreen !== 'parent_dashboard' && (
            <MagicSkyBackdrop
              variant={currentScreen === 'home' ? 'home' : 'soft'}
              framed={settings.deviceFrameMode}
            />
          )}

          {/* Top Header (hidden on splash and full-screen studio/brain-game play modes) */}
          {currentScreen !== 'splash' &&
            currentScreen !== 'music_piano' &&
            currentScreen !== 'soundboard' &&
            currentScreen !== 'voice_studio' &&
            currentScreen !== 'jigsaw' &&
            currentScreen !== 'matching' &&
            currentScreen !== 'memory' && (
            <AppHeader
              currentScreen={currentScreen}
              onNavigate={handleNavigateWithAd}
              stars={progress.totalStars}
              dailyStreak={progress.dailyStreak || 1}
              isMuted={settings.isMuted}
              onToggleMute={handleToggleMute}
              onOpenParentGate={() => setIsParentGateOpen(true)}
              onOpenAllWorlds={() => setIsAllWorldsOpen(true)}
              screenTitle={getScreenTitle()}
              childAvatarEmoji={getChildAvatarById(settings.childAvatarId).emoji}
              childName={settings.childName}
            />
          )}

          <AllWorldsModal
            isOpen={isAllWorldsOpen}
            onClose={() => setIsAllWorldsOpen(false)}
            currentScreen={currentScreen}
            onSelectScreen={handleNavigateWithAd}
            isToddlerMode={settings.ageGroup === 'toddler'}
          />

          {/* Screen Time Rest Reminder Modal */}
          <SpringModalOverlay
            isOpen={screenTimeAlert}
            onBackdropClick={() => {
              sounds.playPop();
              setScreenTimeAlert(false);
            }}
          >
            <SpringModalPanel className="bg-white rounded-3xl p-6 max-w-sm w-full border-4 border-amber-300 shadow-2xl text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 mx-auto flex items-center justify-center text-3xl">
                🎈
              </div>
              <h3 className="text-xl font-black text-slate-800">Time for a Healthy Break!</h3>
              <p className="text-xs text-slate-500">
                You played for {settings.screenTimeLimitMinutes} minutes today! Let&apos;s rest your eyes, stretch your arms, and drink some water!
              </p>
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.94, y: 2 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  setScreenTimeAlert(false);
                }}
                className="cartoon-btn-3d w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm border-b-2 border-emerald-700 cursor-pointer"
              >
                Okay, Great Job!
              </motion.button>
            </SpringModalPanel>
          </SpringModalOverlay>

          {/* Friendly Bedtime Lock Overlay */}
          <BedtimeLockOverlay
            isOpen={
              currentScreen !== 'splash' &&
              currentScreen !== 'parent_dashboard' &&
              (isBedtimeWindowActive || (settings.screenTimeLimitMinutes > 0 && screenTimeAlert))
            }
            childName={settings.childName?.trim() || 'Little Star'}
            childAvatarEmoji={getChildAvatarById(settings.childAvatarId).emoji}
            bedtimeEndHour={settings.bedtimeEndHour ?? 7}
            minutesPlayedToday={progress.minutesPlayedToday || 0}
            screenTimeLimitMinutes={settings.screenTimeLimitMinutes || 0}
            reason={isBedtimeWindowActive ? 'bedtime' : 'timer'}
            onParentUnlock={() => {
              setPendingBedtimeUnlock(true);
              setIsParentGateOpen(true);
            }}
          />

          {/* Parental Gate Modal */}
          <ParentalGateModal
            isOpen={isParentGateOpen}
            onClose={() => {
              setIsParentGateOpen(false);
              setPendingBedtimeUnlock(false);
            }}
            onSuccess={() => {
              setIsParentGateOpen(false);
              if (pendingBedtimeUnlock) {
                setPendingBedtimeUnlock(false);
                setScreenTimeAlert(false);
                setBedtimeSnoozeUntil(Date.now() + 15 * 60 * 1000);
                if (settings.bedtimeForceLocked) {
                  handleUpdateSettings({ ...settings, bedtimeForceLocked: false });
                }
                setCurrentScreen('parent_dashboard');
              } else {
                setCurrentScreen('parent_dashboard');
              }
            }}
            pinEnabled={Boolean(settings.parentPinEnabled)}
            configuredPin={settings.parentPin || '1234'}
          />

          {/* Smooth Animated Screen Router (GPU-only transform & opacity) */}
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0.88, y: 10, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex-1 w-full flex flex-col"
          >
            <ErrorBoundary>
              <Suspense fallback={<ScreenLoadingFallback />}>
                {currentScreen === 'splash' && (
                  <SplashScreen
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    onStart={() => {
                      hasInteractedRef.current = true;
                      setCurrentScreen('home');
                      window.setTimeout(() => {
                        adMobService.triggerAppOpenIfReady();
                      }, 350);
                    }}
                  />
                )}

                {currentScreen === 'home' && (
                  <HomeScreen
                    onNavigate={handleNavigateWithAd}
                    onOpenMiniGame={(gameId) => {
                      setInitialMiniGame(gameId);
                      handleNavigateWithAd('minigames');
                    }}
                    progress={progress}
                    onOpenParentGate={() => setIsParentGateOpen(true)}
                    onOpenAllWorlds={() => setIsAllWorldsOpen(true)}
                    language={settings.language}
                    showDailyStreak={settings.showDailyStreak ?? true}
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                  />
                )}

                {currentScreen === 'coloring' && (
                  <ColoringBookScreen
                    onBack={() => {
                      const dest = coloringReturnScreen || 'home';
                      setColoringReturnScreen(undefined);
                      setColoringInitialPageId(undefined);
                      handleNavigateWithAd(dest);
                    }}
                    onReturnToScreen={() => {
                      const dest = coloringReturnScreen || 'home';
                      setColoringReturnScreen(undefined);
                      setColoringInitialPageId(undefined);
                      handleNavigateWithAd(dest);
                    }}
                    onNavigateToLearnLesson={(letter) => {
                      handleSetAbcLetter(letter);
                      setColoringInitialPageId(undefined);
                      setColoringReturnScreen(undefined);
                      handleNavigateWithAd('abc');
                    }}
                    onOpenStickerDesigner={() => {
                      setColoringReturnScreen('coloring');
                      handleNavigateWithAd('sticker_designer');
                    }}
                    onStarEarned={handleStarEarned}
                    reEditArtData={reEditArtData}
                    initialPageId={coloringInitialPageId}
                    returnToScreen={coloringReturnScreen}
                  />
                )}

                {currentScreen === 'abc' && (
                  <ABCLearningScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                    initialLetter={activeAbcLetter}
                    onLetterChange={handleSetAbcLetter}
                    onOpenColoring={(pageId) => {
                      setColoringInitialPageId(pageId);
                      setColoringReturnScreen('abc');
                      handleNavigateWithAd('coloring');
                    }}
                    currentLang={settings.language}
                  />
                )}

                {currentScreen === 'numbers' && (
                  <NumbersScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                    language={settings.language}
                  />
                )}

                {currentScreen === 'music_piano' && (
                  <MusicPianoScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'space_dino' && (
                  <SpaceDinoScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'shapes' && (
                  <ShapesColorsScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'jigsaw' && (
                  <JigsawPuzzleScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'matching' && (
                  <MatchingGameScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'memory' && (
                  <MemoryGameScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'minigames' && (
                  <MiniGamesScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                    initialGame={initialMiniGame}
                    onOpenBalloonCounting={() => handleNavigateWithAd('balloon_counting')}
                    onOpenVoiceAnimalGuess={() => handleNavigateWithAd('voice_animal_guess')}
                    onOpenVoiceStudio={() => handleNavigateWithAd('voice_studio')}
                  />
                )}

                {currentScreen === 'my_artwork' && (
                  <MyArtworkScreen
                    onBack={() => setCurrentScreen('home')}
                    onReEditArtwork={handleReEditArtwork}
                    onNavigateToColoring={() => setCurrentScreen('coloring')}
                  />
                )}

                {currentScreen === 'progress' && (
                  <ProgressScreen
                    onBack={() => setCurrentScreen('home')}
                    onNavigate={(s) => setCurrentScreen(s)}
                    language={settings.language}
                  />
                )}

                {(currentScreen === 'rewards' || currentScreen === 'trophy_room' || currentScreen === 'pet_buddy') && (
                  <RewardsScreen
                    onBack={() => setCurrentScreen('home')}
                    progress={progress}
                    onUpdateProgress={(p) => setProgress(p)}
                    onReEditArtwork={handleReEditArtwork}
                    initialTab={
                      currentScreen === 'trophy_room'
                        ? 'badges'
                        : currentScreen === 'pet_buddy'
                        ? 'pet'
                        : 'streak'
                    }
                  />
                )}

                {currentScreen === 'daily_rewards' && (
                  <DailyRewardsScreen
                    onBack={() => setCurrentScreen('home')}
                    progress={progress}
                    onUpdateProgress={(p) => setProgress(p)}
                    onNavigateToStore={() => setCurrentScreen('sticker_store')}
                    onNavigateToAlbum={() => setCurrentScreen('sticker_album')}
                  />
                )}

                {currentScreen === 'sticker_album' && (
                  <StickerAlbumScreen
                    onBack={() => setCurrentScreen('home')}
                    progress={progress}
                    onNavigateToStore={() => setCurrentScreen('sticker_store')}
                    onNavigateToDesigner={() => setCurrentScreen('sticker_designer')}
                    onOpenMagicalBook={() => setCurrentScreen('magical_sticker_book')}
                  />
                )}

                {currentScreen === 'sticker_store' && (
                  <StickerStoreScreen
                    onBack={() => setCurrentScreen('home')}
                    progress={progress}
                    onUpdateProgress={(p) => setProgress(p)}
                    onNavigateToAlbum={() => setCurrentScreen('sticker_album')}
                    onNavigateToDesigner={() => setCurrentScreen('sticker_designer')}
                  />
                )}

                {currentScreen === 'sticker_designer' && (
                  <StickerDesignerScreen
                    onBack={() => setCurrentScreen('sticker_album')}
                    onStarEarned={handleStarEarned}
                    onOpenAlbum={() => setCurrentScreen('sticker_album')}
                    onOpenColoring={() => setCurrentScreen('coloring')}
                  />
                )}

                {currentScreen === 'balloon_counting' && (
                  <BalloonBubbleCountingScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'voice_animal_guess' && (
                  <VoiceAnimalGuessGame
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'barakhadi' && (
                  <BarakhadiScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'stories_poems' && (
                  <StoriesPoemsScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                    onOpenVoiceStudio={() => handleNavigateWithAd('voice_studio')}
                    onOpenStoryMaker={() => handleNavigateWithAd('kid_story_maker')}
                    language={settings.language}
                  />
                )}

                {currentScreen === 'voice_studio' && (
                  <VoiceRecordingStudioScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'magical_sticker_book' && (
                  <MagicalStickerBookScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                    onOpenStickerDesigner={() => setCurrentScreen('sticker_designer')}
                  />
                )}

                {currentScreen === 'kid_story_maker' && (
                  <KidStoryMakerScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'animal_sound_quiz' && (
                  <AnimalSoundQuizScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                    ageGroup={settings.ageGroup}
                  />
                )}

                {currentScreen === 'daily_missions' && (
                  <DailyMissionsScreen
                    onBack={() => setCurrentScreen('home')}
                    onNavigate={handleNavigateWithAd}
                    progress={progress}
                    onUpdateProgress={(p) => setProgress(p)}
                  />
                )}

                {currentScreen === 'soundboard' && (
                  <SoundboardScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'quiz_mode' && (
                  <QuizModeScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'word_builder' && (
                  <WordBuilderScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'pattern_train' && (
                  <PatternTrainScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'clock_game' && (
                  <ClockGameScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'science_lab' && (
                  <ScienceLabScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'party_decor' && (
                  <PartyDecorScreen
                    onBack={() => handleNavigateWithAd('home')}
                    onStarEarned={handleStarEarned}
                  />
                )}

                {currentScreen === 'parent_dashboard' && (
                  <ParentDashboardScreen
                    onBack={() => setCurrentScreen('home')}
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    progress={progress}
                    onUpdateProgress={(next) => setProgress(next)}
                    onResetProgress={handleResetProgress}
                    onNavigateToColoring={() => setCurrentScreen('coloring')}
                  />
                )}
              </Suspense>
            </ErrorBoundary>
          </motion.div>
        </AndroidFrame>
      </FirebaseProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
