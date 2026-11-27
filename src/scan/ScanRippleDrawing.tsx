import React from 'react';
import { Fill, Shader, Skia } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';
import { useDerivedValue } from 'react-native-reanimated';
import type { ScanOutcome } from './scanModel';
import type { ScanRippleOptions } from './scanRippleOptions';
import { scanRippleShader } from './scanRippleShader';

const effect = Skia.RuntimeEffect.Make(scanRippleShader);
export function ScanRippleDrawing({ size, progress, outcome, options }: { size: number; progress: SharedValue<number>; outcome: ScanOutcome; options: ScanRippleOptions }) {
  const tint = outcome === 'success' ? [131 / 255, 220 / 255, 200 / 255] : [1, 133 / 255, 133 / 255];
  const uniforms = useDerivedValue(() => ({ resolution: [size, size], scale: size / 360, progress: progress.value, direction: options.direction === 'center' ? 0 : 1, strength: options.strength, spread: options.spread, distortion: options.distortion, highlight: options.highlight, glowAmount: options.glow, tint }));
  if (!effect) return null;
  return <Fill><Shader source={effect} uniforms={uniforms} /></Fill>;
}
