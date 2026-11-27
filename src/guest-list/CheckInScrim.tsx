import React from 'react';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';

export function CheckInScrim({ style }: { style?: AnimatedStyle<ViewStyle> }) {
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
    <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
    <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,14,14,0.7)' }]} />
  </Animated.View>;
}
