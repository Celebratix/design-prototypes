import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { GestureStateManager, usePanGesture } from 'react-native-gesture-handler';
import { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const spring = { stiffness: 380, damping: 36, mass: 0.85, overshootClamping: true };
export function useToastSwipe(token: unknown, enabled: boolean, top: number, onDismiss: () => void) {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0), y = useSharedValue(0);
  const axis = useSharedValue(0), dragging = useSharedValue(false), dismissing = useSharedValue(false);
  useEffect(() => {
    cancelAnimation(x); cancelAnimation(y);
    x.set(0); y.set(0); axis.set(0); dragging.set(false); dismissing.set(false);
    return () => { cancelAnimation(x); cancelAnimation(y); };
  }, [token, x, y, axis, dragging, dismissing]);
  function move(dx: number, dy: number) {
    'worklet';
    if (axis.value === 1) x.set(dx);
    else y.set(dy < 0 ? dy : Math.min(24, dy * 0.25));
  }
  function reset() {
    'worklet';
    x.set(withSpring(0, spring)); y.set(withSpring(0, spring));
  }
  const pan = usePanGesture({
    enabled, minDistance: 4, maxPointers: 1, runOnJS: false, cancelsTouchesInView: true, cancelsJSResponder: true,
    onTouchesDown: event => { 'worklet'; if (dismissing.value) GestureStateManager.fail(event.handlerTag); },
    onActivate: event => {
      'worklet';
      cancelAnimation(x); cancelAnimation(y); dragging.set(true);
      axis.set(Math.abs(event.translationX) > Math.abs(event.translationY) ? 1 : 2);
      move(event.translationX, event.translationY);
    },
    onUpdate: event => { 'worklet'; move(event.translationX, event.translationY); },
    onDeactivate: event => {
      'worklet';
      dragging.set(false);
      if (event.canceled) { reset(); return; }
      const sideways = axis.value === 1 && (Math.abs(event.translationX) >= 48 || (Math.abs(event.velocityX) >= 650 && Math.abs(event.translationX) > 8));
      const upwards = axis.value === 2 && (event.translationY <= -24 || (event.velocityY <= -500 && event.translationY < -4));
      if (!sideways && !upwards) { reset(); return; }
      dismissing.set(true);
      const done = (finished?: boolean) => { 'worklet'; if (finished) scheduleOnRN(onDismiss); };
      if (sideways) {
        const direction = Math.sign(Math.abs(event.velocityX) >= 650 ? event.velocityX : event.translationX);
        x.set(withSpring(direction * (width + 32), { ...spring, velocity: event.velocityX }, done));
      } else y.set(withSpring(-top - 72, { ...spring, velocity: event.velocityY }, done));
    },
    onFinalize: () => { 'worklet'; dragging.set(false); },
  });
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
    opacity: Math.max(0, 1 - Math.max(Math.abs(x.value) / Math.max(1, width * 0.55), Math.abs(y.value) / 90)),
  }));
  return { pan, style, dragging };
}
