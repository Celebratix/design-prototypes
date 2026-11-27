import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';
import { clampShaderValue, type ShaderControl } from './scanRippleOptions';

export type SliderControl = Omit<ShaderControl, 'key'> & { key: string };
export function ScanShaderSlider({ control, value, onChange, onSliding, accessibilityLabel, testID }: { accessibilityLabel?: string; testID?: string; control: SliderControl; value: number; onChange: (value: number) => void; onSliding: (sliding: boolean) => void }) {
  const [width, setWidth] = useState(0);
  const fraction = (value - control.min) / (control.max - control.min);
  function update(event: GestureResponderEvent) {
    if (width > 24) onChange(clampShaderValue(control.min + Math.max(0, Math.min(1, (event.nativeEvent.locationX - 12) / (width - 24))) * (control.max - control.min), control));
  }
  return <View testID={testID ?? `shader-slider-${control.key}`} accessible accessibilityRole="adjustable" accessibilityLabel={accessibilityLabel ?? `Shader ${control.label.toLowerCase()}`}
    aria-valuemin={control.min} aria-valuemax={control.max} aria-valuenow={value} aria-valuetext={control.format(value)}
    accessibilityValue={{ min: control.min, max: control.max, now: value, text: control.format(value) }}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={e => onChange(clampShaderValue(value + (e.nativeEvent.actionName === 'increment' ? control.step : -control.step), control))}
    onLayout={e => setWidth(e.nativeEvent.layout.width)} style={styles.touch}
    onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
    onResponderGrant={e => { onSliding(true); update(e); }} onResponderMove={update}
    onResponderRelease={() => onSliding(false)} onResponderTerminate={() => onSliding(false)} onResponderTerminationRequest={() => false}>
    <View pointerEvents="none" style={styles.track}><View style={[styles.fill, { width: `${fraction * 100}%` }]} /></View>
    <View pointerEvents="none" style={[styles.thumb, { left: 2 + fraction * Math.max(0, width - 24) }]} />
  </View>;
}
const styles = StyleSheet.create({ touch: { height: 40, justifyContent: 'center' }, track: { height: 3, marginHorizontal: 12, borderRadius: 2, backgroundColor: '#ffffff26' },
  fill: { height: 3, borderRadius: 2, backgroundColor: '#ffffff' }, thumb: { position: 'absolute', top: 10, width: 20, height: 20, borderRadius: 10, backgroundColor: '#ffffff' } });
