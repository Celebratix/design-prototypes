import React, { useId, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useAssets } from 'expo-asset';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Button, GlassEffectContainer, Host, HStack, Image, Namespace, Text, VStack } from '@expo/ui/swift-ui';
import { accessibilityHidden, accessibilityLabel, accessibilityValue, animation, Animation, buttonStyle,
  clipped, clipShape, font, foregroundStyle, frame, glassEffect, glassEffectId, kerning, lineLimit, opacity, padding, resizable } from '@expo/ui/swift-ui/modifiers';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { eventOptions, type EventOption } from '../events';
import { colors } from '../theme';
import { EventPill as FallbackEventPill } from './EventPillFallback';

type Props = { top: number; width: number; scrollY: SharedValue<number>; open: boolean; compact?: boolean; horizontalInset?: number; subtitle?: string; selectedEvent?: EventOption; pickerOpen?: boolean; onToggle: () => void };
const modules = [...eventOptions.map(event => event.image), require('../../assets/figma/chevron.png')];
const spring = Animation.spring({ duration: 0.25 });

export function EventPill(props: Props) {
  if (!isGlassEffectAPIAvailable() || !isLiquidGlassAvailable()) return <FallbackEventPill {...props} />;
  return <NativeEventPill {...props} />;
}

function NativeEventPill(props: Props) {
  const { top, width, scrollY, compact = false, horizontalInset = 16, subtitle: subtitleOverride, selectedEvent = eventOptions[0], pickerOpen, onToggle } = props;
  const namespace = useId();
  // Preload all choices so changing events never triggers a remote read on the UI thread.
  const [images] = useAssets(modules);
  const [scroll, setScroll] = useState(0);
  useAnimatedReaction(
    () => compact ? 0 : Math.round(Math.max(0, Math.min(80, scrollY.value - 12))),
    (value, previous) => { if (value !== previous) scheduleOnRN(setScroll, value); },
  );
  if (!images) return <FallbackEventPill {...props} />;
  const artwork = images[eventOptions.findIndex(event => event.id === selectedEvent.id)].localUri;
  const chevron = images[images.length - 1].localUri;
  const fullWidth = width - 2 * horizontalInset;
  const collapse = compact ? 1 : scroll / 80;
  const pillWidth = fullWidth - collapse * (fullWidth - 52);
  const textOpacity = compact ? 0 : Math.max(0, 1 - scroll / 54);
  const subtitle = subtitleOverride ?? (selectedEvent.id === 'music-on' ? 'Today · 206 / 1,500' : selectedEvent.date);
  return <Host matchContents alignment="topLeading" colorScheme="dark" ignoreSafeArea="all" style={[styles.position, { top, left: horizontalInset }]}>
    <Namespace id={namespace}>
      <GlassEffectContainer spacing={0} modifiers={[animation(spring, compact)]}>
        <Button key={compact ? 'compact' : 'full'} onPress={onToggle} modifiers={[
          // Explicit label padding preserves the design; interactive glass supplies native touch deformation.
          buttonStyle('plain'),
          glassEffect({ shape: 'capsule', glass: { variant: 'regular', interactive: true } }),
          glassEffectId('event-pill', namespace),
          accessibilityLabel(`Choose event, ${selectedEvent.name}`),
          accessibilityValue(pickerOpen ? 'Event picker open' : 'Event picker closed'),
        ]}>
            <HStack spacing={10} modifiers={[
              frame({ width: fullWidth - 16, height: 36, alignment: 'leading' }),
              padding({ all: 8 }),
              frame({ width: pillWidth, height: 52, alignment: 'leading' }),
              clipped(),
            ]}>
              <Image uiImage={artwork ?? undefined} modifiers={[
                resizable(), frame({ width: 36, height: 36 }), clipShape('circle'),
                accessibilityHidden(true),
              ]} />
              <VStack alignment="leading" spacing={2} modifiers={[
                frame({ width: fullWidth - 75, height: 36, alignment: 'leading' }),
                opacity(textOpacity), accessibilityHidden(textOpacity === 0),
              ]}>
                <HStack spacing={4}>
                  <Text modifiers={[font({ family: 'InterDisplay-Bold', size: 13 }), foregroundStyle(colors.text), kerning(-0.052), lineLimit(1)]}>{selectedEvent.name}</Text>
                  <Image uiImage={chevron ?? undefined} modifiers={[resizable(), frame({ width: 12, height: 12 }), accessibilityHidden(true)]} />
                </HStack>
                <Text modifiers={[font({ family: 'Inter-Medium', size: 12 }), foregroundStyle(colors.secondaryText), kerning(-0.024), lineLimit(1)]}>{subtitle}</Text>
              </VStack>
            </HStack>
        </Button>
      </GlassEffectContainer>
    </Namespace>
  </Host>;
}
const styles = StyleSheet.create({ position: { position: 'absolute', left: 16, zIndex: 40 } });
