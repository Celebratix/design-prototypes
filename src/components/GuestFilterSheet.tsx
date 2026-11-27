import { GuestlistFlowContent } from '../guestlists/GuestlistFlowContent';
import { GuestlistFlowPages } from '../guestlists/GuestlistFlowPages';
import { useGuestlistFlow } from '../guestlists/hooks/useGuestlistFlow';
import { useGuestlists } from '../guestlists/hooks/useGuestlists';
import { feedback } from '../prototype/PrototypeProvider';
import { SheetScrollView } from './SheetScrollView';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { emptyGuestFilters, filteredGuests, type Guest, type GuestFilters, type GuestList } from '../guests';
import { colors, fonts } from '../theme';
import { GlassSurface } from './GlassSurface';
import { InsetSheet } from './InsetSheet';
import { sheetTouch, useSheetTouch } from './SheetInteraction';

type Props = { open: boolean; filters: GuestFilters; guests: Guest[]; query: string; onChange: (filters: GuestFilters) => void; onClose: () => void };
const statuses = [{ label: 'All', value: 'All' }, { label: 'Pending', value: 'Pending' }, { label: 'Checked', value: 'Checked in' }] as const;

export function GuestFilterSheet({ open, filters, guests, query, onChange, onClose }: Props) {
  const { lists } = useGuestlists();
  const height = 308 + lists.length * 40;
  const flow = useGuestlistFlow(open, height);
  return <InsetSheet open={open} onClose={onClose} height={height} animatedHeight={flow.height} keyboardMotion={flow.keyboard} freezeContent={flow.freeze} bottomSafeArea={false} label={flow.page === 'origin' ? 'Filters' : flow.page === 'manage' ? 'Guestlists' : flow.editor.id ? 'Edit guestlist' : 'New guestlist'}>
    <GuestlistFlowPages flow={flow} pickerActive={false}><FilterContent onManage={flow.action} open={open} initialFilters={filters} guests={guests} query={query} onClose={onClose}
      onDone={draft => { onChange(draft); onClose(); }} /></GuestlistFlowPages>
  </InsetSheet>;
}
function FilterContent({ onManage, open, initialFilters, guests, query, onClose, onDone }: { onManage: (action: 'new' | 'edit') => void; open: boolean; initialFilters: GuestFilters; guests: Guest[]; query: string; onClose: () => void; onDone: (filters: GuestFilters) => void }) {
  const { lists } = useGuestlists();
  const touch = useSheetTouch(sheetTouch.control);
  const [draft, setDraft] = useState(initialFilters);
  const [wasOpen, setWasOpen] = useState(open);
  // Reset only on opening; preserve controls and their positions throughout dismissal.
  if (open !== wasOpen) { setWasOpen(open); if (open) setDraft(initialFilters); }
  const effectiveDraft = { ...draft, lists: draft.lists.filter(id => lists.some(list => list.id === id)) };
  const count = filteredGuests(guests, query, effectiveDraft, lists).reduce((total, guest) => total + guest.partySize, 0);
  const [width, setWidth] = useState(0);
  const index = statuses.findIndex(status => status.value === draft.status);
  const segmentWidth = Math.max(0, (width - 16) / 3);
  const indicator = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(index * (segmentWidth + 4), { duration: 200, dampingRatio: 0.9 }) }],
  }));
  function toggle(list: GuestList) {
    setDraft(current => ({ ...current, lists: current.lists.includes(list) ? current.lists.filter(value => value !== list) : [...current.lists, list] }));
  }
  return <>
    <View style={styles.header}>
      <GlassSurface interactive style={styles.closeGlass}><Pressable accessibilityRole="button" accessibilityLabel="Close filters" onPress={onClose} style={styles.close}>
        <Image source={require('../../assets/figma/filters/close.svg')} style={styles.icon} />
      </Pressable></GlassSurface>
      <Text accessibilityRole="header" style={styles.title}>Filters</Text><View style={styles.spacer} />
    </View>
    <GuestlistFlowContent><SheetScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Check-in status" style={styles.segmented} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
        <Animated.View pointerEvents="none" style={[styles.indicator, { width: segmentWidth }, indicator]} />
        {statuses.map(status => <Pressable key={status.value} accessibilityRole="radio" accessibilityLabel={status.label}
          accessibilityState={{ checked: draft.status === status.value }} aria-checked={draft.status === status.value}
          onPress={() => setDraft(current => ({ ...current, status: status.value }))} style={styles.segment}>
          <Text style={[styles.segmentText, draft.status === status.value && styles.segmentSelected]}>{status.label}</Text>
        </Pressable>)}
      </View>
      <View style={styles.divider}><Image source={require('../../assets/figma/filters/divider.svg')} contentFit="fill" style={styles.dividerImage} /></View>
      <View style={styles.guestlists}>
        <View style={styles.sectionHeading}><Text accessibilityRole="header" style={styles.sectionTitle}>Guestlists</Text><Pressable accessibilityRole="button" accessibilityLabel="Edit guestlists" onTouchStart={touch} hitSlop={10}
          onPress={() => { feedback(); onManage('edit'); }} style={styles.editButton}><Text style={styles.editText}>Edit</Text></Pressable></View>
        <View>
          {lists.map(list => <Pressable key={list.id} accessibilityRole="checkbox" accessibilityLabel={list.name}
            accessibilityState={{ checked: draft.lists.includes(list.id) }} aria-checked={draft.lists.includes(list.id)} onPress={() => toggle(list.id)} style={styles.row}>
            <Text style={[styles.listName, { color: list.color }]}>{list.name}</Text>
            <Image source={draft.lists.includes(list.id) ? require('../../assets/figma/event-picker/check.svg') : require('../../assets/figma/filters/check.svg')} style={styles.icon} />
          </Pressable>)}
        </View>
      </View>
    </SheetScrollView>
    <View onTouchStart={touch} style={styles.actions}>
      <Pressable accessibilityRole="button" onPress={() => setDraft(emptyGuestFilters)} style={[styles.button, styles.reset]}><Text style={styles.resetText}>Reset</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => onDone(effectiveDraft)} style={[styles.button, styles.done]}><Text style={styles.doneText}>Apply ({count})</Text></Pressable>
    </View></GuestlistFlowContent>
  </>;
}
const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 24, flexDirection: 'row', gap: 8, alignItems: 'center' },
  closeGlass: { width: 44, height: 44, borderRadius: 22 }, close: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: 44, height: 44 }, icon: { width: 20, height: 20 },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 20, color: colors.text },
  scroll: { flex: 1 }, content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 0 },
  segmented: { height: 48, borderRadius: 999, padding: 4, gap: 4, flexDirection: 'row', backgroundColor: '#ffffff12' },
  indicator: { position: 'absolute', top: 4, left: 4, height: 40, borderRadius: 999, backgroundColor: '#ffffff1f', borderWidth: 1, borderColor: '#ffffff0f' },
  segment: { height: 40, flex: 1, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18, letterSpacing: -0.06, color: colors.secondaryText }, segmentSelected: { color: colors.text },
  divider: { height: 0, marginVertical: 24 }, dividerImage: { position: 'absolute', left: 0, right: 0, height: 1, top: -1 },
  guestlists: { paddingTop: 0, gap: 12 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 }, sectionTitle: { flex: 1, fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 28, color: colors.text },
  editButton: { minWidth: 44, height: 24, alignItems: 'flex-end', justifyContent: 'center' },
  editText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18, letterSpacing: -0.06, color: colors.secondaryText },
  row: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  listName: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
  actions: { flexShrink: 0, flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, backgroundColor: '#212121', overflow: 'hidden', zIndex: 1 }, button: { flex: 1, height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  reset: { backgroundColor: '#ffffff17' }, done: { backgroundColor: '#ffffff' },
  resetText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.text }, doneText: { fontVariant: ['tabular-nums'], fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.background },
});
