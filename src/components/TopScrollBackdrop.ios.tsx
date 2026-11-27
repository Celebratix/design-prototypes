import React from 'react';
import { StyleSheet, type ViewProps } from 'react-native';
import NativeMaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

// The package's legacy NativeMethods constructor type is incompatible with RN 0.88.
const MaskedView = NativeMaskedView as unknown as React.ComponentType<React.PropsWithChildren<ViewProps & { maskElement: React.ReactElement }>>;

export function TopScrollBackdrop({ top, scrollY }: { top: number; scrollY: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, scrollY.value / 56)) }));
  return <Animated.View pointerEvents="none" style={[styles.position, { height: top + 100 }, style]}>
    {/* Overlapping feathered native blur layers increase softness toward the top. */}
    {[{ intensity: 6, extent: 1 }, { intensity: 10, extent: 0.88 }, { intensity: 14, extent: 0.72 }].map(layer =>
      <MaskedView key={layer.intensity} style={StyleSheet.absoluteFill}
        maskElement={<LinearGradient colors={['#000000', '#000000', '#00000000']} locations={[0, layer.extent * 0.5, layer.extent]} style={StyleSheet.absoluteFill} />}>
        <BlurView tint="systemUltraThinMaterialDark" intensity={layer.intensity} style={StyleSheet.absoluteFill} />
      </MaskedView>)}
    <LinearGradient colors={['#0e0e0e', '#0e0e0eb3', '#0e0e0e0a', '#0e0e0e00']} locations={[0, 0.5, 0.95, 1]} style={StyleSheet.absoluteFill} />
  </Animated.View>;
}
const styles = StyleSheet.create({ position: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 35 } });
