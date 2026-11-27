import React, { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { colors, fonts } from '../theme';

type Props = { active: boolean; torch: boolean; width: number; height: number; onAvailabilityChange: (available: boolean) => void };
export function ScanCamera({ active, torch, width, height, onAvailabilityChange }: Props) {
  const [permission, requestPermission, refreshPermission] = useCameraPermissions();
  const [failed, setFailed] = useState(false), [requesting, setRequesting] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (active) void refreshPermission().catch(() => {});
  }, [active, refreshPermission]);
  useEffect(() => {
    onAvailabilityChange(active && permission?.granted === true && !failed);
  }, [active, permission?.granted, failed, onAvailabilityChange]);
  async function allow() {
    setRequesting(true);
    try {
      if (permission?.canAskAgain === false && Platform.OS !== 'web') await Linking.openSettings();
      else await requestPermission();
    } catch { setFailed(true); }
    finally { setRequesting(false); }
  }
  function retry() { setFailed(false); setAttempt(value => value + 1); }
  const granted = permission?.granted;
  const title = failed ? 'Camera unavailable' : granted ? '' : 'Enable camera';
  const description = failed ? 'Try again, or use the buttons below.' : permission?.canAskAgain === false ? 'Allow camera access in Settings.' : 'Use your camera to scan tickets.';
  return <View testID="scan-camera" style={{ position: 'absolute', top: 0, left: 0, width, height }}>
    {active && granted && !failed && <LivePreview key={attempt} torch={torch} onError={() => { setFailed(true); onAvailabilityChange(false); }} />}
    {active && title !== '' && <View testID="scan-camera-permission" style={[styles.permission, { width: Math.min(226, width - 100), left: (width - Math.min(226, width - 100)) / 2, top: height / 2 - 76 }]}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={failed ? 'Retry camera' : permission?.canAskAgain === false && Platform.OS !== 'web' ? 'Open camera settings' : 'Allow camera access'}
        disabled={requesting || !permission} onPress={failed ? retry : allow} style={({ pressed }) => [styles.enable, pressed && { opacity: 0.7 }]}>
        <Text style={styles.enableText}>{failed ? 'Try again' : requesting ? 'Opening...' : permission?.canAskAgain === false && Platform.OS !== 'web' ? 'Open settings' : 'Allow camera'}</Text>
      </Pressable>
    </View>}
  </View>;
}
function LivePreview({ torch, onError }: { torch: boolean; onError: () => void }) {
  const [ready, setReady] = useState(false);
  return <CameraView testID="scan-camera-preview" style={StyleSheet.absoluteFill} facing="back" autofocus="on" mode="picture" mute
    enableTorch={torch && ready} onCameraReady={() => setReady(true)} onMountError={onError} />;
}
const styles = StyleSheet.create({
  permission: { position: 'absolute', alignItems: 'center', gap: 10, zIndex: 1 },
  title: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22, color: colors.text, textAlign: 'center' },
  description: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.secondaryText, textAlign: 'center' },
  enable: { minHeight: 44, paddingHorizontal: 18, marginTop: 4, borderRadius: 22, backgroundColor: colors.text, alignItems: 'center', justifyContent: 'center' },
  enableText: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.background },
});
