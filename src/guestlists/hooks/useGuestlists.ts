import { initialGuestlists } from '../../guests';
import { usePrototype } from '../../prototype/PrototypeProvider';

export function useGuestlists() {
  const { guestState, guestDispatch } = usePrototype();
  const lists = guestState.guestlists ?? initialGuestlists;
  const find = (id: string | null) => lists.find(list => list.id === id);
  return { lists, find, dispatch: guestDispatch };
}
