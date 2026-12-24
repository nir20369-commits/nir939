import { AgeGroup, AppSettings, ChildProfile, UserProgress } from '../types';
import {
  getLocalDateKey,
  getStoredProgress,
  getStoredSettings,
  saveStoredProgress,
  saveStoredSettings,
  generateDailyMissionsForDate,
  DEFAULT_ACHIEVEMENTS,
} from './storage';

const PROFILES_STORAGE_KEY = 'kids_child_profiles_v1';
export const MAX_CHILD_PROFILES = 4;

export function createFreshChildProgress(): UserProgress {
  const today = getLocalDateKey();
  return {
    totalStars: 20,
    dailyStreak: 1,
    lastActiveDate: today,
    dailyMissions: generateDailyMissionsForDate(today),
    dailyMissionsDate: today,
    dailyHistory: [{ date: today, missionsCompletedCount: 0, starsEarned: 0 }],
    screenVisits: { home: 1 },
    coloringSavedCount: 0,
    abcLettersMastered: [],
    abcVisitedLetters: [],
    abcLearnedLetters: [],
    abcColoringStarted: [],
    abcColoringCompleted: [],
    highestNumberCounted: 0,
    shapesMastered: [],
    colorsLearned: [],
    puzzlesCompleted: 0,
    matchingCompleted: 0,
    memoryWins: 0,
    balloonsPopped: 0,
    miniGamesPlayedCount: 0,
    minutesPlayedToday: 0,
    lastPlayedDate: today,
    unlockedStickers: ['star_gold', 'balloon_red', 'happy_sun'],
    favoriteCardIds: ['abc', 'numbers'],
    petBuddy: {
      petId: 'lion',
      hunger: 80,
      happiness: 85,
      energy: 90,
      hatId: null,
      outfitId: 'bowtie_red',
      glassesId: null,
      unlockedItems: ['bowtie_red', 'party_cap'],
      treatsFedCount: 0,
    },
    dailyCheckIn: {
      lastClaimDate: '',
      streakDays: 0,
      claimedToday: false,
      history: [],
    },
    earnedBadges: [
      {
        id: 'first_steps',
        title: 'First Steps',
        description: 'Welcome to Kids Learning Studio!',
        icon: '🌟',
        unlockedAt: new Date().toISOString(),
      },
    ],
    achievements: DEFAULT_ACHIEVEMENTS.map((a) => ({ ...a, currentProgress: 0, isUnlocked: false })),
  };
}

function dispatchProfilesUpdated(profiles: ChildProfile[]) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-profiles-updated', { detail: profiles }));
  }
}

export function getChildProfiles(): ChildProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, MAX_CHILD_PROFILES);
      }
    }
  } catch {
    // fallback to migrating existing single profile
  }

  const settings = getStoredSettings();
  const progress = getStoredProgress();
  const initial: ChildProfile = {
    id: settings.activeProfileId || 'profile_1',
    name: settings.childName?.trim() || 'Little Star',
    avatarId: settings.childAvatarId || 'leo',
    ageGroup: settings.ageGroup || 'preschool',
    createdAt: Date.now(),
    progress,
  };
  saveChildProfiles([initial]);
  return [initial];
}

export function saveChildProfiles(profiles: ChildProfile[]): void {
  try {
    const capped = profiles.slice(0, MAX_CHILD_PROFILES);
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(capped));
    dispatchProfilesUpdated(capped);
  } catch {
    // storage full fallback
  }
}

/**
 * Snapshot the currently active child's latest progress into their profile record.
 */
export function syncActiveProfileSnapshot(
  currentProgress?: UserProgress,
  currentSettings?: AppSettings
): ChildProfile[] {
  const settings = currentSettings || getStoredSettings();
  const progress = currentProgress || getStoredProgress();
  const activeId = settings.activeProfileId || 'profile_1';
  const profiles = getChildProfiles();
  const idx = profiles.findIndex((p) => p.id === activeId);

  if (idx >= 0) {
    profiles[idx] = {
      ...profiles[idx],
      name: settings.childName?.trim() || profiles[idx].name,
      avatarId: settings.childAvatarId || profiles[idx].avatarId,
      ageGroup: settings.ageGroup || profiles[idx].ageGroup,
      progress,
    };
  } else if (profiles.length < MAX_CHILD_PROFILES) {
    profiles.push({
      id: activeId,
      name: settings.childName?.trim() || 'Little Star',
      avatarId: settings.childAvatarId || 'leo',
      ageGroup: settings.ageGroup || 'preschool',
      createdAt: Date.now(),
      progress,
    });
  }

  saveChildProfiles(profiles);
  return profiles;
}

