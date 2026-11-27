import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SheetScrollView } from '../components/SheetScrollView';
import { TicketRow } from '../components/TicketRow';
import { tickets, type Quantities } from '../sale';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
export function VisitorTicketPicker({ quantities, onChange, onDone }: { quantities: Quantities; onChange: (id: string, delta: number) => void; onDone: () => void }) {
  const { width } = useWindowDimensions(), touch = useSheetTouch(sheetTouch.control);
  const listWidth = width - 52;
  return <><SheetScrollView style={styles.scroll} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
    {tickets.filter(ticket => !ticket.soldOut).map((ticket, index) => <TicketRow key={ticket.id} ticket={ticket} quantity={quantities[ticket.id] ?? 0}
      first={index === 0} last={index === tickets.filter(item => !item.soldOut).length - 1} compact width={listWidth} onChange={delta => onChange(ticket.id, delta)} />)}
  </SheetScrollView><View style={styles.footer}><Pressable accessibilityRole="button" accessibilityLabel="Done adding tickets" onTouchStart={touch}
    onPress={() => { feedback(); onDone(); }} style={styles.button}><Text style={styles.text}>Done</Text></Pressable></View></>;
}
const styles = StyleSheet.create({ scroll: { flex: 1 }, list: { paddingHorizontal: 20, paddingTop: 4 }, footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  button: { height: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.text },
  text: { color: colors.background, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 } });
