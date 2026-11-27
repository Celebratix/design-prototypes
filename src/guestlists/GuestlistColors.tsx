import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { guestlistPalette } from './guestlistModel';
import { feedback } from '../prototype/PrototypeProvider';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';

export function GuestlistColors({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const touch = useSheetTouch(sheetTouch.control);
  return <View accessibilityRole="radiogroup" accessibilityLabel="Guestlist color" style={styles.row}>
    {guestlistPalette.map(swatch => {
      const selected = value === swatch.color || (value === '#ffd0a3' && swatch.name === 'Orange');
      return <Pressable key={swatch.name} accessibilityRole="radio" accessibilityLabel={swatch.name} aria-checked={selected}
        accessibilityState={{ checked: selected }} hitSlop={6} onTouchStart={touch}
        onPress={() => { feedback(); onChange(swatch.color); }} style={[styles.swatch, { backgroundColor: swatch.color }, selected && styles.selected]}>
        {selected && <View pointerEvents="none" style={styles.ring} />}
      </Pressable>;
    })}
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', maxWidth: 340 }, swatch: { width: 32, height: 32, borderRadius: 16 },
  selected: { borderWidth: 3, borderColor: '#212121' },
  ring: { position: 'absolute', top: -5, left: -5, right: -5, bottom: -5, borderWidth: 2, borderRadius: 18, borderColor: '#ffffff' },
});
