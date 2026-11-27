import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { scanAssets } from './scanAssets';

export function ScanBackdrop({ width, height }: { width: number; height: number }) {
  const scale = width / 402, stageHeight = 874 * scale, top = (height - stageHeight) / 2;
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Image source={scanAssets.mask} contentFit="fill" style={{ position: 'absolute', left: 0, top, width, height: stageHeight }} />
    {top > 0 && <><View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: top, backgroundColor: '#0e0e0ecc' }} /><View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: top, backgroundColor: '#0e0e0ecc' }} /></>}
  </View>;
}
