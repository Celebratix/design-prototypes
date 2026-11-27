import React from 'react';
import { Platform, StyleSheet, Text } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { colors, fonts } from '../theme';

export function CollapsingGuestsTitle({ top, width, scrollY, checked, total, title = 'Guests', largeOffset = 84, largeLineHeight = 36 }: { title?: string; largeOffset?: number; largeLineHeight?: number; top: number; width: number; scrollY: SharedValue<number>; checked: number; total: number }) {
  const largeStyle = useAnimatedStyle(() => ({ opacity: 1 - Math.max(0, Math.min(1, scrollY.value / 56)), filter: Platform.OS === 'web' ? `blur(${Math.max(0, Math.min(1, scrollY.value / 56)) * 6}px)` : undefined }));
  const compactStyle = useAnimatedStyle(() => {
    const progress = Math.max(0, Math.min(1, (scrollY.value - 20) / 56));
    return {
      opacity: Math.min(1, progress * 2),
      transform: [{ translateY: (1 - progress) * 16 }],
      filter: Platform.OS === 'web' ? `blur(${8 * (1 - progress)}px)` : undefined,
    };
  });

  return <>
    <Animated.Text testID="large-guests-title" pointerEvents="none" accessibilityRole="header"
      style={[styles.large, { top: top + largeOffset, lineHeight: largeLineHeight }, largeStyle]}>{title}</Animated.Text>
    <Animated.View key="compact-title-transition" testID="compact-guests-title" pointerEvents="none"
      style={[styles.compact, { top: top + 7, width: Math.max(0, width - 144) }, compactStyle]}>
      <Text style={styles.small}>{title}</Text>
      <Text accessibilityLabel={`${checked} of ${total} ${title.toLowerCase()} checked in`} style={styles.count}>{checked} / {total}</Text>
    </Animated.View>
  </>;
}
const styles = StyleSheet.create({
  large: { position: 'absolute', left: 20, zIndex: 41, color: colors.text, fontFamily: fonts.displayBold, fontSize: 32, lineHeight: 36, letterSpacing: -0.32 },
  compact: { position: 'absolute', left: 72, zIndex: 41, alignItems: 'center' },
  small: { color: colors.text, fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22 },
  count: { color: colors.secondaryText, fontFamily: fonts.displaySemibold, fontSize: 13, lineHeight: 16, fontVariant: ['tabular-nums'] },
});
