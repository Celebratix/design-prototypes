import { StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

export const priceFontSize = 15;
export const priceLineHeight = 22;
export const priceDuration = 180;
export const priceStyles = StyleSheet.create({
  container: { position: 'relative', justifyContent: 'center', alignItems: 'flex-end', overflow: 'hidden', height: priceLineHeight },
  digits: { flexDirection: 'row', alignItems: 'center', height: priceLineHeight },
  digit: { position: 'relative', height: priceLineHeight, overflow: 'hidden' },
  text: { color: colors.background, fontFamily: fonts.displayBold, fontSize: priceFontSize, lineHeight: priceLineHeight, letterSpacing: -0.06, fontVariant: ['tabular-nums'] },
  outgoing: { position: 'absolute', right: 0, top: 0 },
});
