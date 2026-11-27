import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useDerivedValue, withSpring } from 'react-native-reanimated';
import { GlassSurface } from './GlassSurface';
export type SearchActionProps = { active: boolean; addLabel?: string; onPress: () => void };
export function SearchActionButtonFallback({ active, onPress, addLabel = 'Add guest' }: SearchActionProps) {
  const progress = useDerivedValue(() => withSpring(active ? 1 : 0, { duration: 200, dampingRatio: 0.85 }));
  const plus = useAnimatedStyle(() => ({ opacity: 1 - progress.value, transform: [{ rotate: `${progress.value * 45}deg` }] }));
  const close = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ rotate: `${(progress.value - 1) * 45}deg` }] }));
  return <GlassSurface interactive style={styles.glass}>
    <Pressable accessibilityRole="button" accessibilityLabel={active ? 'Close search' : addLabel} onPress={onPress} style={styles.button}>
      <View style={styles.icon}>
        <Animated.View style={[StyleSheet.absoluteFill, plus]}><Image source={require('../../assets/figma/search/plus.png')} style={styles.icon} /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, close]}><Image source={require('../../assets/figma/search/close.svg')} style={styles.icon} /></Animated.View>
      </View>
    </Pressable>
  </GlassSurface>;
}
const styles = StyleSheet.create({ glass: { width: 44, height: 44, borderRadius: 22 }, button: { flex: 1, alignItems: 'center', justifyContent: 'center' }, icon: { width: 20, height: 20 } });
