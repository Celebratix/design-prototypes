import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Host, Text } from '@expo/ui/swift-ui';
import { accessibilityHidden, blur, font, foregroundStyle, frame, kerning, opacity, padding } from '@expo/ui/swift-ui/modifiers';
import Animated, { type SharedValue, useAnimatedReaction, useAnimatedStyle } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { colors } from '../theme';
import { GuestsTitleCanvas } from './GuestsTitleCanvas';
import { titleBlurPadding } from './GuestsTitleDrawing';

type Props = { title?: string; largeOffset?: number; largeLineHeight?: number; top: number; width: number; scrollY: SharedValue<number>; checked: number; total: number };

export function CollapsingGuestsTitle({ top, width, scrollY, checked, total, title = 'Guests', largeOffset = 84, largeLineHeight = 36 }: Props) {
  const [scroll, setScroll] = useState(0);
  useAnimatedReaction(
    () => Math.round(Math.max(0, Math.min(76, scrollY.value))),
    (value, previous) => { if (value !== previous) scheduleOnRN(setScroll, value); },
  );
  const large = Math.min(1, scroll / 56);
  const compactStyle = useAnimatedStyle(() => {
    const progress = Math.max(0, Math.min(1, (scrollY.value - 20) / 56));
    return {
      // Reveal the title while it is still blurred, then finish sharpening.
      opacity: Math.min(1, progress * 2),
      transform: [{ translateY: (1 - progress) * 16 }],
    };
  });
  return <>
    <Host pointerEvents="none" matchContents ignoreSafeArea="all" alignment="topLeading"
      style={[styles.large, { top: top + largeOffset - 8 }]}>
      <Text modifiers={[
        font({ family: 'InterDisplay-Bold', size: 32 }), foregroundStyle(colors.text), kerning(-0.32),
        frame({ height: largeLineHeight, alignment: 'leading' }), blur(large * 6), opacity(1 - large),
        padding({ all: 8 }), accessibilityHidden(large === 1),
      ]}>{title}</Text>
    </Host>
    <Animated.View key="compact-canvas-title" testID="compact-guests-title" pointerEvents="none"
      accessible accessibilityRole="header" accessibilityLabel={`${title}, ${checked} of ${total} ${title.toLowerCase()} checked in`}
      accessibilityElementsHidden={scroll <= 20}
      style={[styles.compact, { top: top + 7 - titleBlurPadding, width }, compactStyle]}>
      <GuestsTitleCanvas title={title} width={width} checked={checked} total={total} scrollY={scrollY} />
    </Animated.View>
  </>;
}
const styles = StyleSheet.create({
  large: { position: 'absolute', left: 12, zIndex: 41 },
  compact: { position: 'absolute', left: 0, zIndex: 41 },
});
