import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, type AccessibilityState } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors } from '../theme';

const spring = { duration: 250, dampingRatio: 0.8 };
export function GuestCheckInCircle({ processing, sequence, complete, label, hint, onPress, onFeedback, pressFeedback }: {
  processing: boolean; sequence: number; complete: boolean; label: string; hint: string; onPress: () => void; onFeedback?: (pressed: boolean) => void; pressFeedback?: SharedValue<number>;
}) {
  const pressed = useSharedValue(false);
  const pressStyle = useAnimatedStyle(() => ({ borderColor: (pressFeedback ? pressFeedback.value > 0 : pressed.value) || complete ? colors.checked : colors.pending }));
  function pressIn() {
    pressed.set(true);
    onFeedback?.(true);
    if (Platform.OS === 'ios') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
  function pressOut() { pressed.set(false); onFeedback?.(false); }
  function press() { pressOut(); onPress(); }
  const progressOpacity = useSharedValue(0);
  const progressScale = useSharedValue(0.4);
  const completeOpacity = useSharedValue(complete ? 1 : 0);
  const completeScale = useSharedValue(complete ? 1 : 0.4);
  useEffect(() => {
    if (processing) {
      progressOpacity.set(0); progressScale.set(0.4);
      progressOpacity.set(withTiming(1, { duration: 140 })); progressScale.set(withSpring(1, spring));
    } else {
      progressOpacity.set(withTiming(0, { duration: 160 })); progressScale.set(withSpring(0.4, spring));
    }
    completeOpacity.set(withTiming(complete ? 1 : 0, { duration: 160 }));
    completeScale.set(withSpring(complete ? 1 : 0.4, spring));
  }, [processing, sequence, complete, progressOpacity, progressScale, completeOpacity, completeScale]);
  const progressStyle = useAnimatedStyle(() => ({ opacity: progressOpacity.value, transform: [{ scale: progressScale.value }] }));
  const completeStyle = useAnimatedStyle(() => ({ opacity: completeOpacity.value, transform: [{ scale: completeScale.value }] }));
  const checked: AccessibilityState['checked'] = processing ? 'mixed' : complete;
  return <Pressable accessibilityRole="checkbox" aria-checked={checked} accessibilityState={{ checked, busy: processing }}
    accessibilityLabel={label} accessibilityHint={hint} hitSlop={10} onPress={press} onPressIn={pressIn} onPressOut={pressOut}
    style={styles.touch}>
    <Animated.View testID="guest-check-in-circle" style={[styles.circle, pressStyle]}>
    <Animated.View pointerEvents="none" testID="guest-check-in-progress" style={[styles.progress, progressStyle]} />
    <Animated.View pointerEvents="none" style={[styles.completed, completeStyle]} />
    </Animated.View>
  </Pressable>;
}
const styles = StyleSheet.create({
  touch: { width: 20, height: 20 },
  circle: { width: 20, height: 20, borderWidth: 2, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  progress: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: colors.pending },
  completed: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: colors.checked },
});
