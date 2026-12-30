import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AppSettings,
  LanguageCode,
  AgeGroup,
  SavedArtwork,
  SavedCake,
  UserProgress,
} from '../types';

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const ALLOWED_LANGUAGES: LanguageCode[] = [
  'en', 'hi', 'gu', 'bn', 'mr', 'ta', 'te', 'kn', 'ml', 'pa', 'ur', 'es', 'fr', 'de', 'zh', 'ja', 'pt',
];
const ALLOWED_AGES: AgeGroup[] = ['toddler', 'preschool', 'grade'];
const ALLOWED_CAKE_SHAPES = ['round', 'square', 'heart', 'star'] as const;
const ALLOWED_CAKE_FLAVORS = [
  'vanilla', 'chocolate', 'strawberry', 'mint', 'blueberry', 'red_velvet', 'rainbow', 'lemon',
] as const;

export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  if (cleaned.length > 0 && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now()}`;
}

function clampNumber(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampFloat(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export async function ensureUserProfile(user: User): Promise<void> {
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    const displayName = (user.displayName || 'Parent Educator').slice(0, 100);
    const email = (user.email || '').slice(0, 254);
    const photoURL = (user.photoURL || '').slice(0, 1024);

    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        displayName,
        email,
        ...(photoURL ? { photoURL } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          displayName,
          ...(photoURL ? { photoURL } : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncProgressToCloud(uid: string, progress: UserProgress): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const path = `users/${safeUid}/progress/state`;
  const ref = doc(db, 'users', safeUid, 'progress', 'state');

  try {
    const existing = await getDoc(ref);
    const createdAt =
      existing.exists() && existing.data()?.createdAt instanceof Timestamp
        ? existing.data().createdAt
        : serverTimestamp();

    const payload = {
      userId: safeUid,
      totalStars: clampNumber(progress.totalStars || 0, 0, 1000000),
      dailyStreak: clampNumber(progress.dailyStreak || 1, 0, 3650),
      lastActiveDate: (progress.lastActiveDate || new Date().toISOString().split('T')[0]).slice(0, 20),
      coloringSavedCount: clampNumber(progress.coloringSavedCount || 0, 0, 10000),
      abcLettersMastered: (progress.abcLettersMastered || []).map(String).slice(0, 26),
      highestNumberCounted: clampNumber(progress.highestNumberCounted || 0, 0, 100),
      shapesMastered: (progress.shapesMastered || []).map(String).slice(0, 30),
      colorsLearned: (progress.colorsLearned || []).map(String).slice(0, 30),
      puzzlesCompleted: clampNumber(progress.puzzlesCompleted || 0, 0, 10000),
      matchingCompleted: clampNumber(progress.matchingCompleted || 0, 0, 10000),
      memoryWins: clampNumber(progress.memoryWins || 0, 0, 10000),
      balloonsPopped: clampNumber(progress.balloonsPopped || 0, 0, 100000),
      minutesPlayedToday: clampNumber(progress.minutesPlayedToday || 0, 0, 1440),
      unlockedStickers: (progress.unlockedStickers || []).map(String).slice(0, 200),
      dailyMissions: (progress.dailyMissions || []).slice(0, 5),
      dailyHistory: (progress.dailyHistory || []).slice(-30),
      earnedBadges: (progress.earnedBadges || []).slice(0, 50),
      createdAt,
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncSettingsToCloud(uid: string, settings: AppSettings): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const path = `users/${safeUid}/settings/preferences`;
  const ref = doc(db, 'users', safeUid, 'settings', 'preferences');

  try {
    const existing = await getDoc(ref);
    const createdAt =
      existing.exists() && existing.data()?.createdAt instanceof Timestamp
        ? existing.data().createdAt
        : serverTimestamp();

    const language: LanguageCode = ALLOWED_LANGUAGES.includes(settings.language)
      ? settings.language
      : 'en';
    const ageGroup: AgeGroup = ALLOWED_AGES.includes(settings.ageGroup)
      ? settings.ageGroup
      : 'preschool';

    const payload = {
      userId: safeUid,
      language,
      ageGroup,
      screenTimeLimitMinutes: clampNumber(settings.screenTimeLimitMinutes || 0, 0, 240),
      isMuted: Boolean(settings.isMuted),
      speechEnabled: Boolean(settings.speechEnabled),
      sfxVolume: clampFloat(settings.sfxVolume ?? 0.8, 0, 1),
      musicVolume: clampFloat(settings.musicVolume ?? 0.3, 0, 1),
      speechVolume: clampFloat(settings.speechVolume ?? 0.9, 0, 1),
      streakAnimationEnabled: settings.streakAnimationEnabled !== false,
      showDailyStreak: settings.showDailyStreak !== false,
      parentPinEnabled: Boolean(settings.parentPinEnabled),
      parentPin: (settings.parentPin || '').replace(/\D/g, '').slice(0, 8),
      createdAt,
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncArtworkToCloud(uid: string, art: SavedArtwork): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const safeArtId = sanitizeFirestoreId(art.id, 'art');
  const path = `users/${safeUid}/artworks/${safeArtId}`;
  const ref = doc(db, 'users', safeUid, 'artworks', safeArtId);

  try {
    const existing = await getDoc(ref);
    const createdAt =
      existing.exists() && existing.data()?.createdAt instanceof Timestamp
        ? existing.data().createdAt
        : serverTimestamp();

    // Enforce Firestore 750KB string boundary synchronized with firebase-blueprint.json
    const safeDataUrl =
      art.dataUrl && art.dataUrl.length <= 750000
        ? art.dataUrl
        : (art.dataUrl || '').slice(0, 750000);

    const payload = {
      id: safeArtId,
      userId: safeUid,
      title: (art.title || 'My Coloring Art').slice(0, 120),
      timestamp: Number.isFinite(art.timestamp) && art.timestamp > 0 ? art.timestamp : Date.now(),
      dataUrl: safeDataUrl,
      ...(art.templateId ? { templateId: String(art.templateId).slice(0, 128) } : {}),
      createdAt,
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteArtworkFromCloud(uid: string, artId: string): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const safeArtId = sanitizeFirestoreId(artId, 'art');
  const path = `users/${safeUid}/artworks/${safeArtId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'artworks', safeArtId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncCakeToCloud(uid: string, cake: SavedCake): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const safeCakeId = sanitizeFirestoreId(cake.id, 'cake');
  const path = `users/${safeUid}/cakes/${safeCakeId}`;
  const ref = doc(db, 'users', safeUid, 'cakes', safeCakeId);

  try {
    const existing = await getDoc(ref);
    const createdAt =
      existing.exists() && existing.data()?.createdAt instanceof Timestamp
        ? existing.data().createdAt
        : serverTimestamp();

    const safeShape = (ALLOWED_CAKE_SHAPES as readonly string[]).includes(cake.shape)
      ? cake.shape
      : 'round';
    const safeFlavor = (ALLOWED_CAKE_FLAVORS as readonly string[]).includes(cake.flavor)
      ? cake.flavor
      : 'vanilla';

    const payload = {
      id: safeCakeId,
      userId: safeUid,
      name: (cake.name || 'My Birthday Cake').slice(0, 120),
      tiers: clampNumber(cake.tiers || 2, 1, 3),
      shape: safeShape,
      flavor: safeFlavor,
      frostingColor: (cake.frostingColor || '#FFFFFF').slice(0, 32),
      cakeStand: (cake.cakeStand || 'gold').slice(0, 32),
      background: (cake.background || 'party').slice(0, 64),
      message: (cake.message || '').slice(0, 80),
      decorations: (cake.decorations || []).slice(0, 60),
      createdAt,
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllCloudArtworks(uid: string): Promise<SavedArtwork[]> {
  const safeUid = sanitizeFirestoreId(uid);
  const path = `users/${safeUid}/artworks`;
  try {
    const q = query(
      collection(db, 'users', safeUid, 'artworks'),
      where('userId', '==', safeUid),
      limit(36)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          title: String(data.title || 'My Art'),
          timestamp: Number(data.timestamp || Date.now()),
          dataUrl: String(data.dataUrl || ''),
          templateId: data.templateId ? String(data.templateId) : undefined,
        };
      })
      .filter((a) => Boolean(a.dataUrl.trim()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
