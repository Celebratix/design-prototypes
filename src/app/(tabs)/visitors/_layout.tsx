import React from 'react';
import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { colors } from '../../../theme';
export const unstable_settings = { anchor: 'index' };
export default function VisitorsLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
    <Stack.Screen name="index" />
    <Stack.Screen name="[id]" options={{ animation: Platform.OS === 'ios' ? 'simple_push' : 'slide_from_right', animationDuration: 250, gestureDirection: 'horizontal', animationMatchesGesture: true }} />
  </Stack>;
}
