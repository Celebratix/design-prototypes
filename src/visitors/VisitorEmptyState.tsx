import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { GlassSurface } from '../components/GlassSurface';
import { colors, fonts } from '../theme';
import { visitorAssets } from './visitorAssets';
export function VisitorEmptyState({ searching, onAdd, height }: { height: number; searching: boolean; onAdd: () => void }) {
  return <View style={[styles.root, { minHeight: height }]}>
    <GlassSurface style={styles.art}><Image source={visitorAssets.empty} style={{ width: 32, height: 32 }} /></GlassSurface>
    <View style={styles.text}><Text style={styles.title}>{searching ? 'No visitors found' : 'No visitors yet'}</Text>
      <Text style={styles.subtitle}>{searching ? 'Try a different name or adjust your filters.' : 'Add visitor to get started.'}</Text></View>
    <Pressable accessibilityRole="button" onPress={onAdd} style={styles.button}><Text style={styles.label}>Add visitor</Text></Pressable>
  </View>;
}
const styles = StyleSheet.create({ root: { marginTop: -8, flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, paddingHorizontal: 20 },
  art: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#8668ff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  text: { alignItems: 'center', gap: 4 }, title: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, color: colors.text },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.secondaryText, textAlign: 'center' },
  button: { height: 48, borderRadius: 24, backgroundColor: '#ffffff17', paddingHorizontal: 20, justifyContent: 'center' }, label: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.text } });
