import React from 'react';
import { BlurMask, Group, Text, type SkFont } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';
import { colors } from '../theme';
import { statusMotion } from './hooks/useTicketStatusMotion';
type AnimatedNumber = number | SharedValue<number>;
export function TicketStatusDrawing({ label, font, opacity, blur, y }: { label: string; font: SkFont; opacity: AnimatedNumber; blur: AnimatedNumber; y: AnimatedNumber }) {
  return <Group opacity={opacity}>
    <BlurMask blur={blur} style="normal" />
    <Text text={label} font={font} color={colors.secondaryText} x={statusMotion.padding} y={y} />
  </Group>;
}
