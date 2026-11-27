import { GuestlistFlowContent } from './GuestlistFlowContent';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { GuestInput, GuestSheetHeader } from '../guest-form/GuestFormControls';
import { colors, fonts } from '../theme';
import { useGuestlists } from './hooks/useGuestlists';
import { guestlistNameError } from './guestlistModel';
import { GuestlistColors } from './GuestlistColors';

export const guestlistHeaderIcons = { back: require('../../assets/figma/guestlist-editor/back.svg'), save: require('../../assets/figma/guestlist-editor/check.svg') };
export function GuestlistEditor({ active, editingId, onBack, onExtraHeight }: {
  active: boolean; editingId?: string; onBack: () => void; onExtraHeight: (height: number) => void;
}) {
  const { lists, find, dispatch } = useGuestlists();
  const original = find(editingId ?? null);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [name, setName] = useState(original?.name ?? '');
  const [color, setColor] = useState(original?.color ?? '#b0c8ff');
  const error = name.trim() ? guestlistNameError(name, lists, editingId) : '';
  useEffect(() => { if (active) input.current?.focus(); }, [active]);
  function submit() {
    if (guestlistNameError(name, lists, editingId)) return;
    if (editingId) dispatch({ type: 'update-guestlist', id: editingId, name, color });
    else dispatch({ type: 'create-guestlist', list: { id: `guestlist-${Date.now()}`, name, color } });
    onBack();
  }
  return <>
    <GuestSheetHeader title={editingId ? 'Edit guestlist' : 'New guestlist'} back onClose={onBack} onSave={submit}
      saveDisabled={!name.trim() || !!error} icons={guestlistHeaderIcons} />
    <GuestlistFlowContent><View style={styles.content}>
      <GuestInput ref={input} accessibilityLabel="Guestlist name" maxLength={80} value={name} autoCapitalize="words" returnKeyType="done"
        onSubmitEditing={submit} onChangeText={value => {
          setName(value); onExtraHeight(value.trim() && guestlistNameError(value, lists, editingId) ? 32 : 0);
        }} containerStyle={styles.input} style={styles.nameText} />
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <GuestlistColors value={color} onChange={setColor} />
    </View></GuestlistFlowContent>
  </>;
}
const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 32, gap: 16 },
  input: { height: 52, justifyContent: 'center', borderRadius: 24, backgroundColor: colors.input, overflow: 'hidden' },
  // Let the single-line iOS input centre its font metrics without a forced line box.
  nameText: { paddingVertical: 0, textAlignVertical: 'center', ...(Platform.OS === 'ios' ? { lineHeight: undefined } : {}) },
  error: { color: colors.warning, fontFamily: fonts.regular, fontSize: 13, lineHeight: 16 },
});
