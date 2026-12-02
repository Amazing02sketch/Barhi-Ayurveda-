/**
 * Subtle Haptic Feedback Utility for Mobile Touch & Gestures
 * Uses Navigator.vibrate API with fallbacks and sensory-optimized pulse durations.
 */

export type HapticStyle = 'light' | 'medium' | 'success' | 'dismiss' | 'selection' | 'warning';

export function triggerHapticFeedback(style: HapticStyle = 'light'): boolean {
  if (typeof window === 'undefined') return false;

  // Check if browser/device supports Web Vibration API
  if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
    try {
      switch (style) {
        case 'light':
        case 'selection':
          // Barely perceptible micro-tick for UI clicks and threshold crosses
          navigator.vibrate(10);
          return true;

        case 'medium':
          // Firm haptic bump for button presses
          navigator.vibrate(20);
          return true;

        case 'success':
          // Crisp double-pulse for successfully saving a deal (Tinder right swipe)
          navigator.vibrate([15, 35, 25]);
          return true;

        case 'dismiss':
          // Swift descending pulse for dismissing a deal (Tinder left swipe)
          navigator.vibrate([22, 25, 12]);
          return true;

        case 'warning':
          // Triple pulse alert
          navigator.vibrate([30, 40, 30]);
          return true;

        default:
          navigator.vibrate(12);
          return true;
      }
    } catch {
      // Ignore security/policy restrictions on unsupported browsers
      return false;
    }
  }

  return false;
}
