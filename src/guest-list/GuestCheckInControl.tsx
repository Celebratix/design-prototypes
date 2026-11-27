import React from 'react';
import type { Guest } from '../guests';
import { GuestQuantityControl } from './GuestQuantityControl';
export function GuestCheckInControl({ guest, onAdjust, onClose }: { guest: Guest; onAdjust: (delta: 1 | -1) => void; onClose: () => void }) {
  return <GuestQuantityControl title={`Check in ${guest.name}`} value={guest.checkedIn} minimum={0} maximum={guest.partySize}
    label={`${guest.checkedIn} of ${guest.partySize}`} decreaseLabel={`Uncheck one person from ${guest.name}`} increaseLabel={`Check in one person from ${guest.name}`} onAdjust={onAdjust} onClose={onClose} />;
}
