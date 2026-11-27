import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors, fonts } from '../theme';
import { GlassSurface } from './GlassSurface';
import { SearchActionButton } from './SearchActionButton';

type Props = {
  entity?: 'guests' | 'visitors'; inputRef: React.RefObject<React.ComponentRef<typeof TextInput> | null>; active: boolean; query: string; filterActive: boolean;
  onChange: (query: string) => void; onFocus: () => void; onSubmit: () => void; onFilter: () => void; onAction: () => void;
};
export function GuestSearchBar({ entity = 'guests', inputRef, active, query, filterActive, onChange, onFocus, onSubmit, onFilter, onAction }: Props) {
  const filterStyle = useAnimatedStyle(() => ({
    width: withSpring(active ? 0 : 44, { duration: 200, dampingRatio: 1 }),
    opacity: withSpring(active ? 0 : 1, { duration: 150, dampingRatio: 1 }),
  }));
  return <>
    <GlassSurface testID="guest-search-field" style={styles.glass}>
      <View style={styles.row}>
        <Image pointerEvents="none" source={require('../../assets/figma/search/search.svg')} style={styles.icon} />
        <TextInput ref={inputRef} accessibilityLabel={`Search ${entity}`} placeholder="Search..." placeholderTextColor={colors.secondaryText}
          value={query} onChangeText={onChange} onFocus={onFocus} onSubmitEditing={onSubmit} returnKeyType="search"
          autoCapitalize="none" autoCorrect={false} selectionColor="#3280ff" keyboardAppearance="dark" style={styles.input} />
        <Animated.View pointerEvents={active ? 'none' : 'auto'} accessibilityElementsHidden={active} aria-hidden={active} style={[styles.filterSlot, filterStyle]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Filter ${entity}`} aria-pressed={filterActive} accessibilityState={{ selected: filterActive }}
            onPress={onFilter} style={[styles.filter, filterActive && styles.activeFilter]}>
            <Image source={require('../../assets/figma/search/filter.svg')} style={styles.icon} />{filterActive && <View style={styles.dot} />}
          </Pressable>
        </Animated.View>
      </View>
    </GlassSurface>
    <SearchActionButton addLabel={entity === 'visitors' ? 'Add visitor' : 'Add guest'} active={active} onPress={onAction} />
  </>;
}
const styles = StyleSheet.create({
  glass: { flex: 1, borderRadius: 999 }, row: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 2, gap: 6 },
  icon: { width: 20, height: 20 }, input: { flex: 1, minWidth: 0, height: 44, padding: 0, outlineWidth: 0, color: colors.text, fontFamily: fonts.medium, fontSize: 15, lineHeight: 18, letterSpacing: -0.06 },
  filterSlot: { height: 44, overflow: 'hidden' }, filter: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  activeFilter: { backgroundColor: colors.control }, dot: { position: 'absolute', top: 8, right: 8, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.text },
});
