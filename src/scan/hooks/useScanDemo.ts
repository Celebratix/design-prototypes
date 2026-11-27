import { useEffect, useReducer, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { initialScanState, pendingScanDelay, scanReducer, type ScanOutcome } from '../scanModel';

export function useScanDemo(active: boolean, eventId: string, haptics: boolean, autoReset: boolean) {
  const [state, dispatch] = useReducer(scanReducer, initialScanState);
  const [now, setNow] = useState(Date.now);
  const hapticsEnabled = useRef(haptics);
  useEffect(() => { hapticsEnabled.current = haptics; }, [haptics]);
  useEffect(() => { dispatch({ type: 'reset' }); }, [active, eventId]);
  useEffect(() => {
    if (!active || state.phase !== 'scanning') return;
    const pending = setTimeout(() => dispatch({ type: 'show-pending', requestId: state.requestId }), pendingScanDelay);
    const timer = setTimeout(() => {
      clearTimeout(pending);
      dispatch({ type: 'complete', requestId: state.requestId, at: Date.now() });
      if (hapticsEnabled.current && Platform.OS === 'ios') void Haptics.notificationAsync(state.outcome === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    }, state.verificationMs);
    return () => { clearTimeout(timer); clearTimeout(pending); };
  }, [active, state.phase, state.requestId, state.outcome, state.verificationMs]);
  useEffect(() => {
    if (!active || !state.lastResult) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active, state.lastResult]);
  useEffect(() => {
    if (!active || !autoReset || state.phase !== 'success' || !state.completedAt) return;
    const timer = setTimeout(() => dispatch({ type: 'reset' }), Math.max(0, state.completedAt + 2000 - Date.now()));
    return () => clearTimeout(timer);
  }, [active, autoReset, state.completedAt, state.phase]);
  return { state, age: Math.max(1, Math.floor((now - (state.lastResult?.at ?? now)) / 1000)),
    trigger: (outcome: ScanOutcome) => dispatch({ type: 'begin', outcome, verificationMs: 0 }), reset: () => dispatch({ type: 'reset' }), clear: () => dispatch({ type: 'clear' }), showScanned: () => dispatch({ type: 'preview-scanned', at: Date.now() }) };
}
