import { useCallback, useEffect, useRef, useState } from 'react';
import { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export function useCheckInControlMotion(onClose: () => void, width: number) {
  const [glassVisible, setGlassVisible] = useState(false);
  const started = useRef(false);
  const reduced = useReducedMotion();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  const progress = useSharedValue(reduced ? 1 : 0.5);
  const textOpacity = useSharedValue(0);
  const textBlur = useSharedValue(reduced ? 0 : 8);
  const control = useSharedValue(0);
  const scrim = useSharedValue(0);
  const closing = useSharedValue(false);
  const finish = useCallback(() => close.current(), []);
  function present() {
    if (closing.get() || started.current) return;
    started.current = true;
    setGlassVisible(true);
    progress.set(withSpring(1, { duration: reduced ? 0 : 250, dampingRatio: 0.8, overshootClamping: false }));
    // Reveal immediately so the early expansion is visible.
    control.set(1);
    textOpacity.set(withTiming(1, { duration: reduced ? 0 : 140 }));
    textBlur.set(withTiming(0, { duration: reduced ? 0 : 220 }));
    scrim.set(withTiming(1, { duration: reduced ? 0 : 140 }));
  }
  function dismiss() {
    if (closing.get()) return;
    closing.set(true);
    setGlassVisible(false);
    cancelAnimation(textOpacity); cancelAnimation(textBlur);
    textOpacity.set(withTiming(0, { duration: reduced ? 0 : 100 }));
    textBlur.set(withTiming(reduced ? 0 : 4, { duration: reduced ? 0 : 120 }));
    cancelAnimation(progress); cancelAnimation(control); cancelAnimation(scrim);
    // Shrink toward the centre while fading, retargeting the current frame.
    progress.set(withTiming(reduced ? 1 : Math.min(progress.get(), 0.4), { duration: reduced ? 0 : 120 }));
    control.set(withTiming(0, { duration: reduced ? 0 : 120 }));
    scrim.set(withTiming(0, { duration: reduced ? 0 : 160 }, done => { if (done) scheduleOnRN(finish); }));
  }
  const groupStyle = useAnimatedStyle(() => ({ opacity: control.value }));
  const surfaceStyle = useAnimatedStyle(() => ({ width: width * progress.value, height: 64 }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }));
  return { glassVisible, present, dismiss, closing, groupStyle, surfaceStyle, scrimStyle, textOpacity, textBlur };
}
