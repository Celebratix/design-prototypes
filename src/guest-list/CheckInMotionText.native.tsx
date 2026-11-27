import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurMask, Canvas, Group, Text, useFont } from '@shopify/react-native-skia';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import { fonts } from '../theme';
import type { CheckInMotionTextProps } from './CheckInMotionText.types';

const padding = 24;
export function CheckInMotionText({ children, width, variant, opacity, blur, onReady, color = '#fff' }: CheckInMotionTextProps) {
  const title = variant === 'title' || variant === 'scan-title', size = variant === 'scan-title' ? 20 : variant === 'scan-subtitle' ? 15 : title ? 24 : variant === 'guest-count' ? 15 : 17, lineHeight = title ? 24 : 22;
  const nativeLineHeight = variant === 'title' ? 30 : lineHeight;
  const asset = variant === 'scan-subtitle' ? require('../../assets/fonts/Inter-Medium.ttf') : title ? require('../../assets/fonts/InterDisplay-Bold.otf') : require('../../assets/fonts/InterDisplay-SemiBold.otf');
  const measureFont = useFont(asset, size);
  const measured = measureFont?.measureText(children).width ?? 0;
  const font = useFont(asset, measured > width ? Math.max(size * 0.75, size * width / measured) : size);
  useEffect(() => { if (font) onReady?.(); }, [font, onReady]);
  const nativeStyle = useAnimatedStyle(() => ({
    opacity: opacity.value * (1 - (font ? Math.max(0, Math.min(1, blur.value / 2)) : 0)),
  }));
  const drawingOpacity = useDerivedValue(() => opacity.value * Math.max(0, Math.min(1, blur.value / 2)));
  const bounds = font?.measureText(children);
  const metrics = font?.getMetrics();
  return <View accessible accessibilityRole={title ? 'header' : undefined} accessibilityLabel={children}
    accessibilityLiveRegion={variant === 'scan-title' ? 'polite' : title || variant === 'scan-subtitle' ? undefined : 'polite'} style={{ width, height: lineHeight, justifyContent: 'center' }}>
    <Animated.Text accessibilityElementsHidden aria-hidden numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}
      style={[{ width, height: nativeLineHeight, lineHeight: nativeLineHeight, textAlign: 'center', color,
        fontFamily: variant === 'scan-subtitle' ? fonts.medium : title ? fonts.displayBold : fonts.displaySemibold, fontSize: size, letterSpacing: variant === 'scan-subtitle' ? -0.03 : variant === 'title' ? -0.24 : 0,
        fontVariant: ['tabular-nums'], includeFontPadding: false }, nativeStyle]}>{children}</Animated.Text>
    {font && bounds && metrics && <Canvas pointerEvents="none" accessibilityElementsHidden style={styles.canvas}>
      <Group opacity={drawingOpacity}>
        <BlurMask blur={blur} style="normal" />
        <Text text={children} font={font} color={color} x={padding + (width - bounds.width) / 2 - bounds.x}
          y={padding + (lineHeight - metrics.descent - metrics.ascent) / 2} />
      </Group>
    </Canvas>}
  </View>;
}
const styles = StyleSheet.create({ canvas: { position: 'absolute', left: -padding, right: -padding, top: -padding, bottom: -padding } });
