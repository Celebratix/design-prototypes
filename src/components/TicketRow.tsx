import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { assets, colors, fonts } from '../theme';
import { euro, type Ticket } from '../sale';

export function TicketRow({ ticket, quantity, width, first = false, compact = false, last = false, onChange }: { ticket: Ticket; quantity: number; width: number; first?: boolean; compact?: boolean; last?: boolean; onChange: (delta: number) => void }) {
  const expanded = useSharedValue(quantity > 0 ? 1 : 0);
  const selected = quantity > 0 && !ticket.soldOut;
  useEffect(() => { expanded.set(withSpring(selected ? 1 : 0, { duration: 160, dampingRatio: 0.85 })); }, [selected, expanded]);
  const stepperStyle = useAnimatedStyle(() => ({ width: 44 + expanded.value * 60 }));
  const selectedStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, expanded.value)), transform: [{ scaleX: expanded.value }] }));
  function change(delta: 1 | -1) {
    if (ticket.soldOut || quantity + delta < 0 || quantity + delta > 99) return;
    if (Platform.OS === 'ios') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onChange(delta);
  }
  return <View testID={`ticket-row-${ticket.id}`} style={[styles.row, compact && { height: 88 }]}>
    {first && <Image pointerEvents="none" source={assets.dividerTop} style={[styles.topLine, { width }]} />}
    {!compact && <Animated.View testID={`ticket-selected-${ticket.id}`} pointerEvents="none" style={[styles.selected, selectedStyle]} />}
    <View style={[styles.content, compact && { paddingHorizontal: 0 }]}>
      <View style={[styles.description, compact && { gap: 4 }]}>
        <Text style={styles.name} numberOfLines={1}>{ticket.name}</Text>
        <Text style={styles.price}>{euro(ticket.cents)}</Text>
      </View>
      {ticket.soldOut ? <View accessibilityLabel="Sold out" style={styles.badge}><Text style={styles.badgeText}>Sold out</Text></View> :
        <Animated.View style={[styles.stepper, stepperStyle]}>
          {quantity > 0 && <>
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${ticket.name}`} hitSlop={{ left: 12, right: 12 }} onPress={() => change(-1)} style={styles.stepperButton}><Image source={require('../../assets/figma/ticket-minus.svg')} style={styles.plus} /></Pressable>
            <Text accessibilityLiveRegion="polite" style={styles.quantity}>{quantity}</Text>
          </>}
          <Pressable accessibilityRole="button" accessibilityLabel={`Add ${ticket.name}`} hitSlop={{ left: 12, right: 12 }} onPress={() => change(1)}
            style={styles.stepperButton}>
            <Image source={require('../../assets/figma/ticket-plus.svg')} style={styles.plus} />
          </Pressable>
        </Animated.View>}
    </View>
    {!compact || !last ? <Image pointerEvents="none" source={ticket.soldOut ? assets.dividerLast : assets.divider} style={[styles.bottomLine, { width }]} /> : null}
  </View>;
}
const styles = StyleSheet.create({
  row: { height: 92 },
  content: { flex: 1, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', gap: 16 },
  description: { flex: 1, gap: 8, minWidth: 0 },
  name: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: colors.text },
  price: { fontFamily: fonts.displaySemibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: colors.text, fontVariant: ['tabular-nums'] },
  stepper: { height: 44, paddingHorizontal: 12, gap: 10, backgroundColor: colors.control, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  stepperButton: { width: 20, height: 44, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  plus: { width: 20, height: 20 },
  quantity: { width: 20, textAlign: 'center', fontSize: 15, lineHeight: 22, fontFamily: fonts.displaySemibold, color: colors.text, fontVariant: ['tabular-nums'] },
  badge: { height: 32, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: colors.input, borderRadius: 12, justifyContent: 'center' },
  badgeText: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, letterSpacing: -0.026, color: colors.warning },
  selected: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: '#83dcc8', borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  topLine: { position: 'absolute', top: 0, left: 0, height: 1 },
  bottomLine: { position: 'absolute', bottom: 0, left: 0, height: 1 },
});
