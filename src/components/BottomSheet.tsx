import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { assets, colors, fonts } from '../theme';
import { InsetSheet } from './InsetSheet';

export function BottomSheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  return <InsetSheet open={open} label={title} onClose={onClose} inset={false}>
    <View style={styles.header}><Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`Close ${title}`} onPress={onClose} style={styles.close} hitSlop={6}>
        <Image source={assets.guestAdd} style={styles.closeIcon} />
      </Pressable>
    </View>
    {children}
  </InsetSheet>;
}
const styles = StyleSheet.create({
  root: { flex: 1 }, shade: { backgroundColor: '#00000080' }, avoider: { flex: 1, justifyContent: 'flex-end' },
  panel: { backgroundColor: '#191919', borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 20, maxHeight: '88%', borderWidth: StyleSheet.hairlineWidth, borderColor: '#ffffff12' },
  handle: { width: 36, height: 5, borderRadius: 3, backgroundColor: '#ffffff30', alignSelf: 'center', marginTop: 10, marginBottom: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 12 },
  title: { color: colors.text, fontFamily: fonts.displaySemibold, fontSize: 24, lineHeight: 30, flex: 1 },
  close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.control },
  closeIcon: { width: 18, height: 18, transform: [{ rotate: '45deg' }] },
});
