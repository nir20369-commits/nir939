/**
 * Single Source of Truth for Progress Tracking
 * Persistent DataStore architecture for individual activity completions with unique stable IDs.
 */

export interface ActivityRecord {
  id: string; // Stable unique ID (e.g. 'abc_A', 'num_1', 'color_page_101', 'jigsaw_lion_4')
  category:
    | 'abc'
    | 'numbers'
    | 'coloring'
    | 'shapes'
    | 'jigsaw'
    | 'matching'
    | 'memory'
    | 'minigames'
    | 'music'
    | 'explorer';
  completed: boolean;
  completedAt: string; // ISO timestamp
  title: string;
  metadata?: Record<string, any>;
}

export interface ProgressSummaryItem {
  category: string;
  label: string;
  icon: string;
  completed: number;
  total: number;
  remaining: number;
  percentage: number;
}

export interface ProgressSummary {
  overallPercentage: number;
  totalCompleted: number;
  totalEligible: number;
  lastActivity?: {
    id: string;
    category: string;
    title: string;
    timestamp: string;
  };
  items: {
    abc: ProgressSummaryItem;
    numbers: ProgressSummaryItem;
    coloring: ProgressSummaryItem;
    jigsaw: ProgressSummaryItem;
    shapes: ProgressSummaryItem;
    matching: ProgressSummaryItem;
    memory: ProgressSummaryItem;
    minigames: ProgressSummaryItem;
    music: ProgressSummaryItem;
    explorer: ProgressSummaryItem;
  };
}

const STORAGE_KEY = 'kids_progress_database_v3';

// Total counts as defined by requirements
export const TOTAL_COUNTS = {
  abc: 26,       // 26 letters A-Z
  numbers: 100,  // Numbers 1 to 100
  coloring: 265, // Exactly 265 catalog coloring pages
  jigsaw: 16,    // 16 unique puzzle scenes
  shapes: 10,    // 10 shapes & color combinations
  matching: 8,   // 8 animal & object matching boards
  memory: 6,     // 6 memory card sets
  minigames: 5,  // 5 mini game challenges
  music: 4,      // 4 play-along piano songs
  explorer: 6,   // 6 space & dino discoveries
};

interface StoredDatabase {
  records: Record<string, ActivityRecord>;
  lastActivity?: {
    id: string;
    category: string;
    title: string;
    timestamp: string;
  };
}

// Initial defaults & migration from old keys if any
function loadDatabase(): StoredDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.records === 'object') {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to load progress database:', err);
  }

  // Fallback: seed initial state with non-zero defaults if previous user progress exists
  const initialRecords: Record<string, ActivityRecord> = {};

  try {
    const oldProg = localStorage.getItem('kids_game_progress_v2');
    if (oldProg) {
      const p = JSON.parse(oldProg);
      if (Array.isArray(p.abcLettersMastered)) {
        p.abcLettersMastered.forEach((letter: string) => {
          initialRecords[`abc_${letter}`] = {
            id: `abc_${letter}`,
            category: 'abc',
            completed: true,
            completedAt: new Date().toISOString(),
            title: `Letter ${letter}`,
          };
        });
      }
      if (typeof p.highestNumberCounted === 'number' && p.highestNumberCounted > 0) {
        for (let i = 1; i <= Math.min(100, p.highestNumberCounted); i++) {
          initialRecords[`num_${i}`] = {
            id: `num_${i}`,
            category: 'numbers',
            completed: true,
            completedAt: new Date().toISOString(),
            title: `Number ${i}`,
          };
        }
      }
    }
  } catch {}

  const defaultDb: StoredDatabase = {
    records: initialRecords,
    lastActivity: {
      id: 'num_1',
      category: 'numbers',
      title: 'Number 1 - One',
      timestamp: new Date().toISOString(),
    },
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultDb));
  } catch {}

  return defaultDb;
}

let dbInstance: StoredDatabase = loadDatabase();
const subscribers: Set<() => void> = new Set();

function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dbInstance));
  } catch (err) {
    console.error('Failed to persist progress database:', err);
  }
  subscribers.forEach((cb) => {
    try {
      cb();
    } catch (e) {
      console.error(e);
    }
  });
}

/**
 * Subscribe to real-time progress database updates
 */
