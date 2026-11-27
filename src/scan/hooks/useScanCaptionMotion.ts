import { useEffect } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { cancelAnimation, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

export function useScanCaptionMotion(resultId: number, progress: SharedValue<number>, hasFonts: boolean) {
  const opacity = useSharedValue(0), blur = useSharedValue(2);
  useEffect(() => {
    opacity.set(0); blur.set(2);
    opacity.set(withTiming(1, { duration: 100 }));
    blur.set(withTiming(0, { duration: 140 }));
    return () => { cancelAnimation(opacity); cancelAnimation(blur); };
  }, [resultId, opacity, blur]);
  const shaderWeight = useDerivedValue(() => {
    if (!hasFonts) return 0;
    const entrance = Math.max(0, Math.min(1, blur.value / 2));
    const ripple = Math.max(0, Math.min(1, (1 - progress.value) / 0.08));
    return Math.max(entrance, ripple);
  });
  const drawingOpacity = useDerivedValue(() => opacity.value * shaderWeight.value);
  const nativeStyle = useAnimatedStyle(() => ({ opacity: opacity.value * (1 - shaderWeight.value) }));
  return { blur, drawingOpacity, nativeStyle };
}
