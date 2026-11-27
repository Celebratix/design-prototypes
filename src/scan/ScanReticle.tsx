import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { scanAssets } from './scanAssets';
import type { ScanRippleOptions } from './scanRippleOptions';
import { ScanSuccessFeedback } from './ScanSuccessFeedback';
import { ScanStatusText } from './ScanStatusText';
import { ScanResultFrame } from './ScanResultFrame';
import { ScanResultIcon } from './ScanResultIcon';
import { scanTitle, scanSubtitle, type ScanState } from './scanModel';

export function ScanReticle({ state, age, width, height, ripple, rippleOptions }: { state: ScanState; age: number; width: number; height: number; ripple: boolean; rippleOptions: ScanRippleOptions }) {
  const scale = width / 402, reduced = useReducedMotion();
  const result = state.phase === 'success' || state.phase === 'error';
  const idle = state.phase === 'idle';
  const pending = state.phase === 'scanning' && state.pendingVisible;
  const corners = useSharedValue(result ? 0 : 1), outline = useSharedValue(result ? 1 : 0), outlineScale = useSharedValue(result ? 1 : 0.94), breath = useSharedValue(1);
  const rippleProgress = useSharedValue(1);
  const filled = rippleOptions.fullScreenSuccess && result;
  const hideOutline = state.phase === 'scanning';
  const filledCaption = rippleOptions.fullScreenSuccess && state.lastResult?.outcome === 'success';
  const title = filledCaption ? state.lastResult!.ticket : scanTitle(state);
  const subtitle = state.lastResult?.outcome === 'error' ? undefined : filledCaption ? `${state.lastResult!.name} · ${age}s ago` : scanSubtitle(state, age);
  useEffect(() => {
    cancelAnimation(rippleProgress);
    if (result && (ripple || rippleOptions.fullScreenSuccess) && !reduced) {
      rippleProgress.set(0);
      rippleProgress.set(withTiming(1, { duration: rippleOptions.duration, easing: Easing.linear }));
    } else rippleProgress.set(1);
    return () => cancelAnimation(rippleProgress);
  }, [result, state.lastResult?.id, ripple, reduced, rippleOptions.duration, rippleOptions.fullScreenSuccess, rippleProgress]);
  useEffect(() => {
    corners.set(withTiming(result ? 0 : 1, { duration: reduced ? 0 : result ? 140 : 200 }));
    if (result) {
      outline.set(0); outlineScale.set(reduced ? 1 : 0.94);
      outline.set(withTiming(1, { duration: reduced ? 0 : 100 }));
      outlineScale.set(withSpring(1, { duration: reduced ? 0 : 180, dampingRatio: 0.9, overshootClamping: true }));
    } else {
      outline.set(idle ? withTiming(0, { duration: reduced ? 0 : 140 }) : 0);
      outlineScale.set(idle ? withTiming(0.98, { duration: reduced ? 0 : 140 }) : 0.94);
    }
  }, [idle, result, reduced, corners, outline, outlineScale]);
  useEffect(() => {
    cancelAnimation(breath);
    if (pending && !reduced) breath.set(withRepeat(withSequence(withTiming(0.7, { duration: 550 }), withTiming(1, { duration: 550 })), -1, false));
    else breath.set(withTiming(1, { duration: reduced ? 0 : 100 }));
    return () => cancelAnimation(breath);
  }, [pending, reduced, breath]);
  const cornerStyle = useAnimatedStyle(() => ({ opacity: corners.value * breath.value, transform: [{ scale: reduced ? 1 : 0.95 + corners.value * 0.05 }] }));
  const outlineStyle = useAnimatedStyle(() => ({ opacity: outline.value, transform: [{ scale: reduced ? 1 : outlineScale.value }] }));
  const frameSize = 280 * scale, centerY = height / 2;
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <View testID="scan-window" style={{ opacity: filled ? 0 : 1, position: 'absolute', top: centerY - 129 * scale, left: (width - 258 * scale) / 2, width: 258 * scale, height: 258 * scale }}>
      <Animated.View testID="scan-idle-corners" style={[StyleSheet.absoluteFill, cornerStyle]}>{[0, 3, 2, 1].map((assetIndex, index) => <View key={assetIndex} style={{ position: 'absolute', left: (index > 1 ? 206 : 16) * scale, top: (index === 1 || index === 2 ? 206 : 16) * scale, width: 36 * scale, height: 36 * scale, transform: [{ rotate: `${[0, -90, 180, 90][index]}deg` }] }}>
        <Image source={scanAssets.corners[assetIndex]} style={{ position: 'absolute', left: -4.5 * scale, top: -2.5 * scale, width: 45 * scale, height: 47 * scale }} />
      </View>)}</Animated.View>
    </View>
    <View style={{ opacity: hideOutline ? 0 : 1, position: 'absolute', top: centerY - frameSize / 2, left: (width - frameSize) / 2, width: frameSize, height: frameSize }}>
      <Animated.View testID="scan-outline" style={[StyleSheet.absoluteFill, outlineStyle]}>
        <ScanResultFrame progress={rippleProgress} options={rippleOptions} size={frameSize} outcome={state.outcome} ripple={ripple} visible={result} resultId={state.lastResult?.id ?? 0} />
      </Animated.View>
      <ScanResultIcon progress={rippleProgress} ripple={ripple} options={rippleOptions} kind={state.outcome} visible={result && !filled} leaving={idle} size={48 * scale} />
    </View>
    <ScanSuccessFeedback state={state} enabled={rippleOptions.fullScreenSuccess} width={width} height={height} />
    {title !== '' && <View testID="scan-result" style={[styles.result, { top: centerY + 161 * scale }]}>
      <ScanStatusText progress={rippleProgress} ripple={ripple} options={rippleOptions} outcome={state.lastResult?.outcome ?? state.outcome} key="scan-caption" resultId={state.lastResult?.id ?? 0} width={width - 40} title={title} subtitle={subtitle} />
    </View>}
  </View>;
}
const styles = StyleSheet.create({ result: { position: 'absolute', left: 20, right: 20, alignItems: 'center' } });
