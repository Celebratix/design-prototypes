import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { type GuestList } from '../guests';
import { colors, fonts } from '../theme';
import { formStyles, GuestInput, InputDivider } from './GuestFormControls';
import { useGuestlists } from '../guestlists/hooks/useGuestlists';
import { GuestNoteInput } from './GuestNoteInput';

export type GuestProfileDraft = { firstName: string; lastName: string; list: GuestList | null; note: string };
export function GuestProfileForm({ draft, onChange, onPickList, onNoteHeight, onFieldBlur }: {
  draft: GuestProfileDraft; onChange: (change: Partial<GuestProfileDraft>) => void; onPickList: () => void;
  onNoteHeight?: (height: number) => void;
  onFieldBlur?: (field: Exclude<keyof GuestProfileDraft, 'list'>) => void;
}) {
  const { find } = useGuestlists();
  const list = find(draft.list);
  const touch = useSheetTouch(sheetTouch.control);
  return <View style={formStyles.group}>
    <View style={formStyles.inputRow}><GuestInput accessibilityLabel="First name" placeholder="First name" value={draft.firstName}
      onBlur={() => onFieldBlur?.('firstName')} returnKeyType={onFieldBlur ? 'done' : undefined} autoCapitalize="words" textContentType="givenName" onChangeText={firstName => onChange({ firstName })} /><InputDivider /></View>
    <View style={formStyles.inputRow}><GuestInput accessibilityLabel="Last name" placeholder="Last name" value={draft.lastName}
      onBlur={() => onFieldBlur?.('lastName')} returnKeyType={onFieldBlur ? 'done' : undefined} autoCapitalize="words" textContentType="familyName" onChangeText={lastName => onChange({ lastName })} /><InputDivider /></View>
    <View style={formStyles.inputRow}><Pressable accessibilityRole="button" accessibilityLabel="Select guestlist" onTouchStart={touch} onPress={onPickList} style={styles.select}>
      <Text style={[styles.selectText, list && { color: list.color }]}>{list?.name ?? 'Guestlist'}</Text>
      <Image source={require('../../assets/figma/guest-flow/chevron.svg')} style={styles.chevron} />
    </Pressable><InputDivider /></View>
    <GuestNoteInput value={draft.note} onHeight={onNoteHeight}
      onBlur={() => onFieldBlur?.('note')} onChange={note => onChange({ note })} />
  </View>;
}
const styles = StyleSheet.create({
  select: { height: 52, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  selectText: { flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: colors.secondaryText },
  chevron: { width: 16, height: 16 },
});
