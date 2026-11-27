import React from 'react';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { ScanOutcome } from './scanModel';
import { scanAssets } from './scanAssets';
import { useScanFilledCheckMotion } from './hooks/useScanFilledCheckMotion';
export type ScanFilledCheckProps = { size: number; kind: ScanOutcome; visible: boolean; resultId: number };
export function ScanFilledCheck({ size, visible, resultId, kind }: ScanFilledCheckProps) {
  const { blur, style } = useScanFilledCheckMotion(visible, resultId, kind);
  const filter = useAnimatedStyle(() => ({ filter: `blur(${blur.value}px)` }));
  return <Animated.View testID="scan-filled-check" style={[{ width: size, height: size }, style, filter]}>
    <Image source={kind === 'success' ? scanAssets.successFilled : scanAssets.errorFilled} tintColor="#ffffff" style={{ width: size, height: size }} />
  </Animated.View>;
}
