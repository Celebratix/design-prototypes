import { colors } from './theme';
import { updateGuestlists, type GuestlistAction, type GuestlistDefinition } from './guestlists/guestlistModel';

export const guestLists = ['Artists', 'Crew', 'Friends & family', 'Partners', 'VIP'] as const;
export type GuestList = string;
export type Guest = {
  id: string; name: string; partySize: number; checkedIn: number;
  list: GuestList | null; note?: string; firstName?: string; lastName?: string; deleted?: boolean; baselineSize: number; baselineChecked: number;
  history: { at: number; direction: 1 | -1 }[];
};
export const listColors: Record<GuestList, string> = {
  Crew: '#b0c8ff', 'Friends & family': colors.purple, VIP: colors.pink, Artists: colors.orange, Partners: colors.teal,
};
export const initialGuestlists: GuestlistDefinition[] = guestLists.map(name => ({ id: name, name, color: listColors[name] }));
const rows: [string, number, boolean, GuestList | null][] = [
  ['Adam van Dijk', 3, false, 'Friends & family'],
  ['Amber de Vries', 2, false, 'VIP'],
  ['Anouk Smit', 2, false, 'Friends & family'],
  ['Bram van Dijk', 1, true, null],
  ['Charlotte van Houten', 2, true, 'Partners'],
  ['Daan Bakker', 3, false, 'Artists'],
  ['Emma Jansen', 2, false, null],
  ['Eva de Groot', 1, false, 'Partners'],
  ['Femke Visser', 1, true, null],
  ['Floris van Leeuwen', 2, true, null],
  ['Gijs de Wit', 3, false, 'VIP'],
  ['Hugo Dijkstra', 1, true, 'Crew'],
  ['Iris Meijer', 3, false, 'Friends & family'],
  ['Isa de Jong', 1, false, 'Friends & family'],
  ['Jasper de Boer', 1, false, 'Artists'],
  ['Julia van den Broek', 2, false, null],
  ['Koen van der Berg', 1, true, 'VIP'],
  ['Lars Mulder', 4, true, 'VIP'],
  ['Luuk Vermeer', 1, true, null],
  ['Maarten van Dongen', 3, false, 'Friends & family'],
  ['Nienke Bos', 1, false, null],
  ['Noor van der Meer', 1, true, null],
  ['Olivia de Bruijn', 2, false, 'VIP'],
  ['Pieter van Dam', 4, true, 'Partners'],
  ['Ruben van der Burg', 1, false, null],
  ['Sanne Kuiper', 2, false, 'Artists'],
  ['Tess van der Veen', 1, true, null],
  ['Willem Brouwer', 2, true, 'Crew'],
  ['Zoë van Vliet', 1, false, 'Friends & family'],
];
export const initialGuests: Guest[] = rows.map(([name, partySize, checked, list], index) => ({
  id: `guest-${index}`, name, partySize, list,
  checkedIn: checked ? partySize : 0, baselineChecked: checked ? partySize : 0, baselineSize: partySize, history: [],
}));
export type GuestFilters = { lists: GuestList[]; status: 'All' | 'Pending' | 'Checked in' };
export const emptyGuestFilters: GuestFilters = { lists: [], status: 'All' };
export type GuestUndo = { id: string; name: string; before: number; after: number; at: number; previousHistory: Guest['history']; kind?: 'guest-count'; beforePartySize?: number };
export type GuestState = { guests: Guest[]; undo: GuestUndo | null; guestlists: GuestlistDefinition[] };
export type NewGuest = Pick<Guest, 'name' | 'list' | 'partySize' | 'note' | 'firstName' | 'lastName'>;
export type GuestChanges = NewGuest & Pick<Guest, 'checkedIn'>;
export function guestNames(guest: Guest) {
  const [first = '', ...last] = guest.name.split(' ');
  return { firstName: guest.firstName ?? first, lastName: guest.lastName ?? last.join(' ') };
}
export type GuestAction = GuestlistAction
  | { type: 'adjust'; id: string; delta: 1 | -1; at: number; silent?: boolean }
  | { type: 'add'; guest: NewGuest; id: string }
  | { type: 'update'; id: string; changes: Partial<GuestChanges>; at: number }
  | { type: 'delete'; id: string }
  | { type: 'finish-check-in'; id: string; before: number; previousHistory: Guest['history']; at: number }
  | { type: 'set-guest-count'; id: string; partySize: number; at: number }
  | { type: 'dismiss-toast'; at: number }
  | { type: 'undo' };
export const initialGuestState: GuestState = { guests: initialGuests, undo: null, guestlists: initialGuestlists };

