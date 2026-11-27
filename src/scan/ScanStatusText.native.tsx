import React, { useMemo } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import { Canvas, Skia, useFont, type SkFont } from '@shopify/react-native-skia';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { fonts } from '../theme';
import { ScanStatusText as OriginalStatusText } from './ScanStatusTextBase';
import type { ScanStatusTextProps } from './ScanStatusTextBase';
import { captionPadding, ScanRippleCaptionDrawing } from './ScanRippleCaptionDrawing';
import { useScanCaptionMotion } from './hooks/useScanCaptionMotion';

function fitFont(font: SkFont | null, text: string, width: number) {
  if (!font) return null;
  const measured = font.measureText(text).width;
  if (measured <= width) return font;
  return Skia.Font(font.getTypeface() ?? undefined, Math.max(font.getSize() * 0.75, font.getSize() * width / measured));
}
export function ScanStatusText(props: ScanStatusTextProps) {
  const reduced = useReducedMotion();
  return props.ripple && !reduced ? <RippleCaption {...props} /> : <OriginalStatusText {...props} />;
}
function RippleCaption({ title, subtitle, width, options, outcome, progress, resultId }: ScanStatusTextProps) {
  const titleMeasure = useFont(require('../../assets/fonts/InterDisplay-Bold.otf'), 20);
  const subtitleMeasure = useFont(require('../../assets/fonts/Inter-Medium.ttf'), 15);
  const titleFont = useMemo(() => fitFont(titleMeasure, title, width), [titleMeasure, title, width]);
  const subtitleFont = useMemo(() => fitFont(subtitleMeasure, subtitle ?? '', width), [subtitleMeasure, subtitle, width]);
  const { nativeStyle, drawingOpacity, blur } = useScanCaptionMotion(resultId, progress, !!titleFont && !!subtitleFont);
  const height = subtitle ? 50 : 24;
  return <View testID="scan-status-text" style={{ width, height }}>
    <Animated.View testID="scan-native-caption" style={[styles.native, nativeStyle]}>
      <Animated.Text accessibilityRole="header" accessibilityLiveRegion="polite" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.title}>{title}</Animated.Text>
      {subtitle && <Animated.Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.subtitle}>{subtitle}</Animated.Text>}
    </Animated.View>
    <Canvas testID="scan-ripple-caption" pointerEvents="none" accessibilityElementsHidden
      style={{ position: 'absolute', top: -captionPadding, left: -captionPadding, width: width + captionPadding * 2, height: height + captionPadding * 2 }}>
      {titleFont && subtitleFont && <ScanRippleCaptionDrawing title={title} subtitle={subtitle} width={width} titleFont={titleFont} subtitleFont={subtitleFont} density={PixelRatio.get()}
        progress={progress} opacity={drawingOpacity} blur={blur} options={options} outcome={outcome} />}
    </Canvas>
  </View>;
}
const styles = StyleSheet.create({
  native: { ...StyleSheet.absoluteFill, gap: 4 },
  title: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 24, height: 24, textAlign: 'center', color: '#ffffff', includeFontPadding: false },
  subtitle: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, height: 22, textAlign: 'center', color: '#ffffffa3', letterSpacing: -0.06, includeFontPadding: false },
});
