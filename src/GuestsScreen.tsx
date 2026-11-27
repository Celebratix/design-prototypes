import { GuestCheckInControl } from './guest-list/GuestCheckInControl';
import { ListTabTitle } from './prototype/ListTabTitle';
import { TopScrollBackdrop } from './components/TopScrollBackdrop';
import { GuestSearchBar } from './components/GuestSearchBar';
import { GuestFilterSheet } from './components/GuestFilterSheet';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useAnimatedScrollHandler, withTiming, type SharedValue } from 'react-native-reanimated';
import { useGuestKeyboardAnimation } from './hooks/useGuestKeyboardAnimation';
import { assets, colors, fonts } from './theme';
import { filteredGuests, foldName, guestLabel, guestStats, type Guest, type GuestAction, type GuestState } from './guests';
import { AddGuestSheet } from './components/GuestSheets';
import { router, useIsFocused } from 'expo-router';
import { useCheckInProgress } from './guest-list/useCheckInProgress';
import { GuestCheckInCircle } from './guest-list/GuestCheckInCircle';
import { ListRowPressHighlight, useListRowPress } from './components/ListRowPressHighlight';
import { useGuestlists } from './guestlists/hooks/useGuestlists';
import { GuestListSkeleton } from './guest-list/GuestListSkeleton';
import { useGuestFilterResults } from './guest-list/hooks/useGuestFilterResults';

function haptic() { if (Platform.OS === 'ios') void Haptics.selectionAsync().catch(() => {}); }
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

function GuestRow({ guest, onOpen, onManage }: { guest: Guest; onOpen: (guest: Guest) => void; onManage: (guest: Guest) => void }) {
  const { find } = useGuestlists();
  const list = find(guest.list);
  const { processing, sequence } = useCheckInProgress(guest.checkedIn);
  const fullyChecked = guest.checkedIn === guest.partySize;
  const complete = fullyChecked && !processing;
  const { highlightStyle, highlightRow, runPress, pressFeedback } = useListRowPress();
  return <View style={styles.guestRow}>
    <Pressable accessibilityRole="button" accessibilityLabel={`View ${guest.name}`} accessibilityHint={list ? `${guestLabel(guest)}, ${list.name}. Opens guest details.` : 'Opens guest details.'}
      onPress={() => runPress(() => onOpen(guest))} onPressIn={() => highlightRow(true)} onPressOut={() => highlightRow(false)} style={StyleSheet.absoluteFill}>
      <ListRowPressHighlight testID="guest-row-highlight" style={highlightStyle} />
    </Pressable>
    <GuestCheckInCircle pressFeedback={pressFeedback} onFeedback={highlightRow} processing={processing} sequence={sequence} complete={complete}
      label={processing ? `Checking in ${guest.name}, ${guest.checkedIn} of ${guest.partySize} checked in`
        : complete ? `Manage check-in for ${guest.name}` : `Check in ${guest.name}, ${guest.checkedIn} of ${guest.partySize} checked in`}
      hint="Opens the check-in control. Tap the name to view guest details."
      onPress={() => runPress(() => onManage(guest))} />
    <View pointerEvents="none" accessibilityElementsHidden aria-hidden style={styles.rowText}>
      <Text numberOfLines={1} style={[styles.guestName, complete && styles.checkedName]}>{guestLabel(guest)}</Text>
      {list && <Text numberOfLines={1} style={[styles.guestList, { color: list.color }]}>{list.name}</Text>}
    </View>
  </View>;
}

function AlphabetIndex({ top, height, onJump }: { top: number; height: number; onJump: (letter: string) => void }) {
  const last = useRef('');
  const [active, setActive] = useState(false);
  const [activeLetter, setActiveLetter] = useState('A');
  const start = top + Math.max(0, height - top - 10 - 404) / 2;
  const jump = (pageY: number) => {
    const letter = alphabet[Math.max(0, Math.min(26, Math.floor((pageY - start) / 15)))];
    if (last.current !== letter) { last.current = letter; setActiveLetter(letter); haptic(); onJump(letter); }
  };
  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: e => { setActive(true); last.current = ''; jump(e.nativeEvent.pageY); },
    onPanResponderMove: e => jump(e.nativeEvent.pageY),
    onPanResponderRelease: () => setActive(false),
    onPanResponderTerminate: () => setActive(false),
  });
  return <View {...responder.panHandlers} accessibilityRole="adjustable" accessibilityLabel="Guest alphabet index" accessibilityHint="Drag to jump to a letter."
    accessibilityValue={{ text: activeLetter }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={e => { const current = Math.max(0, alphabet.indexOf(last.current || 'A')); const next = Math.min(26, Math.max(0, current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))); last.current = alphabet[next]; setActiveLetter(alphabet[next]); onJump(alphabet[next]); }}
    style={[styles.alphabet, { top }]}>
    <View pointerEvents="none" style={styles.letters}>{alphabet.map(letter => <Text key={letter} style={[styles.letter, active && activeLetter === letter && { color: colors.text }]}>{letter}</Text>)}</View>
  </View>;
}

