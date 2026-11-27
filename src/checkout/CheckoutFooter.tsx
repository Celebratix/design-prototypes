import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSharedValue } from 'react-native-reanimated';
import { TopScrollBackdrop } from '../components/TopScrollBackdrop';
import { colors, fonts } from '../theme';
import { euro } from '../sale';

export function CheckoutFooter({ cents, bottom, disabled, completed, onCharge, onInfo }: {
  cents: number; bottom: number; disabled: boolean; completed: boolean; onCharge: () => void; onInfo: () => void;
}) {
  const backdrop = useSharedValue(56);
  const paddingBottom = Math.max(bottom - 3, 16);
  return <View style={[styles.footer, { paddingBottom }]}>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.backdrop]}>
      <TopScrollBackdrop top={132 + 16 + paddingBottom - 100} scrollY={backdrop} />
    </View>
    <View style={styles.content}>
      <View style={styles.totalRow}>
        <Text style={styles.label}>Total</Text>
        <View style={styles.amountRow}><Text testID="checkout-total" style={styles.amount}>{euro(cents)}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="View sale total details" hitSlop={12} onPress={onInfo}>
            <Image source={require('../../assets/figma/checkout/info.svg')} style={styles.icon} />
          </Pressable>
        </View>
      </View>
      <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={onCharge}
        style={[styles.primary, disabled && styles.disabled]}><Text style={styles.primaryText}>{completed ? 'New sale' : 'Charge'}</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={onInfo} style={styles.noteButton}>
        <Text style={styles.note}>{completed ? 'Tickets marked as scanned' : 'Tickets will be marked as scanned'}</Text>
      </Pressable>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 16, paddingHorizontal: 21 },
  backdrop: { transform: [{ rotate: '180deg' }], zIndex: 0 },
  content: { zIndex: 1 }, totalRow: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.text },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amount: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 22, letterSpacing: -0.08, color: colors.text, fontVariant: ['tabular-nums'] },
  icon: { width: 20, height: 20 },
  primary: { height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3280ff' },
  primaryText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.text }, disabled: { opacity: 0.4 },
  noteButton: { marginTop: 8, minHeight: 20, alignItems: 'center', justifyContent: 'center' },
  note: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, letterSpacing: -0.048, color: colors.secondaryText, textDecorationLine: 'underline', textDecorationStyle: 'dotted' },
});
