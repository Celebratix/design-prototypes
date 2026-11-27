import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { GlassSurface } from '../components/GlassSurface';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';

export function GuestFormHeader({ picking, progress, onClose, onBack, onSave }: {
  picking: boolean; progress: SharedValue<number>; onClose: () => void; onBack: () => void; onSave: () => void;
}) {
  const touch = useSheetTouch(sheetTouch.control);
  const closeStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value, transform: [{ rotate: `${-15 * progress.value}deg` }] }));
  const backStyle = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ rotate: `${15 * (1 - progress.value)}deg` }] }));
  const formTitle = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - progress.value * 1.6), transform: [{ translateY: -4 * progress.value }] }));
  const listTitle = useAnimatedStyle(() => ({ opacity: Math.max(0, (progress.value - 0.25) / 0.75), transform: [{ translateY: 4 * (1 - progress.value) }] }));
  const saveStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));
  return <View style={styles.header}>
    <GlassSurface interactive style={styles.glass}>
      <Pressable accessibilityRole="button" accessibilityLabel={picking ? 'Back from Guestlist' : 'Close New guest'} onTouchStart={touch}
        onPress={() => { feedback(); if (picking || progress.get() > 0.15) onBack(); else onClose(); }} style={styles.button}>
        <Animated.View pointerEvents="none" style={[styles.iconLayer, closeStyle]}><Image source={require('../../assets/figma/guest-flow/close.svg')} style={styles.icon} /></Animated.View>
        <Animated.View pointerEvents="none" style={[styles.iconLayer, backStyle]}><Image source={require('../../assets/figma/guest-flow/back.svg')} style={styles.icon} /></Animated.View>
      </Pressable>
    </GlassSurface>
    <View accessibilityRole="header" accessibilityLabel={picking ? 'Guestlist' : 'New guest'} style={styles.titleSlot}>
      <Animated.View aria-hidden accessibilityElementsHidden pointerEvents="none" style={[styles.titleLayer, formTitle]}><Text style={styles.title}>New guest</Text></Animated.View>
      <Animated.View aria-hidden accessibilityElementsHidden pointerEvents="none" style={[styles.titleLayer, listTitle]}><Text style={styles.title}>Guestlist</Text></Animated.View>
    </View>
    <View style={styles.glass}>
    <Animated.View pointerEvents={picking ? 'none' : 'auto'} aria-hidden={picking} accessibilityElementsHidden={picking} style={[styles.glass, saveStyle]}>
      <GlassSurface interactive style={styles.glass}><Pressable accessibilityRole="button" accessibilityLabel="Save new guest" onTouchStart={touch}
        onPress={() => { feedback(); onSave(); }} style={styles.button}>
        <Image source={require('../../assets/figma/guest-flow/check.svg')} style={styles.icon} />
      </Pressable></GlassSurface>
    </Animated.View>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  glass: { width: 44, height: 44, borderRadius: 22 }, button: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconLayer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' }, icon: { width: 20, height: 20 },
  titleSlot: { flex: 1, height: 20 }, titleLayer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 20, color: colors.text },
});
