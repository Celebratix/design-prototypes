import React from 'react';
import { NativeTabs } from 'expo-router/native-tabs';
import { colors, fonts } from '../theme';
import { usePrototype } from './PrototypeProvider';

export function PrototypeNavigator() {
  const { guestKeyboardVisible, selectedTab } = usePrototype();
  return <NativeTabs tintColor={colors.text} minimizeBehavior="never" disableHiddenAnimation
    hidden={(guestKeyboardVisible && (selectedTab === 'Guests' || selectedTab === 'Visitors'))}
    labelStyle={{
      default: { fontFamily: fonts.semibold, fontWeight: '600', fontSize: 10, color: colors.secondaryText },
      selected: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 10, color: colors.text },
    }}
    iconColor={{ default: colors.secondaryIcon, selected: colors.text }}>
    <NativeTabs.Trigger name="overview" disableAutomaticContentInsets contentStyle={{ backgroundColor: colors.background }}>
      <NativeTabs.Trigger.Label>Overview</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon src={{ default: require('../../assets/figma/tab-icons/overview-inactive.png'), selected: require('../../assets/figma/tab-icons/overview-chart.png') }} renderingMode="original" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="scan" disableAutomaticContentInsets contentStyle={{ backgroundColor: colors.background }}>
      <NativeTabs.Trigger.Label>Scan</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon src={{ default: require('../../assets/figma/tab-icons/muted/scan.png'), selected: require('../../assets/figma/tab-icons/active/scan.png') }} renderingMode="original" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="sell" disableAutomaticContentInsets contentStyle={{ backgroundColor: colors.background }}>
      <NativeTabs.Trigger.Label>Sell</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon src={{ default: require('../../assets/figma/tab-icons/muted/sell.png'), selected: require('../../assets/figma/tab-icons/active/sell-selected.png') }} renderingMode="original" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="(guests)" disableAutomaticContentInsets contentStyle={{ backgroundColor: colors.background }}>
      <NativeTabs.Trigger.Label>Guests</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon src={{ default: require('../../assets/figma/tab-icons/guests-outline.png'), selected: require('../../assets/figma/tab-icons/active/guests.png') }} renderingMode="original" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="visitors" disableAutomaticContentInsets contentStyle={{ backgroundColor: colors.background }}>
      <NativeTabs.Trigger.Label>Visitors</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon src={{ default: require('../../assets/figma/tab-icons/muted/visitors.png'), selected: require('../../assets/figma/tab-icons/visitors-selected.png') }} renderingMode="original" />
    </NativeTabs.Trigger>
  </NativeTabs>;
}
