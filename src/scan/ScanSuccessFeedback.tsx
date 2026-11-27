import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import type { ScanState } from './scanModel';
import { ScanSuccessFill } from './ScanSuccessFill';
import { ScanFilledCheck } from './ScanFilledCheck';

type Props = { state: ScanState; enabled: boolean; width: number; height: number };
export function ScanSuccessFeedback({ state, enabled, width, height }: Props) {
  const visible = enabled && (state.phase === 'success' || state.phase === 'error');
  const reduced = useReducedMotion(), opacity = useSharedValue(visible ? 1 : 0);
  const fillProgress = useSharedValue(1);
  useEffect(() => {
    cancelAnimation(fillProgress);
    if (visible && !reduced) {
      fillProgress.set(0);
      fillProgress.set(withTiming(1, { duration: 150, easing: Easing.out(Easing.quad) }));
    } else fillProgress.set(1);
    return () => cancelAnimation(fillProgress);
  }, [visible, state.lastResult?.id, reduced, fillProgress]);
  useEffect(() => {
    cancelAnimation(opacity);
    opacity.set(visible ? 1 : state.phase === 'idle' && enabled ? withTiming(0, { duration: reduced ? 0 : 120 }) : 0);
    return () => cancelAnimation(opacity);
  }, [visible, enabled, state.phase, reduced, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const scale = width / 402, size = 258 * scale, icon = 56 * scale;
  return <Animated.View testID="scan-filled-success" pointerEvents="none" accessibilityElementsHidden aria-hidden style={[StyleSheet.absoluteFill, style]}>
    <View style={{ position: 'absolute', left: (width - size) / 2, top: (height - size) / 2, width: size, height: size, borderRadius: 40 * scale, overflow: 'hidden' }}>
      <ScanSuccessFill kind={state.outcome} size={size} progress={fillProgress} />
      <View style={{ position: 'absolute', left: (size - icon) / 2, top: (size - icon) / 2 }}>
        <ScanFilledCheck kind={state.outcome} size={icon} visible={visible} resultId={state.lastResult?.id ?? 0} />
      </View>
    </View>
  </Animated.View>;
}
