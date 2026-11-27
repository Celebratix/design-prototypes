import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ListRowPressHighlight, useListRowPress } from '../components/ListRowPressHighlight';
import { GuestCheckInCircle } from '../guest-list/GuestCheckInCircle';
import { useCheckInProgress } from '../guest-list/useCheckInProgress';
import { colors, fonts } from '../theme';
import { scannedCount, type Visitor } from './visitorModel';
import { visitorAssets } from './visitorAssets';

export function VisitorRow({ visitor, onOpen, onScan }: { visitor: Visitor; onOpen: () => void; onScan: () => void }) {
  const checked = scannedCount(visitor), fullyChecked = checked === visitor.tickets.length;
  const { processing, sequence } = useCheckInProgress(checked);
  const { highlightStyle, highlightRow, runPress, pressFeedback } = useListRowPress();
  return <View style={styles.row}>
    <Pressable accessibilityRole="button" accessibilityLabel={`View visitor ${visitor.name}`} accessibilityHint={`${checked} of ${visitor.tickets.length} scanned. Opens visitor details.`}
      onPress={() => runPress(onOpen)} onPressIn={() => highlightRow(true)} onPressOut={() => highlightRow(false)} style={StyleSheet.absoluteFill}>
      <ListRowPressHighlight testID="visitor-row-highlight" style={highlightStyle} />
    </Pressable>
    <GuestCheckInCircle pressFeedback={pressFeedback} onFeedback={highlightRow} processing={processing} sequence={sequence} complete={fullyChecked && !processing}
      label={fullyChecked ? `Manage check-in for ${visitor.name}` : `Check in ${visitor.name}, ${checked} of ${visitor.tickets.length} scanned`}
      hint="Tap the name for tickets and transaction details." onPress={() => runPress(fullyChecked ? onOpen : onScan)} />
    <View pointerEvents="none" accessibilityElementsHidden aria-hidden style={styles.text}>
      <Text numberOfLines={1} style={[styles.name, fullyChecked && !processing && styles.checked]}>{visitor.name}</Text>
      {!fullyChecked && visitor.tickets.length > 1 && <View accessibilityLabel={`${visitor.tickets.length} tickets`} style={styles.tickets}>
        <Image source={visitorAssets.ticket} style={styles.icon} /><Text style={styles.count}>{visitor.tickets.length}</Text>
      </View>}
    </View>
  </View>;
}
const styles = StyleSheet.create({
  row: { height: 40, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 12 },
  text: { flex: 1, height: 40, flexDirection: 'row', alignItems: 'center', gap: 32, minWidth: 0 },
  name: { flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, letterSpacing: -0.068, includeFontPadding: false },
  checked: { color: colors.tertiaryText }, tickets: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  icon: { width: 16, height: 16 }, count: { color: colors.secondaryText, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
});
