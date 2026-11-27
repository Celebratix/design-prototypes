import React from 'react';
import { Blur, ColorMatrix, Group, Image, Paint } from '@shopify/react-native-skia';
import type { SkImage } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';
export const filledCheckPadding = 16;
const whiteTint = [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0];
export function ScanFilledCheckDrawing({ image, size, blur, opacity }: { image: SkImage; size: number; blur: SharedValue<number>; opacity: SharedValue<number> }) {
  return <Group opacity={opacity} layer={<Paint><ColorMatrix matrix={whiteTint} /><Blur blur={blur} mode="decal" /></Paint>}>
    <Image image={image} x={filledCheckPadding} y={filledCheckPadding} width={size} height={size} fit="contain" />
  </Group>;
}
