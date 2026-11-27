import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { colors, fonts } from '../theme';
import type { ShareTicketActionProps } from './ShareTicketAction';

export function ShareTicketAction({ onShare }: ShareTicketActionProps) {
  const touch = useSheetTouch(sheetTouch.control);
  return <Pressable accessibilityRole="button" accessibilityLabel="Share link" onTouchStart={touch} onPress={onShare} style={styles.row}>
    <Text style={styles.label}>Share link</Text>
  </Pressable>;
}
const styles = StyleSheet.create({
  row: { height: 52, justifyContent: 'center' },
  label: { color: colors.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
});
