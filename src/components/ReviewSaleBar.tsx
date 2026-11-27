import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, fonts } from '../theme';
import { AnimatedPrice } from './AnimatedPrice';
import { euro } from '../sale';

export function ReviewSaleBar({ count, cents, bottom, onPress }: { count: number; cents: number; bottom: number; onPress: () => void }) {
  const visible = count > 0;
  const [display, setDisplay] = useState({ count, cents });
  // Hold the last non-empty sale while the bar slides out, avoiding a flash of zero.
  if (visible && (display.count !== count || display.cents !== cents)) setDisplay({ count, cents });
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withSpring(visible ? 1 : 0, { duration: 200, dampingRatio: 0.9 }));
  }, [visible, progress]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, progress.value)),
    transform: [{ translateY: (1 - progress.value) * 28 }],
  }));
  return <Animated.View testID="review-sale-bar" pointerEvents={visible ? 'auto' : 'none'}
    accessibilityElementsHidden={!visible} aria-hidden={!visible} style={[styles.position, { bottom }, style]}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Review sale, ${display.count} ${display.count === 1 ? 'ticket' : 'tickets'}, ${euro(display.cents)}`}
      onPress={onPress} style={styles.button}>
      <View style={styles.count}><Text style={styles.countText}>{display.count}</Text></View>
      <Text style={styles.label}>Review sale</Text><AnimatedPrice cents={display.cents} active={visible} />
    </Pressable>
  </Animated.View>;
}
const styles = StyleSheet.create({
  position: { position: 'absolute', left: 21, right: 21, height: 48, zIndex: 15 },
  button: { flex: 1, backgroundColor: '#ffffff', borderRadius: 999, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 20, gap: 12 },
  count: { minWidth: 24, height: 24, paddingHorizontal: 5, borderRadius: 32, backgroundColor: '#3280ff', alignItems: 'center', justifyContent: 'center' },
  countText: { color: colors.text, fontFamily: fonts.displayBold, fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
  label: { flex: 1, color: colors.background, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
});
