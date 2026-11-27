import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, useFont, type SkFont } from '@shopify/react-native-skia';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import { euro } from '../sale';
import { TicketStatusDrawing } from './TicketStatusDrawing';
import { colors, fonts } from '../theme';
import { statusMotion, ticketStatusLabels, ticketStatuses, useTicketStatusMotion, type TicketStatusProps } from './hooks/useTicketStatusMotion';

type Motion = ReturnType<typeof useTicketStatusMotion>;
function NativeStatusText({ label, motion, hasFont }: { label: string; motion: Motion; hasFont: boolean }) {
  const style = useAnimatedStyle(() => {
    const canvasWeight = hasFont ? Math.max(0, Math.min(1, motion.blur.value / 2)) : 0;
    return { opacity: motion.opacity.value * (1 - canvasWeight), transform: [{ translateY: motion.slide.value }] };
  });
  return <Animated.Text aria-hidden accessibilityElementsHidden pointerEvents="none" numberOfLines={1} style={[styles.text, style]}>{label}</Animated.Text>;
}
function DrawingStatusLayer({ label, motion, font }: { label: string; motion: Motion; font: SkFont }) {
  const { ascent, descent } = font.getMetrics();
  const baseline = statusMotion.padding + (statusMotion.lineHeight - descent - ascent) / 2;
  const y = useDerivedValue(() => baseline + motion.slide.value);
  const opacity = useDerivedValue(() => motion.opacity.value * Math.max(0, Math.min(1, motion.blur.value / 2)));
  return <TicketStatusDrawing label={label} font={font} opacity={opacity} blur={motion.blur} y={y} />;
}
export function AnimatedTicketStatus({ status, cents }: TicketStatusProps) {
  const font = useFont(require('../../assets/fonts/Inter-Regular.ttf'), statusMotion.fontSize);
  const active = useTicketStatusMotion(status === 'active');
  const scanned = useTicketStatusMotion(status === 'scanned');
  const transfer = useTicketStatusMotion(status === 'transfer');
  const motions = { active, scanned, transfer };
  const label = `${ticketStatusLabels[status]} · ${euro(cents)}`;
  return <View testID="animated-ticket-status" accessible accessibilityLabel={label} accessibilityLiveRegion="polite" style={styles.slot}>
    {ticketStatuses.map(value => <NativeStatusText key={value} label={`${ticketStatusLabels[value]} · ${euro(cents)}`} motion={motions[value]} hasFont={!!font} />)}
    {font && <Canvas pointerEvents="none" accessibilityElementsHidden style={styles.canvas}>
      {ticketStatuses.map(value => <DrawingStatusLayer key={value} font={font} motion={motions[value]} label={`${ticketStatusLabels[value]} · ${euro(cents)}`} />)}
    </Canvas>}
  </View>;
}
const styles = StyleSheet.create({
  slot: { height: statusMotion.lineHeight, minHeight: statusMotion.lineHeight, flexShrink: 0, alignSelf: 'stretch', overflow: 'visible' },
  text: { position: 'absolute', left: 0, right: 0, top: 0, height: statusMotion.lineHeight, color: colors.secondaryText,
    fontFamily: fonts.regular, fontSize: statusMotion.fontSize, lineHeight: statusMotion.lineHeight, includeFontPadding: false },
  canvas: { position: 'absolute', left: -statusMotion.padding, right: -statusMotion.padding, top: -statusMotion.padding, bottom: -statusMotion.padding - statusMotion.slide },
});
