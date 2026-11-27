import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { OverviewCount } from './OverviewCount';
import { GlassSurface } from '../components/GlassSurface';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
export type OverviewRow = { id: string; name: string; values: (string | number)[]; color?: string };
export function OverviewCard({ title, icon, total, columns, rows }: { title: string; icon: number; total?: string; columns?: string[]; rows: OverviewRow[] }) {
  const [expanded, setExpanded] = useState(false);
  const reduced = useReducedMotion(), height = useSharedValue(0);
  const remaining = Math.max(0, rows.length - 4);
  useEffect(() => { height.set(withSpring(expanded ? remaining * 56 : 0, { duration: reduced ? 0 : 280, dampingRatio: 1, overshootClamping: true })); }, [expanded, remaining, height, reduced]);
  const extraStyle = useAnimatedStyle(() => ({ height: height.value }));
  const row = (item: OverviewRow) => <View key={item.id} style={styles.row}>
    <Text numberOfLines={1} style={[styles.label, { color: item.color ?? colors.text }]}>{item.name}</Text>
    {item.values.map((value, i) => <Text key={i} style={styles.value}>{value}</Text>)}
    {(remaining > 0 || item.id !== rows[rows.length - 1]?.id) && <Image source={require('../../assets/figma/overview/divider.svg')} style={styles.divider} />}
  </View>;
  return <GlassSurface testID={`overview-${title.toLowerCase()}`} style={[styles.card, title === 'Gender' && { paddingBottom: 4 }]}>
    <View style={styles.heading}><Image source={icon} style={{ width: 20, height: 20 }} /><Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {total && <OverviewCount total={total} />}</View>
    <View>
      {columns && <View style={styles.columns}><Text style={[styles.column, { flex: 1, textAlign: 'left' }]}>{columns[0]}</Text>{columns.slice(1).map(value => <Text key={value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[styles.column, { width: value === 'Total' ? 56 : 72 }]}>{value}</Text>)}<Image source={require('../../assets/figma/overview/divider.svg')} style={[styles.divider, { top: 0, bottom: undefined }]} /><Image source={require('../../assets/figma/overview/divider.svg')} style={styles.divider} /></View>}
      {rows.slice(0, 4).map(row)}
      {remaining > 0 && <><Animated.View pointerEvents={expanded ? 'auto' : 'none'} accessibilityElementsHidden={!expanded} aria-hidden={!expanded} style={[styles.extra, extraStyle]}>{rows.slice(4).map(row)}</Animated.View>
        <Pressable accessibilityRole="button" accessibilityLabel={`${expanded ? 'Show fewer' : 'Show more'} ${title.toLowerCase()}`} accessibilityState={{ expanded }} onPress={() => { feedback(); setExpanded(value => !value); }} style={styles.more}><Text style={styles.moreText}>{expanded ? 'Show less' : 'Show more'}</Text></Pressable></>}
    </View>
  </GlassSurface>;
}
const styles = StyleSheet.create({
  card: { borderRadius: 28, padding: 20, gap: 16 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: fonts.displayBold, fontSize: 15, lineHeight: 22, color: colors.text, letterSpacing: -0.06 },
  total: { fontFamily: fonts.displayBold, fontSize: 15, lineHeight: 18, color: colors.text }, muted: { color: colors.secondaryText },
  columns: { height: 48, flexDirection: 'row', alignItems: 'center' }, column: { width: 56, textAlign: 'right', fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.secondaryText },
  row: { height: 56, flexDirection: 'row', alignItems: 'center' }, label: { flex: 1, minWidth: 0, textAlign: 'left', fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
  value: { width: 56, textAlign: 'right', color: colors.text, fontFamily: fonts.displayBold, fontSize: 15, lineHeight: 18 },
  divider: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: 1 }, extra: { overflow: 'hidden' },
  more: { paddingTop: 16, minHeight: 34 }, moreText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18, color: colors.secondaryText },
});
