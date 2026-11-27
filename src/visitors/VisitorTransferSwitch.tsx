import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
export function VisitorTransferSwitch({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  const touch = useSheetTouch(sheetTouch.control), progress = useSharedValue(value ? 1 : 0);
  useEffect(() => { progress.set(withSpring(value ? 1 : 0, { duration: 200, dampingRatio: 1 })); }, [value, progress]);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(progress.value, [0, 1], ['#ffffff17', '#2a977f']) }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: 22 * progress.value }] }));
  return <Pressable accessibilityRole="switch" accessibilityLabel="Enable transfers" accessibilityState={{ checked: value }} aria-checked={value}
    onTouchStart={touch} onPress={() => { feedback(); onChange(!value); }} style={styles.row}>
    <Text style={styles.label}>Enable transfers</Text><Animated.View style={[styles.track, track]}><Animated.View style={[styles.knob, knob]} /></Animated.View>
  </Pressable>;
}
const styles = StyleSheet.create({ row: { height: 52, paddingLeft: 16, paddingRight: 12, backgroundColor: colors.input, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: colors.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 }, track: { width: 64, height: 28, borderRadius: 100 },
  knob: { position: 'absolute', top: 2, left: 2, width: 38, height: 24, borderRadius: 100, backgroundColor: colors.text } });
