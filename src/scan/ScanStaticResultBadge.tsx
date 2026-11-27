import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { scanAssets } from './scanAssets';
import type { ScanOutcome } from './scanModel';

export function ScanStaticResultBadge({ kind, size }: { kind: ScanOutcome; size: number }) {
  return <View style={{ width: size, height: size }}>
    <View pointerEvents="none" style={{ position: 'absolute', left: size * 4.5 / 48, top: size * 4.5 / 48, width: size * 39 / 48, height: size * 39 / 48, borderRadius: size, backgroundColor: '#000000' }} />
    <Image source={kind === 'success' ? scanAssets.success : scanAssets.error} style={{ width: size, height: size }} />
  </View>;
}
