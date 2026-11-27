export const scanDemoStates = [
  { id: 'idle', label: 'Idle', icon: 'viewfinder' },
  { id: 'success', label: 'Success', icon: 'checkmark.circle' },
  { id: 'scanned', label: 'Ready after scan', icon: 'viewfinder.circle' },
  { id: 'error', label: 'Error', icon: 'xmark.circle' },
  { id: 'offline', label: 'Offline', icon: 'wifi.slash' },
  { id: 'late-entry', label: 'Late entry', icon: 'clock.badge.exclamationmark' },
] as const;
export type ScanDemoState = typeof scanDemoStates[number]['id'];
export type ScanDemoMenuProps = { selected: ScanDemoState; onSelect: (state: ScanDemoState) => void };
