import type { SharedValue } from 'react-native-reanimated';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { ScanSuccessBadge } from './ScanSuccessBadge';
import type { ScanRippleOptions } from './scanRippleOptions';
import { ScanStaticResultBadge } from './ScanStaticResultBadge';
import type { ScanOutcome } from './scanModel';

type Props = { progress: SharedValue<number>; kind: ScanOutcome; visible: boolean; leaving: boolean; size: number; ripple: boolean; options: ScanRippleOptions };
export function ScanResultIcon({ kind, visible, leaving, size, ripple, options, progress }: Props) {
  const reduced = useReducedMotion();
  const opacity = useSharedValue(0), scale = useSharedValue(0.78), x = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(opacity); cancelAnimation(scale); cancelAnimation(x);
    if (!visible) {
      opacity.set(leaving ? withTiming(0, { duration: reduced ? 0 : 120 }) : 0);
      scale.set(leaving ? withTiming(0.94, { duration: reduced ? 0 : 120 }) : 0.78);
      x.set(0); return;
    }
    x.set(0);
    opacity.set(withTiming(1, { duration: reduced ? 0 : 80 }));
    scale.set(reduced ? 1 : kind === 'success' ? ripple ? 0.94 : 0.72 : 0.82);
    scale.set(withSpring(1, { duration: reduced ? 0 : kind === 'success' ? ripple ? 180 : 280 : 220, dampingRatio: kind === 'success' ? ripple ? 1 : 0.65 : 0.8 }));
    if (reduced) { x.set(0); }
    else if (kind === 'error') x.set(withSequence(withTiming(-4, { duration: 35 }), withTiming(4, { duration: 55 }), withTiming(-2, { duration: 45 }), withTiming(0, { duration: 65 })));
  }, [kind, visible, leaving, ripple, reduced, opacity, scale, x]);
  const motion = useAnimatedStyle(() => ({ opacity: !visible && !leaving ? 0 : opacity.value,
    transform: [{ translateX: x.value }, { scale: scale.value }] }));
  return <Animated.View testID={`scan-${kind}-icon`} style={[styles.position, motion]}>
    <View style={{ width: size, height: size }}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: kind === 'success' ? 1 : 0 }]}>
        <ScanSuccessBadge progress={progress} size={size} visible={visible && kind === 'success'} ripple={ripple} options={options} />
      </View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: kind === 'error' ? 1 : 0 }]}>
        <ScanStaticResultBadge kind="error" size={size} />
      </View>
    </View>
  </Animated.View>;
}
const styles = StyleSheet.create({ position: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' } });
