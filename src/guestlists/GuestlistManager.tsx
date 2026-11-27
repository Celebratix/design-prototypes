import { GuestlistFlowContent } from './GuestlistFlowContent';
import React, { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { GuestSheetHeader } from '../guest-form/GuestFormControls';
import { SheetScrollView } from '../components/SheetScrollView';
import { colors, fonts } from '../theme';
import { GuestlistSheetAction } from './GuestlistSheetAction';
import { GuestlistReorderRow } from './GuestlistReorderRow';
import { guestlistHeaderIcons } from './GuestlistEditor';
import { useGuestlists } from './hooks/useGuestlists';

export function GuestlistManager({ active, onBack, onEdit, onAdd }: { active: boolean; onBack: () => void; onEdit: (id: string) => void; onAdd: () => void }) {
  const { lists, dispatch } = useGuestlists();
  const [dragging, setDragging] = useState(false);
  const id = useSharedValue(''), origin = useSharedValue(0), offset = useSharedValue(0), target = useSharedValue(0);
  useEffect(() => { id.set(''); offset.set(0); }, [lists, id, offset]);
  function move(listId: string, index: number) {
    const ids = lists.map(list => list.id), from = ids.indexOf(listId);
    if (from < 0 || from === index) return;
    ids.splice(from, 1); ids.splice(index, 0, listId);
    dispatch({ type: 'reorder-guestlists', ids });
  }
  function remove(listId: string, name: string) {
    const message = `Delete “${name}”? Guests will be kept and will no longer be assigned to this guestlist.`;
    const confirm = () => dispatch({ type: 'delete-guestlist', id: listId });
    if (Platform.OS === 'web') { if (window.confirm(message)) confirm(); return; }
    Alert.alert('Delete guestlist?', message, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: confirm }]);
  }
  return <>
    <GuestSheetHeader title="Guestlists" back onClose={onBack} icons={guestlistHeaderIcons} />
    <GuestlistFlowContent><SheetScrollView style={styles.scroll} contentContainerStyle={styles.content} scrollEnabled={!dragging} showsVerticalScrollIndicator={false}>
      <View style={{ height: Math.max(1, lists.length) * 40 }}>
        {lists.map((list, index) => <GuestlistReorderRow key={list.id} list={list} index={index} count={lists.length} active={active}
          drag={{ id, origin, offset, target }} onMove={move} onDrag={setDragging} onEdit={() => onEdit(list.id)} onDelete={() => remove(list.id, list.name)} />)}
        {!lists.length && <Text style={styles.empty}>No guestlists yet</Text>}
      </View>
    </SheetScrollView>
    <GuestlistSheetAction label="Add new" accessibilityLabel="Add new guestlist" onPress={onAdd} /></GuestlistFlowContent>
  </>;
}
const styles = StyleSheet.create({
  scroll: { flex: 1 }, content: { paddingHorizontal: 12, paddingTop: 4, paddingBottom: 4 },
  empty: { color: colors.secondaryText, fontFamily: fonts.regular, fontSize: 15, lineHeight: 40 },
});
