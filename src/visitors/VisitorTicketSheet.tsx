import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as Clipboard from 'expo-clipboard';
import { cancelAnimation, useAnimatedReaction, useSharedValue, withSpring } from 'react-native-reanimated';
import { InsetSheet } from '../components/InsetSheet';
import { SheetScrollView } from '../components/SheetScrollView';
import { GuestSheetHeader } from '../guest-form/GuestFormControls';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';
import { euro } from '../sale';
import { colors, fonts } from '../theme';
import { ticketTransferUrl, type Visitor } from './visitorModel';
import { visitorAssets } from './visitorAssets';
import { VisitorTransaction } from './VisitorTransaction';
import { VisitorToast } from './VisitorToast';
import { ShareTicketAction } from './ShareTicketAction';

export type VisitorSheetState = { open: boolean; page: 'ticket' | 'confirm' | 'transaction'; ticketId: string };
export function VisitorTicketSheet({ visitor, sheet, onChange, onClose }: { visitor: Visitor; sheet: VisitorSheetState; onChange: (page: VisitorSheetState['page']) => void; onClose: () => void }) {
  const { visitorDispatch } = usePrototype();
  const ticket = visitor.tickets.find(t => t.id === sheet.ticketId), pending = ticket?.status === 'transfer';
  const [copied, setCopied] = useState(false);
  const target = sheet.page === 'transaction' ? 520 : sheet.page === 'confirm' ? 292 : pending ? 280 : 284;
  const height = useSharedValue(target), nextHeight = useSharedValue(target), freeze = useSharedValue(false);
  useEffect(() => { nextHeight.set(target); }, [target, nextHeight]);
  useAnimatedReaction(() => ({ paused: freeze.value, target: nextHeight.value }), next => {
    if (next.paused) cancelAnimation(height);
    else height.set(withSpring(next.target, { duration: 250, dampingRatio: 1, overshootClamping: true }));
  });
  const title = sheet.page === 'transaction' ? 'Transaction' : sheet.page === 'confirm' ? 'Transfer ticket' : ticket?.name ?? 'Ticket';
  const handleStatusChange = useCallback((next: 'active' | 'scanned' | 'transfer') => {
    if (!ticket) return; feedback(); setCopied(false);
    visitorDispatch({ type: 'ticket-status', visitorId: visitor.id, ticketId: ticket.id, status: next, at: Date.now() });
    if (next === 'transfer') onChange('ticket');
  }, [ticket, visitor.id, visitorDispatch, onChange]);
  async function copy() { if (!ticket) return; try { await Clipboard.setStringAsync(ticketTransferUrl(ticket)); feedback(); setCopied(true); } catch { Alert.alert('Could not copy link', 'Please try again.'); } }
  async function share() {
    if (!ticket) return; feedback();
    try { await Share.share(Platform.OS === 'ios' ? { url: ticketTransferUrl(ticket), message: ticket.name } : { message: `${ticket.name}\n${ticketTransferUrl(ticket)}` }, { subject: ticket.name }); }
    catch { Alert.alert('Could not open sharing', 'You can copy the link instead.'); }
  }
  return <InsetSheet open={sheet.open} onClose={onClose} height={target} animatedHeight={height} freezeContent={freeze} label={title} overlay={<VisitorToast />}>
    <GuestSheetHeader title={title} subtitle={sheet.page === 'transaction' ? visitor.transactionId : undefined} back={sheet.page === 'confirm'} onClose={() => sheet.page === 'confirm' ? onChange('ticket') : onClose()} />
    <SheetScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {sheet.page === 'transaction' ? <VisitorTransaction visitor={visitor} full /> : ticket && (sheet.page === 'confirm' ? <>
        <View style={styles.summary}><Text style={[styles.label, { flex: 0 }]}>{ticket.name}</Text><Text style={styles.secondary}>{euro(ticket.cents)}</Text></View>
        <View style={styles.confirm}><Pressable accessibilityRole="button" accessibilityLabel="Confirm ticket transfer" onPress={() => handleStatusChange('transfer')} style={styles.confirmButton}><Text style={styles.confirmText}>Confirm</Text></Pressable>
          <Text style={styles.caption}>We’ll create a link you can share with the new ticket holder.</Text></View>
      </> : pending ? <>
        <View style={styles.group}><Pressable accessibilityRole="button" accessibilityLabel="Copy transfer link" onPress={() => { void copy(); }} style={[styles.option, { height: 56 }]}>
          <Text numberOfLines={1} style={styles.label}>{copied ? 'Link copied' : ticketTransferUrl(ticket).replace('https://', '')}</Text><Image source={visitorAssets.copy} style={styles.icon} /></Pressable></View>
        <View style={styles.group}><View style={styles.bottomBorder}><ShareTicketAction url={ticketTransferUrl(ticket)} title={ticket.name} onShare={() => { void share(); }} /></View>
          <Pressable accessibilityRole="button" onPress={() => handleStatusChange('active')} style={styles.option}><Text style={[styles.label, styles.destructive]}>Cancel transfer</Text></Pressable></View>
      </> : <>
        <View accessibilityRole="radiogroup" accessibilityLabel="Ticket scan status" style={styles.group}>
          {(['active', 'scanned'] as const).map((value, index) => <Pressable key={value} accessibilityRole="radio" accessibilityLabel={value === 'active' ? 'Not scanned' : 'Scanned'} aria-checked={ticket.status === value} accessibilityState={{ checked: ticket.status === value }} onPress={() => handleStatusChange(value)} style={[styles.option, { height: 56 }, index === 0 && styles.bottomBorder]}>
            <Text style={styles.label}>{value === 'active' ? 'Not scanned' : 'Scanned'}</Text>{ticket.status === value && <Image source={visitorAssets.check} style={styles.icon} />}
          </Pressable>)}
        </View>{visitor.transfersEnabled !== false && <View style={styles.group}><Pressable accessibilityRole="button" onPress={() => { feedback(); onChange('confirm'); }} style={styles.option}><Text style={styles.label}>Transfer ticket</Text><Image source={visitorAssets.sheetChevron} style={styles.icon} /></Pressable></View>}
      </>)}
    </SheetScrollView>
  </InsetSheet>;
}
const styles = StyleSheet.create({ content: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 }, group: { backgroundColor: colors.input, borderRadius: 24, paddingHorizontal: 16, overflow: 'hidden' },
  option: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 20 }, bottomBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 }, icon: { width: 20, height: 20 },
  secondary: { color: colors.secondaryText, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 }, destructive: { color: '#ff8585' },
  summary: { height: 72, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, justifyContent: 'center', gap: 2 },
  confirm: { marginTop: 8, gap: 8, alignItems: 'center' }, confirmButton: { alignSelf: 'stretch', height: 48, borderRadius: 24, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  confirmText: { color: colors.background, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 }, caption: { maxWidth: 304, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.secondaryText, textAlign: 'center' } });
