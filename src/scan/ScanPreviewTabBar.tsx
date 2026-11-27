import React from 'react';
import { StyleSheet, View } from 'react-native';
import { TabBar, type Tab } from '../components/TabBar';

export function ScanPreviewTabBar({ bottom, width, onSelect }: { bottom: number; width: number; onSelect: (tab: Tab) => void }) {
  return <View testID="scan-preview-tabbar" pointerEvents="box-none" style={StyleSheet.absoluteFill}>
    <TabBar selected="Scan" bottom={bottom} width={width} onSelect={onSelect} />
  </View>;
}
