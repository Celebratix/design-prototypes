import React from 'react';
import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Canvas, useImage } from '@shopify/react-native-skia';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import type { ScanFilledCheckProps } from './ScanFilledCheck';
import { scanAssets } from './scanAssets';
import { filledCheckPadding, ScanFilledCheckDrawing } from './ScanFilledCheckDrawing';
import { useScanFilledCheckMotion } from './hooks/useScanFilledCheckMotion';

export function ScanFilledCheck({ size, visible, resultId, kind }: ScanFilledCheckProps) {
  const successImage = useImage(require('../../assets/figma/scan/successFilled.png'));
  const errorImage = useImage(require('../../assets/figma/scan/errorFilled.png'));
  const image = kind === 'success' ? successImage : errorImage;
  const { blur, style } = useScanFilledCheckMotion(visible, resultId, kind);
  const drawingOpacity = useDerivedValue(() => image ? Math.max(0, Math.min(1, blur.value / 0.5)) : 0);
  const nativeStyle = useAnimatedStyle(() => ({ opacity: 1 - drawingOpacity.value }));
  return <Animated.View testID="scan-filled-check" style={[{ width: size, height: size }, style]}>
    <Animated.View style={[StyleSheet.absoluteFill, nativeStyle]}><Image source={kind === 'success' ? scanAssets.successFilled : scanAssets.errorFilled} tintColor="#ffffff" style={{ width: size, height: size }} /></Animated.View>
    <Canvas pointerEvents="none" accessibilityElementsHidden style={{ position: 'absolute', top: -filledCheckPadding, left: -filledCheckPadding, width: size + filledCheckPadding * 2, height: size + filledCheckPadding * 2 }}>
      {image && <ScanFilledCheckDrawing image={image} size={size} blur={blur} opacity={drawingOpacity} />}
    </Canvas>
  </Animated.View>;
}
