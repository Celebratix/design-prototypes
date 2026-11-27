import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import type { TextStyle } from 'react-native';
import { colors, fonts } from '../theme';
import { GuestlistSheetAction } from './GuestlistSheetAction';

type Props = { managing: boolean; onEdit: () => void; onAdd: () => void; editStyle: AnimatedStyle<TextStyle>; addStyle: AnimatedStyle<TextStyle> };
export function GuestlistFlowAction({ managing, onEdit, onAdd, editStyle, addStyle }: Props) {
  return <GuestlistSheetAction label={managing ? 'Add new' : 'Edit'} accessibilityLabel={managing ? 'Add new guestlist' : 'Edit guestlists'}
    onPress={managing ? onAdd : onEdit} labelContent={<>
      <Animated.Text aria-hidden accessibilityElementsHidden style={[styles.label, editStyle]}>Edit</Animated.Text>
      <Animated.Text aria-hidden accessibilityElementsHidden style={[styles.label, addStyle]}>Add new</Animated.Text>
    </>} />;
}
const styles = StyleSheet.create({
  label: { position: 'absolute', left: 0, right: 0, top: 13, textAlign: 'center', color: colors.text,
    fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
});