export function GuestsScreen({ top, height, barBottom, state, dispatch, onKeyboardChange, onScroll, scrollY }: { top: number; height: number; barBottom: number; state: GuestState; dispatch: React.Dispatch<GuestAction>; onKeyboardChange: (visible: boolean) => void; onScroll: ReturnType<typeof useAnimatedScrollHandler>; scrollY: SharedValue<number> }) {
  const focused = useIsFocused();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null); const search = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [checkInSelection, setCheckInSelection] = useState<{ id: string; before: number; previousHistory: Guest['history'] } | null>(null);
  const checkInGuest = state.guests.find(guest => guest.id === checkInSelection?.id && !guest.deleted);
  const [query, setQuery] = useState(''); const [searching, setSearching] = useState(false);
  const { lists } = useGuestlists();
  const { filters, loading, applyFilters, resetFilters } = useGuestFilterResults();
  const [filtersOpen, setFiltersOpen] = useState(false); const [addOpen, setAddOpen] = useState(false);
  const keyboard = useGuestKeyboardAnimation();
  const effectiveFilters = useMemo(() => ({ ...filters, lists: filters.lists.filter(id => lists.some(list => list.id === id)) }), [filters, lists]);
  const visibleGuests = useMemo(() => filteredGuests(state.guests, query, effectiveFilters, lists), [state.guests, query, effectiveFilters, lists]);
  const stats = guestStats(state.guests);
  const filterActive = effectiveFilters.lists.length > 0 || effectiveFilters.status !== 'All';

  useEffect(() => { if (focused) onKeyboardChange(searching); }, [searching, focused, onKeyboardChange]);
  useEffect(() => () => onKeyboardChange(false), [onKeyboardChange]);
  const previousCriteria = useRef({ query, criteria: filters });
  useLayoutEffect(() => {
    if (focused) scroll.current?.scrollTo({ y: scrollY.get(), animated: false });
  }, [focused, scrollY]);
  useEffect(() => {
    if (previousCriteria.current.query !== query || previousCriteria.current.criteria !== filters) scroll.current?.scrollTo({ y: 0, animated: false });
    previousCriteria.current = { query, criteria: filters };
  }, [query, filters]);
  const resultsStyle = useAnimatedStyle(() => ({ opacity: withTiming(loading ? 0 : 1, { duration: loading ? 0 : 160 }) }));
  const headingStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.max(0, Math.min(1, scrollY.value / 56)),
  }));
  const controlsStyle = useAnimatedStyle(() => ({
    bottom: barBottom + 74,
    // Follow the keyboard's native animation; never start a second timing curve.
    transform: [{ translateY: Math.min(0, keyboard.height.value + (barBottom + 74 - 12) * keyboard.progress.value) }],
  }));
  // Let names continue behind the floating bar; only the keyboard clips the list.
  const listStyle = useAnimatedStyle(() => ({ bottom: -keyboard.height.value }));
  function openGuest(guest: Guest) {
    Keyboard.dismiss(); search.current?.blur(); setSearching(false); onKeyboardChange(false);
    router.push({ pathname: '/guest/[id]', params: { id: guest.id } });
  }
  function jump(letter: string) {
    const exact = visibleGuests.findIndex(g => foldName(g.name).startsWith(letter.toLowerCase()));
    const index = letter === '#' ? visibleGuests.length - 1 : exact >= 0 ? exact : visibleGuests.findIndex(g => foldName(g.name)[0] >= letter.toLowerCase());
    if (index >= 0) scroll.current?.scrollTo({ y: 76 + index * 40, animated: false });
  }
  function clearSearch() { setQuery(''); setSearching(false); onKeyboardChange(false); search.current?.blur(); Keyboard.dismiss(); }

  return <View style={styles.root}>
    <TopScrollBackdrop top={top} scrollY={scrollY} />
    <ListTabTitle tab="Guests" />
    <Animated.View testID="guests-tab-content" style={styles.contentLayer}>
    <Animated.View style={[styles.heading, { top: top + 76 }, headingStyle]}>
      <View style={styles.headingRow}><View style={{ flex: 1 }} /><Text accessibilityLabel={`${stats.checked} of ${stats.total} guests checked in`} style={styles.metric}>{stats.checked} / {stats.total}</Text></View>
      <Image source={assets.guestDivider} style={styles.divider} />
    </Animated.View>
    <Animated.ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} testID="guest-list" style={[styles.scroll, { top: 0 }, listStyle]} contentContainerStyle={{ paddingTop: top + 136, paddingBottom: barBottom + 140 }}
      contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
      <View style={loading && styles.loadingContent}>
        <Animated.View pointerEvents={loading ? 'none' : 'auto'} accessibilityElementsHidden={loading} aria-hidden={loading} style={resultsStyle}>
          {visibleGuests.map(guest => <GuestRow key={guest.id} guest={guest} onOpen={openGuest} onManage={guest => { Keyboard.dismiss(); search.current?.blur(); if (state.undo) dispatch({ type: 'dismiss-toast', at: state.undo.at }); setCheckInSelection({ id: guest.id, before: guest.checkedIn, previousHistory: guest.history }); }} />)}
          {visibleGuests.length === 0 && <View style={styles.empty}><Text style={styles.emptyTitle}>No guests found</Text><Text style={styles.emptyText}>Try a different name or adjust your filters.</Text></View>}
        </Animated.View>
        {loading && <GuestListSkeleton />}
      </View>
    </Animated.ScrollView>
    {!loading && <AlphabetIndex top={top + 92} height={height} onJump={jump} />}
    </Animated.View>
    <Animated.View style={[styles.controlsArea, controlsStyle]}>
      <GuestSearchBar inputRef={search} active={searching} query={query} filterActive={filterActive}
        onChange={setQuery} onFocus={() => setSearching(true)} onSubmit={() => { search.current?.blur(); Keyboard.dismiss(); }}
        onFilter={() => { haptic(); Keyboard.dismiss(); search.current?.blur(); setFiltersOpen(true); }}
        onAction={() => { haptic(); if (searching) clearSearch(); else { Keyboard.dismiss(); setAddOpen(true); } }} />
    </Animated.View>
    {checkInGuest && <GuestCheckInControl guest={checkInGuest} onAdjust={delta => dispatch({ type: 'adjust', id: checkInGuest.id, delta, at: Date.now(), silent: true })} onClose={() => {
      if (checkInSelection) dispatch({ type: 'finish-check-in', ...checkInSelection, at: Date.now() });
      setCheckInSelection(null);
    }} />}
    <GuestFilterSheet open={filtersOpen} filters={effectiveFilters} guests={state.guests} query={query} onChange={applyFilters} onClose={() => setFiltersOpen(false)} />
    <AddGuestSheet open={addOpen} onClose={() => setAddOpen(false)} onAdd={guest => {
      dispatch({ type: 'add', guest, id: `added-${Date.now()}` }); setAddOpen(false); setQuery(''); resetFilters(); setSearching(false);
      scroll.current?.scrollTo({ y: 0, animated: true });
    }} />
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 }, contentLayer: { ...StyleSheet.absoluteFill }, heading: { position: 'absolute', left: 20, right: 20, height: 52 },
  headingRow: { height: 36, flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  title: { flex: 1, fontFamily: fonts.displayBold, fontSize: 32, lineHeight: 36, letterSpacing: -0.32, color: colors.text },
  metric: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, letterSpacing: -0.068, color: colors.secondaryText, fontVariant: ['tabular-nums'] },
  divider: { position: 'absolute', left: 0, bottom: 0, width: '100%', height: 1 },
  scroll: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  loadingContent: { minHeight: 480 },
  guestRow: { height: 40, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1, height: 40, flexDirection: 'row', alignItems: 'center', gap: 4, minWidth: 0, minHeight: 20 },
  guestName: { flex: 1, fontFamily: fonts.medium, color: colors.text, fontSize: 17, lineHeight: 22, letterSpacing: -0.068, includeFontPadding: false, textAlignVertical: 'center' }, checkedName: { color: colors.tertiaryText },
  guestList: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 22, includeFontPadding: false, textAlignVertical: 'center', letterSpacing: -0.012, textAlign: 'right', maxWidth: '40%' },
  alphabet: { position: 'absolute', right: 0, bottom: 10, width: 20, alignItems: 'flex-end', justifyContent: 'center', zIndex: 5, paddingRight: 2 },
  letters: { gap: 1, alignItems: 'center' }, letter: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, color: colors.secondaryIcon, textAlign: 'center', width: 10 },
  controlsArea: { backgroundColor: 'transparent', position: 'absolute', left: 20, right: 24, height: 44, flexDirection: 'row', gap: 8, zIndex: 12 },
  empty: { paddingTop: 64, paddingHorizontal: 28, alignItems: 'center', gap: 8 }, emptyTitle: { color: colors.text, fontFamily: fonts.displaySemibold, fontSize: 17, lineHeight: 24 }, emptyText: { color: colors.secondaryText, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, textAlign: 'center' },
});
