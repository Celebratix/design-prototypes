import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

const subscribe = (notify: () => void) => {
  const subscription = AppState.addEventListener('change', notify);
  return () => subscription.remove();
};
const snapshot = () => AppState.currentState ?? 'active';
export function useScanForeground() { return useSyncExternalStore(subscribe, snapshot, () => 'active') === 'active'; }
