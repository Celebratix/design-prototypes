import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { InsetSheet } from '../components/InsetSheet';
import { GlassSurface } from '../components/GlassSurface';
import type { ScanWaveDirection } from './scanRippleOptions';
import { colors, fonts } from '../theme';

type Props = { offline: boolean; onOffline: (value: boolean) => void; fullScreenSuccess: boolean; onFullScreenSuccess: (value: boolean) => void; direction: ScanWaveDirection; onDirection: (value: ScanWaveDirection) => void; open: boolean; haptics: boolean; autoReset: boolean; ripple: boolean; onRipple: (value: boolean) => void; onHaptics: (value: boolean) => void; onAutoReset: (value: boolean) => void; onClose: () => void };
export function ScanSettingsSheet({ offline, onOffline, open, fullScreenSuccess, onFullScreenSuccess, direction, onDirection, haptics, autoReset, ripple, onRipple, onHaptics, onAutoReset, onClose }: Props) {
  return <InsetSheet open={open} onClose={onClose} height={ripple ? 680 : 584} bottomSafeArea={false} label="Scanner settings">
    <View style={styles.header}><GlassSurface interactive style={styles.close}><Pressable accessibilityRole="button" accessibilityLabel="Close scanner settings" onPress={onClose} style={styles.touch}><Image source={require('../../assets/figma/filters/close.svg')} style={{ width: 20, height: 20 }} /></Pressable></GlassSurface><Text accessibilityRole="header" style={styles.title}>Scanner settings</Text><View style={styles.close} /></View>
    <View style={styles.content}>
      <View style={styles.row}><Text style={styles.label}>Offline mode</Text><Switch accessibilityLabel="Offline mode" value={offline} onValueChange={onOffline} /></View>
      <View style={styles.row}><Text style={styles.label}>Haptic feedback</Text><Switch accessibilityLabel="Haptic feedback" value={haptics} onValueChange={onHaptics} /></View>
      <View style={styles.row}><View style={{ flex: 1 }}><Text style={styles.label}>Scan next automatically</Text><Text style={styles.hint}>Ready 2 seconds after a successful scan</Text></View><Switch accessibilityLabel="Scan next automatically" value={autoReset} onValueChange={onAutoReset} /></View>
      <View style={styles.row}><View style={{ flex: 1 }}><Text style={styles.label}>Filled scan results</Text><Text style={styles.hint}>Turn off for outline feedback</Text></View><Switch accessibilityLabel="Filled scan results" value={fullScreenSuccess} onValueChange={onFullScreenSuccess} /></View>
      <View style={styles.row}><Text style={styles.label}>Ripple effect</Text><Switch accessibilityLabel="Ripple effect" value={ripple} onValueChange={onRipple} /></View>
      {ripple && <View testID="scan-wave-direction" style={styles.directionSection}>
        <Text style={styles.label}>Shader wave direction</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Shader wave direction" style={styles.directionOptions}>
          {([{ value: 'center', label: 'Center outward' }, { value: 'top-down', label: 'Top to bottom' }] as const).map(item => <Pressable key={item.value}
            accessibilityRole="radio" accessibilityLabel={item.label} accessibilityState={{ checked: direction === item.value }} aria-checked={direction === item.value}
            onPress={() => onDirection(item.value)} style={({ pressed }) => [styles.directionButton, direction === item.value && styles.directionSelected, pressed && styles.directionPressed]}>
            <Text style={[styles.directionText, direction === item.value && styles.directionTextSelected]}>{item.label}</Text>
          </Pressable>)}
        </View>
      </View>}
      <Pressable accessibilityRole="button" onPress={onClose} style={styles.done}><Text style={styles.doneText}>Done</Text></Pressable>
    </View>
  </InsetSheet>;
}
const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginBottom: 24 }, close: { width: 44, height: 44, borderRadius: 22 }, touch: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 20, color: colors.text, textAlign: 'center' }, content: { paddingHorizontal: 20, paddingBottom: 20 },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, justifyContent: 'space-between' }, label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.text }, hint: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.secondaryText },
  directionSection: { gap: 8, paddingTop: 8, paddingBottom: 8 }, directionOptions: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: 16, backgroundColor: '#ffffff0a' },
  directionButton: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, directionSelected: { backgroundColor: '#ffffff1f' }, directionPressed: { opacity: 0.7 },
  directionText: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.secondaryText }, directionTextSelected: { color: colors.text },
  done: { marginTop: 24, height: 52, borderRadius: 26, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' }, doneText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.background },
});
