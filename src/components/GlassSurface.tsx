import React from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { glassAppearance } from './glassAppearance';
import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

export function GlassSurface({ children, style, interactive = false, effectVisible = true, ...props }: ViewProps & { interactive?: boolean; effectVisible?: boolean }) {
  const nativeGlass = Platform.OS === 'ios' && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();
  if (nativeGlass) {
    return <GlassView {...props} style={style} glassEffectStyle={{ style: effectVisible ? 'regular' : 'none', animate: true, animationDuration: 0.12 }} colorScheme="dark" isInteractive={interactive}>{children}</GlassView>;
  }
  return <View {...props} style={[styles.fallback, style, !effectVisible && { opacity: 0 }]}>
    <BlurView pointerEvents="none" intensity={40} tint="systemChromeMaterialDark" style={StyleSheet.absoluteFill} />
    {children}
  </View>;
}
const styles = StyleSheet.create({
  fallback: { backgroundColor: glassAppearance.fallbackFill, borderWidth: StyleSheet.hairlineWidth, borderColor: glassAppearance.border, overflow: 'hidden' },
});
