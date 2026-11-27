import React, { useLayoutEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { euro } from '../sale';
import { usePriceTransition } from './usePriceTransition';
import { priceDuration, priceLineHeight, priceStyles as styles } from './AnimatedPrice.styles';

function Digit({ value, previous, direction, progress }: { value: string; previous?: string; direction: number; progress: SharedValue<number> }) {
  const changed = /[0-9]/.test(value) && value !== previous;
  const incoming = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.value) * direction * priceLineHeight }] }));
  const outgoing = useAnimatedStyle(() => ({ transform: [{ translateY: -progress.value * direction * priceLineHeight }] }));
  if (!changed) return <Text aria-hidden accessible={false} style={styles.text}>{value}</Text>;
  return <View style={styles.digit}>
    {previous && <Animated.Text aria-hidden accessible={false} style={[styles.text, styles.outgoing, outgoing]}>{previous}</Animated.Text>}
    <Animated.Text aria-hidden accessible={false} style={[styles.text, incoming]}>{value}</Animated.Text>
  </View>;
}
export function AnimatedPrice({ cents, active }: { cents: number; active: boolean }) {
  const transition = usePriceTransition(cents, active);
  const progress = useSharedValue(1);
  const value = euro(cents);
  const previous = euro(transition.previous);
  useLayoutEffect(() => {
    if (!transition.shouldAnimate) { progress.set(1); return; }
    progress.set(0);
    progress.set(withTiming(1, { duration: priceDuration, easing: Easing.out(Easing.cubic) }));
  }, [cents, transition.previous, transition.shouldAnimate, progress]);
  return <View testID="animated-sale-total" accessible accessibilityLabel={value} style={styles.container}>
    <View aria-hidden accessible={false} style={styles.digits}>
      {[...value].map((character, index) => <Digit key={value.length - index} value={character}
        previous={previous[previous.length - value.length + index]} direction={transition.countsDown ? -1 : 1} progress={progress} />)}
    </View>
  </View>;
}
