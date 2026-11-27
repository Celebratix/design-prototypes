import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { euro } from '../sale';
import { colors, fonts } from '../theme';
import { type Visitor } from './visitorModel';
export function VisitorTransaction({ visitor, full = false }: { visitor: Visitor; full?: boolean }) {
  const rows = [['Status', 'Paid'], ['Date', visitor.date], ['Amount', euro(visitor.tickets.reduce((n, t) => n + t.cents, 0))],
    ...(full ? [['Payment method', 'ideal'], ['Source', 'Online'], ['Medium', 'Paid ads'], ['Channel', 'Meta'], ['Shop', 'Pacha Ibiza']] : [])];
  return <View style={styles.group}>{rows.map(([label, value], index) => <View key={label} style={[styles.line, index < rows.length - 1 && styles.divider]}>
    <Text style={styles.label}>{label}</Text><Text numberOfLines={1} style={styles.value}>{value}</Text>
  </View>)}</View>;
}
const styles = StyleSheet.create({ group: { backgroundColor: colors.input, borderRadius: 24, paddingHorizontal: 16, overflow: 'hidden' },
  line: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 24 }, divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { flex: 1, color: colors.secondaryText, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
  value: { maxWidth: '66%', color: colors.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, textAlign: 'right' } });
