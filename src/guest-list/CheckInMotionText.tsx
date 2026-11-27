import React, { useEffect } from 'react';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { fonts } from '../theme';
import type { CheckInMotionTextProps } from './CheckInMotionText.types';
export function CheckInMotionText({ children, width, variant, opacity, blur, onReady, color = '#fff' }: CheckInMotionTextProps) {
  useEffect(() => { onReady?.(); }, [onReady]);
  const title = variant === 'title' || variant === 'scan-title';
  const motion = useAnimatedStyle(() => ({ opacity: opacity.value, filter: `blur(${blur.value}px)` }));
  return <Animated.Text accessibilityRole={title ? 'header' : undefined} accessibilityLiveRegion={variant === 'scan-title' ? 'polite' : title || variant === 'scan-subtitle' ? undefined : 'polite'}
    numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[{
      width, height: title ? 24 : 22, textAlign: 'center', color,
      fontFamily: variant === 'scan-subtitle' ? fonts.medium : title ? fonts.displayBold : fonts.displaySemibold, fontSize: variant === 'scan-title' ? 20 : variant === 'scan-subtitle' ? 15 : title ? 24 : variant === 'guest-count' ? 15 : 17,
      lineHeight: title ? 24 : 22, letterSpacing: variant === 'scan-subtitle' ? -0.03 : variant === 'title' ? -0.24 : 0, fontVariant: ['tabular-nums'],
    }, motion]}>{children}</Animated.Text>;
}
