import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Chrome } from '../components/Chrome';
import { GlassSurface } from '../components/GlassSurface';
import { BottomSheet } from '../components/BottomSheet';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';
import { euro, summarize, tickets } from '../sale';
import { colors, fonts } from '../theme';
import { CheckoutFooter } from './CheckoutFooter';
import { CustomerSheet, type SaleCustomer } from './CustomerSheet';

export function SaleCheckoutScreen() {
  const { insets, selectedEvent, reviewQuantities, setReviewQuantities, setQuantities } = usePrototype();
  const [customer, setCustomer] = useState<SaleCustomer | null>(null);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [completed, setCompleted] = useState(false);
  const summary = summarize(reviewQuantities);
  const selected = tickets.filter(ticket => !ticket.soldOut && (reviewQuantities[ticket.id] ?? 0) > 0);
  function back() { feedback(); if (router.canGoBack()) router.back(); else router.replace('/sell'); }
  function newSale() { feedback(); setQuantities({}); setReviewQuantities({}); router.dismissTo('/sell'); }
  function charge() { feedback(); if (completed) newSale(); else if (summary.count > 0) setCompleted(true); }
  return <View style={styles.root}>
    <Chrome />
    <View style={[styles.topBar, { marginTop: insets.top }]}>
      <GlassSurface interactive style={styles.glass}><Pressable accessibilityRole="button" accessibilityLabel="Back to tickets" onPress={completed ? newSale : back} style={styles.iconButton}>
        <Image source={require('../../assets/figma/checkout/back.svg')} style={styles.icon} />
      </Pressable></GlassSurface>
      <Text accessibilityRole="header" style={styles.title}>{completed ? 'Sale recorded' : 'Review sale'}</Text>
      <GlassSurface interactive style={styles.glass}><Pressable accessibilityRole="button" accessibilityLabel="Discard sale" onPress={newSale} style={styles.iconButton}>
        <Image source={require('../../assets/figma/checkout/trash.svg')} style={styles.icon} />
      </Pressable></GlassSurface>
    </View>
    <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: 180 + insets.bottom }]}>
      <View style={styles.eventHeader}>
        <Image source={selectedEvent.image} contentFit="cover" style={styles.artwork} />
        <View style={styles.eventText}><Text style={styles.eventName}>{selectedEvent.name}</Text>
          <Text style={styles.eventDate}>{selectedEvent.date} · 23:00 - 06:00</Text></View>
      </View>
      <View style={styles.lines}>
        {selected.map((ticket, index) => <View key={ticket.id} style={[styles.line, index === 0 && styles.firstLine]}>
          <Text style={styles.ticketName} numberOfLines={2}>{reviewQuantities[ticket.id] > 1 ? `${reviewQuantities[ticket.id]} × ` : ''}{ticket.name}</Text>
          <Text style={styles.price}>{euro(reviewQuantities[ticket.id] * ticket.cents)}</Text>
        </View>)}
        {summary.count === 0 && <Text style={styles.empty}>No tickets selected. Go back to add tickets.</Text>}
        {completed ? <Text accessibilityLiveRegion="polite" style={styles.confirmation}>Sale recorded for {summary.count} {summary.count === 1 ? 'ticket' : 'tickets'}.</Text> :
          <Pressable accessibilityRole="button" accessibilityLabel={customer ? 'Edit customer' : 'Add customer'} onPress={() => { feedback(); setCustomerOpen(true); }} style={styles.addCustomer}>
            <Image source={require('../../assets/figma/checkout/plus.svg')} style={styles.icon} />
            <Text style={styles.customerText}>{customer ? customer.name : 'Add customer'}</Text>
          </Pressable>}
      </View>
    </ScrollView>
    <CheckoutFooter cents={summary.cents} bottom={insets.bottom} disabled={!completed && summary.count === 0} completed={completed} onCharge={charge} onInfo={() => setInfoOpen(true)} />
    {customerOpen && <CustomerSheet customer={customer} onClose={() => setCustomerOpen(false)} onSave={value => { setCustomer(value); setCustomerOpen(false); }} />}
    <BottomSheet open={infoOpen} title="Sale details" onClose={() => setInfoOpen(false)}>
      <Text style={styles.infoText}>{summary.count} {summary.count === 1 ? 'ticket' : 'tickets'} · {euro(summary.cents)}{customer ? `\nCustomer: ${customer.name}` : ''}</Text>
      <Text style={styles.infoText}>Tickets from this sale will be marked as scanned.</Text>
    </BottomSheet>
  </View>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: { height: 44, paddingHorizontal: 16, gap: 8, flexDirection: 'row', alignItems: 'center' },
  glass: { width: 44, height: 44, borderRadius: 22 }, iconButton: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 20, height: 20 }, title: { flex: 1, textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 15, lineHeight: 20, color: colors.text },
  scrollContent: { paddingTop: 20 }, eventHeader: { alignItems: 'center', paddingHorizontal: 16, gap: 16 },
  artwork: { width: 64, height: 64, borderRadius: 20 }, eventText: { gap: 2, alignItems: 'center' },
  eventName: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, textAlign: 'center', color: colors.text },
  eventDate: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, letterSpacing: -0.052, color: colors.secondaryText },
  lines: { marginTop: 28, paddingHorizontal: 24 }, line: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.06)' },
  firstLine: { borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.06)' },
  ticketName: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: colors.text },
  price: { fontFamily: fonts.displayBold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, color: colors.text, fontVariant: ['tabular-nums'] },
  addCustomer: { minHeight: 44, marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  customerText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18, color: colors.secondaryText },
  empty: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.secondaryText, paddingVertical: 20 },
  confirmation: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, color: colors.teal, marginTop: 24 },
  infoText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.secondaryText, paddingBottom: 20 },
});
