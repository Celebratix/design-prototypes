import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { colors, fonts } from '../theme';

export const GuestInput = forwardRef<React.ComponentRef<typeof TextInput>, TextInputProps & { containerStyle?: StyleProp<ViewStyle> }>(function GuestInput({
  style, containerStyle, onTouchStart, onFocus, onBlur, onChangeText, value, multiline, editable, clearButtonMode = 'while-editing', accessibilityLabel, ...props
}, ref) {
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => input.current!);
  const [focused, setFocused] = useState(false);
  const touchText = useSheetTouch(sheetTouch.text);
  const touchControl = useSheetTouch(sheetTouch.control);
  const showClear = editable !== false && !!value && (clearButtonMode === 'always'
    || (clearButtonMode === 'while-editing' && focused) || (clearButtonMode === 'unless-editing' && !focused));
  return <View style={containerStyle}>
    <TextInput ref={input} placeholderTextColor={colors.secondaryText} underlineColorAndroid="transparent" autoCorrect={false} maxLength={120}
      {...props} accessibilityLabel={accessibilityLabel} value={value} multiline={multiline} editable={editable} clearButtonMode="never"
      onChangeText={onChangeText} onTouchStart={event => { touchText(); onTouchStart?.(event); }}
      onFocus={event => { setFocused(true); onFocus?.(event); }} onBlur={event => { setFocused(false); onBlur?.(event); }}
      style={[styles.input, multiline && styles.multiline, style]} />
    {showClear && <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${accessibilityLabel ?? 'text'}`} style={styles.clear}
      onTouchStart={touchControl} onPointerDown={Platform.OS === 'web' ? event => event.preventDefault() : undefined}
      onPress={() => { onChangeText?.(''); input.current?.focus(); }}>
      <Image source={require('../../assets/figma/guest-flow/clear.svg')} style={styles.clearIcon} />
    </Pressable>}
  </View>;
});
const styles = StyleSheet.create({
  input: { height: 52, paddingLeft: 16, paddingRight: 52, paddingVertical: 0, fontFamily: fonts.regular, fontSize: 15,
    lineHeight: 22, letterSpacing: -0.06, color: colors.text, includeFontPadding: false },
  multiline: { paddingTop: 15, paddingBottom: 15, textAlignVertical: 'top' },
  clear: { position: 'absolute', right: 4, top: 4, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  clearIcon: { width: 20, height: 20 },
});
