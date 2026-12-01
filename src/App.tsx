/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ScreenType, AppSettings, UserProgress, SavedArtwork, CanvasSticker } from './types';
import {
  getStoredProgress,
  saveStoredProgress,
  addPlayerStars,
  getStoredSettings,
  saveStoredSettings,
} from './services/storage';
import { sounds } from './services/soundEffects';
import { translations } from './services/localization';

import { AndroidFrame } from './components/AndroidFrame';
import { AppHeader } from './components/AppHeader';
import { ParentalGateModal } from './components/ParentalGateModal';
import { ConfettiExplosion } from './components/ConfettiExplosion';
import { StarRewardOverlay, triggerStarFlight } from './components/StarRewardOverlay';
import { AdMobInterstitialModal } from './components/AdMobInterstitialModal';
import { adMobService } from './services/adMobService';

import { SplashScreen } from './screens/SplashScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ColoringBookScreen } from './screens/ColoringBookScreen';
import { ABCLearningScreen } from './screens/ABCLearningScreen';
import { NumbersScreen } from './screens/NumbersScreen';
import { ShapesColorsScreen } from './screens/ShapesColorsScreen';
import { JigsawPuzzleScreen } from './screens/JigsawPuzzleScreen';
import { MatchingGameScreen } from './screens/MatchingGameScreen';
import { MemoryGameScreen } from './screens/MemoryGameScreen';
import { MiniGamesScreen } from './screens/MiniGamesScreen';
import { MyArtworkScreen } from './screens/MyArtworkScreen';
import { RewardsScreen } from './screens/RewardsScreen';
import { ParentDashboardScreen } from './screens/ParentDashboardScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { CakeStudioScreen } from './screens/CakeStudioScreen';
import { CreativeHubScreen } from './screens/CreativeHubScreen';
import { DailyRewardsScreen } from './screens/DailyRewardsScreen';
import { StickerAlbumScreen } from './screens/StickerAlbumScreen';
import { StickerStoreScreen } from './screens/StickerStoreScreen';
import { DailyMissionsScreen } from './screens/DailyMissionsScreen';
import { FirebaseProvider } from './contexts/FirebaseContext';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('splash');
  const [progress, setProgress] = useState<UserProgress>(() => getStoredProgress());
  const [settings, setSettings] = useState<AppSettings>(() => getStoredSettings());
  const [isParentGateOpen, setIsParentGateOpen] = useState(false);
  const [screenTimeAlert, setScreenTimeAlert] = useState(false);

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

  // Sync background music state
  useEffect(() => {
    if (!settings.isMuted) {
      sounds.startBackgroundMusic(settings.musicVolume);
    } else {
      sounds.stopBackgroundMusic();
    }
    return () => {
      sounds.stopBackgroundMusic();
    };
  }, [settings.isMuted, settings.musicVolume]);

  // Screen time counter ticker (every minute)
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        const nextMin = prev.minutesPlayedToday + 1;
        const updated = { ...prev, minutesPlayedToday: nextMin };
        saveStoredProgress(updated);

        // Check if screen time limit is hit
        if (
          settings.screenTimeLimitMinutes > 0 &&
          nextMin >= settings.screenTimeLimitMinutes
        ) {
          setScreenTimeAlert(true);
        }

        return updated;
      });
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
      case 'cake_studio':
        return 'Cake Studio 🎂';
      case 'creative_hub':
        return 'Creative Hub ✨';
      case 'daily_missions':
        return 'Daily Missions 🎯';
      case 'parent_dashboard':
        return t.parents;
      default:
        return '';
    }
  };

  const handleNavigateWithAd = (targetScreen: ScreenType) => {
    if (targetScreen !== 'coloring') setReEditArtData(undefined);
    adMobService.triggerInterstitialIfReady(() => {
      setCurrentScreen(targetScreen);
    });
  };

  return (
    <FirebaseProvider
      onCloudProgress={(cloudProgress) => setProgress(cloudProgress)}
      onCloudSettings={(cloudSettings) => setSettings(cloudSettings)}
    >
      <AndroidFrame
        isFrameActive={settings.deviceFrameMode}
        onToggleFrame={handleToggleFrame}
        isMuted={settings.isMuted}
        onToggleMute={handleToggleMute}
      >
        <ConfettiExplosion />
        <StarRewardOverlay />
        <AdMobInterstitialModal />

        {/* Top Header (shown on all screens except splash) */}
        {currentScreen !== 'splash' && (
          <AppHeader
            currentScreen={currentScreen}
            onNavigate={handleNavigateWithAd}
            stars={progress.totalStars}
            dailyStreak={progress.dailyStreak || 1}
            isMuted={settings.isMuted}
            onToggleMute={handleToggleMute}
            onOpenParentGate={() => setIsParentGateOpen(true)}
            screenTitle={getScreenTitle()}
          />
        )}

        {/* Screen Time Rest Reminder Modal */}
        {screenTimeAlert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full border-4 border-amber-300 shadow-2xl text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 mx-auto flex items-center justify-center text-3xl">
                🎈
              </div>
              <h3 className="text-xl font-black text-slate-800">Time for a Healthy Break!</h3>
              <p className="text-xs text-slate-500">
                You played for {settings.screenTimeLimitMinutes} minutes today! Let's rest your eyes, stretch your arms, and drink some water!
              </p>
              <button
                onClick={() => {
                  sounds.playPop();
                  setScreenTimeAlert(false);
                }}
                className="cartoon-btn-3d w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm border-b-2 border-emerald-700 cursor-pointer"
              >
                Okay, Great Job!
              </button>
            </div>
          </div>
        )}

        {/* Parental Gate Modal */}
        <ParentalGateModal
          isOpen={isParentGateOpen}
          onClose={() => setIsParentGateOpen(false)}
          onSuccess={() => {
            setIsParentGateOpen(false);
            setCurrentScreen('parent_dashboard');
          }}
          pinEnabled={Boolean(settings.parentPinEnabled)}
          configuredPin={settings.parentPin || '1234'}
        />

      {/* Main Screen Router */}
      {currentScreen === 'splash' && (
        <SplashScreen onStart={() => setCurrentScreen('home')} />
      )}

      {currentScreen === 'home' && (
        <HomeScreen
          onNavigate={handleNavigateWithAd}
          progress={progress}
          onOpenParentGate={() => setIsParentGateOpen(true)}
          language={settings.language}
          showDailyStreak={settings.showDailyStreak ?? true}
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

      {currentScreen === 'cake_studio' && (
        <CakeStudioScreen
          onBack={() => handleNavigateWithAd('home')}
          onStarEarned={handleStarEarned}
        />
      )}

      {currentScreen === 'creative_hub' && (
        <CreativeHubScreen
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

      {currentScreen === 'rewards' && (
        <RewardsScreen
          onBack={() => setCurrentScreen('home')}
          progress={progress}
          onUpdateProgress={(p) => setProgress(p)}
          onReEditArtwork={handleReEditArtwork}
        />
      )}

      {currentScreen === 'daily_rewards' && (
        <DailyRewardsScreen
          onBack={() => setCurrentScreen('home')}
          progress={progress}
          onUpdateProgress={(p) => setProgress(p)}
          onNavigateToStore={() => setCurrentScreen('sticker_store')}
        />
      )}

      {currentScreen === 'sticker_album' && (
        <StickerAlbumScreen
          onBack={() => setCurrentScreen('home')}
          progress={progress}
          onNavigateToStore={() => setCurrentScreen('sticker_store')}
        />
      )}

      {currentScreen === 'sticker_store' && (
        <StickerStoreScreen
          onBack={() => setCurrentScreen('home')}
          progress={progress}
          onUpdateProgress={(p) => setProgress(p)}
          onNavigateToAlbum={() => setCurrentScreen('sticker_album')}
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

      {currentScreen === 'parent_dashboard' && (
        <ParentDashboardScreen
          onBack={() => setCurrentScreen('home')}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          progress={progress}
          onResetProgress={handleResetProgress}
          onNavigateToColoring={() => setCurrentScreen('coloring')}
        />
      )}
      </AndroidFrame>
    </FirebaseProvider>
  );
}
