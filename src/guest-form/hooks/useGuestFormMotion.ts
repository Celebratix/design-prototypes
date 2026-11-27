import { useEffect } from 'react';
import { cancelAnimation, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';
import { useKeyboardMotion } from '../../hooks/useKeyboardMotion';

const spring = { duration: 250, dampingRatio: 1, overshootClamping: true };
export function useGuestFormMotion(picking: boolean, formHeight: number, pickerHeight = 300) {
  const keyboard = useKeyboardMotion();
  const page = useSharedValue(0);
  const formSize = useSharedValue(formHeight);
  const freeze = useSharedValue(false);
  const heldKeyboard = useSharedValue(0);
  useEffect(() => { if (!freeze.get()) page.set(withSpring(picking ? 1 : 0, spring)); }, [picking, page, freeze]);
  useEffect(() => { if (!freeze.get()) formSize.set(withSpring(formHeight, spring)); }, [formHeight, formSize, freeze]);
  useAnimatedReaction(() => freeze.value, (paused, previous) => {
    if (paused) { cancelAnimation(page); cancelAnimation(formSize); }
    else if (previous) {
      page.set(withSpring(picking ? 1 : 0, spring));
      formSize.set(withSpring(formHeight, spring));
    }
  }, [picking, formHeight]);
  useAnimatedReaction(() => keyboard.progress.value, progress => { if (!freeze.value) heldKeyboard.set(progress); });
  const keyboardProgress = useDerivedValue(() => freeze.value ? heldKeyboard.value : keyboard.progress.value);
  const height = useDerivedValue(() => {
    const p = Math.max(0, Math.min(1, page.value));
    const form = formSize.value - 110 * keyboardProgress.value;
    return form + (pickerHeight - form) * p;
  });
  const formStyle = useAnimatedStyle(() => ({ opacity: 1 - page.value, transform: [{ translateX: -24 * page.value }] }));
  const pickerStyle = useAnimatedStyle(() => ({ opacity: page.value, transform: [{ translateX: 32 * (1 - page.value) }] }));
  const countStyle = useAnimatedStyle(() => ({ opacity: 1 - keyboardProgress.value }));
  function navigate(next: boolean) {
    // Retarget the existing spring, preserving its current position and velocity.
    if (!freeze.get()) page.set(withSpring(next ? 1 : 0, spring));
  }
  return { keyboard, height, progress: page, freeze, navigate, formStyle, pickerStyle, countStyle };
}
