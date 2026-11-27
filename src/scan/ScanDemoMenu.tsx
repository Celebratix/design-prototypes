import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { GlassSurface } from '../components/GlassSurface';
import { fonts } from '../theme';
import { scanDemoStates, type ScanDemoMenuProps } from './scanDemoStates';

export function ScanDemoMenu({ selected, onSelect }: ScanDemoMenuProps) {
  const [open, setOpen] = useState(false);
  return <>
    <GlassSurface style={styles.trigger}><Pressable accessibilityRole="button" accessibilityLabel="Scan demo states" aria-haspopup="menu" accessibilityState={{ expanded: open }} onPress={() => setOpen(true)} style={styles.button}><Text style={styles.label}>Demo⌄</Text></Pressable></GlassSurface>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={styles.overlay}><Pressable accessibilityLabel="Dismiss scan demo states" accessibilityRole="button" style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
        <GlassSurface accessibilityRole="menu" accessibilityLabel="Scan demo states" style={styles.menu}>
          {scanDemoStates.filter(item => item.id !== 'late-entry').map(item => <Pressable accessibilityRole="menuitem" accessibilityLabel={item.label} key={item.id} style={styles.item} onPress={() => { setOpen(false); onSelect(item.id); }}><Text style={styles.label}>{selected === item.id ? '✓  ' : ''}{item.label}</Text></Pressable>)}
          <Text style={[styles.label, { color: '#ffffff7a', paddingHorizontal: 12, paddingTop: 12, fontSize: 12 }]}>Staff decision</Text>
          <Pressable accessibilityRole="menuitem" accessibilityLabel="Late entry" style={styles.item} onPress={() => { setOpen(false); onSelect('late-entry'); }}><Text style={styles.label}>{selected === 'late-entry' ? '✓  ' : ''}Late entry</Text></Pressable>
        </GlassSurface>
      </View>
    </Modal>
  </>;
}
const styles = StyleSheet.create({ trigger: { width: 180, height: 44, borderRadius: 22 }, button: { flex: 1, alignItems: 'center', justifyContent: 'center' }, label: { fontFamily: fonts.medium, color: '#fff', fontSize: 14, lineHeight: 20 }, overlay: { flex: 1, alignItems: 'center' }, menu: { marginTop: 185, width: 240, borderRadius: 24, padding: 8 }, item: { height: 44, justifyContent: 'center', paddingHorizontal: 12 } });
