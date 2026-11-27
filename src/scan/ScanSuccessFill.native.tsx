import React from 'react';
import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';
import type { ScanSuccessFillProps } from './ScanSuccessFill';
import { scanSuccessFillShader } from './scanSuccessFillShader';
const effect = Skia.RuntimeEffect.Make(scanSuccessFillShader);
export function ScanSuccessFill({ size, progress, kind }: ScanSuccessFillProps) {
  const tint = kind === 'success' ? [42 / 255, 151 / 255, 127 / 255] : [154 / 255, 41 / 255, 41 / 255];
  const uniforms = useDerivedValue(() => ({ scale: size / 258, progress: progress.value, tint }));
  return <Canvas pointerEvents="none" style={{ width: size, height: size }}>
    {effect && <Fill><Shader source={effect} uniforms={uniforms} /></Fill>}
  </Canvas>;
}
