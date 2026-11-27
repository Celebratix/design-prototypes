import type { SharedValue } from 'react-native-reanimated';
import React from 'react';
import { ScanStaticResultBadge } from './ScanStaticResultBadge';
import type { ScanRippleOptions } from './scanRippleOptions';
export type ScanSuccessBadgeProps = { progress: SharedValue<number>; size: number; visible: boolean; ripple: boolean; options: ScanRippleOptions };
export function ScanSuccessBadge({ size }: ScanSuccessBadgeProps) {
  return <ScanStaticResultBadge kind="success" size={size} />;
}
