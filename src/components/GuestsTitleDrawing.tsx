import React from 'react';
import { BlurMask, Group, Text, type SkFont } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';
import { colors } from '../theme';

export const titleBlurPadding = 24;
export const guestsTitleCanvasHeight = titleBlurPadding * 2 + 38;

type Props = {
  title?: string;
  width: number;
  titleFont: SkFont;
  countFont: SkFont;
  checked: number;
  total: number;
  blurRadius: number | SharedValue<number>;
};

function centeredX(font: SkFont, text: string, width: number) {
  const bounds = font.measureText(text);
  return (width - bounds.width) / 2 - bounds.x;
}
function baseline(font: SkFont, lineHeight: number) {
  const { ascent, descent } = font.getMetrics();
  return (lineHeight - descent - ascent) / 2;
}

// Draw the glyphs and blur in the same native render pass. There is no sharp
// fallback layer or asynchronous image conversion that can bypass the filter.
export function GuestsTitleDrawing({ width, titleFont, countFont, checked, total, blurRadius, title = 'Guests' }: Props) {
  const count = `${checked} / ${total}`;
  return <Group>
    <BlurMask blur={blurRadius} style="normal" />
    <Text text={title} font={titleFont} color={colors.text}
      x={centeredX(titleFont, title, width)} y={titleBlurPadding + baseline(titleFont, 22)} />
    <Text text={count} font={countFont} color={colors.secondaryText}
      x={centeredX(countFont, count, width)} y={titleBlurPadding + 22 + baseline(countFont, 16)} />
  </Group>;
}