export function guestReducer(state: GuestState, action: GuestAction): GuestState {
  state = { ...state, guestlists: state.guestlists ?? initialGuestlists };
  if (action.type === 'create-guestlist' || action.type === 'update-guestlist' || action.type === 'delete-guestlist' || action.type === 'reorder-guestlists') return updateGuestlists(state, action);
  if (action.type === 'add') {
    const guest: Guest = { ...action.guest, list: state.guestlists.some(list => list.id === action.guest.list) ? action.guest.list : null, id: action.id, checkedIn: 0, baselineChecked: 0, baselineSize: 0, history: [] };
    const index = state.guests.findIndex(g => g.name.localeCompare(guest.name, 'nl') > 0);
    const guests = [...state.guests]; guests.splice(index < 0 ? guests.length : index, 0, guest);
    return { ...state, guests };
  }
  if (action.type === 'dismiss-toast') return state.undo?.at === action.at ? { ...state, undo: null } : state;
  if (action.type === 'undo') {
    const undo = state.undo; if (!undo) return state;
    return { ...state, guests: state.guests.map(g => g.id === undo.id ? { ...g, partySize: undo.beforePartySize ?? g.partySize, checkedIn: undo.before, history: undo.previousHistory } : g), undo: null };
  }
  const guest = state.guests.find(g => g.id === action.id); if (!guest) return state;
  if (action.type === 'delete') return { ...state, guests: state.guests.map(g => g.id === action.id ? { ...g, deleted: true } : g), undo: null };
  if (guest.deleted) return state;
  if (action.type === 'set-guest-count') {
    const partySize = Math.max(guest.checkedIn, 1, Math.min(20, Math.round(action.partySize)));
    if (partySize === guest.partySize) return state;
    return { ...state, guests: state.guests.map(g => g.id === guest.id ? { ...g, partySize } : g), undo: { id: guest.id, name: guest.name, kind: 'guest-count', beforePartySize: guest.partySize, before: guest.checkedIn, after: guest.checkedIn, previousHistory: guest.history, at: action.at } };
  }
  if (action.type === 'finish-check-in') {
    return { ...state, undo: guest.checkedIn === action.before ? null : { id: guest.id, name: guest.name, before: action.before, after: guest.checkedIn, at: action.at, previousHistory: action.previousHistory } };
  }
  if (action.type === 'update') {
    // Merge against current state: a field blur and a stepper tap can save in the same frame.
    const changes = { ...guest, ...action.changes };
    if (!state.guestlists.some(list => list.id === changes.list)) changes.list = null;
    const partySize = Math.max(1, Math.min(20, Math.round(changes.partySize)));
    const checkedIn = Math.max(0, Math.min(partySize, Math.round(changes.checkedIn)));
    const delta = checkedIn - guest.checkedIn;
    const history = [...guest.history, ...Array.from({ length: Math.abs(delta) }, () => ({
      at: action.at, direction: (delta > 0 ? 1 : -1) as 1 | -1,
    }))];
    const updated = { ...changes, name: changes.name.trim(),
      note: changes.note?.trim(), partySize, checkedIn, history };
    return { ...state, guests: state.guests.map(g => g.id === guest.id ? updated : g).sort((a, b) => a.name.localeCompare(b.name, 'nl')), undo: null };
  }
  const next = Math.min(guest.partySize, Math.max(0, guest.checkedIn + action.delta));
  if (next === guest.checkedIn) return state;
  return {
    ...state, guests: state.guests.map(g => g.id === guest.id ? { ...g, checkedIn: next, history: [...g.history, { at: action.at, direction: action.delta }] } : g),
    undo: action.silent ? null : { id: guest.id, name: guest.name, before: guest.checkedIn, after: next, at: action.at, previousHistory: guest.history },
  };
}
export function guestLabel(guest: Guest) { return guest.name + (guest.partySize > 1 ? ` +${guest.partySize - 1}` : ''); }
export function guestStats(guests: Guest[]) {
  // Preserve the supplied frame's aggregate mock counts, then apply local edits.
  const total = 60 + guests.reduce((n, g) => n + (g.deleted ? 0 : g.partySize) - g.baselineSize, 0);
  const checked = Math.max(0, Math.min(total, 45 + guests.reduce((n, g) => n + (g.deleted ? 0 : g.checkedIn) - g.baselineChecked, 0)));
  return { checked, total };
}
export function foldName(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase(); }
export function filteredGuests(guests: Guest[], query: string, filters: GuestFilters, lists = initialGuestlists) {
  const search = foldName(query.trim());
  return guests.filter(g => !g.deleted && (!search || foldName(`${g.name} ${lists.find(list => list.id === g.list)?.name ?? ''}`).includes(search))
    && (filters.lists.length === 0 || (g.list !== null && filters.lists.includes(g.list)))
    && (filters.status === 'All' || (filters.status === 'Pending' ? g.checkedIn < g.partySize : g.checkedIn === g.partySize)));
}