export function subscribeProgressDatabase(callback: () => void): () => void {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

/**
 * Check if a specific activity is completed
 */
export function isActivityCompleted(id: string): boolean {
  return !!dbInstance.records[id]?.completed;
}

/**
 * Get all completed activity IDs for a category
 */
export function getCompletedIdsForCategory(category: ActivityRecord['category']): string[] {
  return Object.values(dbInstance.records)
    .filter((r) => r.category === category && r.completed)
    .map((r) => r.id);
}

export type MasteryStarRating = 0 | 1 | 2 | 3;

/**
 * Get the best 1–3 star mastery rating saved for a given activity ID.
 */
export function getActivityMasteryStars(id: string): MasteryStarRating {
  const rec = dbInstance.records[id];
  if (!rec) return 0;
  const raw = Number(rec.metadata?.masteryStars ?? (rec.completed ? 1 : 0));
  if (raw >= 3) return 3;
  if (raw >= 2) return 2;
  if (raw >= 1) return 1;
  return 0;
}

/**
 * Aggregate 3-star mastery progress for a game category (e.g. jigsaw, matching, memory).
 */
export function getCategoryMasteryStats(
  category: ActivityRecord['category'],
  totalLevels?: number
): {
  earnedStars: number;
  maxStars: number;
  masteredCount: number;
  threeStarCount: number;
} {
  const records = Object.values(dbInstance.records).filter(
    (r) => r.category === category && r.completed
  );
  let earnedStars = 0;
  let threeStarCount = 0;
  records.forEach((r) => {
    const s = Math.min(3, Math.max(1, Number(r.metadata?.masteryStars ?? 1)));
    earnedStars += s;
    if (s === 3) threeStarCount += 1;
  });
  const denom = Math.max(totalLevels ?? records.length, records.length);
  return {
    earnedStars,
    maxStars: denom * 3,
    masteredCount: records.length,
    threeStarCount,
  };
}

/**
 * Mark an activity as completed.
 * IDEMPOTENT: Counts completion once, while safely upgrading metadata (like masteryStars) on replay.
 */
export function markActivityCompleted(
  id: string,
  category: ActivityRecord['category'],
  title: string,
  metadata?: Record<string, any>
): { isNewCompletion: boolean; record: ActivityRecord } {
  const existing = dbInstance.records[id];
  if (existing && existing.completed) {
    const prevStars = Number(existing.metadata?.masteryStars ?? 0);
    const nextStars = Number(metadata?.masteryStars ?? 0);
    const mergedMetadata =
      metadata || existing.metadata
        ? {
            ...(existing.metadata || {}),
            ...(metadata || {}),
            ...(prevStars || nextStars
              ? { masteryStars: Math.min(3, Math.max(prevStars, nextStars)) }
              : {}),
          }
        : undefined;

    existing.metadata = mergedMetadata;
    dbInstance.lastActivity = {
      id,
      category,
      title,
      timestamp: new Date().toISOString(),
    };
    persist();
    return { isNewCompletion: false, record: existing };
  }

  const newRecord: ActivityRecord = {
    id,
    category,
    completed: true,
    completedAt: new Date().toISOString(),
    title,
    metadata,
  };

  dbInstance.records[id] = newRecord;
  dbInstance.lastActivity = {
    id,
    category,
    title,
    timestamp: newRecord.completedAt,
  };

  persist();
  return { isNewCompletion: true, record: newRecord };
}

/**
 * Record a 1–3 star mastery rating for a level or lesson, preserving the player's highest score.
 */
export function recordActivityMastery(
  id: string,
  category: ActivityRecord['category'],
  title: string,
  stars: 1 | 2 | 3,
  metadata?: Record<string, any>
): { stars: 1 | 2 | 3; bestStars: 1 | 2 | 3; isBestUpgrade: boolean; isNewCompletion: boolean } {
  const prevBest = getActivityMasteryStars(id);
  const { isNewCompletion } = markActivityCompleted(id, category, title, {
    ...(metadata || {}),
    masteryStars: stars,
  });
  const bestStars = Math.max(prevBest, stars) as 1 | 2 | 3;
  return {
    stars,
    bestStars,
    isBestUpgrade: stars > prevBest,
    isNewCompletion,
  };
}

/**
 * Calculate the comprehensive progress summary with integer-safe percentages
 */
export function getProgressSummary(): ProgressSummary {
  const getCatStats = (
    cat: ActivityRecord['category'],
    label: string,
    icon: string,
    total: number
  ): ProgressSummaryItem => {
    const completed = Object.values(dbInstance.records).filter(
      (r) => r.category === cat && r.completed
    ).length;
    const remaining = Math.max(0, total - completed);
    const percentage = total > 0 ? Math.min(100, Math.floor((completed / total) * 100)) : 0;

    return {
      category: cat,
      label,
      icon,
      completed,
      total,
      remaining,
      percentage,
    };
  };

  const abc = getCatStats('abc', 'A-Z Learning', '🍎', TOTAL_COUNTS.abc);
  const numbers = getCatStats('numbers', 'Numbers 1-100', '🔢', TOTAL_COUNTS.numbers);
  const coloring = getCatStats('coloring', 'Coloring Book', '🎨', TOTAL_COUNTS.coloring);
  const jigsaw = getCatStats('jigsaw', 'Jigsaw Puzzles', '🧩', TOTAL_COUNTS.jigsaw);
  const shapes = getCatStats('shapes', 'Shapes & Colors', '🔺', TOTAL_COUNTS.shapes);
  const matching = getCatStats('matching', 'Matching Games', '🐮', TOTAL_COUNTS.matching);
  const memory = getCatStats('memory', 'Memory Cards', '🎴', TOTAL_COUNTS.memory);
  const minigames = getCatStats('minigames', 'Mini Games', '🎮', TOTAL_COUNTS.minigames);
  const music = getCatStats('music', 'Animal Piano Band', '🎹', TOTAL_COUNTS.music);
  const explorer = getCatStats('explorer', 'Space & Dino Explorer', '🚀', TOTAL_COUNTS.explorer);

  const totalEligible =
    abc.total +
    numbers.total +
    coloring.total +
    jigsaw.total +
    shapes.total +
    matching.total +
    memory.total +
    minigames.total +
    music.total +
    explorer.total;

  const totalCompleted =
    abc.completed +
    numbers.completed +
    coloring.completed +
    jigsaw.completed +
    shapes.completed +
    matching.completed +
    memory.completed +
    minigames.completed +
    music.completed +
    explorer.completed;

  const overallPercentage =
    totalEligible > 0 ? Math.min(100, Math.floor((totalCompleted / totalEligible) * 100)) : 0;

  return {
    overallPercentage,
    totalCompleted,
    totalEligible,
    lastActivity: dbInstance.lastActivity,
    items: {
      abc,
      numbers,
      coloring,
      jigsaw,
      shapes,
      matching,
      memory,
      minigames,
      music,
      explorer,
    },
  };
}

/**
 * Reset progress safely without touching artworks or settings
 */
export function resetProgressDatabase(): void {
  dbInstance = {
    records: {},
    lastActivity: undefined,
  };
  persist();
}
