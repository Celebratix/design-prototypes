import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { assets, colors, fonts, motion } from '../theme';
import { event } from '../sale';
import type { EventOption } from '../events';
import { GlassSurface } from './GlassSurface';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
type Props = { top: number; width: number; scrollY: SharedValue<number>; open: boolean; compact?: boolean; horizontalInset?: number; subtitle?: string; selectedEvent?: EventOption; pickerOpen?: boolean; onToggle: () => void };
export function EventPill({ top, width, scrollY, open, compact = false, horizontalInset = 16, subtitle, selectedEvent, pickerOpen, onToggle }: Props) {
  const reveal = useSharedValue(0);
  const compactProgress = useSharedValue(compact ? 1 : 0);
  useEffect(() => { reveal.value = withSpring(open ? 1 : 0, motion); }, [open, reveal]);
  useEffect(() => { compactProgress.value = withSpring(compact ? 1 : 0, motion); }, [compact, compactProgress]);
  // Only morph the width: 36px artwork keeps its 8px inset in both states.
  const surfaceStyle = useAnimatedStyle(() => {
    const small = Math.max(0, Math.min(1, compactProgress.value));
    const scrollCollapse = interpolate(scrollY.value, [12, 92], [0, 1], Extrapolation.CLAMP);
    const collapsed = (small + (1 - small) * scrollCollapse) * (1 - reveal.value);
    return { width: width - 2 * horizontalInset - collapsed * (width - 2 * horizontalInset - 52), height: 52 + reveal.value * 190, borderRadius: 26 };
  });
  const titleStyle = useAnimatedStyle(() => {
    const small = Math.max(0, Math.min(1, compactProgress.value));
    return { opacity: 1 - (small + (1 - small) * interpolate(scrollY.value, [12, 66], [0, 1], Extrapolation.CLAMP)) * (1 - reveal.value) };
  });
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${reveal.value * 90}deg` }] }));
  const detailsStyle = useAnimatedStyle(() => ({ opacity: reveal.value, transform: [{ translateY: (1 - reveal.value) * -8 }] }));
  return <Animated.View style={[styles.position, { top, left: horizontalInset }, surfaceStyle]}>
    <GlassSurface interactive={!open} style={styles.surface}>
      <View style={styles.clip}>
        <AnimatedPressable accessibilityRole="button" accessibilityLabel="Choose event" aria-expanded={pickerOpen ?? open} accessibilityState={{ expanded: pickerOpen ?? open }} onPress={onToggle} style={[styles.header, { width: width - 2 * horizontalInset }]}>
          <Image source={selectedEvent?.image ?? assets.event} style={styles.thumbnail} contentFit="cover" />
          <Animated.View style={[styles.titleBlock, titleStyle]}>
            <View style={styles.titleRow}>
              <Text numberOfLines={1} style={styles.title}>{selectedEvent?.name ?? event.name}</Text>
              <Animated.View style={chevronStyle}><Image source={assets.chevron} style={styles.chevron} /></Animated.View>
            </View>
            <Text style={styles.subtitle}>{subtitle ?? (selectedEvent && selectedEvent.id !== 'music-on' ? selectedEvent.date : 'Today · 206 / 1,500')}</Text>
          </Animated.View>
        </AnimatedPressable>
        <Animated.View pointerEvents={open ? 'auto' : 'none'} aria-hidden={!open} accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'} style={[styles.details, { width: width - 2 * horizontalInset }, detailsStyle]}>
          <Text style={styles.eyebrow}>Current event</Text>
          <Text style={styles.detailTitle}>{selectedEvent?.name ?? event.name}</Text>
          <Text style={styles.detailDate}>Today</Text>
          <View style={styles.capacityRow}><Text style={styles.detailDate}>Capacity</Text><Text style={styles.capacity}>206 / 1,500</Text></View>
          <View style={styles.track}><View style={styles.fill} /></View>
          <Pressable accessibilityRole="button" onPress={onToggle} style={styles.done}><Text style={styles.doneText}>Done</Text></Pressable>
        </Animated.View>
      </View>
    </GlassSurface>
  </Animated.View>;
}
const styles = StyleSheet.create({
  position: { position: 'absolute', left: 16, zIndex: 40 },
  surface: { flex: 1, borderRadius: 26 }, clip: { flex: 1, borderRadius: 26, overflow: 'hidden' },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', paddingLeft: 8, paddingRight: 21, gap: 10 },
  thumbnail: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: '#ffffff14' },
  titleBlock: { flex: 1, gap: 2, justifyContent: 'center', height: 36 },
  titleRow: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  title: { fontFamily: fonts.displayBold, fontSize: 13, lineHeight: 18, letterSpacing: -0.052, color: colors.text, flexShrink: 1 },
  chevron: { width: 12, height: 12, marginTop: 1 },
  subtitle: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, letterSpacing: -0.024, color: colors.secondaryText },
  details: { paddingHorizontal: 20, paddingTop: 12 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 16, color: colors.secondaryText, marginBottom: 8 },
  detailTitle: { fontFamily: fonts.displaySemibold, fontSize: 17, lineHeight: 23, color: colors.text },
  detailDate: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.secondaryText },
  capacityRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  capacity: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.text, fontVariant: ['tabular-nums'] },
  track: { height: 4, backgroundColor: '#ffffff12', borderRadius: 2, marginTop: 8 },
  fill: { height: 4, width: `${event.count / event.capacity * 100}%`, backgroundColor: '#ffffffa3', borderRadius: 2 },
  done: { alignSelf: 'flex-end', paddingVertical: 14, paddingLeft: 24 },
  doneText: { fontFamily: fonts.semibold, color: colors.text, fontSize: 13, lineHeight: 18 },
});
