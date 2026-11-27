import { foldName } from '../guests';
import { tickets as catalog } from '../sale';
import { matchesVisitorFilters, visitorSources, type VisitorFilters, type VisitorSource } from './visitorFilters';
export type VisitorTicketSelection = { ticketId: string; quantity: number };
export type NewVisitorOptions = { ticketSelections: VisitorTicketSelection[]; transfersEnabled: boolean };

export type VisitorTicket = { id: string; name: string; cents: number; status: 'active' | 'scanned' | 'transfer'; beforeTransfer?: 'active' | 'scanned' };
export type Visitor = { source?: VisitorSource; transfersEnabled?: boolean; id: string; name: string; email: string; tickets: VisitorTicket[]; baselineTotal: number; baselineScanned: number; transactionId: string; date: string };
export type VisitorUndo = { visitorId: string; name: string; before: number; after: number; at: number } & (
  { kind: 'add' } | { kind: 'scan' | 'transfer-started' | 'transfer-cancelled'; ticketId: string; status: VisitorTicket['status']; ticket: VisitorTicket }
);
export type VisitorState = { visitors: Visitor[]; undo: VisitorUndo | null };
export type VisitorStatus = 'All' | 'Pending' | 'Checked';
export type VisitorAction =
  | { type: 'ticket-status'; visitorId: string; ticketId: string; status: VisitorTicket['status']; at: number }
  | { type: 'scan-next'; visitorId: string; at: number }
  | ({ type: 'add'; id: string; name: string; email: string; count: number; at?: number } & Partial<NewVisitorOptions>)
  | { type: 'undo' }
  | { type: 'dismiss-toast'; at: number };
const rows: [string, number, boolean][] = [
  ['Bas van Loon', 2, false], ['Charlotte Koster', 1, true], ['Diederik Brouwer', 1, true],
  ['Elise Hoekstra', 1, true], ['Femke van Dalen', 2, false], ['Gijs Willems', 1, true],
  ['Hanna Schouten', 2, false], ['Iris Veldkamp', 1, true], ['Jeroen van Beek', 1, true],
  ['Koen Timmermans', 1, true], ['Linde Bosman', 1, true], ['Nienke van Vliet', 1, true],
  ['Olivier Kuijpers', 2, false], ['Pieter Verbruggen', 1, true], ['Roos Blom', 1, true],
  ['Thijs de Wit', 1, true], ['Willem Lammers', 1, true],
];
export const scannedCount = (visitor: Visitor) => visitor.tickets.filter(ticket => ticket.status === 'scanned').length;
export const initialVisitorState: VisitorState = { undo: null, visitors: rows.map(([name, count, scanned], index) => ({
  id: `visitor-${index}`, source: visitorSources[index % visitorSources.length], name, email: index === 0 ? 'basvanloon_69@gmail.com' : `${foldName(name).replaceAll(' ', '.')}@gmail.com`,
  tickets: Array.from({ length: count }, (_, n) => ({ id: `${84 + index}-${n + 1}`, name: 'Entry before 12am', cents: 7000, status: scanned ? 'scanned' : 'active' })),
  baselineTotal: count, baselineScanned: scanned ? count : 0, transactionId: `cxo_${12416258 + index}`, date: '10 Nov at 06:51',
})) };
export function visitorReducer(state: VisitorState, action: VisitorAction): VisitorState {
  if (action.type === 'dismiss-toast') return state.undo?.at === action.at ? { ...state, undo: null } : state;
  if (action.type === 'add') {
    if (!action.name.trim() || state.visitors.some(v => v.id === action.id) || !Number.isInteger(action.count) || action.count < 1 || action.count > 20) return state;
    const selected = action.ticketSelections?.flatMap(selection => {
      const ticket = catalog.find(t => t.id === selection.ticketId && !t.soldOut);
      return ticket && Number.isInteger(selection.quantity) && selection.quantity > 0 && selection.quantity <= 20
        ? Array.from({ length: selection.quantity }, () => ({ name: ticket.name, cents: ticket.cents })) : [];
    });
    if (selected && selected.length !== action.count) return state;
    const visitor: Visitor = { id: action.id, source: 'Manual', name: action.name.trim(), email: action.email.trim(), transfersEnabled: action.transfersEnabled ?? true, baselineTotal: 0, baselineScanned: 0,
      transactionId: `cxo_${action.id}`, date: 'Just now', tickets: Array.from({ length: action.count }, (_, n) => ({ id: `${action.id}-${n + 1}`, name: selected?.[n].name ?? 'Entry before 12am', cents: selected?.[n].cents ?? 7000, status: 'active' })) };
    return { ...state, visitors: [...state.visitors, visitor].sort((a, b) => a.name.localeCompare(b.name, 'nl')),
      undo: { kind: 'add', visitorId: visitor.id, name: visitor.name, before: 0, after: visitor.tickets.length, at: action.at ?? 0 } };
  }
  if (action.type === 'undo') {
    const undo = state.undo; if (!undo) return state;
    if (undo.kind === 'add') return { ...state, undo: null, visitors: state.visitors.filter(v => v.id !== undo.visitorId) };
    return { ...state, undo: null, visitors: state.visitors.map(v => v.id !== undo.visitorId ? v : { ...v, tickets: v.tickets.map(t => t.id === undo.ticketId ? { ...undo.ticket } : t) }) };
  }
  const visitor = state.visitors.find(v => v.id === action.visitorId); if (!visitor) return state;
  if (action.type === 'ticket-status' && action.status === 'transfer' && visitor.transfersEnabled === false) return state;
  const ticket = action.type === 'scan-next' ? visitor.tickets.find(t => t.status === 'active') : visitor.tickets.find(t => t.id === action.ticketId);
  const requestedStatus = action.type === 'scan-next' ? 'scanned' : action.status;
  const status = ticket?.status === 'transfer' && requestedStatus === 'active' ? ticket.beforeTransfer ?? 'active' : requestedStatus;
  if (!ticket || ticket.status === status || (ticket.status === 'transfer' && requestedStatus === 'scanned')) return state;
  const before = scannedCount(visitor), after = before + Number(status === 'scanned') - Number(ticket.status === 'scanned');
  return { visitors: state.visitors.map(v => v.id !== visitor.id ? v : { ...v, tickets: v.tickets.map(t => t.id === ticket.id ? { ...t, status, beforeTransfer: status === 'transfer' ? ticket.status as 'active' | 'scanned' : undefined } : t) }),
    undo: { kind: status === 'transfer' ? 'transfer-started' : ticket.status === 'transfer' ? 'transfer-cancelled' : 'scan', visitorId: visitor.id, ticketId: ticket.id, ticket: { ...ticket }, status: ticket.status, name: visitor.name, before, after, at: action.at } };
}
export function visitorStats(visitors: Visitor[]) {
  return { total: 128 + visitors.reduce((n, v) => n + v.tickets.length - v.baselineTotal, 0), checked: 111 + visitors.reduce((n, v) => n + scannedCount(v) - v.baselineScanned, 0) };
}
export function filterVisitors(visitors: Visitor[], query: string, status: VisitorStatus | VisitorFilters) {
  const text = foldName(query.trim());
  return visitors.filter(v => (!text || foldName(`${v.name} ${v.email}`).includes(text))
    && (typeof status !== 'string' ? matchesVisitorFilters(v, status) : (status === 'All' || (status === 'Checked' ? scannedCount(v) === v.tickets.length : scannedCount(v) < v.tickets.length))));
}
export const ticketTransferUrl = (ticket: VisitorTicket) => `https://tickets.celebratix.com/transfer/${encodeURIComponent(ticket.id)}-preview`;
