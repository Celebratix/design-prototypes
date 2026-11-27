import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useScanFillReveal } from './hooks/useScanFillReveal';
import type { ScanOutcome } from './scanModel';
import type { SharedValue } from 'react-native-reanimated';
export type ScanSuccessFillProps = { size: number; kind: ScanOutcome; progress: SharedValue<number> };
export function ScanSuccessFill({ size, progress, kind }: ScanSuccessFillProps) {
  const style = useScanFillReveal(size, progress);
  return <View style={[StyleSheet.absoluteFill, { borderRadius: size * 40 / 258, overflow: 'hidden' }]}><Animated.View style={[{ position: 'absolute', backgroundColor: kind === 'success' ? 'rgba(42,151,127,0.72)' : 'rgba(154,41,41,0.72)' }, style]} /></View>;
}
