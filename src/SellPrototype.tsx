import { OverviewScreen } from './overview/OverviewScreen';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { colors } from './theme';
import { changeQuantity, tickets } from './sale';
import { ReviewSaleBar } from './components/ReviewSaleBar';
import { TabBar, type Tab } from './components/TabBar';
import { TicketRow } from './components/TicketRow';
import { GuestsScreen } from './GuestsScreen';

import { router } from 'expo-router';
import { feedback, usePrototype } from './prototype/PrototypeProvider';

export function SellPrototype({ tab }: { tab: Tab }) {
  const { width, height, insets, quantities, setQuantities, guestState, guestDispatch,
    guestKeyboardVisible, setGuestKeyboardVisible, setReviewQuantities,
    onGuestScroll, onSellScroll, guestScrollY, summary, barBottom, selectTab } = usePrototype();
  const selectedTab = tab;
  // Let the native tab navigator keep inactive content mounted for seamless switching.
  return <View collapsable={false} style={styles.root}>
    {selectedTab === 'Sell' ? <Animated.ScrollView key="sell" testID="ticket-list" onScroll={onSellScroll} scrollEventThrottle={16} alwaysBounceVertical
      contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 52 + 24, paddingBottom: barBottom + 160, minHeight: height + 110 }}>
      <View style={styles.ticketList}>
        {tickets.map((ticket, index) => <TicketRow first={index === 0} key={ticket.id} ticket={ticket} quantity={quantities[ticket.id] ?? 0} width={width}
          onChange={delta => setQuantities(current => changeQuantity(current, ticket.id, delta))} />)}
      </View>
    </Animated.ScrollView> : selectedTab === 'Guests' ? <GuestsScreen onScroll={onGuestScroll} scrollY={guestScrollY} top={insets.top} height={height} barBottom={barBottom} state={guestState} dispatch={guestDispatch} onKeyboardChange={setGuestKeyboardVisible} /> : selectedTab === 'Overview' ? <OverviewScreen /> : null}
    {selectedTab === 'Sell' && <ReviewSaleBar count={summary.count} cents={summary.cents} bottom={barBottom + 78}
      onPress={() => { feedback(); setReviewQuantities(quantities); router.push('/review-sale'); }} />}
    {Platform.OS !== 'ios' && (!guestKeyboardVisible || selectedTab !== 'Guests') && <TabBar selected={selectedTab} bottom={barBottom} width={width} onSelect={selectTab} />}
  </View>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background }, ticketList: { gap: 1 },
});
