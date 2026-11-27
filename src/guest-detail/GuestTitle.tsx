import React, { useLayoutEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { fonts, colors } from '../theme';
import { guestLabel, type Guest } from '../guests';

export function GuestTitle({ guest, width }: { guest: Guest; width: number }) {
  const hasExtra = guest.partySize > 1;
  const [suffix, setSuffix] = useState(Math.max(1, guest.partySize - 1));
  if (hasExtra && suffix !== guest.partySize - 1) setSuffix(guest.partySize - 1);
  const [suffixSize, setSuffixSize] = useState(34);
  const [nameSize, setNameSize] = useState(0);
  const measured = useRef(false);
  const reduced = useReducedMotion();
  const offset = useSharedValue(hasExtra ? -17 : 0);
  const opacity = useSharedValue(hasExtra ? 1 : 0);
  useLayoutEffect(() => {
    const target = hasExtra ? -suffixSize / 2 : 0;
    offset.set(reduced || !measured.current ? target : withSpring(target, { duration: 250, dampingRatio: 1, overshootClamping: true }));
    opacity.set(withTiming(hasExtra ? 1 : 0, { duration: reduced ? 0 : 100 }));
  }, [hasExtra, suffixSize, reduced, offset, opacity]);
  const nameMotion = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
  const suffixMotion = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateX: offset.value }] }));
  return <View accessible accessibilityRole="header" accessibilityLabel={guestLabel(guest)} style={[styles.root, { width }]}>
    <Animated.Text testID="guest-title-name" accessibilityElementsHidden aria-hidden numberOfLines={1}
      style={[styles.text, { width: width - suffixSize, textAlign: 'center' }, nameMotion]}>{guest.name}</Animated.Text>
    <Animated.Text testID="guest-title-suffix" accessibilityElementsHidden aria-hidden numberOfLines={1}
      style={[styles.text, styles.suffix, { left: (width + Math.min(nameSize, width - suffixSize)) / 2, width: suffixSize }, suffixMotion]}>{`\u00a0+${suffix}`}</Animated.Text>
    <Text pointerEvents="none" accessibilityElementsHidden aria-hidden style={[styles.text, styles.measure]}
      onLayout={event => { const size = event.nativeEvent.layout.width; if (size > 0) setNameSize(size); }}>{guest.name}</Text>
    <Text pointerEvents="none" accessibilityElementsHidden aria-hidden style={[styles.text, styles.measure]}
      onLayout={event => {
        const size = event.nativeEvent.layout.width;
        if (size <= 0) return;
        if (!measured.current) { offset.set(hasExtra ? -size / 2 : 0); measured.current = true; }
        setSuffixSize(size);
      }}>{`\u00a0+${suffix}`}</Text>
  </View>;
}
const styles = StyleSheet.create({
  root: { marginTop: 16, height: 24, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.displayBold, fontSize: 24, lineHeight: Platform.OS === 'ios' ? 30 : 24, height: Platform.OS === 'ios' ? 30 : 24,
    letterSpacing: -0.24, color: colors.text, includeFontPadding: false },
  suffix: { position: 'absolute', top: Platform.OS === 'ios' ? -3 : 0 },
  measure: { position: 'absolute', left: 0, opacity: 0 },
});
