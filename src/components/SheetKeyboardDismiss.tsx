import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import Animated, { type SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import { type KeyboardMotion } from '../hooks/useKeyboardMotion';
import { feedback } from '../prototype/PrototypeProvider';
import { dismissSheetKeyboard } from './useSheetDismissal';

export const sheetKeyboardAccessoryHeight = 40;
export function SheetKeyboardDismiss({ keyboard, closing }: { keyboard: KeyboardMotion; closing: SharedValue<boolean> }) {
  const position = useAnimatedStyle(() => ({ display: keyboard.height.value < -1 ? 'flex' : 'none', opacity: keyboard.progress.value, transform: [{ translateY: keyboard.height.value }] }));
  const visibility = useAnimatedProps(() => {
    const visible = keyboard.height.value < -1 && !closing.value;
    return { pointerEvents: visible ? 'box-none' as const : 'none' as const, accessibilityElementsHidden: !visible,
      importantForAccessibility: visible ? 'auto' as const : 'no-hide-descendants' as const };
  });
  return <Animated.View style={[styles.anchor, position]} animatedProps={visibility}>
    <Pressable accessibilityRole="button" accessibilityLabel="Dismiss keyboard" onPress={() => { feedback(); void dismissSheetKeyboard(); }} style={styles.button}>
      <Image source={require('../../assets/figma/guest-flow/keyboard-down.svg')} style={styles.icon} />
    </Pressable>
  </Animated.View>;
}
const styles = StyleSheet.create({
  anchor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 44, alignItems: 'flex-end', paddingRight: 14 },
  button: { width: 44, height: 44, paddingBottom: 4, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 24, height: 24 },
});
