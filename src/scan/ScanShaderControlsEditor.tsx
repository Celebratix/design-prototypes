import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GlassSurface } from '../components/GlassSurface';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
import { clampShaderValue, defaultScanRippleOptions, shaderControls, type ScanRippleOptions } from './scanRippleOptions';
import { ScanShaderSlider } from './ScanShaderSlider';

export function ScanShaderControlsEditor({ top, value, onChange }: { top: number; value: ScanRippleOptions; onChange: (value: ScanRippleOptions) => void }) {
  const [sliding, setSliding] = useState(false);
  return <View testID="scan-shader-controls" style={[styles.position, { top }]}><GlassSurface style={styles.panel}>
    <View style={styles.header}><Text style={styles.heading}>Shader controls</Text><Pressable accessibilityRole="button" accessibilityLabel="Reset shader controls" onPress={() => { feedback(); onChange(defaultScanRippleOptions); }} hitSlop={4} style={styles.reset}><Text style={styles.resetText}>Reset</Text></Pressable></View>
    <ScrollView testID="shader-controls-scroll" horizontal scrollEnabled={!sliding} showsHorizontalScrollIndicator contentContainerStyle={styles.columns} style={styles.scroll}>
      {shaderControls.map(control => <View key={control.key} style={styles.column}>
        <View style={styles.caption}><Text style={styles.label}>{control.label}</Text><Text style={styles.value}>{control.format(value[control.key])}</Text></View>
        <ScanShaderSlider control={control} value={value[control.key]} onChange={next => onChange({ ...value, [control.key]: next })} onSliding={setSliding} />
        <View style={styles.buttons}>{[-1, 1].map(delta => {
          const disabled = delta < 0 ? value[control.key] <= control.min : value[control.key] >= control.max;
          return <Pressable key={delta} accessibilityRole="button" accessibilityLabel={`${delta < 0 ? 'Decrease' : 'Increase'} shader ${control.label.toLowerCase()}`} disabled={disabled}
            onPress={() => { feedback(); onChange({ ...value, [control.key]: clampShaderValue(value[control.key] + delta * control.step, control) }); }}
            style={({ pressed }) => [styles.button, disabled && styles.disabled, pressed && styles.pressed]}><Text style={styles.symbol}>{delta < 0 ? '−' : '+'}</Text></Pressable>;
        })}</View>
      </View>)}
    </ScrollView>
  </GlassSurface></View>;
}
const styles = StyleSheet.create({
  position: { position: 'absolute', left: 20, right: 20 }, panel: { borderRadius: 20, overflow: 'hidden' },
  header: { paddingLeft: 16, paddingRight: 8, height: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { fontFamily: fonts.semibold, fontSize: 11, color: colors.secondaryText }, reset: { paddingHorizontal: 8, minHeight: 32, justifyContent: 'center' }, resetText: { fontFamily: fonts.medium, fontSize: 11, color: colors.text },
  scroll: { height: 112 }, columns: { paddingHorizontal: 12, paddingBottom: 10, gap: 14 }, column: { width: 152 },
  caption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 20, gap: 4 }, label: { fontFamily: fonts.medium, fontSize: 11, color: colors.secondaryText },
  value: { fontFamily: fonts.semibold, fontSize: 12, color: colors.text, fontVariant: ['tabular-nums'] },
  buttons: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 }, button: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff0a' },
  symbol: { fontFamily: fonts.medium, fontSize: 21, lineHeight: 26, color: colors.text }, disabled: { opacity: 0.25 }, pressed: { backgroundColor: '#ffffff24' },
});
