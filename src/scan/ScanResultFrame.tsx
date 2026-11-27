import type { SharedValue } from 'react-native-reanimated';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { ScanRippleOptions } from './scanRippleOptions';
import type { ScanOutcome } from './scanModel';

export type ScanResultFrameProps = { progress: SharedValue<number>; size: number; options: ScanRippleOptions; outcome: ScanOutcome; ripple: boolean; visible: boolean; resultId: number };
export function ScanResultFrame({ size, outcome }: ScanResultFrameProps) {
  const scale = size / 280;
  return <View style={[StyleSheet.absoluteFill, { borderWidth: 4 * scale, borderRadius: 49 * scale,
    borderColor: outcome === 'success' ? '#83dcc8' : '#ff8585' }]} />;
}
