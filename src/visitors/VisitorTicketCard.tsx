import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { usePrototype } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
import { type Visitor, type VisitorTicket } from './visitorModel';
import { visitorAssets } from './visitorAssets';
import { AnimatedTicketStatus } from './AnimatedTicketStatus';
import { ticketStatusLabels } from './hooks/useTicketStatusMotion';
export function VisitorTicketCard({ visitor, onOpen }: { visitor: Visitor; onOpen: (ticket: VisitorTicket) => void }) {
  const { selectedEvent } = usePrototype();
  return <View style={styles.card}><View style={styles.event}>
    <Image source={selectedEvent.image} contentFit="cover" style={styles.thumbnail} /><View style={styles.eventText}>
      <Text numberOfLines={1} style={styles.eventName}>{selectedEvent.name}</Text><Text style={styles.date}>Fri, 24 Sep</Text></View>
  </View><View style={styles.rows}>{visitor.tickets.map((ticket, index) => <Pressable key={ticket.id} accessibilityRole="button" accessibilityLabel={`Ticket ${index + 1}: ${ticket.name}, ${ticketStatusLabels[ticket.status]}`} onPress={() => onOpen(ticket)} style={styles.row}>
    <View style={styles.text}><Text numberOfLines={1} ellipsizeMode="tail" style={styles.name}>{ticket.name}</Text><AnimatedTicketStatus status={ticket.status} cents={ticket.cents} /></View>
    <View style={styles.chevronSlot}><Image source={visitorAssets.chevron} style={styles.icon} /></View>
  </Pressable>)}</View></View>;
}
const styles = StyleSheet.create({ card: { backgroundColor: colors.input, borderRadius: 24, overflow: 'hidden' }, event: { height: 70, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumbnail: { width: 36, height: 36, borderRadius: 14 }, eventText: { flex: 1, minWidth: 0 }, eventName: { color: colors.text, fontFamily: fonts.displaySemibold, fontSize: 15, lineHeight: 18, letterSpacing: -0.03 },
  date: { color: colors.secondaryText, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 }, rows: { paddingHorizontal: 16 }, row: { height: 72, flexDirection: 'row', gap: 56, alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1, minWidth: 0, alignSelf: 'stretch', justifyContent: 'center', gap: 2 }, name: { color: colors.text, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 }, chevronSlot: { width: 16, height: 20 }, icon: { position: 'absolute', left: -2, top: 0, width: 20, height: 20 } });
