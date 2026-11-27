import React from 'react';
import { PixelRatio } from 'react-native';
import { ScanStaticResultBadge } from './ScanStaticResultBadge';
import { Canvas, Group, ImageSVG, Paint, RuntimeShader, Skia, useSVG } from '@shopify/react-native-skia';
import { useDerivedValue, useReducedMotion } from 'react-native-reanimated';
import type { ScanSuccessBadgeProps } from './ScanSuccessBadge';
import { scanAssets } from './scanAssets';
import { scanSuccessShader } from './scanSuccessShader';

const effect = Skia.RuntimeEffect.Make(scanSuccessShader);
export function ScanSuccessBadge({ size, ripple, options, progress }: ScanSuccessBadgeProps) {
  const svg = useSVG(scanAssets.success), reduced = useReducedMotion();
  const density = PixelRatio.get(), padding = 8 * size / 48;
  const uniforms = useDerivedValue(() => ({ origin: [padding + size / 2, padding + size / 2], density, scale: size / 48,
    progress: progress.value, direction: options.direction === 'center' ? 0 : 1, strength: options.strength, spread: options.spread, highlight: options.highlight, revealDuration: options.reveal, formation: options.formation }));
  if (!ripple || reduced || !effect) return <ScanStaticResultBadge kind="success" size={size} />;
  return <Canvas testID="scan-success-shader" pointerEvents="none" accessibilityElementsHidden
    style={{ position: 'absolute', top: -padding, left: -padding, width: size + padding * 2, height: size + padding * 2 }}>
    <Group transform={[{ scale: 1 / density }]}>
      <Group transform={[{ scale: density }]} layer={<Paint><RuntimeShader source={effect} uniforms={uniforms} /></Paint>}>
        <ImageSVG svg={svg} x={padding} y={padding} width={size} height={size} />
      </Group>
    </Group>
  </Canvas>;
}
