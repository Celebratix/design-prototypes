import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

export function TopScrollBackdrop({ top, scrollY }: { top: number; scrollY: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, scrollY.value / 56)) }));
  return <Animated.View pointerEvents="none" style={[styles.position, { height: top + 100 }, style]}>
    <div style={{ position: 'absolute', inset: 0, maskImage: 'linear-gradient(black 0%, transparent 100%)', backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)' }} />
    <LinearGradient colors={['#0e0e0e', '#0e0e0eb3', '#0e0e0e0a', '#0e0e0e00']} locations={[0, 0.5, 0.95, 1]} style={StyleSheet.absoluteFill} />
  </Animated.View>;
}
const styles = StyleSheet.create({ position: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 35 } });
