import React, { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { GlassSurface } from '../components/GlassSurface';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { colors } from '../theme';
import type { GuestlistMenuProps } from './GuestlistMenu.types';

const actions = [
  { id: 'new', label: 'New guestlist', icon: require('../../assets/figma/guestlist-menu/circle-plus.svg') },
  { id: 'edit', label: 'Edit guestlists', icon: require('../../assets/figma/guestlist-menu/edit.svg') },
] as const;
export function GuestlistMenuFallback({ variant = 'ghost', onAction }: GuestlistMenuProps) {
  const trigger = useRef<React.ComponentRef<typeof View>>(null);
  const touch = useSheetTouch(sheetTouch.control);
  const { height } = useWindowDimensions();
  const [anchor, setAnchor] = useState<{ top: number; right: number } | null>(null);
  const glass = variant === 'glass';
  function open() {
    feedback();
    trigger.current?.measureInWindow((_x, y, _w, h) => {
      setAnchor({ top: Math.max(12, Math.min(y + h + (glass ? 20 : 0), height - 112)), right: 17 });
    });
  }
  const button = <Pressable ref={trigger} accessibilityRole="button" accessibilityLabel="Manage guestlists" accessibilityHint="Opens guestlist actions."
    aria-haspopup="menu" accessibilityState={{ expanded: anchor !== null }} onTouchStart={touch} onPress={open}
    style={[styles.trigger, glass ? styles.glassTrigger : styles.ghostTrigger]}>
    <Image source={glass ? require('../../assets/figma/guestlist-menu/more-header.svg') : require('../../assets/figma/guestlist-menu/more.svg')}
      style={glass ? styles.headerIcon : styles.icon} />
  </Pressable>;
  return <>
    {glass ? <GlassSurface interactive style={styles.glass}>{button}</GlassSurface> : button}
    <Modal visible={anchor !== null} transparent animationType="none" presentationStyle="overFullScreen" statusBarTranslucent onRequestClose={() => setAnchor(null)}>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss guestlist actions" onPress={() => setAnchor(null)} style={StyleSheet.absoluteFill} />
        {anchor && <Animated.View entering={ZoomIn.duration(180).springify().dampingRatio(1)}
          style={[styles.menuPosition, anchor]}>
          <GlassSurface accessibilityRole="menu" accessibilityLabel="Guestlist actions" style={styles.menu}>
            <Animated.View entering={FadeIn.duration(120)}>
              {actions.map(action => <Pressable key={action.id} accessibilityRole="menuitem" accessibilityLabel={action.label}
                onPress={() => { feedback(); setAnchor(null); onAction?.(action.id); }} style={styles.item}>
                <Image source={action.icon} style={styles.actionIcon} /><Text style={styles.label}>{action.label}</Text>
              </Pressable>)}
            </Animated.View>
          </GlassSurface>
        </Animated.View>}
      </View>
    </Modal>
  </>;
}
const styles = StyleSheet.create({
  trigger: { justifyContent: 'center' }, ghostTrigger: { width: 40, height: 40, alignItems: 'flex-end', paddingLeft: 8 },
  glassTrigger: { width: 44, height: 44, alignItems: 'center' }, glass: { width: 44, height: 44, borderRadius: 22 },
  icon: { width: 24, height: 24 }, actionIcon: { width: 20, height: 20 }, headerIcon: { width: 20, height: 20 },
  overlay: { flex: 1 }, menuPosition: { position: 'absolute', width: 238 },
  menu: { height: 100, borderRadius: 34, paddingVertical: 10, paddingHorizontal: 16 },
  item: { height: 40, flexDirection: 'row', alignItems: 'center', paddingLeft: 6, paddingRight: 8, gap: 8 },
  label: { flex: 1, fontSize: 17, lineHeight: 20, letterSpacing: -0.43, color: colors.text },
});
