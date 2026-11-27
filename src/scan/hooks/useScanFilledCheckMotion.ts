import { useEffect } from 'react';
import { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import type { ScanOutcome } from '../scanModel';

export function useScanFilledCheckMotion(visible: boolean, resultId: number, kind: ScanOutcome) {
  const reduced = useReducedMotion(), scale = useSharedValue(1), blur = useSharedValue(0), x = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(scale); cancelAnimation(blur); cancelAnimation(x);
    x.set(0);
    if (visible && !reduced) {
      scale.set(0.8); blur.set(4);
      scale.set(withSpring(1, { duration: 160, dampingRatio: 0.85 }));
      blur.set(withTiming(0, { duration: 120 }));
      if (kind === 'error') x.set(withSequence(
        withTiming(-4, { duration: 35 }), withTiming(4, { duration: 55 }),
        withTiming(-2, { duration: 45 }), withTiming(0, { duration: 65 }),
      ));
    } else { scale.set(1); blur.set(0); }
    return () => { cancelAnimation(scale); cancelAnimation(blur); cancelAnimation(x); };
  }, [visible, resultId, kind, reduced, scale, blur, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { scale: scale.value }] }));
  return { blur, style };
}
