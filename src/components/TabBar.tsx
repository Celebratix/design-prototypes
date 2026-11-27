import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, fonts, motion } from '../theme';
import { GlassSurface } from './GlassSurface';

export const tabs = ['Overview', 'Scan', 'Sell', 'Guests', 'Visitors'] as const;
export type Tab = typeof tabs[number];
const tabAssets = [
  require('../../assets/figma/tab-icons/overview-chart.svg'), require('../../assets/figma/tab-icons/scan.png'),
  require('../../assets/figma/tab-icons/sell.png'), require('../../assets/figma/tab-icons/guests.png'),
  require('../../assets/figma/tab-icons/visitors.png'),
];
export function TabBar({ selected, bottom, width, onSelect }: { selected: Tab; bottom: number; width: number; onSelect: (tab: Tab) => void }) {
  const index = useSharedValue(tabs.indexOf(selected));
  const barWidth = Math.min(width - 42, 430);
  const step = (barWidth - 20) / tabs.length;
  useEffect(() => { index.value = withSpring(tabs.indexOf(selected), motion); }, [selected, index]);
  const selectionStyle = useAnimatedStyle(() => ({ transform: [{ translateX: index.value * step }] }));
  return <View style={[styles.position, { bottom, width: barWidth, left: (width - barWidth) / 2 }]}>
    <GlassSurface style={styles.surface}>
      <Animated.View pointerEvents="none" style={[styles.selection, { width: step + 12 }, selectionStyle]} />
      <View accessibilityRole="tablist" style={styles.items}>
        {tabs.map((tab, tabIndex) => <Pressable key={tab} accessibilityRole="tab" accessibilityLabel={tab} aria-selected={selected === tab} accessibilityState={{ selected: selected === tab }}
          onPress={() => onSelect(tab)} style={[styles.item, { left: 6 + tabIndex * step, width: step + 8 }]}>
          <View style={styles.iconSlot}><Image source={tab === 'Overview' && selected !== 'Overview' ? require('../../assets/figma/tab-icons/overview-inactive.svg') : tab === 'Guests' && selected !== 'Guests' ? require('../../assets/figma/tab-icons/guests-outline.png') : tab === 'Scan' && selected === 'Scan' ? require('../../assets/figma/tab-icons/active/scan.png') : tab === 'Sell' && selected === 'Sell' ? require('../../assets/figma/tab-icons/sell-selected.png') : tab === 'Visitors' && selected === 'Visitors' ? require('../../assets/figma/tab-icons/visitors-selected.png') : tabAssets[tabIndex]}
            tintColor={tab === 'Overview' || (tab === 'Guests' && selected !== 'Guests') ? undefined : selected === tab ? colors.text : colors.secondaryIcon} style={styles.icon} /></View>
          <Text style={[styles.label, { color: selected === tab ? colors.text : colors.secondaryText, fontFamily: selected === tab ? fonts.bold : fonts.semibold, fontWeight: selected === tab ? '700' : '600' }]}>{tab}</Text>
        </Pressable>)}
      </View>
    </GlassSurface>
  </View>;
}
const styles = StyleSheet.create({
  position: { position: 'absolute', height: 62, zIndex: 20 }, surface: { flex: 1, borderRadius: 1000 }, items: { flex: 1 },
  selection: { position: 'absolute', left: 4, top: 4, height: 54, borderRadius: 100, backgroundColor: colors.control },
  item: { position: 'absolute', top: 4, height: 54, alignItems: 'center', justifyContent: 'center', paddingTop: 6, paddingBottom: 7, gap: 1 },
  iconSlot: { width: '100%', height: 28, alignItems: 'center', justifyContent: 'center' }, icon: { width: 22, height: 22 },
  label: { fontFamily: fonts.semibold, fontSize: 10, lineHeight: 14, textAlign: 'center' },
});
