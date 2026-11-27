import React, { useCallback } from 'react';
import { GuestCheckInToast } from '../components/GuestCheckInToast';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';

export function GuestCompletionToast({ enabled = true }: { enabled?: boolean }) {
  const { guestState, guestDispatch, insets } = usePrototype();
  const undo = guestState.undo;
  const guest = guestState.guests.find(item => item.id === undo?.id && !item.deleted);
  const changed = !!guest && !!undo && (undo.kind === 'guest-count' || undo.after !== undo.before);
  const dismiss = useCallback(() => { if (undo) guestDispatch({ type: 'dismiss-toast', at: undo.at }); }, [guestDispatch, undo]);
  return <GuestCheckInToast undo={changed ? undo : null} partySize={guest?.partySize ?? 1} top={insets.top} enabled={enabled}
    message={undo?.kind === 'guest-count' ? 'Guest count updated' : undefined} onDismiss={dismiss} onUndo={() => { feedback(); guestDispatch({ type: 'undo' }); }} />;
}
