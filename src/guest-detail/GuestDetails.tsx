import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { guestNames, type Guest } from '../guests';
import { formStyles, InputDivider } from '../guest-form/GuestFormControls';
import { GuestProfileForm, type GuestProfileDraft } from '../guest-form/GuestProfileForm';
import { colors, fonts } from '../theme';
import { guestProfileChange, type GuestDetailChange, type GuestProfileField } from './guestDetailChanges';

export function GuestDetails({ guest, onPickGuestlist, onEditCount, onSave, onDelete }: {
  guest: Guest; onPickGuestlist: () => void; onEditCount: () => void; onSave: (change: GuestDetailChange) => void; onDelete: () => void;
}) {
  const [draft, setDraft] = useState<GuestProfileDraft>(() => ({ ...guestNames(guest), list: guest.list, note: guest.note ?? '' }));
  const [nameError, setNameError] = useState('');
  function change(changes: Partial<GuestProfileDraft>) {
    setDraft(current => ({ ...current, ...changes }));
    if ('firstName' in changes || 'lastName' in changes) setNameError('');
  }
  function commit(field: GuestProfileField) {
    const result = guestProfileChange(field, draft);
    if (field !== 'note') setNameError(result.error);
    if (!result.changes) return;
    setDraft(current => ({ ...current, ...result.changes }));
    onSave(result.changes);
  }
  return <View style={styles.groups}>
    <View>
      <GuestProfileForm draft={{ ...draft, list: guest.list }} onChange={change} onPickList={onPickGuestlist}
        onFieldBlur={commit} />
      {!!nameError && <Text accessibilityRole="alert" style={[formStyles.error, styles.error]}>{nameError}</Text>}
    </View>
    <View style={styles.group}>
      <View><Pressable accessibilityRole="button" accessibilityLabel="Manage guests" onPress={onEditCount} style={styles.row}>
        <Text style={styles.label}>Manage guests</Text>
      </Pressable><InputDivider /></View>
      <Pressable accessibilityRole="button" onPress={onDelete} style={styles.row}><Text style={[styles.label, styles.destructive]}>Delete guest</Text></Pressable>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  groups: { gap: 16 }, group: { borderRadius: 24, backgroundColor: '#ffffff12', overflow: 'hidden' },
  row: { height: 52, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  label: { color: colors.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
  error: { marginHorizontal: 16, marginTop: 8 }, destructive: { color: '#ff8585' },
});
