import type { SharedValue } from 'react-native-reanimated';
export type CheckInMotionTextProps = {
  children: string; width: number; variant: 'title' | 'count' | 'guest-count' | 'scan-title' | 'scan-subtitle';
  color?: string; onReady?: () => void; opacity: SharedValue<number>; blur: SharedValue<number>;
};
