import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { assets } from '../theme';

// iOS uses real system chrome. These exported assets are only for web layout QA.
export function Chrome({ guests = false }: { guests?: boolean }) {
  if (Platform.OS !== 'web') return null;
  return <View pointerEvents="none" style={styles.root}>
    <Text style={styles.time}>9:41</Text><View style={styles.island} />
    <View style={styles.levels}>
      <Image source={assets.cellular} style={{ width: 19.2, height: 12.226 }} />
      <Image source={assets.wifi} style={{ width: 17.142, height: 12.328 }} />
      <Image source={guests ? assets.guestBattery : assets.battery} style={{ width: 27.328, height: 13 }} />
    </View>
  </View>;
}
const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, height: 62, zIndex: 100, flexDirection: 'row', alignItems: 'center' },
  time: { position: 'absolute', top: 23, left: 52, fontSize: 17, lineHeight: 22, fontWeight: '600', color: 'white' },
  island: { position: 'absolute', top: 13, left: '50%', marginLeft: -61.5, width: 125, height: 37, backgroundColor: 'black', borderRadius: 18 },
  levels: { position: 'absolute', top: 26, right: 32, flexDirection: 'row', gap: 7, alignItems: 'center' },
});
