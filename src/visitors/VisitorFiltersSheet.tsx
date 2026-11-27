import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { InsetSheet } from '../components/InsetSheet';
import { SheetScrollView } from '../components/SheetScrollView';
import { GuestSheetHeader } from '../guest-form/GuestFormControls';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { tickets } from '../sale';
import { colors, fonts } from '../theme';
import { type Visitor } from './visitorModel';
import { emptyVisitorFilters, visitorFilterCount, visitorFilterStatuses, visitorSources, type VisitorFilters, type VisitorSource } from './visitorFilters';
import { VisitorFilterSection } from './VisitorFilterSection';
type Props = { open: boolean; value: VisitorFilters; visitors: Visitor[]; query: string; onChange: (value: VisitorFilters) => void; onClose: () => void };
export function VisitorFiltersSheet({ open, value, visitors, query, onChange, onClose }: Props) {
  const [session, setSession] = useState({ open, key: 0 });
  if (session.open !== open) setSession({ open, key: session.key + (open ? 1 : 0) });
  return <InsetSheet open={open} onClose={onClose} height={640} fullHeightOnly edgeToEdge bottomSafeArea={false} label="Visitor filters">
    <FilterContent key={session.key} value={value} visitors={visitors} query={query} onChange={onChange} onClose={onClose} />
  </InsetSheet>;
}
function FilterContent({ value, visitors, query, onChange, onClose }: Omit<Props, 'open'>) {
  const [draft, setDraft] = useState(value), touch = useSheetTouch(sheetTouch.control);
  function toggle(key: keyof VisitorFilters, option: string) {
    setDraft(current => ({ ...current, [key]: current[key].includes(option as VisitorSource) ? current[key].filter(item => item !== option) : [...current[key], option] }));
  }
  const count = visitorFilterCount(visitors, draft, query);
  return <><GuestSheetHeader title="Filters" onClose={onClose} />
    <SheetScrollView testID="visitor-filter-options" style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <VisitorFilterSection title="Status" options={visitorFilterStatuses} selected={draft.statuses} onToggle={option => toggle('statuses', option)} collapsible />
      <View style={styles.divider}><Image source={require('../../assets/figma/filters/divider.svg')} contentFit="fill" style={styles.line} /></View>
      <VisitorFilterSection title="Source" options={visitorSources} selected={draft.sources} onToggle={option => toggle('sources', option)} collapsible />
      <View style={styles.divider}><Image source={require('../../assets/figma/filters/divider.svg')} contentFit="fill" style={styles.line} /></View>
      <VisitorFilterSection title="Tickets" options={tickets.map(ticket => ticket.name)} selected={draft.tickets} onToggle={option => toggle('tickets', option)} />
    </SheetScrollView>
    <View style={styles.actions} onTouchStart={touch}>
      <Pressable accessibilityRole="button" onPress={() => { feedback(); setDraft(emptyVisitorFilters); }} style={[styles.button, styles.reset]}><Text style={styles.light}>Reset</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Apply (${count})`} onPress={() => { feedback(); onChange(draft); onClose(); }} style={[styles.button, styles.apply]}><Text style={styles.dark}>Apply ({count})</Text></Pressable>
    </View></>;
}
const styles = StyleSheet.create({ scroll: { flex: 1 }, content: { paddingTop: 8, paddingHorizontal: 20, paddingBottom: 24, gap: 24 },
  divider: { height: 0 }, line: { position: 'absolute', left: 0, right: 0, top: -1, height: 1 },
  actions: { flexShrink: 0, flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 8, backgroundColor: '#212121' },
  button: { flex: 1, height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }, reset: { backgroundColor: colors.control }, apply: { backgroundColor: colors.text },
  light: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 }, dark: { color: colors.background, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, fontVariant: ['tabular-nums'] } });
