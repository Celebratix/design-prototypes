import { GuestlistFlowContent } from '../guestlists/GuestlistFlowContent';
import React, { useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { InsetSheet } from '../components/InsetSheet';
import { SheetScrollView } from '../components/SheetScrollView';
import { type NewGuest } from '../guests';
import { formStyles, GuestStepper } from './GuestFormControls';
import { GuestProfileForm, type GuestProfileDraft } from './GuestProfileForm';
import { GuestFormHeader } from './GuestFormHeader';
import { GuestlistPicker } from './GuestlistPicker';
import { GuestlistFlowPages } from '../guestlists/GuestlistFlowPages';
import { useGuestlistFlow } from '../guestlists/hooks/useGuestlistFlow';
import { useGuestlists } from '../guestlists/hooks/useGuestlists';
import { useGuestFormMotion } from './hooks/useGuestFormMotion';

type Props = { open: boolean; onClose: () => void; onAdd: (guest: NewGuest) => void };
export function AddGuestSheet(props: Props) {
  const [session, setSession] = useState({ open: props.open, key: 0 });
  if (props.open !== session.open) setSession({ open: props.open, key: session.key + (props.open ? 1 : 0) });
  return <AddGuestContent key={session.key} {...props} />;
}
function AddGuestContent({ open, onClose, onAdd }: Props) {
  const [draft, setDraft] = useState<GuestProfileDraft>({ firstName: '', lastName: '', list: null, note: '' });
  const [partySize, setPartySize] = useState(1);
  const [picking, setPicking] = useState(false);
  const [noteHeight, setNoteHeight] = useState(52);
  const [error, setError] = useState('');
  const { lists } = useGuestlists();
  const motion = useGuestFormMotion(picking, 456 + noteHeight - 52 + (error ? 42 : 0), 177 + Math.max(1, lists.length) * 40);
  const flow = useGuestlistFlow(open, motion.height, motion.keyboard, motion.freeze);
  function navigate(next: boolean) { motion.navigate(next); setPicking(next); if (next) Keyboard.dismiss(); }
  function submit() {
    const firstName = draft.firstName.trim(), lastName = draft.lastName.trim();
    if (!firstName && !lastName) { setError('Enter a name.'); return; }
    onAdd({ ...draft, firstName, lastName, name: [firstName, lastName].filter(Boolean).join(' '), partySize, note: draft.note.trim() });
  }
  return <InsetSheet open={open} onClose={onClose} height={456} animatedHeight={flow.height} keyboardMotion={motion.keyboard} freezeContent={motion.freeze} label={flow.page === 'manage' ? 'Guestlists' : flow.page === 'editor' ? (flow.editor.id ? 'Edit guestlist' : 'New guestlist') : picking ? 'Guestlist' : 'New guest'}>
    <GuestlistFlowPages flow={flow} pickerActive={picking}><GuestFormHeader picking={picking} progress={motion.progress} onClose={onClose} onBack={() => navigate(false)} onSave={submit} />
    <GuestlistFlowContent><View style={styles.pages}>
      <Animated.View pointerEvents={picking ? 'none' : 'auto'} accessibilityElementsHidden={picking} importantForAccessibility={picking ? 'no-hide-descendants' : 'auto'} aria-hidden={picking}
        style={[styles.page, motion.formStyle]}>
        <SheetScrollView style={formStyles.scroll} contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={formStyles.section}>
            <Text accessibilityRole="header" style={formStyles.heading}>Details</Text>
            <GuestProfileForm draft={draft} onNoteHeight={setNoteHeight} onChange={change => { setDraft(current => ({ ...current, ...change })); setError(''); }}
              onPickList={() => navigate(true)} />
          </View>
          <Animated.View style={[formStyles.section, motion.countStyle]}>
            <Text accessibilityRole="header" style={formStyles.heading}>Guests</Text>
            <GuestStepper value={partySize} onChange={setPartySize} />
          </Animated.View>
          {!!error && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
        </SheetScrollView>
      </Animated.View>
      <Animated.View pointerEvents={picking ? 'auto' : 'none'} accessibilityElementsHidden={!picking} importantForAccessibility={picking ? 'auto' : 'no-hide-descendants'} aria-hidden={!picking}
        style={[styles.page, motion.pickerStyle]}>
        <GuestlistPicker selected={draft.list} onManage={() => flow.action('edit')}
          onSelect={list => { setDraft(current => ({ ...current, list })); navigate(false); }} />
      </Animated.View>
    </View></GuestlistFlowContent></GuestlistFlowPages>
  </InsetSheet>;
}
const styles = StyleSheet.create({ pages: { flex: 1, overflow: 'hidden' }, page: { ...StyleSheet.absoluteFill } });
