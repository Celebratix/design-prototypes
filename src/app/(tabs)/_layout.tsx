import React from 'react';
import { PrototypeNavigator } from '../../prototype/PrototypeNavigator';
import { PrototypeOverlay } from '../../prototype/PrototypeOverlay';
import { View } from 'react-native';
export const unstable_settings = { initialRouteName: 'overview' };
export default function TabsLayout() { return <View style={{ flex: 1 }}><PrototypeNavigator /><PrototypeOverlay /></View>; }
