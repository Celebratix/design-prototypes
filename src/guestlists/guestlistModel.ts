import type { GuestState } from '../guests';

export type GuestlistDefinition = { id: string; name: string; color: string };
export const guestlistPalette = [
  { name: 'Teal', color: '#9eebda' }, { name: 'Cyan', color: '#83d8ef' },
  { name: 'Blue', color: '#b0c8ff' }, { name: 'Purple', color: '#c4b5fd' },
  { name: 'Pink', color: '#ffb7d4' }, { name: 'Red', color: '#ff8585' },
  { name: 'Orange', color: '#ffc084' }, { name: 'Yellow', color: '#ffe7a3' },
];
export type GuestlistAction =
  | { type: 'create-guestlist'; list: GuestlistDefinition }
  | { type: 'update-guestlist'; id: string; name: string; color: string }
  | { type: 'delete-guestlist'; id: string }
  | { type: 'reorder-guestlists'; ids: string[] };
const normalized = (name: string) => name.trim().toLocaleLowerCase();
export function guestlistNameError(name: string, lists: GuestlistDefinition[], editingId?: string) {
  if (!name.trim()) return 'Enter a guestlist name.';
  return lists.some(list => list.id !== editingId && normalized(list.name) === normalized(name))
    ? 'A guestlist with this name already exists.' : '';
}
export function updateGuestlists(state: GuestState, action: GuestlistAction): GuestState {
  const lists = state.guestlists;
  if (action.type === 'create-guestlist') {
    if (lists.some(list => list.id === action.list.id) || guestlistNameError(action.list.name, lists)) return state;
    return { ...state, guestlists: [...lists, { ...action.list, name: action.list.name.trim() }] };
  }
  if (action.type === 'update-guestlist') {
    if (guestlistNameError(action.name, lists, action.id)) return state;
    return { ...state, guestlists: lists.map(list => list.id === action.id ? { ...list, name: action.name.trim(), color: action.color } : list) };
  }
  if (action.type === 'delete-guestlist') return { ...state,
    guestlists: lists.filter(list => list.id !== action.id),
    guests: state.guests.map(guest => guest.list === action.id ? { ...guest, list: null } : guest),
  };
  if (new Set(action.ids).size !== lists.length || action.ids.length !== lists.length || action.ids.some(id => !lists.some(list => list.id === id))) return state;
  return { ...state, guestlists: action.ids.map(id => lists.find(list => list.id === id)!) };
}
