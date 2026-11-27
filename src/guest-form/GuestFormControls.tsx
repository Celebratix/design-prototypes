import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { GlassSurface } from '../components/GlassSurface';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';

export function GuestSheetHeader({ title, onClose, onSave, trailing, saveDisabled = false, icons, subtitle, back = false }: {
  title: string; subtitle?: string; onClose: () => void; onSave?: () => void; trailing?: React.ReactNode; back?: boolean; saveDisabled?: boolean; icons?: { back: number; save: number };
}) {
  const touch = useSheetTouch(sheetTouch.control);
  return <View style={styles.header}>
    <GlassSurface interactive style={styles.glass}><Pressable accessibilityRole="button" accessibilityLabel={back ? `Back from ${title}` : `Close ${title}`}
      onTouchStart={touch} onPress={() => { feedback(); onClose(); }} style={styles.iconButton}>
      <Image source={back ? (icons?.back ?? require('../../assets/figma/guest-flow/back.svg')) : require('../../assets/figma/guest-flow/close.svg')} style={styles.icon} />
    </Pressable></GlassSurface>
    <View style={styles.titleSlot}><Text accessibilityRole="header" style={styles.title}>{title}</Text>{subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}</View>
    {trailing ?? (onSave ? <GlassSurface interactive style={styles.glass}><Pressable accessibilityRole="button" accessibilityLabel={`Save ${title.toLowerCase()}`} disabled={saveDisabled} accessibilityState={{ disabled: saveDisabled }}
      onTouchStart={touch} onPress={() => { feedback(); onSave(); }} style={[styles.iconButton, saveDisabled && { opacity: 0.4 }]}>
      <Image source={icons?.save ?? require('../../assets/figma/guest-flow/check.svg')} style={styles.icon} />
    </Pressable></GlassSurface> : <View style={styles.glass} />)}
  </View>;
}
export function GuestStepper({ value, label, minimum = 1, maximum = 20, onChange, accessibilityNoun = 'guests' }: {
  value: number; label?: string; accessibilityNoun?: string; minimum?: number; maximum?: number; onChange: (value: number) => void;
}) {
  const touch = useSheetTouch(sheetTouch.control);
  return <View style={styles.stepper}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Decrease ${accessibilityNoun}`} accessibilityState={{ disabled: value <= minimum }} disabled={value <= minimum}
      onTouchStart={touch} onPress={() => { feedback(); onChange(value - 1); }} style={[styles.stepButton, value <= minimum && styles.disabled]}>
      <Image source={require('../../assets/figma/guest-flow/minus.svg')} style={styles.icon} />
    </Pressable>
    <Text accessibilityLiveRegion="polite" style={styles.count}>{label ?? value}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`Increase ${accessibilityNoun}`} accessibilityState={{ disabled: value >= maximum }} disabled={value >= maximum}
      onTouchStart={touch} onPress={() => { feedback(); onChange(value + 1); }} style={[styles.stepButton, styles.plus, value >= maximum && styles.disabled]}>
      <Image source={require('../../assets/figma/guest-flow/plus.svg')} style={styles.icon} />
    </Pressable>
  </View>;
}
export { GuestInput } from './GuestInput';
export function InputDivider() { return <View style={styles.divider} />; }
export const formStyles = StyleSheet.create({
  scroll: { flex: 1 }, content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 20, gap: 24 },
  section: { gap: 12 }, heading: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, color: colors.text },
  group: { backgroundColor: '#ffffff12', borderRadius: 24, overflow: 'hidden' },
  inputRow: { position: 'relative' }, error: { color: colors.warning, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
});
const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  glass: { width: 44, height: 44, borderRadius: 22 }, iconButton: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 20, height: 20 }, titleSlot: { flex: 1, alignItems: 'center', justifyContent: 'center' }, subtitle: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.secondaryText }, title: { textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 20, color: colors.text },
  stepper: { height: 52, borderRadius: 56, backgroundColor: '#ffffff12', padding: 6, flexDirection: 'row', alignItems: 'center' },
  stepButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ffffff17', alignItems: 'center', justifyContent: 'center' },
  plus: { backgroundColor: '#3280ff' }, disabled: { opacity: 0.6 },
  count: { flex: 1, textAlign: 'center', color: colors.text, fontFamily: fonts.displaySemibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, fontVariant: ['tabular-nums'] },
  divider: { position: 'absolute', bottom: 0, left: 16, right: 16, height: 1, backgroundColor: '#ffffff0a' },
});
