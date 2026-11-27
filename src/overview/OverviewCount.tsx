import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
export function OverviewCount({ total }: { total: string }) {
  const [value, maximum] = total.split(' / ');
  return <View style={styles.row}><Text style={styles.value}>{value}</Text><Text style={styles.slash}>/</Text><Text style={[styles.value, styles.muted]}>{maximum}</Text></View>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 5, alignItems: 'center' }, value: { fontFamily: fonts.displayBold, fontSize: 15, lineHeight: 18, color: colors.text }, slash: { fontFamily: fonts.displayBold, fontSize: 13, lineHeight: 18, color: colors.secondaryText }, muted: { color: colors.secondaryText } });
