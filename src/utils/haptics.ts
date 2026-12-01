/**
 * Haptic feedback utility for Android and mobile web devices.
 * Uses navigator.vibrate when available to deliver tactile sensations
 * for button taps, game completions, level rewards, and puzzle piece snaps.
 */

export const haptics = {
  /**
   * Subtle, crisp tactile click for standard button taps, color selection,
   * card taps, and letter ribbons.
   */
  tap: () => {
    try {
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(15);
      }
    } catch {
      // Haptics not supported or blocked by user agent
    }
  },

  /**
   * Cheerful rhythmic vibration for level completion, game victory,
   * puzzle assembly completion, or milestone unlocks.
   */
  celebration: () => {
    try {
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        // Rhythmic fanfare burst: buzz, pause, buzz, pause, triumphant long pulse
        navigator.vibrate([35, 40, 50, 50, 120]);
      }
    } catch {
      // Haptics fallback
    }
  },

  /**
   * Light double-tick vibration for sticker placement or magnet snap.
   */
  snap: () => {
    try {
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([20, 25, 20]);
      }
    } catch {
      // Haptics fallback
    }
  },

  /**
   * Gentle warning vibration when parent gate math fails or action is blocked.
   */
  warning: () => {
    try {
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([40, 60, 40]);
      }
    } catch {
      // Haptics fallback
    }
  }
};

export default haptics;
