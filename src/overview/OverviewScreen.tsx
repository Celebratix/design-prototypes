import React from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { usePrototype } from '../prototype/PrototypeProvider';
import { guestStats } from '../guests';
import { OverviewCard, type OverviewRow } from './OverviewCard';
const visitorRows: OverviewRow[] = [
  { id: 'early', name: 'Entry before 12am', values: [90, 140] },
  { id: 'second', name: 'Entry before 1am - 2nd release', values: [18, 30] },
  { id: 'vip-early', name: 'Balcony VIP before 1am', values: [8, 12] },
  { id: 'vip', name: 'Balcony VIP', values: [7, 14] },
  { id: 'backstage', name: 'Backstage Dancing VIP', values: [5, 10] },
];
const listCounts: Record<string, [number, number]> = { Artists: [4, 10], 'Friends & family': [25, 27], Partners: [8, 20], VIP: [10, 15], Crew: [2, 6] };
export function OverviewScreen() {
  const { insets, barBottom, guestState, onOverviewScroll } = usePrototype();
  const stats = guestStats(guestState.guests);
  const guestRows = guestState.guestlists.map(list => {
    const base = listCounts[list.id] ?? [0, 0];
    const members = guestState.guests.filter(guest => guest.list === list.id);
    return { id: list.id, name: list.name, color: list.color, values: [
      Math.max(0, base[0] + members.reduce((n, g) => n + (g.deleted ? 0 : g.checkedIn) - g.baselineChecked, 0)),
      Math.max(0, base[1] + members.reduce((n, g) => n + (g.deleted ? 0 : g.partySize) - g.baselineSize, 0)),
    ] };
  }).sort((a, b) => (a.id === 'Crew' ? 1 : b.id === 'Crew' ? -1 : 0));
  return <Animated.ScrollView onScroll={onOverviewScroll} scrollEventThrottle={16} testID="overview-content" contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
    contentContainerStyle={[styles.content, { paddingTop: insets.top + 68, paddingBottom: barBottom + 100 }]}>
    <OverviewCard title="Tickets" icon={require('../../assets/figma/overview/tickets.svg')} total="128 / 206" columns={['Ticket type', 'Scanned', 'Total']} rows={visitorRows} />
    <OverviewCard title="Guests" icon={require('../../assets/figma/overview/guests.svg')} total={`${stats.checked} / ${266 + stats.total - 60}`} columns={['Guestlists', 'Checked in', 'Total']} rows={guestRows} />
    <OverviewCard title="Gender" icon={require('../../assets/figma/overview/gender.svg')} rows={[
      { id: 'male', name: 'Male', values: ['53%'] }, { id: 'female', name: 'Female', values: ['44%'] }, { id: 'other', name: 'Other', values: ['3%'] },
    ]} />
  </Animated.ScrollView>;
}
const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 16 },
});
