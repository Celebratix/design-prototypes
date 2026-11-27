import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

const widths = [156, 132, 172, 124, 164, 144, 152, 136, 176, 140, 160, 128];
export function GuestListSkeleton() {
  const pulse = useSharedValue(0.5);
  useEffect(() => {
    pulse.set(withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => cancelAnimation(pulse);
  }, [pulse]);
  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return <Animated.View testID="guest-results-loading" accessibilityRole="progressbar" accessibilityLabel="Loading guests"
    accessibilityState={{ busy: true }} pointerEvents="none" entering={FadeIn.duration(80)} exiting={FadeOut.duration(160)} style={styles.root}>
    <Animated.View accessibilityElementsHidden aria-hidden style={style}>
      {widths.map((width, index) => <View key={index} style={styles.row}>
        <View style={styles.circle} /><View style={[styles.name, { width }]} /><View style={styles.list} />
      </View>)}
    </Animated.View>
  </Animated.View>;
}
const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0 },
  row: { height: 40, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  circle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#ffffff20' },
  name: { maxWidth: '48%', height: 14, borderRadius: 7, backgroundColor: '#ffffff20' },
  list: { marginLeft: 'auto', width: 52, height: 10, borderRadius: 5, backgroundColor: '#ffffff12' },
});
