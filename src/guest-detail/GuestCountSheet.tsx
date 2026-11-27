import React, { useState } from 'react';
import type { Guest } from '../guests';
import { GuestQuantityControl } from '../guest-list/GuestQuantityControl';
export function GuestCountSheet({ open, guest, onClose, onSave }: { open: boolean; guest: Guest; onClose: () => void; onSave: (partySize: number) => void }) {
  const [partySize, setPartySize] = useState(guest.partySize);
  if (!open) return null;
  return <GuestQuantityControl managing title="Manage guests" value={partySize} minimum={Math.max(1, guest.checkedIn)} maximum={20}
    label={`${partySize}`} decreaseLabel="Decrease guest count" increaseLabel="Increase guest count"
    onAdjust={delta => setPartySize(current => Math.max(guest.checkedIn, 1, Math.min(20, current + delta)))}
    onClose={() => { if (partySize !== guest.partySize) onSave(partySize); else onClose(); }} />;
}
