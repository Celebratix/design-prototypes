import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { BottomSheet } from '../components/BottomSheet';
import { colors, fonts } from '../theme';
export type SaleCustomer = { name: string; email: string };
export function CustomerSheet({ customer, onSave, onClose }: { customer: SaleCustomer | null; onSave: (customer: SaleCustomer) => void; onClose: () => void }) {
  const touch = useSheetTouch(sheetTouch.text);
  const [name, setName] = useState(customer?.name ?? '');
  const [email, setEmail] = useState(customer?.email ?? '');
  const valid = name.trim().length > 0 && (!email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));
  return <BottomSheet open title="Add customer" onClose={onClose}>
    <View style={styles.fields}>
      <Text style={styles.label}>Name</Text><TextInput onTouchStart={touch} accessibilityLabel="Customer name" placeholder="Full name" placeholderTextColor={colors.secondaryText}
        value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" style={styles.input} />
      <Text style={styles.label}>Email (optional)</Text><TextInput onTouchStart={touch} accessibilityLabel="Customer email" placeholder="Email address" placeholderTextColor={colors.secondaryText}
        value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" style={styles.input} />
      <Pressable accessibilityRole="button" disabled={!valid} onPress={() => onSave({ name: name.trim(), email: email.trim() })}
        style={[styles.save, !valid && styles.disabled]}><Text style={styles.saveText}>Save customer</Text></Pressable>
    </View>
  </BottomSheet>;
}
const styles = StyleSheet.create({
  fields: { gap: 10 }, label: { fontFamily: fonts.medium, fontSize: 13, color: colors.secondaryText },
  input: { height: 48, borderRadius: 14, backgroundColor: colors.control, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 15, color: colors.text, marginBottom: 8 },
  save: { height: 48, borderRadius: 24, backgroundColor: '#3280ff', alignItems: 'center', justifyContent: 'center', marginVertical: 12 },
  disabled: { opacity: 0.4 }, saveText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
});
