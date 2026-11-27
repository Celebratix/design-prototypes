import React from 'react';
import { BlurMask, Group, Paint, RuntimeShader, Skia, Text } from '@shopify/react-native-skia';
import type { SkFont } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';
import { useDerivedValue } from 'react-native-reanimated';
import type { ScanRippleOptions } from './scanRippleOptions';
import type { ScanOutcome } from './scanModel';
import { scanTextRippleShader } from './scanTextRippleShader';

const effect = Skia.RuntimeEffect.Make(scanTextRippleShader);
export const captionPadding = 24;
export type ScanRippleCaptionDrawingProps = {
  title: string; subtitle?: string; width: number; titleFont: SkFont; subtitleFont: SkFont; density: number;
  progress: SharedValue<number>; opacity: SharedValue<number>; blur: SharedValue<number>; options: ScanRippleOptions; outcome: ScanOutcome;
};
export function ScanRippleCaptionDrawing({ title, subtitle, width, titleFont, subtitleFont, density, progress, opacity, blur, options, outcome }: ScanRippleCaptionDrawingProps) {
  const scale = (width + 40) / 402;
  const tint = outcome === 'success' ? [158 / 255, 235 / 255, 218 / 255] : [1, 133 / 255, 133 / 255];
  const uniforms = useDerivedValue(() => ({ origin: [width / 2 + captionPadding, captionPadding - 161 * scale], density, sceneScale: scale,
    progress: progress.value, direction: options.direction === 'center' ? 0 : 1, strength: options.strength, spread: options.spread, distortion: options.distortion, highlight: options.highlight, tint }));
  const a = titleFont.measureText(title), b = subtitleFont.measureText(subtitle ?? '');
  const am = titleFont.getMetrics(), bm = subtitleFont.getMetrics();
  return <Group opacity={opacity} transform={[{ scale: 1 / density }]}>
    <Group transform={[{ scale: density }]} layer={effect ? <Paint><RuntimeShader source={effect} uniforms={uniforms} /></Paint> : undefined}>
      <Group><BlurMask blur={blur} style="normal" />
        <Text text={title} font={titleFont} color="#fff" x={captionPadding + (width - a.width) / 2 - a.x} y={captionPadding + (24 - am.descent - am.ascent) / 2} />
        {subtitle && <Text text={subtitle} font={subtitleFont} color="#ffffffa3" x={captionPadding + (width - b.width) / 2 - b.x} y={captionPadding + 28 + (22 - bm.descent - bm.ascent) / 2} />}
      </Group>
    </Group>
  </Group>;
}
