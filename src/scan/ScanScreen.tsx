import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { ScanPreviewTabBar } from './ScanPreviewTabBar';
import { demoTickets } from './scanModel';
import { ScanLateEntry } from './ScanLateEntry';
import { ScanDemoMenu } from './ScanDemoMenu';
import type { ScanDemoState } from './scanDemoStates';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';
import { colors } from '../theme';
import { ScanCamera } from './ScanCamera';
import { useScanForeground } from './hooks/useScanForeground';
import { ScanBackdrop } from './ScanBackdrop';
import { ScanReticle } from './ScanReticle';
import { ScanShaderControls } from './ScanShaderControls';
import { defaultScanRippleOptions } from './scanRippleOptions';
import { ScanControls } from './ScanControls';
import { ScanSettingsSheet } from './ScanSettingsSheet';
import { useScanDemo } from './hooks/useScanDemo';

export function ScanScreen() {
  const { width, height, insets, barBottom, scanOffline, setScanOffline, selectedEvent, eventOpen, selectedTab, selectTab } = usePrototype();
  const focused = useIsFocused(), foreground = useScanForeground();
  const [staffDecision, setStaffDecision] = useState(false);
  const [decisionTicket, setDecisionTicket] = useState<(typeof demoTickets)[number]>(demoTickets[0]);
  const [offlineDraft, setOfflineDraft] = useState(scanOffline);
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torch, setTorch] = useState(false), [settingsOpen, setSettingsOpen] = useState(false);
  const [haptics, setHaptics] = useState(true), [autoReset, setAutoReset] = useState(true);
  const [ripple, setRipple] = useState(true);
  const [rippleOverrides, setRippleOptions] = useState(defaultScanRippleOptions);
  const rippleOptions = { ...defaultScanRippleOptions, ...rippleOverrides, direction: rippleOverrides.fillVersion === 2 ? rippleOverrides.direction : defaultScanRippleOptions.direction };
  const active = focused && foreground && selectedTab === 'Scan' && !eventOpen && !settingsOpen;
  const { state, age, trigger, clear, showScanned } = useScanDemo(active, selectedEvent.id, haptics, autoReset);
  const demoState: ScanDemoState = scanOffline ? 'offline' : staffDecision ? 'late-entry' : state.phase === 'success' || state.phase === 'error' ? state.phase : state.lastResult ? 'scanned' : 'idle';
  function selectDemo(next: ScanDemoState) {
    if (next === 'late-entry') setDecisionTicket(demoTickets[(state.demoIndex + 1) % demoTickets.length]);
    setScanOffline(next === 'offline'); setStaffDecision(next === 'late-entry');
    if (next === 'success' || next === 'error') trigger(next);
    else if (next === 'scanned') showScanned();
    else clear();
  }
  return <View testID="scan-screen" style={styles.root}>
    <ScanCamera active={active} torch={torch} width={width} height={height} onAvailabilityChange={setTorchAvailable} />
    <ScanBackdrop width={width} height={height} />
    <ScanReticle rippleOptions={rippleOptions} ripple={ripple} state={state} age={age} width={width} height={height} />
    <ScanLateEntry open={staffDecision} onClose={() => setStaffDecision(false)} name={decisionTicket.name} ticket={decisionTicket.ticket} onAdmit={() => { setStaffDecision(false); trigger('success'); }} onReject={() => { setStaffDecision(false); trigger('error'); }} />
    <ScanShaderControls top={insets.top + 64} value={rippleOptions} onChange={setRippleOptions} />
    <View testID="scan-visible-controls" pointerEvents="box-none" style={[styles.chrome, { height }]}>
    <View style={{ position: 'absolute', top: insets.top + 72, alignSelf: 'center' }}><ScanDemoMenu selected={demoState} onSelect={selectDemo} /></View>
    <ScanControls offline={scanOffline} torchAvailable={active && torchAvailable} bottom={barBottom} torch={torch}
      onTorch={() => { feedback(); setTorch(value => !value); }} onSettings={() => { setOfflineDraft(scanOffline); setSettingsOpen(true); }} />
    {Platform.OS !== 'ios' && <ScanPreviewTabBar bottom={barBottom} width={width} onSelect={selectTab} />}
    </View>
    <ScanSettingsSheet offline={offlineDraft} onOffline={setOfflineDraft} fullScreenSuccess={rippleOptions.fullScreenSuccess} onFullScreenSuccess={fullScreenSuccess => { feedback(); setRippleOptions({ ...rippleOptions, fullScreenSuccess }); }} direction={rippleOptions.direction} onDirection={direction => { feedback(); setRippleOptions({ ...rippleOptions, direction }); }} ripple={ripple} onRipple={setRipple} open={settingsOpen} onClose={() => { setSettingsOpen(false); setScanOffline(offlineDraft); }} haptics={haptics} autoReset={autoReset} onHaptics={setHaptics} onAutoReset={setAutoReset} />
  </View>;
}
const styles = StyleSheet.create({ chrome: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 }, root: { flex: 1, backgroundColor: colors.background, overflow: Platform.OS === 'web' ? 'clip' as 'hidden' : 'hidden' } });
