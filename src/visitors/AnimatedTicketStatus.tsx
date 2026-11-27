import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { euro } from '../sale';
import { colors, fonts } from '../theme';
import { statusMotion, ticketStatusLabels, ticketStatuses, useTicketStatusMotion, type TicketStatusProps } from './hooks/useTicketStatusMotion';

function StatusLayer({ label, selected }: { label: string; selected: boolean }) {
  const motion = useTicketStatusMotion(selected);
  const style = useAnimatedStyle(() => ({ opacity: motion.opacity.value, transform: [{ translateY: motion.slide.value }], filter: `blur(${motion.blur.value}px)` }));
  return <Animated.Text aria-hidden accessibilityElementsHidden pointerEvents="none" numberOfLines={1} style={[styles.layer, styles.text, style]}>{label}</Animated.Text>;
}
export function AnimatedTicketStatus({ status, cents }: TicketStatusProps) {
  return <View testID="animated-ticket-status" accessible accessibilityLabel={`${ticketStatusLabels[status]} · ${euro(cents)}`} accessibilityLiveRegion="polite" style={styles.slot}>
    {ticketStatuses.map(value => <StatusLayer key={value} selected={value === status} label={`${ticketStatusLabels[value]} · ${euro(cents)}`} />)}
  </View>;
}
const styles = StyleSheet.create({ slot: { height: statusMotion.lineHeight, minHeight: statusMotion.lineHeight, flexShrink: 0, alignSelf: 'stretch', overflow: 'visible' },
  layer: { position: 'absolute', left: 0, top: 0, right: 0 },
  text: { color: colors.secondaryText, fontFamily: fonts.regular, fontSize: statusMotion.fontSize, lineHeight: statusMotion.lineHeight } });
