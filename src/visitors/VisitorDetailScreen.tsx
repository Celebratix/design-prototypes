import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { Chrome } from '../components/Chrome';
import { GlassSurface } from '../components/GlassSurface';
import { TopScrollBackdrop } from '../components/TopScrollBackdrop';
import { TabBar } from '../components/TabBar';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
import { visitorAssets } from './visitorAssets';
import { VisitorTicketCard } from './VisitorTicketCard';
import { VisitorTransaction } from './VisitorTransaction';
import { VisitorTicketSheet, type VisitorSheetState } from './VisitorTicketSheet';
import { VisitorToast } from './VisitorToast';
import { type Visitor } from './visitorModel';
function back() { feedback(); if (router.canGoBack()) router.back(); else router.replace('/visitors'); }
export function VisitorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(), { visitorState } = usePrototype();
  const visitor = visitorState.visitors.find(v => v.id === id);
  if (!visitor) return <View style={styles.missing}><Text style={styles.heading}>Visitor not found</Text><Pressable accessibilityRole="button" onPress={back}><Text style={styles.secondary}>Back to visitors</Text></Pressable></View>;
  return <VisitorDetail key={visitor.id} visitor={visitor} />;
}
function VisitorDetail({ visitor }: { visitor: Visitor }) {
  const { insets, width, barBottom, selectTab } = usePrototype();
  const scrollY = useSharedValue(0), onScroll = useAnimatedScrollHandler({ onScroll: e => { scrollY.set(e.contentOffset.y); } });
  const [sheet, setSheet] = useState<VisitorSheetState>({ open: false, page: 'ticket', ticketId: visitor.tickets[0]?.id ?? '' });
  function open(page: VisitorSheetState['page'], ticketId = sheet.ticketId) { feedback(); setSheet({ open: true, page, ticketId }); }
  return <View style={styles.root}><Chrome guests />
    <Animated.ScrollView testID="visitor-detail-scroll" onScroll={onScroll} scrollEventThrottle={16} style={styles.scroll} contentContainerStyle={{ paddingTop: insets.top + 44, paddingBottom: barBottom + 108 }} contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}>
      <View style={styles.hero}><View style={styles.avatar}><Image source={visitorAssets.avatar} style={styles.avatarIcon} /></View>
        <View style={styles.identity}><View style={styles.nameLine}><Text accessibilityRole="header" numberOfLines={1} style={styles.name}>{visitor.name}</Text></View><Text style={styles.email}>{visitor.email || 'No email address'}</Text></View></View>
      <View style={styles.divider} />
      <View style={styles.body}><View style={styles.section}><View accessible accessibilityRole="header" accessibilityLabel={`Tickets ${visitor.tickets.length}`} style={styles.sectionHeader}><Text style={styles.heading}>Tickets</Text><Text style={[styles.heading, styles.count]}>{visitor.tickets.length}</Text></View>
        <VisitorTicketCard visitor={visitor} onOpen={ticket => open('ticket', ticket.id)} /></View>
        <View style={styles.transaction}><Pressable accessibilityRole="button" accessibilityLabel="View transaction" onPress={() => open('transaction')} style={styles.transactionHeading}>
          <Text style={styles.heading}>Transaction</Text><Image source={visitorAssets.sectionChevron} style={styles.chevron} /></Pressable>
          <VisitorTransaction visitor={visitor} /></View>
      </View>
    </Animated.ScrollView>
    <TopScrollBackdrop top={insets.top} scrollY={scrollY} />
    <View style={[styles.topBar, { top: insets.top }]}><GlassSurface interactive style={styles.glass}><Pressable accessibilityRole="button" accessibilityLabel="Back to visitors" onPress={back} style={styles.button}>
      <Image source={require('../../assets/figma/guest-flow/back.svg')} style={styles.icon} /></Pressable></GlassSurface></View>
    {Platform.OS !== 'ios' && <TabBar selected="Visitors" width={width} bottom={barBottom} onSelect={selectTab} />}
    <VisitorToast enabled={!sheet.open} />
    <VisitorTicketSheet key={sheet.ticketId} visitor={visitor} sheet={sheet} onClose={() => setSheet(current => ({ ...current, open: false }))} onChange={page => setSheet(current => ({ ...current, page }))} />
  </View>;
}
const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.background }, missing: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 24, backgroundColor: colors.background }, scroll: { flex: 1 },
  hero: { alignItems: 'center', paddingHorizontal: 20 }, avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.input, overflow: 'hidden' }, avatarIcon: { position: 'absolute', width: 56, height: 56, top: 15, left: 4 },
  identity: { marginTop: 16, gap: 4, alignItems: 'center', alignSelf: 'stretch' },
  // iOS skips baseline centring when lineHeight is below the font's natural line.
  // Centre a roomy native line in Figma's 24px slot instead of compressing it.
  nameLine: { height: 24, width: '100%', alignItems: 'center', justifyContent: 'center' },
  name: { includeFontPadding: false, flexShrink: 0, height: Platform.OS === 'ios' ? 30 : 24, fontFamily: fonts.displayBold, fontSize: 24, lineHeight: Platform.OS === 'ios' ? 30 : 24, letterSpacing: -0.24, color: colors.text, textAlign: 'center' }, email: { includeFontPadding: false, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: colors.secondaryText, textAlign: 'center' },
  divider: { height: 1, marginTop: 23, marginHorizontal: 20, backgroundColor: colors.border }, body: { paddingTop: 24, paddingHorizontal: 20, gap: 24 }, section: { gap: 8 }, sectionHeader: { height: 24, flexDirection: 'row', alignItems: 'center', gap: 6 },
  heading: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 20, letterSpacing: -0.034, color: colors.text }, count: { color: colors.secondaryText, lineHeight: 22 }, secondary: { fontFamily: fonts.regular, fontSize: 15, color: colors.secondaryText },
  transaction: { gap: 12 }, transactionHeading: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 24, alignSelf: 'flex-start' }, chevron: { width: 18, height: 18 },
  topBar: { position: 'absolute', left: 0, right: 0, height: 44, paddingHorizontal: 16, zIndex: 40 }, glass: { width: 44, height: 44, borderRadius: 22 }, button: { flex: 1, alignItems: 'center', justifyContent: 'center' }, icon: { width: 20, height: 20 } });
