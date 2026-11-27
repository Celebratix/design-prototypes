import type { SharedValue } from 'react-native-reanimated';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { CheckInMotionText } from '../guest-list/CheckInMotionText';
import type { ScanRippleOptions } from './scanRippleOptions';
import type { ScanOutcome } from './scanModel';
import { colors } from '../theme';

export type ScanStatusTextProps = { progress: SharedValue<number>; resultId: number; title: string; subtitle?: string; width: number; ripple: boolean; options: ScanRippleOptions; outcome: ScanOutcome };
export function ScanStatusText({ title, subtitle, width, resultId }: ScanStatusTextProps) {
  const reduced = useReducedMotion(), opacity = useSharedValue(0), blur = useSharedValue(reduced ? 0 : 2);
  const [ready, setReady] = useState({ title: false, subtitle: false });
  const started = useRef<number | null>(null);
  const titleReady = useCallback(() => setReady(value => value.title ? value : { ...value, title: true }), []);
  const subtitleReady = useCallback(() => setReady(value => value.subtitle ? value : { ...value, subtitle: true }), []);
  useEffect(() => {
    if (started.current === resultId || !ready.title || (subtitle && !ready.subtitle)) return;
    started.current = resultId;
    opacity.set(reduced ? 1 : 0);
    blur.set(reduced ? 0 : 2);
    opacity.set(withTiming(1, { duration: reduced ? 0 : 120 }));
    blur.set(withTiming(0, { duration: reduced ? 0 : 160 }));
  }, [ready, resultId, subtitle, reduced, opacity, blur]);
  return <View testID="scan-status-text" style={{ alignItems: 'center', gap: 4 }}>
    <CheckInMotionText variant="scan-title" width={width} opacity={opacity} blur={blur} onReady={titleReady}>{title}</CheckInMotionText>
    {subtitle && <CheckInMotionText variant="scan-subtitle" width={width} color={colors.secondaryText} opacity={opacity} blur={blur} onReady={subtitleReady}>{subtitle}</CheckInMotionText>}
  </View>;
}
