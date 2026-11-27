import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { GlassSurface } from '../components/GlassSurface';
import { scanAssets } from './scanAssets';

type Props = { offline: boolean; bottom: number; torch: boolean; torchAvailable: boolean; onTorch: () => void; onSettings: () => void; };
export function ScanControls({ offline, bottom, torch, torchAvailable, onTorch, onSettings }: Props) {
  return <>
    <View pointerEvents="box-none" style={[styles.controls, { bottom: bottom + 78 }]}>
      <View style={styles.controlSlot}>
        <GlassSurface pointerEvents="none" interactive={false} style={styles.glass} />
        <Pressable accessibilityRole="button" accessibilityLabel="Scanner settings" onPress={onSettings} style={styles.controlButton}>
          <Image pointerEvents="none" source={scanAssets.settings} style={styles.settingsIcon} />
        </Pressable>
      </View>
      {offline && <Image testID="scan-offline-status" accessibilityLabel="Offline mode" source={scanAssets.offline} style={{ position: 'absolute', left: '50%', marginLeft: -12, top: 14, width: 24, height: 24 }} />}
      <View style={styles.controlSlot}>
        <GlassSurface pointerEvents="none" interactive={false} style={styles.glass} />
        <Pressable accessibilityRole="button" accessibilityLabel={torch ? 'Turn flashlight off' : 'Turn flashlight on'} accessibilityState={{ selected: torch, disabled: !torchAvailable }} disabled={!torchAvailable} aria-pressed={torch} onPress={onTorch}
          style={[styles.controlButton, torch && styles.torchActive, !torchAvailable && styles.disabled]}>
          <Image pointerEvents="none" source={scanAssets.torch} tintColor={torch ? '#000000' : undefined} style={styles.torchIcon} />
        </Pressable>
      </View>
    </View>
  </>;
}
const styles = StyleSheet.create({
  controls: { position: 'absolute', left: 24, right: 24, height: 52, flexDirection: 'row', justifyContent: 'space-between' },
  controlSlot: { width: 52, height: 52 }, glass: { ...StyleSheet.absoluteFill, borderRadius: 26, overflow: 'hidden' },
  controlButton: { ...StyleSheet.absoluteFill, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  torchActive: { backgroundColor: '#ffffff', borderRadius: 26 },
  settingsIcon: { width: 24, height: 24 }, torchIcon: { width: 28, height: 28 },
  disabled: { opacity: 0.4 },
});
