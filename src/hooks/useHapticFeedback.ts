import { useCallback } from 'react';
import { haptics } from '../utils/haptics';

/**
 * Custom React hook for triggering tactile Android haptic vibrations.
 * Can be used in buttons, game completion modals, coloring brush clicks, etc.
 */
export function useHapticFeedback() {
  const triggerButtonTap = useCallback(() => {
    haptics.tap();
  }, []);

  const triggerLevelComplete = useCallback(() => {
    haptics.celebration();
  }, []);

  const triggerSnap = useCallback(() => {
    haptics.snap();
  }, []);

  const triggerWarning = useCallback(() => {
    haptics.warning();
  }, []);

  return {
    triggerButtonTap,
    triggerLevelComplete,
    triggerSnap,
    triggerWarning,
  };
}

export default useHapticFeedback;
