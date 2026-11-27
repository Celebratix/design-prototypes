import { useEffect } from 'react';
import { cancelAnimation, type SharedValue, useAnimatedReaction, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { type KeyboardMotion } from '../hooks/useKeyboardMotion';

export function useSheetPresentation({ keyboard, slide, scrim, closing, keyboardEntrance, screenHeight }: {
  keyboard: KeyboardMotion; slide: SharedValue<number>; scrim: SharedValue<number>;
  closing: SharedValue<boolean>; keyboardEntrance: SharedValue<boolean>; screenHeight: number;
}) {
  const reveal = useSharedValue(1);
  const fallback = useSharedValue(0);
  useEffect(() => () => { cancelAnimation(fallback); }, [fallback]);
  useAnimatedReaction(() => ({ entering: keyboardEntrance.value, progress: keyboard.progress.value, closing: closing.value }), state => {
    if (!state.entering) return;
    if (state.closing) { cancelAnimation(fallback); return; }
    const progress = Math.max(0, Math.min(1, state.progress));
    if (progress <= 0) return;
    cancelAnimation(fallback);
    // The keyboard supplies the main travel. Add only a short local reveal,
    // finishing in its first half so the surfaces settle together.
    const localProgress = Math.min(1, progress / 0.5);
    const eased = 1 - Math.pow(1 - localProgress, 3);
    slide.set(16 * (1 - eased));
    reveal.set(eased);
    scrim.set(progress);
    if (progress >= 1) keyboardEntrance.set(false);
  });
  function present(withKeyboard: boolean) {
    keyboardEntrance.set(false); cancelAnimation(fallback); cancelAnimation(slide); cancelAnimation(scrim); cancelAnimation(reveal);
    scrim.set(0);
    if (!withKeyboard || keyboard.progress.get() > 0) {
      reveal.set(1); slide.set(screenHeight);
      scrim.set(withTiming(1, { duration: 200 }));
      slide.set(withTiming(0, { duration: 250 }));
      return;
    }
    // Start 16pt below the attached position, hidden until keyboard movement.
    slide.set(16); reveal.set(0); keyboardEntrance.set(true);
    fallback.set(0);
    // A hardware keyboard can focus an input without software-keyboard frames.
    fallback.set(withDelay(500, withTiming(1, { duration: 0 }, done => {
      if (!done || !keyboardEntrance.value || closing.value) return;
      keyboardEntrance.set(false);
      slide.set(withTiming(0, { duration: 200 }));
      reveal.set(withTiming(1, { duration: 200 }));
      scrim.set(withTiming(1, { duration: 200 }));
    })));
  }
  return { present, reveal };
}
