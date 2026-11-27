import { ListTabTitle } from '../prototype/ListTabTitle';
import { TopScrollBackdrop } from '../components/TopScrollBackdrop';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { router, useIsFocused } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { GuestSearchBar } from '../components/GuestSearchBar';
import { TabBar } from '../components/TabBar';
import { useGuestKeyboardAnimation } from '../hooks/useGuestKeyboardAnimation';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
import { foldName } from '../guests';
import { filterVisitors, visitorStats, type Visitor } from './visitorModel';
import { emptyVisitorFilters, hasVisitorFilters, type VisitorFilters } from './visitorFilters';
import { VisitorRow } from './VisitorRow';
import { VisitorAlphabetIndex } from './VisitorAlphabetIndex';
import { VisitorEmptyState } from './VisitorEmptyState';
import { AddVisitorSheet, VisitorFiltersSheet } from './VisitorListSheets';

export function VisitorsScreen() {
  const { visitorState, visitorDispatch, insets, height, width, barBottom, onVisitorScroll: onScroll, visitorScrollY: scrollY, selectTab, setGuestKeyboardVisible } = usePrototype();
  const focused = useIsFocused();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null), search = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [query, setQuery] = useState(''), [searching, setSearching] = useState(false), [status, setStatus] = useState<VisitorFilters>(emptyVisitorFilters);
  const [filtersOpen, setFiltersOpen] = useState(false), [adding, setAdding] = useState(false);
  const keyboard = useGuestKeyboardAnimation();
  const visible = useMemo(() => filterVisitors(visitorState.visitors, query, status), [visitorState.visitors, query, status]);
  const stats = visitorStats(visitorState.visitors);
  useEffect(() => { if (focused) setGuestKeyboardVisible(searching); }, [focused, searching, setGuestKeyboardVisible]);
  useEffect(() => () => setGuestKeyboardVisible(false), [setGuestKeyboardVisible]);
  const previousCriteria = useRef({ query, criteria: status });
  useLayoutEffect(() => {
    if (focused) scroll.current?.scrollTo({ y: scrollY.get(), animated: false });
  }, [focused, scrollY]);
  useEffect(() => {
    if (previousCriteria.current.query !== query || previousCriteria.current.criteria !== status) scroll.current?.scrollTo({ y: 0, animated: false });
    previousCriteria.current = { query, criteria: status };
  }, [query, status]);
  const heading = useAnimatedStyle(() => ({ opacity: 1 - Math.max(0, Math.min(1, scrollY.value / 56)) }));
  const list = useAnimatedStyle(() => ({ bottom: -keyboard.height.value }));
  const controls = useAnimatedStyle(() => ({ bottom: barBottom + 74,
    transform: [{ translateY: Math.min(0, keyboard.height.value + (barBottom + 74 - 12) * keyboard.progress.value) }] }));
  function finishSearch() { setSearching(false); setGuestKeyboardVisible(false); search.current?.blur(); Keyboard.dismiss(); }
  function open(visitor: Visitor) { finishSearch(); feedback(); router.push({ pathname: '/visitors/[id]', params: { id: visitor.id } }); }
  function add() { finishSearch(); feedback(); setAdding(true); }
  function jump(letter: string) {
    const index = letter === '#' ? visible.length - 1 : visible.findIndex(v => foldName(v.name)[0] >= letter.toLowerCase());
    if (index >= 0) scroll.current?.scrollTo({ y: 56 + index * 40, animated: false });
  }
  return <GestureHandlerRootView style={styles.root}>
    <TopScrollBackdrop top={insets.top} scrollY={scrollY} />
    <ListTabTitle tab="Visitors" />
    <Animated.View testID="visitors-tab-content" style={styles.contentLayer}>
    <Animated.View style={[styles.heading, { top: insets.top + 76 }, heading]}><View style={styles.headingRow}><View style={{ flex: 1 }} />
      {visitorState.visitors.length > 0 && <Text accessibilityLabel={`${stats.checked} of ${stats.total} visitors checked in`} style={styles.metric}>{stats.checked} / {stats.total}</Text>}</View><View style={styles.divider} /></Animated.View>
    <Animated.ScrollView ref={scroll} testID="visitors-list" onScroll={onScroll} scrollEventThrottle={16} style={[styles.scroll, list]}
      contentContainerStyle={{ paddingTop: insets.top + 136, paddingBottom: barBottom + 140 }} contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
      {visible.map(visitor => <VisitorRow key={visitor.id} visitor={visitor} onOpen={() => open(visitor)} onScan={() => { feedback(); visitorDispatch({ type: 'scan-next', visitorId: visitor.id, at: Date.now() }); }} />)}
      {visible.length === 0 && <VisitorEmptyState height={Math.max(260, height - (barBottom + 74 + 44) - (insets.top + 124) - 10)} searching={!!query.trim() || hasVisitorFilters(status)} onAdd={add} />}
    </Animated.ScrollView>
    <VisitorAlphabetIndex top={insets.top} height={height} onJump={jump} />
    </Animated.View>
    <Animated.View style={[styles.controls, controls]}><GuestSearchBar inputRef={search} active={searching} query={query} filterActive={hasVisitorFilters(status)} entity="visitors"
      onChange={setQuery} onFocus={() => setSearching(true)} onSubmit={() => { search.current?.blur(); Keyboard.dismiss(); }}
      onFilter={() => { finishSearch(); feedback(); setFiltersOpen(true); }} onAction={() => { if (searching) { setQuery(''); finishSearch(); } else add(); }} /></Animated.View>
    {Platform.OS !== 'ios' && !searching && <TabBar selected="Visitors" width={width} bottom={barBottom} onSelect={selectTab} />}
    <VisitorFiltersSheet open={filtersOpen} value={status} visitors={visitorState.visitors} query={query} onChange={setStatus} onClose={() => setFiltersOpen(false)} />
    <AddVisitorSheet open={adding} onClose={() => setAdding(false)} onAdd={(name, email, count, options) => {
      visitorDispatch({ type: 'add', id: `visitor-${Date.now()}`, name, email, count, at: Date.now(), ...options }); setAdding(false); setQuery(''); setStatus(emptyVisitorFilters); scroll.current?.scrollTo({ y: 0, animated: false });
    }} />
  </GestureHandlerRootView>;
}
const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.background }, contentLayer: { ...StyleSheet.absoluteFill }, heading: { position: 'absolute', left: 20, right: 20, height: 52 }, headingRow: { height: 36, flexDirection: 'row', alignItems: 'flex-end' },
  metric: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, letterSpacing: -0.068, color: colors.secondaryText, fontVariant: ['tabular-nums'] },
  divider: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, backgroundColor: colors.border }, scroll: { position: 'absolute', top: 0, left: 0, right: 0 },
  controls: { position: 'absolute', left: 20, right: 24, height: 44, flexDirection: 'row', gap: 8, zIndex: 12 } });
