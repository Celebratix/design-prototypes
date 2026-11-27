import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

// Matches the fill shader's center reveal: 168pt reaches all rounded corners.
export function useScanFillReveal(size: number, progress: SharedValue<number>) {
  return useAnimatedStyle(() => {
    const diameter = size * (336 / 258) * Math.max(0, Math.min(1, progress.value));
    return { left: (size - diameter) / 2, top: (size - diameter) / 2, width: diameter, height: diameter, borderRadius: diameter / 2 };
  });
}
