import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { InsetSheet } from '../components/InsetSheet';
import { GlassSurface } from '../components/GlassSurface';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { fonts } from '../theme';
import { ScanLateEntryRow } from './ScanLateEntryRow';

type Props = { open: boolean; name: string; ticket: string; onClose: () => void; onAdmit: () => void; onReject: () => void };
export function ScanLateEntry(props: Props) {
  return <InsetSheet open={props.open} onClose={props.onClose} height={512} bottomSafeArea={false} bottomInset={6} blurBackdrop grabber label="Late entry">
    <LateEntryContent {...props} />
  </InsetSheet>;
}
function LateEntryContent({ name, ticket, onClose, onAdmit, onReject }: Props) {
  const touch = useSheetTouch(sheetTouch.control);
  return <View testID="scan-late-entry" style={styles.content}>
    <View style={styles.header}>
      <GlassSurface style={styles.close}><Pressable accessibilityRole="button" accessibilityLabel="Close late entry" onTouchStart={touch} onPress={onClose} style={styles.closeTouch}><Image source={require('../../assets/figma/scan/late-entry-close.svg')} style={{ width: 20, height: 20 }} /></Pressable></GlassSurface>
      <Text accessibilityRole="header" style={styles.title}>Late entry</Text><View style={styles.close} />
    </View>
    <View style={styles.rows}>
      <ScanLateEntryRow first label="Visitor" value={name} />
      <ScanLateEntryRow label="Ticket" value={ticket} />
      <ScanLateEntryRow label="Entry until" value="Sun, 22 Nov · 00:00" />
      <ScanLateEntryRow label="Late entry fee" value="€10.00" />
    </View>
    <View style={styles.footer}>
      <BlurView pointerEvents="none" intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
      <Pressable accessibilityRole="button" accessibilityLabel="Charge €10.00" onTouchStart={touch} onPress={() => { feedback(); onAdmit(); }} style={styles.primary}><Text style={styles.primaryLabel}>Charge €10.00</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Deny late entry" onTouchStart={touch} onPress={() => { feedback(); onReject(); }} style={styles.secondary}><Text style={styles.secondaryLabel}>Deny entry</Text></Pressable>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  content: { flex: 1 }, header: { paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 12 }, close: { width: 44, height: 44, borderRadius: 22 }, closeTouch: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 20, color: '#fff' }, rows: { paddingHorizontal: 20, paddingTop: 16 },
  footer: { marginTop: 20, paddingTop: 16, paddingHorizontal: 20, paddingBottom: 24, gap: 12 }, primary: { height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }, secondary: { height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff17' },
  primaryLabel: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: '#0e0e0e' }, secondaryLabel: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: '#fff' },
});
