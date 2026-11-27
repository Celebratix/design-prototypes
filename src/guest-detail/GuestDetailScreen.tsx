import { GuestTitle } from './GuestTitle';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { TopScrollBackdrop } from '../components/TopScrollBackdrop';
import { Chrome } from '../components/Chrome';
import { GlassSurface } from '../components/GlassSurface';
import { TabBar } from '../components/TabBar';
import { type Guest } from '../guests';
import { GuestStepper } from '../guest-form/GuestFormControls';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
import { useGuestlists } from '../guestlists/hooks/useGuestlists';
import { GuestDetails } from './GuestDetails';
import { GuestlistSheet } from './GuestlistSheet';
import { GuestCountSheet } from './GuestCountSheet';
import { type GuestDetailChange } from './guestDetailChanges';
import { useKeyboardMotion } from '../hooks/useKeyboardMotion';
import { SheetKeyboardDismiss } from '../components/SheetKeyboardDismiss';
import { dismissSheetKeyboard } from '../components/useSheetDismissal';

async function back() { feedback(); await dismissSheetKeyboard(); if (router.canGoBack()) router.back(); else router.replace('/guests'); }
export function GuestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { guestState } = usePrototype();
  const guest = guestState.guests.find(item => item.id === id);
  if (!guest) return <View style={styles.missing}><Text style={styles.heading}>Guest not found</Text>
    <Pressable accessibilityRole="button" onPress={back}><Text style={styles.list}>Back to guests</Text></Pressable></View>;
  return <GuestDetail key={guest.id} guest={guest} />;
}
function GuestDetail({ guest }: { guest: Guest }) {
  const { insets, width, barBottom, selectTab, guestDispatch } = usePrototype();
  const { find } = useGuestlists();
  const list = find(guest.list);
  const [pickingList, setPickingList] = useState(false);
  const [countEditor, setCountEditor] = useState({ open: false, session: 0 });
  const keyboard = useKeyboardMotion();
  const closing = useSharedValue(false);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({ onScroll: event => { scrollY.set(event.contentOffset.y); } });
  function save(changes: GuestDetailChange) { guestDispatch({ type: 'update', id: guest.id, changes, at: Date.now() }); }
  async function pickGuestlist() { feedback(); await dismissSheetKeyboard(); setPickingList(true); }
  async function editCount() { feedback(); await dismissSheetKeyboard(); setCountEditor(current => ({ open: true, session: current.session + 1 })); }
  function remove() {
    feedback();
    Alert.alert('Delete guest?', `Remove ${guest.name} and their guests from the guestlist?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { guestDispatch({ type: 'delete', id: guest.id }); back(); } },
    ]);
  }
  return <View style={styles.root}>
    <Chrome guests />
    <KeyboardAwareScrollView testID="guest-detail-scroll" onScroll={onScroll} scrollEventThrottle={16} style={styles.scroll} bottomOffset={60} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + 44, paddingBottom: barBottom + 94 }}>
      <View style={styles.hero}>
        <View style={styles.avatar}><Image source={require('../../assets/figma/guest-flow/avatar.svg')} style={styles.avatarIcon} /></View>
        <GuestTitle guest={guest} width={width - 40} />
        <Text style={[styles.list, list && { color: list.color }]}>{list?.name ?? 'No guestlist'}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.body}>
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.heading}>Check in</Text>
          <GuestStepper value={guest.checkedIn} minimum={0} maximum={guest.partySize} label={`${guest.checkedIn} of ${guest.partySize}`}
            onChange={count => guestDispatch({ type: 'adjust', id: guest.id, delta: count > guest.checkedIn ? 1 : -1, at: Date.now() })} />
        </View>
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.heading}>Details</Text>
          <GuestDetails guest={guest} onPickGuestlist={() => { void pickGuestlist(); }} onEditCount={() => { void editCount(); }} onSave={save} onDelete={remove} />
        </View>
      </View>
    </KeyboardAwareScrollView>
    <TopScrollBackdrop top={insets.top} scrollY={scrollY} />
    <View style={[styles.topBar, { top: insets.top }]}>
      <GlassSurface interactive style={styles.backGlass}><Pressable accessibilityRole="button" accessibilityLabel="Back to guests" onPress={back} style={styles.iconButton}>
        <Image source={require('../../assets/figma/guest-flow/back.svg')} style={styles.icon} />
      </Pressable></GlassSurface>
    </View>
    {Platform.OS !== 'ios' && <TabBar selected="Guests" width={width} bottom={barBottom} onSelect={selectTab} />}
    <SheetKeyboardDismiss keyboard={keyboard} closing={closing} />
    <GuestlistSheet open={pickingList} selected={guest.list} onClose={() => setPickingList(false)}
      onSelect={list => { save({ list }); setPickingList(false); }} />
    <GuestCountSheet key={countEditor.session} open={countEditor.open} guest={guest} onClose={() => setCountEditor(current => ({ ...current, open: false }))}
      onSave={partySize => { guestDispatch({ type: 'set-guest-count', id: guest.id, partySize, at: Date.now() }); setCountEditor(current => ({ ...current, open: false })); }} />
  </View>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background }, missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, backgroundColor: colors.background },
  scroll: { flex: 1 },
  topBar: { position: 'absolute', left: 0, right: 0, zIndex: 40, height: 44, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  backGlass: { width: 44, height: 44, borderRadius: 22 }, iconButton: { flex: 1, alignItems: 'center', justifyContent: 'center' }, icon: { width: 20, height: 20 },
  hero: { alignItems: 'center', paddingHorizontal: 20 }, avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#ffffff12', overflow: 'hidden' },
  avatarIcon: { position: 'absolute', width: 56, height: 56, top: 15, left: 4 },
  list: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: colors.secondaryText, marginTop: 4 },
  divider: { height: 1, marginHorizontal: 20, marginTop: 23, backgroundColor: '#ffffff0f' },
  body: { paddingHorizontal: 20, paddingTop: 24, gap: 24 }, section: { gap: 12 },
  heading: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, color: colors.text },
});
