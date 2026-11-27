import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { GlassSurface } from '../components/GlassSurface';
import { feedback } from '../prototype/PrototypeProvider';
import { fonts } from '../theme';

type Props = { top: number; value: boolean; onChange: (value: boolean) => void };
export function ScanOfflineToggle({ top, value, onChange }: Props) {
  return <View style={[styles.position, { top }]}>
    <GlassSurface style={styles.surface}>
      <Text style={styles.label}>Offline mode</Text>
      <Switch accessibilityLabel="Offline mode preview" value={value} onValueChange={next => { feedback(); onChange(next); }} />
    </GlassSurface>
  </View>;
}
const styles = StyleSheet.create({
  position: { position: 'absolute', left: 24, right: 24, alignItems: 'center' },
  surface: { minHeight: 48, borderRadius: 28, paddingHorizontal: 16, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 14 },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: '#ffffff' },
});
