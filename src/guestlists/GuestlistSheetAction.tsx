import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';

export const SharedGuestlistAction = createContext(false);

export function GuestlistSheetAction({ label, accessibilityLabel = label, onPress, labelContent }: { label: string; accessibilityLabel?: string; onPress: () => void; labelContent?: React.ReactNode }) {
  const touch = useSheetTouch(sheetTouch.control);
  const shared = useContext(SharedGuestlistAction);
  if (shared) return <View style={{ height: 85, flexShrink: 0 }} />;
  return <View style={styles.footer}>
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onTouchStart={touch}
      onPress={() => { feedback(); onPress(); }} style={styles.button}>{labelContent ?? <Text style={styles.text}>{label}</Text>}</Pressable>
  </View>;
}
const styles = StyleSheet.create({
  footer: { flexShrink: 0, paddingHorizontal: 20, paddingTop: 17, paddingBottom: 20, backgroundColor: '#212121' },
  button: { height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff17' },
  text: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
});
