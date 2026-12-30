import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, onSnapshot, query, collection, where, limit } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  ensureUserProfile,
  sanitizeFirestoreId,
  syncProgressToCloud,
  syncSettingsToCloud,
  syncArtworkToCloud,
} from '../services/firebaseSync';
import {
  getStoredProgress,
  saveStoredProgress,
  getStoredSettings,
  saveStoredSettings,
  getSavedArtworks,
} from '../services/storage';
import { AppSettings, SavedArtwork, UserProgress } from '../types';

interface FirebaseContextValue {
  user: User | null;
  isAuthReady: boolean;
  isSyncing: boolean;
  lastSyncAt: number | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutParent: () => Promise<void>;
  syncNow: (progress?: UserProgress, settings?: AppSettings) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  isAuthReady: false,
  isSyncing: false,
  lastSyncAt: null,
  authError: null,
  signInWithGoogle: async () => {},
  signOutParent: async () => {},
  syncNow: async () => {},
});

export const useFirebase = () => useContext(FirebaseContext);

interface FirebaseProviderProps {
  children: React.ReactNode;
  onCloudProgress?: (progress: UserProgress) => void;
  onCloudSettings?: (settings: AppSettings) => void;
}

export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  onCloudProgress,
  onCloudSettings,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Keep latest callbacks in refs so Firestore listeners never tear down on child re-renders
  const onCloudProgressRef = useRef(onCloudProgress);
  const onCloudSettingsRef = useRef(onCloudSettings);
  onCloudProgressRef.current = onCloudProgress;
  onCloudSettingsRef.current = onCloudSettings;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      if (currentUser) {
        try {
          setIsSyncing(true);
          await ensureUserProfile(currentUser);
          setLastSyncAt(Date.now());
        } catch (err) {
          console.error('Failed ensuring user profile:', err);
        } finally {
          setIsSyncing(false);
        }
      }
    });
    return () => unsub();
  }, []);

  // Attach real-time Firestore listeners only once per authenticated user session
  useEffect(() => {
    const currentUid = user?.uid;
    if (!isAuthReady || !currentUid) return;
    const uid = sanitizeFirestoreId(currentUid);

    const safeReportSnapshotError = (error: unknown, op: OperationType, path: string) => {
      try {
        handleFirestoreError(error, op, path);
      } catch {
        // Error info already logged by handleFirestoreError; show friendly status without crashing UI
        setAuthError('Cloud sync paused — local progress is safely saved.');
      }
    };

    const progressPath = `users/${uid}/progress/state`;
    const progressUnsub = onSnapshot(
      doc(db, 'users', uid, 'progress', 'state'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const local = getStoredProgress();
          const merged: UserProgress = {
            ...local,
            totalStars: Math.max(local.totalStars, Number(data.totalStars ?? local.totalStars)),
            dailyStreak: Math.max(local.dailyStreak, Number(data.dailyStreak ?? local.dailyStreak)),
            coloringSavedCount: Math.max(
              local.coloringSavedCount,
              Number(data.coloringSavedCount ?? local.coloringSavedCount)
            ),
            highestNumberCounted: Math.max(
              local.highestNumberCounted,
              Number(data.highestNumberCounted ?? local.highestNumberCounted)
            ),
            puzzlesCompleted: Math.max(
              local.puzzlesCompleted,
              Number(data.puzzlesCompleted ?? local.puzzlesCompleted)
            ),
            matchingCompleted: Math.max(
              local.matchingCompleted,
              Number(data.matchingCompleted ?? local.matchingCompleted)
            ),
            memoryWins: Math.max(local.memoryWins, Number(data.memoryWins ?? local.memoryWins)),
            balloonsPopped: Math.max(
              local.balloonsPopped,
              Number(data.balloonsPopped ?? local.balloonsPopped)
            ),
            abcLettersMastered: Array.isArray(data.abcLettersMastered)
              ? Array.from(new Set([...local.abcLettersMastered, ...data.abcLettersMastered]))
              : local.abcLettersMastered,
            unlockedStickers: Array.isArray(data.unlockedStickers)
              ? Array.from(new Set([...local.unlockedStickers, ...data.unlockedStickers]))
              : local.unlockedStickers,
          };
          // skipCloudSync = true avoids infinite snapshot -> write -> snapshot feedback loop
          saveStoredProgress(merged, true);
          onCloudProgressRef.current?.(merged);
          setLastSyncAt(Date.now());
        }
      },
      (error) => safeReportSnapshotError(error, OperationType.GET, progressPath)
    );

    const settingsPath = `users/${uid}/settings/preferences`;
    const settingsUnsub = onSnapshot(
      doc(db, 'users', uid, 'settings', 'preferences'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const local = getStoredSettings();
          const merged: AppSettings = {
            ...local,
            language: data.language || local.language,
            ageGroup: data.ageGroup || local.ageGroup,
            screenTimeLimitMinutes:
              typeof data.screenTimeLimitMinutes === 'number'
                ? data.screenTimeLimitMinutes
                : local.screenTimeLimitMinutes,
            isMuted: typeof data.isMuted === 'boolean' ? data.isMuted : local.isMuted,
            sfxVolume: typeof data.sfxVolume === 'number' ? data.sfxVolume : local.sfxVolume,
            musicVolume: typeof data.musicVolume === 'number' ? data.musicVolume : local.musicVolume,
            speechVolume: typeof data.speechVolume === 'number' ? data.speechVolume : local.speechVolume,
            speechEnabled:
              typeof data.speechEnabled === 'boolean' ? data.speechEnabled : local.speechEnabled,
            streakAnimationEnabled:
              typeof data.streakAnimationEnabled === 'boolean'
                ? data.streakAnimationEnabled
                : local.streakAnimationEnabled,
            showDailyStreak:
              typeof data.showDailyStreak === 'boolean'
                ? data.showDailyStreak
                : local.showDailyStreak,
            parentPinEnabled:
              typeof data.parentPinEnabled === 'boolean'
                ? data.parentPinEnabled
                : local.parentPinEnabled,
            parentPin: typeof data.parentPin === 'string' ? data.parentPin : local.parentPin,
          };
          saveStoredSettings(merged, true);
          onCloudSettingsRef.current?.(merged);
          setLastSyncAt(Date.now());
        }
      },
      (error) => safeReportSnapshotError(error, OperationType.GET, settingsPath)
    );

    const artworksPath = `users/${uid}/artworks`;
    const artworksQuery = query(
      collection(db, 'users', uid, 'artworks'),
      where('userId', '==', uid),
      limit(36)
    );
    const artworksUnsub = onSnapshot(
      artworksQuery,
      (snap) => {
        if (!snap.empty) {
          const localArts = getSavedArtworks();
          const cloudArts: SavedArtwork[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: String(data.id || d.id),
                title: String(data.title || 'Artwork'),
                timestamp: Number(data.timestamp || Date.now()),
                dataUrl: String(data.dataUrl || ''),
                templateId: data.templateId ? String(data.templateId) : undefined,
              };
            })
            .filter((a) => Boolean(a.dataUrl.trim()));
          const mergedMap = new Map<string, SavedArtwork>();
          [...cloudArts, ...localArts].forEach((a) => {
            if (!mergedMap.has(a.id)) mergedMap.set(a.id, a);
          });
          const mergedList = Array.from(mergedMap.values())
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 36);
          try {
            localStorage.setItem('kids_game_artworks_v2', JSON.stringify(mergedList));
          } catch {
            // Storage quota fallback
          }
          setLastSyncAt(Date.now());
        }
      },
      (error) => safeReportSnapshotError(error, OperationType.LIST, artworksPath)
    );

    return () => {
      progressUnsub();
      settingsUnsub();
      artworksUnsub();
    };
  }, [isAuthReady, user?.uid]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setIsSyncing(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        await ensureUserProfile(cred.user);
        await syncProgressToCloud(cred.user.uid, getStoredProgress());
        await syncSettingsToCloud(cred.user.uid, getStoredSettings());
        const arts = getSavedArtworks().slice(0, 12);
        for (const art of arts) {
          await syncArtworkToCloud(cred.user.uid, art);
        }
        setLastSyncAt(Date.now());
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google sign-in failed.';
      setAuthError(msg);
      throw error;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const signOutParent = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const syncNow = useCallback(
    async (progress?: UserProgress, settings?: AppSettings) => {
      if (!user) return;
      setIsSyncing(true);
      try {
        await ensureUserProfile(user);
        await syncProgressToCloud(user.uid, progress || getStoredProgress());
        await syncSettingsToCloud(user.uid, settings || getStoredSettings());
        const arts = getSavedArtworks().slice(0, 12);
        for (const art of arts) {
          await syncArtworkToCloud(user.uid, art);
        }
        setLastSyncAt(Date.now());
      } finally {
        setIsSyncing(false);
      }
    },
    [user]
  );

  return (
    <FirebaseContext.Provider
      value={{
        user,
        isAuthReady,
        isSyncing,
        lastSyncAt,
        authError,
        signInWithGoogle,
        signOutParent,
        syncNow,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};
