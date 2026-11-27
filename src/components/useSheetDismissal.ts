import { useCallback, useEffect, useRef } from 'react';
import { Keyboard, Platform } from 'react-native';
import { KeyboardController } from 'react-native-keyboard-controller';
import { cancelAnimation, type SharedValue, useDerivedValue, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { sheetDragOpacity } from './sheetGestureMath';
import { type KeyboardMotion } from '../hooks/useKeyboardMotion';

export function dismissSheetKeyboard() {
  if (Platform.OS === 'web') { Keyboard.dismiss(); return Promise.resolve(); }
  return KeyboardController.dismiss({ animated: true });
}
export function useSheetDismissal({ screenHeight, keyboard, panelHeight, dragging, onClose, onHidden }: {
  screenHeight: number; keyboard: KeyboardMotion; panelHeight: SharedValue<number>; dragging: SharedValue<boolean>; onClose: () => void; onHidden: () => void;
}) {
  const callbacks = useRef({ onClose, onHidden });
  useEffect(() => { callbacks.current = { onClose, onHidden }; }, [onClose, onHidden]);
  const generation = useRef(0);
  const closing = useSharedValue(false);
  const slide = useSharedValue(screenHeight);
  const scrim = useSharedValue(0);
  const keyboardStart = useSharedValue(0);
  const slideStart = useSharedValue(0);
  const slideEnd = useSharedValue(0);
  const scrimStart = useSharedValue(1);
  const startClose = useCallback((fromGesture: boolean, velocity = 0) => {
    if (closing.get()) return;
    const token = ++generation.current;
    const finish = () => {
      if (generation.current !== token) return;
      if (fromGesture) callbacks.current.onClose();
      callbacks.current.onHidden();
    };
    const keyboardHeight = Math.max(0, -keyboard.height.get());
    keyboardStart.set(keyboardHeight);
    slideStart.set(slide.get());
    slideEnd.set(Math.max(slide.get(), panelHeight.get() + 16));
    const visibleScrim = scrim.get() * (dragging.get() ? sheetDragOpacity(slide.get(), panelHeight.get()) : 1);
    scrimStart.set(visibleScrim);
    cancelAnimation(slide); cancelAnimation(scrim);
    scrim.set(visibleScrim);
    closing.set(true);
    // Let the system keyboard be the clock for the entire exit, including its scrim.
    const keyboardHidden = dismissSheetKeyboard();
    if (keyboardHeight > 1) { void keyboardHidden.then(finish); return; }
    scrim.set(withTiming(0, { duration: 180 }));
    if (fromGesture) {
      slide.set(withSpring(screenHeight + 16, { stiffness: 300, damping: 35, mass: 1, velocity, overshootClamping: true }, done => {
        if (done) scheduleOnRN(finish);
      }));
    } else {
      slide.set(withTiming(screenHeight + 16, { duration: 250 }, done => { if (done) scheduleOnRN(finish); }));
    }
  }, [keyboard.height, panelHeight, dragging, closing, slide, scrim, keyboardStart, slideStart, slideEnd, scrimStart, screenHeight]);
  const reset = useCallback(() => { generation.current += 1; closing.set(false); keyboardStart.set(0); }, [closing, keyboardStart]);
  const exitProgress = useDerivedValue(() => keyboardStart.value > 1
    ? Math.max(0, Math.min(1, 1 - Math.max(0, -keyboard.height.value) / keyboardStart.value)) : 0);
  const translation = useDerivedValue(() => closing.value && keyboardStart.value > 1
    ? slideStart.value + (slideEnd.value - slideStart.value) * exitProgress.value : slide.value);
  const opacity = useDerivedValue(() => closing.value && keyboardStart.value > 1
    ? scrimStart.value * (1 - exitProgress.value)
    : scrim.value * (!closing.value && dragging.value ? sheetDragOpacity(slide.value, panelHeight.value) : 1));
  return { closing, slide, scrim, translation, opacity, reset, startClose };
}
