import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme';
export type ShareTicketActionProps = { url: string; title: string; onShare: () => void };
export function ShareTicketAction({ onShare }: ShareTicketActionProps) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Share link" onPress={onShare} style={styles.row}>
    <Text style={styles.label}>Share link</Text>
  </Pressable>;
}
const styles = StyleSheet.create({ row: { height: 52, justifyContent: 'center' }, label: { color: colors.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 } });
