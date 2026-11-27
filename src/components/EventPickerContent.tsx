import { SheetScrollView } from './SheetScrollView';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { assets, colors, fonts } from '../theme';
import { eventOptions, type EventOption } from '../events';
import { GlassSurface } from './GlassSurface';

export type EventPickerProps = { open: boolean; selectedId: string; onSelect: (event: EventOption) => void; onClose: () => void };
export function EventPickerContent({ selectedId, onSelect, onClose }: Omit<EventPickerProps, 'open'>) {
  const [query, setQuery] = useState('');
  const visible = eventOptions.filter(event => `${event.name} ${event.date}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <View style={styles.root} accessibilityLabel="Choose event">
    <View style={styles.header}>
      <GlassSurface style={styles.searchGlass}><View style={styles.searchRow}>
        <Image source={assets.search} style={styles.icon20} />
        <TextInput accessibilityLabel="Search events" placeholder="Search..." placeholderTextColor={colors.secondaryText}
          value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" style={styles.input} />
      </View></GlassSurface>
      <GlassSurface interactive style={styles.closeGlass}><Pressable accessibilityRole="button" accessibilityLabel="Close event picker" onPress={onClose} style={styles.close}>
        <Image source={require('../../assets/figma/event-picker/close.svg')} style={styles.icon24} />
      </Pressable></GlassSurface>
    </View>
    <SheetScrollView style={styles.list} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentInsetAdjustmentBehavior="never">
      {visible.map(event => <Pressable key={event.id} accessibilityRole="radio" aria-checked={selectedId === event.id} accessibilityState={{ checked: selectedId === event.id }}
        accessibilityLabel={`${event.name}, ${event.date}`} onPress={() => onSelect(event)} style={styles.row}>
        <Image source={event.image} contentFit="cover" style={styles.artwork} />
        <View style={styles.text}><Text numberOfLines={1} style={styles.name}>{event.name}</Text><Text style={styles.date}>{event.date}</Text></View>
        <View style={styles.checkSlot}>{selectedId === event.id && <Image source={require('../../assets/figma/event-picker/check.svg')} style={styles.icon20} />}</View>
      </Pressable>)}
      {visible.length === 0 && <Text style={styles.empty}>No events found</Text>}
    </SheetScrollView>
    <Pressable accessibilityRole="button" onPress={() => Alert.alert('Settings', 'Organizer settings are not included in this prototype yet.')} style={styles.settings}>
      <Image source={require('../../assets/figma/event-picker/settings.svg')} style={styles.icon20} /><Text style={styles.settingsText}>Settings</Text>
    </Pressable>
  </View>;
}
const styles = StyleSheet.create({
  root: { flex: 1 }, header: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 24 },
  searchGlass: { flex: 1, height: 44, borderRadius: 22 }, searchRow: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 12 },
  input: { flex: 1, minWidth: 0, height: 44, padding: 0, color: colors.text, fontFamily: fonts.medium, fontSize: 15, letterSpacing: -0.06 },
  closeGlass: { width: 44, height: 44, borderRadius: 22 }, close: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon20: { width: 20, height: 20 }, icon24: { width: 24, height: 24 }, list: { flex: 1 },
  row: { height: 72, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  artwork: { width: 40, height: 40, borderRadius: 14 }, text: { flex: 1, minWidth: 0 },
  name: { color: colors.text, fontFamily: fonts.displaySemibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.03 },
  date: { color: colors.secondaryText, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, letterSpacing: -0.026 },
  checkSlot: { width: 35, alignItems: 'center' },
  settings: { height: 76, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 36, flexDirection: 'row', gap: 8, alignItems: 'center' },
  settingsText: { color: colors.secondaryText, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18 },
  empty: { color: colors.secondaryText, fontFamily: fonts.regular, padding: 24, textAlign: 'center' },
});
