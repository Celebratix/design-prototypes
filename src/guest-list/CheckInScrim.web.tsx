import React from 'react';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { StyleSheet, type ViewStyle } from 'react-native';

export function CheckInScrim({ style }: { style?: AnimatedStyle<ViewStyle> }) {
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, {
    backgroundColor: 'rgba(14,14,14,0.7)', backdropFilter: 'blur(6px)',
  } as ViewStyle, style]} />;
}
