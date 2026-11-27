import React from 'react';
import { Canvas, useFont } from '@shopify/react-native-skia';
import { type SharedValue, useDerivedValue } from 'react-native-reanimated';
import { GuestsTitleDrawing, guestsTitleCanvasHeight } from './GuestsTitleDrawing';

export function GuestsTitleCanvas({ width, checked, total, scrollY, title = 'Guests' }: {
  title?: string; width: number; checked: number; total: number; scrollY: SharedValue<number>;
}) {
  const titleFont = useFont(require('../../assets/fonts/InterDisplay-Bold.otf'), 17);
  const countFont = useFont(require('../../assets/fonts/InterDisplay-SemiBold.otf'), 13);
  const blurRadius = useDerivedValue(() => {
    const progress = Math.max(0, Math.min(1, (scrollY.value - 20) / 56));
    return 8 * (1 - progress);
  });
  return <Canvas style={{ width, height: guestsTitleCanvasHeight }}>
    {titleFont && countFont && <GuestsTitleDrawing title={title} width={width} titleFont={titleFont} countFont={countFont}
      checked={checked} total={total} blurRadius={blurRadius} />}
  </Canvas>;
}
