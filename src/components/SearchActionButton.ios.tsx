import React, { useId } from 'react';
import { useAssets } from 'expo-asset';
import { Button, GlassEffectContainer, Host, Image, Namespace, ZStack } from '@expo/ui/swift-ui';
import { accessibilityHidden, accessibilityLabel, animation, Animation, buttonStyle, frame, glassEffect, glassEffectId, opacity, resizable, rotationEffect } from '@expo/ui/swift-ui/modifiers';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { SearchActionButtonFallback, type SearchActionProps } from './SearchActionButtonFallback';

const icons = [require('../../assets/figma/search/plus.png'), require('../../assets/figma/search/close.png')];
const spring = Animation.spring({ duration: 0.25, bounce: 0.12 });
export function SearchActionButton(props: SearchActionProps) {
  const namespace = useId();
  const [images] = useAssets(icons);
  if (!images || !isGlassEffectAPIAvailable() || !isLiquidGlassAvailable()) return <SearchActionButtonFallback {...props} />;
  const { active, onPress, addLabel = 'Add guest' } = props;
  return <Host matchContents ignoreSafeArea="all" colorScheme="dark" style={{ width: 44, height: 44 }}>
    <Namespace id={namespace}>
      <GlassEffectContainer spacing={8}>
        <Button onPress={onPress} modifiers={[
          buttonStyle('plain'), glassEffect({ shape: 'circle', glass: { variant: 'regular', interactive: true } }),
          glassEffectId('guest-search-action', namespace), accessibilityLabel(active ? 'Close search' : addLabel),
        ]}>
          {/* Keep one native button and glass identity throughout the morph. */}
          <ZStack modifiers={[frame({ width: 44, height: 44 }), animation(spring, active)]}>
            <Image uiImage={images[0].localUri ?? undefined} modifiers={[
              resizable(), frame({ width: 20, height: 20 }), rotationEffect(active ? 45 : 0), opacity(active ? 0 : 1), accessibilityHidden(true),
            ]} />
            <Image uiImage={images[1].localUri ?? undefined} modifiers={[
              resizable(), frame({ width: 20, height: 20 }), rotationEffect(active ? 0 : -45), opacity(active ? 1 : 0), accessibilityHidden(true),
            ]} />
          </ZStack>
        </Button>
      </GlassEffectContainer>
    </Namespace>
  </Host>;
}
