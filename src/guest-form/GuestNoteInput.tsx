import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '../theme';
import { GuestInput } from './GuestFormControls';

export function GuestNoteInput({ value, onHeight, onChange, onBlur }: {
  value: string; onHeight?: (height: number) => void; onChange: (value: string) => void; onBlur?: () => void;
}) {
  return <View style={styles.container} onLayout={event => onHeight?.(Math.ceil(event.nativeEvent.layout.height))}>
    {/* Normal-flow text sizes the field independently of TextInput's viewport.
        The trailing marker also measures an empty final line after Return. */}
    <Text pointerEvents="none" accessible={false} aria-hidden importantForAccessibility="no-hide-descendants" style={styles.measure}>
      {value + '\u200b'}
    </Text>
    <GuestInput accessibilityLabel="Note" placeholder="Note" value={value} multiline maxLength={500} autoCorrect autoCapitalize="sentences"
      scrollEnabled={false} onChangeText={onChange} onBlur={onBlur} containerStyle={StyleSheet.absoluteFill}
      style={styles.input} />
  </View>;
}
const styles = StyleSheet.create({
  container: { minHeight: 52 },
  measure: { opacity: 0, paddingLeft: 16, paddingRight: 52, paddingTop: 15, paddingBottom: 17,
    fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: -0.06, includeFontPadding: false },
  input: { height: '100%', textAlignVertical: 'top' },
});
