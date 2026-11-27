import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas } from '@shopify/react-native-skia';
import { useReducedMotion } from 'react-native-reanimated';
import type { ScanResultFrameProps } from './ScanResultFrame';
import { ScanRippleDrawing } from './ScanRippleDrawing';

export function ScanResultFrame({ size, outcome, ripple, options, progress }: ScanResultFrameProps) {
  const reduced = useReducedMotion();
  const scale = size / 280, padding = 40 * scale, canvasSize = size + padding * 2;
  if (!ripple || reduced) return <View style={[StyleSheet.absoluteFill, { borderWidth: 4 * scale, borderRadius: 49 * scale,
    borderColor: outcome === 'success' ? '#83dcc8' : '#ff8585' }]} />;
  return <Canvas testID="scan-ripple-frame" pointerEvents="none" accessibilityElementsHidden
    style={{ position: 'absolute', left: -padding, top: -padding, width: canvasSize, height: canvasSize }}>
    <ScanRippleDrawing options={options} size={canvasSize} progress={progress} outcome={outcome} />
  </Canvas>;
}
