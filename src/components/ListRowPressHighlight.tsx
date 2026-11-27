import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { useIsFocused } from 'expo-router';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

const minimumPressDuration = 100;
export function useListRowPress() {
  const opacity = useSharedValue(0), focused = useIsFocused();
  const started = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingAction = useRef<(() => void) | null>(null);
  const highlightStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const cancelTimer = useCallback(() => { if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; } }, []);
  const reset = useCallback(() => {
    cancelTimer(); pendingAction.current = null; started.current = null;
    cancelAnimation(opacity); opacity.set(0);
  }, [cancelTimer, opacity]);
  const remaining = useCallback(() => started.current === null ? 0 : Math.max(0, minimumPressDuration - (Date.now() - started.current)), []);
  const finish = useCallback(() => {
    const action = pendingAction.current;
    reset(); // Clear the row and circle before navigation can freeze the list.
    action?.();
  }, [reset]);
  const highlightRow = useCallback((pressed: boolean) => {
    if (pressed) {
      reset(); started.current = Date.now(); opacity.set(1);
    } else if (!pendingAction.current) {
      cancelTimer();
      const delay = remaining();
      if (delay > 0) timer.current = setTimeout(finish, delay);
      else finish();
    }
  }, [cancelTimer, finish, opacity, remaining, reset]);
  const runPress = useCallback((action: () => void) => {
    if (pendingAction.current) return;
    cancelTimer(); pendingAction.current = action;
    const delay = remaining();
    if (delay > 0) timer.current = setTimeout(finish, delay);
    else finish();
  }, [cancelTimer, finish, remaining]);
  useEffect(() => {
    if (!focused) reset();
    return reset;
  }, [focused, reset]);
  return { highlightStyle, highlightRow, runPress, pressFeedback: opacity };
}

export function ListRowPressHighlight({ style, testID }: { style: React.ComponentProps<typeof Animated.View>['style']; testID: string }) {
  return <Animated.View pointerEvents="none" testID={testID} style={[styles.highlight, style]} />;
}
const styles = StyleSheet.create({
  // Figma ActionListCheckbox: 40px row, 10px leading inset, 8px trailing inset.
  highlight: { ...StyleSheet.absoluteFill, left: 10, right: 8, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.07)' },
});
