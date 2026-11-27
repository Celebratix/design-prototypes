export type ScanOutcome = 'success' | 'error';
export type ScanPhase = 'idle' | 'scanning' | ScanOutcome;
export const demoTickets = [
  { name: 'Tess Leuwen', ticket: 'Entry before 12am', checked: 1, total: 2 },
  { name: 'Daan Vermeer', ticket: 'Balcony VIP', checked: 1, total: 1 },
  { name: 'Anouk Smit', ticket: 'Entry before 1am', checked: 2, total: 3 },
  { name: 'Bram van Dijk', ticket: 'Backstage Dancing VIP', checked: 1, total: 1 },
  { name: 'Sanne Kuiper', ticket: 'Early bird', checked: 1, total: 2 },
  { name: 'Niels de Groot', ticket: 'Regular entry', checked: 1, total: 1 },
  { name: 'Fleur de Vries', ticket: 'Balcony VIP before 1am', checked: 2, total: 2 },
  { name: 'Joost van Leeuwen', ticket: 'Entry before 12am', checked: 1, total: 3 },
] as const;
export function demoVerificationTime(sample = Math.random()) { return Math.round(Math.max(0, Math.min(1, sample)) ** 1.5 * 1400); }
export const pendingScanDelay = 300;
export type ScanResult = { outcome: ScanOutcome; name: string; ticket: string; checked: number; total: number; at: number; id: number };
export type ScanState = { phase: ScanPhase; requestId: number; traceId: number; outcome: ScanOutcome; demoIndex: number; completedAt: number; verificationMs: number; pendingVisible: boolean; lastResult: ScanResult | null };
export const initialScanState: ScanState = { phase: 'idle', requestId: 0, traceId: 0, outcome: 'success', demoIndex: -1, completedAt: 0, verificationMs: 0, pendingVisible: false, lastResult: null };
export type ScanAction = { type: 'begin'; outcome: ScanOutcome; verificationMs: number } | { type: 'show-pending'; requestId: number } | { type: 'complete'; requestId: number; at: number } | { type: 'reset' } | { type: 'clear' } | { type: 'preview-scanned'; at: number };
export function scanReducer(state: ScanState, action: ScanAction): ScanState {
  if (action.type === 'clear') return { ...state, phase: 'idle', requestId: state.requestId + 1, pendingVisible: false, lastResult: null };
  if (action.type === 'preview-scanned') {
    const index = (state.demoIndex + 1) % demoTickets.length;
    return { ...state, phase: 'idle', outcome: 'success', requestId: state.requestId + 1, pendingVisible: false, demoIndex: index, lastResult: { ...demoTickets[index], outcome: 'success', at: action.at, id: state.requestId + 1 } };
  }
  if (action.type === 'reset') return { ...state, phase: 'idle', requestId: state.requestId + 1, pendingVisible: false };
  if (action.type === 'begin') return { ...state, phase: 'scanning', outcome: action.outcome, requestId: state.requestId + 1, traceId: state.requestId + 1, completedAt: 0, pendingVisible: false,
    verificationMs: Math.max(0, action.verificationMs), demoIndex: action.outcome === 'success' ? ((Number.isInteger(state.demoIndex) ? state.demoIndex : -1) + 1) % demoTickets.length : state.demoIndex };
  if (state.phase !== 'scanning' || action.requestId !== state.requestId) return state;
  if (action.type === 'show-pending') return { ...state, pendingVisible: true };
  const ticket = demoTickets[Math.max(0, state.demoIndex)];
  return { ...state, phase: state.outcome, pendingVisible: false, completedAt: action.at,
    lastResult: { ...ticket, outcome: state.outcome, at: action.at, id: state.requestId } };
}
export function scanTitle(state: ScanState) {
  const result = state.lastResult;
  return !result ? '' : result.outcome === 'success' ? `${result.name} (${result.checked}/${result.total})` : 'Invalid ticket';
}
export function scanSubtitle(state: ScanState, age: number) {
  if (!state.lastResult) return undefined;
  return `${state.lastResult.outcome === 'success' ? state.lastResult.ticket + ' · ' : ''}${age}s ago`;
}