export function switchChildProfile(
  targetId: string,
  currentProgress: UserProgress,
  currentSettings: AppSettings
): { profile: ChildProfile; profiles: ChildProfile[]; settings: AppSettings; progress: UserProgress } | null {
  const profiles = syncActiveProfileSnapshot(currentProgress, currentSettings);
  const target = profiles.find((p) => p.id === targetId);
  if (!target) return null;

  const nextSettings: AppSettings = {
    ...currentSettings,
    activeProfileId: target.id,
    childName: target.name,
    childAvatarId: target.avatarId,
    ageGroup: target.ageGroup,
    speechRate: target.ageGroup === 'toddler' ? 0.88 : 0.96,
  };

  saveStoredProgress(target.progress);
  saveStoredSettings(nextSettings);

  return {
    profile: target,
    profiles,
    settings: nextSettings,
    progress: target.progress,
  };
}

export function createChildProfile(
  name: string,
  avatarId: string,
  ageGroup: AgeGroup,
  currentProgress: UserProgress,
  currentSettings: AppSettings
): { profile: ChildProfile; profiles: ChildProfile[]; settings: AppSettings; progress: UserProgress } | null {
  const profiles = syncActiveProfileSnapshot(currentProgress, currentSettings);
  if (profiles.length >= MAX_CHILD_PROFILES) return null;

  const newProfile: ChildProfile = {
    id: `profile_${Date.now()}`,
    name: name.trim().slice(0, 18) || `Kid ${profiles.length + 1}`,
    avatarId,
    ageGroup,
    createdAt: Date.now(),
    progress: createFreshChildProgress(),
  };

  const updatedProfiles = [...profiles, newProfile];
  saveChildProfiles(updatedProfiles);

  const nextSettings: AppSettings = {
    ...currentSettings,
    activeProfileId: newProfile.id,
    childName: newProfile.name,
    childAvatarId: newProfile.avatarId,
    ageGroup: newProfile.ageGroup,
    speechRate: newProfile.ageGroup === 'toddler' ? 0.88 : 0.96,
  };

  saveStoredProgress(newProfile.progress);
  saveStoredSettings(nextSettings);

  return {
    profile: newProfile,
    profiles: updatedProfiles,
    settings: nextSettings,
    progress: newProfile.progress,
  };
}

export function updateChildProfileDetails(
  profileId: string,
  patch: { name: string; avatarId: string; ageGroup: AgeGroup },
  currentSettings: AppSettings
): { profiles: ChildProfile[]; settings: AppSettings } {
  const profiles = getChildProfiles();
  const nextProfiles = profiles.map((p) =>
    p.id === profileId
      ? {
          ...p,
          name: patch.name.trim().slice(0, 18) || p.name,
          avatarId: patch.avatarId,
          ageGroup: patch.ageGroup,
        }
      : p
  );
  saveChildProfiles(nextProfiles);

  const isActive = (currentSettings.activeProfileId || profiles[0]?.id) === profileId;
  const nextSettings: AppSettings = isActive
    ? {
        ...currentSettings,
        activeProfileId: profileId,
        childName: patch.name.trim().slice(0, 18) || currentSettings.childName,
        childAvatarId: patch.avatarId,
        ageGroup: patch.ageGroup,
        speechRate: patch.ageGroup === 'toddler' ? 0.88 : 0.96,
      }
    : currentSettings;

  if (isActive) {
    saveStoredSettings(nextSettings);
  }

  return { profiles: nextProfiles, settings: nextSettings };
}

export function deleteChildProfile(
  profileId: string,
  currentSettings: AppSettings
): { profiles: ChildProfile[]; settings: AppSettings; progress: UserProgress } | null {
  const profiles = getChildProfiles();
  if (profiles.length <= 1) return null;

  const remaining = profiles.filter((p) => p.id !== profileId);
  if (remaining.length === profiles.length) return null;
  saveChildProfiles(remaining);

  if (currentSettings.activeProfileId === profileId) {
    const fallback = remaining[0];
    const nextSettings: AppSettings = {
      ...currentSettings,
      activeProfileId: fallback.id,
      childName: fallback.name,
      childAvatarId: fallback.avatarId,
      ageGroup: fallback.ageGroup,
    };
    saveStoredProgress(fallback.progress);
    saveStoredSettings(nextSettings);
    return { profiles: remaining, settings: nextSettings, progress: fallback.progress };
  }

  return { profiles: remaining, settings: currentSettings, progress: getStoredProgress() };
}

export function isWithinBedtimeWindow(
  startHour: number = 20,
  endHour: number = 7,
  date: Date = new Date()
): boolean {
  const hour = date.getHours();
  if (startHour === endHour) return false;
  if (startHour < endHour) {
    return hour >= startHour && hour < endHour;
  }
  // Overnight window, e.g., 20:00 (8 PM) to 07:00 (7 AM)
  return hour >= startHour || hour < endHour;
}

export function formatHourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${suffix}`;
}
