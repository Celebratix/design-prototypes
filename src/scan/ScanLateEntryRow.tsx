import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { fonts } from '../theme';
export function ScanLateEntryRow({ label, value, first = false }: { label: string; value: string; first?: boolean }) {
  return <View style={styles.row}>
    {first && <Image source={require('../../assets/figma/scan/late-entry-divider-top.svg')} style={[styles.divider, { top: 0 }]} />}
    <Text style={styles.label}>{label}</Text><Text numberOfLines={1} style={styles.value}>{value}</Text>
    <Image source={require('../../assets/figma/scan/late-entry-divider.svg')} style={[styles.divider, { bottom: 0 }]} />
  </View>;
}
const styles = StyleSheet.create({ row: { height: 64, flexDirection: 'row', alignItems: 'center', gap: 16 }, label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: '#ffffffa3' }, value: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: '#fff', textAlign: 'right' }, divider: { position: 'absolute', left: 0, right: 0, width: '100%', height: 1 } });
