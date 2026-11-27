import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type GuestList } from '../guests';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { useGuestlists } from '../guestlists/hooks/useGuestlists';
import { fonts } from '../theme';
import { SheetScrollView } from '../components/SheetScrollView';
import { GuestlistSheetAction } from '../guestlists/GuestlistSheetAction';

export function GuestlistPicker({ selected, onSelect, onManage }: { selected: GuestList | null; onSelect: (list: GuestList) => void; onManage: () => void }) {
  const { lists } = useGuestlists();
  const touch = useSheetTouch(sheetTouch.control);
  return <View style={styles.root}>
    <SheetScrollView style={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <View accessibilityRole="radiogroup" accessibilityLabel="Guestlist" style={styles.content}>
    {lists.map(list => <Pressable key={list.id} accessibilityRole="radio" accessibilityLabel={list.name}
      accessibilityState={{ checked: selected === list.id }} aria-checked={selected === list.id}
      onTouchStart={touch} onPress={() => { feedback(); onSelect(list.id); }} style={styles.row}>
      <Text style={[styles.text, { color: list.color }]}>{list.name}</Text>
    </Pressable>)}
    </View></SheetScrollView>
    <GuestlistSheetAction label="Edit" accessibilityLabel="Edit guestlists" onPress={onManage} />
  </View>;
}
const styles = StyleSheet.create({
  root: { flex: 1 }, scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 4 }, row: { height: 40, justifyContent: 'center' },
  text: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
});
