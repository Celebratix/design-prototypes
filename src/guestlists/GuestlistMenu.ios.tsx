import React from 'react';
import { View } from 'react-native';
import { useAssets } from 'expo-asset';
import { Host, Image, Menu } from '@expo/ui/swift-ui';
import { accessibilityHidden, accessibilityLabel, buttonStyle, contentShape, foregroundStyle, frame, glassEffect, menuOrder, resizable, shapes } from '@expo/ui/swift-ui/modifiers';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { GlassSurface } from '../components/GlassSurface';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { GuestlistMenuFallback } from './GuestlistMenuFallback';
import { GuestlistMenuAction } from './GuestlistMenuAction.ios';
import type { GuestlistMenuProps } from './GuestlistMenu.types';

const modules = [require('../../assets/figma/guestlist-menu/more.png'), require('../../assets/figma/guestlist-menu/more-header.png')];
export function GuestlistMenu(props: GuestlistMenuProps) {
  const [images] = useAssets(modules);
  const touch = useSheetTouch(sheetTouch.control);
  if (!images) return <GuestlistMenuFallback {...props} />;
  const glass = props.variant === 'glass';
  const nativeGlass = isGlassEffectAPIAvailable() && isLiquidGlassAvailable();
  const size = glass ? 44 : 40;
  const menu = <Host matchContents colorScheme="dark" ignoreSafeArea="all" style={{ width: size, height: size }}>
    <Menu label={<Image uiImage={images[glass ? 1 : 0].localUri ?? undefined} modifiers={[
      resizable(), frame({ width: glass ? 20 : 24, height: glass ? 20 : 24 }),
      frame({ width: size, height: size, alignment: glass ? 'center' : 'trailing' }), contentShape(shapes.rectangle()), accessibilityHidden(true),
    ]} />} modifiers={[buttonStyle('plain'), menuOrder('fixed'), foregroundStyle('#ffffff'), accessibilityLabel('Manage guestlists'),
      ...(glass && nativeGlass ? [glassEffect({ shape: 'circle', glass: { variant: 'regular', interactive: true } })] : []),
    ]}>
      <GuestlistMenuAction title="New guestlist" iconName="circle-plus" onPress={() => { feedback(); props.onAction?.('new'); }} />
      <GuestlistMenuAction title="Edit guestlists" iconName="pencil" onPress={() => { feedback(); props.onAction?.('edit'); }} />
    </Menu>
  </Host>;
  return <View onTouchStart={touch}>{glass && !nativeGlass
    ? <GlassSurface interactive style={{ width: size, height: size, borderRadius: 22 }}>{menu}</GlassSurface> : menu}</View>;
}
