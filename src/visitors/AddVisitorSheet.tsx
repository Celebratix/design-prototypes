import React, { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated from 'react-native-reanimated';
import { InsetSheet } from '../components/InsetSheet';
import { SheetScrollView } from '../components/SheetScrollView';
import { GuestInput, GuestSheetHeader, InputDivider } from '../guest-form/GuestFormControls';
import { useGuestFormMotion } from '../guest-form/hooks/useGuestFormMotion';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { tickets, summarize, type Quantities } from '../sale';
import { colors, fonts } from '../theme';
import { VisitorTransferSwitch } from './VisitorTransferSwitch';
import { VisitorTicketPicker } from './VisitorTicketPicker';
import type { NewVisitorOptions } from './visitorModel';
type Props = { open: boolean; onClose: () => void; onAdd: (name: string, email: string, count: number, options: NewVisitorOptions) => void };
export function AddVisitorSheet(props: Props) {
  const [session, setSession] = useState({ open: props.open, key: 0 });
  if (session.open !== props.open) setSession({ open: props.open, key: session.key + (props.open ? 1 : 0) });
  return <AddVisitorContent key={session.key} {...props} />;
}
function AddVisitorContent({ open, onClose, onAdd }: Props) {
  const [first, setFirst] = useState(''), [last, setLast] = useState(''), [email, setEmail] = useState('');
  const [quantities, setQuantities] = useState<Quantities>({}), [transfers, setTransfers] = useState(true), [picking, setPicking] = useState(false);
  const motion = useGuestFormMotion(picking, 396, 516), touch = useSheetTouch(sheetTouch.control);
  const count = summarize(quantities).count;
  const selected = tickets.filter(ticket => quantities[ticket.id] > 0);
  const summary = selected.map(ticket => `${quantities[ticket.id]} × ${ticket.name}`).join(', ');
  const valid = !!first.trim() && !!last.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && count > 0;
  function navigate(next: boolean) { Keyboard.dismiss(); motion.navigate(next); setPicking(next); }
  function submit() { if (valid) onAdd(`${first.trim()} ${last.trim()}`, email.trim(), count, { transfersEnabled: transfers, ticketSelections: selected.map(ticket => ({ ticketId: ticket.id, quantity: quantities[ticket.id] })) }); }
  function quantity(id: string, delta: number) { setQuantities(current => { const next = (current[id] ?? 0) + delta;
    return next < 0 || summarize(current).count + delta > 20 ? current : { ...current, [id]: next }; }); }
  return <InsetSheet open={open} onClose={onClose} height={396} animatedHeight={motion.height} keyboardMotion={motion.keyboard} freezeContent={motion.freeze} label={picking ? 'Add tickets' : 'New visitor'}>
    <View style={styles.root}>
      <Animated.View pointerEvents={picking ? 'none' : 'auto'} aria-hidden={picking} accessibilityElementsHidden={picking} style={[styles.page, motion.formStyle]}>
        <GuestSheetHeader title="New visitor" onClose={onClose} onSave={submit} saveDisabled={!valid} />
        <SheetScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.group}><View><GuestInput accessibilityLabel="Visitor first name" placeholder="First name" value={first} onChangeText={setFirst} autoCapitalize="words" textContentType="givenName" /><InputDivider /></View>
            <View><GuestInput accessibilityLabel="Visitor last name" placeholder="Last name" value={last} onChangeText={setLast} autoCapitalize="words" textContentType="familyName" /><InputDivider /></View>
            <GuestInput accessibilityLabel="Visitor email" placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" /></View>
          <Pressable accessibilityRole="button" accessibilityLabel={count ? `Tickets: ${summary}` : 'Select tickets'} onTouchStart={touch}
            onPress={() => { feedback(); navigate(true); }} style={styles.ticketSelect}><Text numberOfLines={1} style={[styles.ticketText, !count && { color: colors.secondaryText }]}>{summary || 'Tickets'}</Text>
            <Image source={require('../../assets/figma/new-visitor/chevron.svg')} style={styles.chevron} /></Pressable>
          <VisitorTransferSwitch value={transfers} onChange={setTransfers} />
        </SheetScrollView>
      </Animated.View>
      <Animated.View pointerEvents={picking ? 'auto' : 'none'} aria-hidden={!picking} accessibilityElementsHidden={!picking} style={[styles.page, motion.pickerStyle]}>
        <GuestSheetHeader title="Add tickets" onClose={() => navigate(false)} />
        <VisitorTicketPicker quantities={quantities} onChange={quantity} onDone={() => navigate(false)} />
      </Animated.View>
    </View>
  </InsetSheet>;
}
const styles = StyleSheet.create({ root: { flex: 1, overflow: 'hidden' }, page: { ...StyleSheet.absoluteFill }, scroll: { flex: 1 }, content: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  group: { backgroundColor: colors.input, borderRadius: 24, overflow: 'hidden' }, ticketSelect: { height: 52, paddingHorizontal: 16, backgroundColor: colors.input, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 12 },
  ticketText: { flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 }, chevron: { width: 20, height: 20 } });
