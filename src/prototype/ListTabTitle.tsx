import React, { useLayoutEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CollapsingGuestsTitle } from '../components/CollapsingGuestsTitle';
import { guestStats } from '../guests';
import { visitorStats } from '../visitors/visitorModel';
import { usePrototype } from './PrototypeProvider';

// Keep the title inside its stack screen so native push/pop carries it with
// the list. Tab changes crossfade the label without replaying on detail Back.
export function ListTabTitle({ tab }: { tab: 'Guests' | 'Visitors' }) {
  const { selectedTab, guestState, visitorState, guestScrollY, visitorScrollY, insets, width } = usePrototype();
  const active = selectedTab === tab;
  const stats = tab === 'Guests' ? guestStats(guestState.guests) : visitorStats(visitorState.visitors);
  const opacity = useSharedValue(active ? 1 : 0);
  useLayoutEffect(() => { opacity.set(withTiming(active ? 1 : 0, { duration: 140 })); }, [active, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View pointerEvents="none" aria-hidden={!active} accessibilityElementsHidden={!active} style={[styles.layer, style]}>
    <CollapsingGuestsTitle title={tab} largeOffset={76} checked={stats.checked} total={stats.total} top={insets.top} width={width}
      scrollY={tab === 'Guests' ? guestScrollY : visitorScrollY} />
  </Animated.View>;
}
const styles = StyleSheet.create({ layer: { ...StyleSheet.absoluteFill, zIndex: 41 } });
