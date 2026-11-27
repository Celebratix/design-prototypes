import React from 'react';
import { Host, Text } from '@expo/ui/swift-ui';
import { accessibilityLabel, animation, Animation, contentTransition, font, foregroundStyle, frame, kerning, lineHeight, monospacedDigit } from '@expo/ui/swift-ui/modifiers';
import { useReducedMotion } from 'react-native-reanimated';
import { euro } from '../sale';
import { colors } from '../theme';
import { usePriceTransition } from './usePriceTransition';
import { priceDuration, priceFontSize, priceLineHeight } from './AnimatedPrice.styles';

const counterSpring = Animation.spring({ duration: priceDuration / 1000, bounce: 0 });
const immediate = Animation.linear({ duration: 0 });
export function AnimatedPrice({ cents, active }: { cents: number; active: boolean }) {
  const { countsDown, session } = usePriceTransition(cents, active);
  const reduceMotion = useReducedMotion();
  const value = euro(cents);
  return <Host key={session} pointerEvents="none" matchContents={{ horizontal: true }} alignment="trailing" ignoreSafeArea="all" style={{ height: 48 }}>
    <Text modifiers={[
      font({ family: 'InterDisplay-Bold', size: priceFontSize }), monospacedDigit(), kerning(-0.06),
      foregroundStyle(colors.background), lineHeight(priceLineHeight),
      frame({ height: 48, alignment: 'trailing' }), accessibilityLabel(value),
      contentTransition('numericText', { countsDown }),
      animation(reduceMotion ? immediate : counterSpring, cents),
    ]}>{value}</Text>
  </Host>;
}
