import { GuestlistFlowContent } from '../guestlists/GuestlistFlowContent';
import React from 'react';
import { GuestlistFlowPages } from '../guestlists/GuestlistFlowPages';
import { useGuestlistFlow } from '../guestlists/hooks/useGuestlistFlow';
import { useGuestlists } from '../guestlists/hooks/useGuestlists';
import { InsetSheet } from '../components/InsetSheet';
import { GuestSheetHeader } from '../guest-form/GuestFormControls';
import { GuestlistPicker } from '../guest-form/GuestlistPicker';
import { type GuestList } from '../guests';

export function GuestlistSheet({ open, selected, onClose, onSelect }: {
  open: boolean; selected: GuestList | null; onClose: () => void; onSelect: (list: GuestList | null) => void;
}) {
  const { lists } = useGuestlists();
  const height = 177 + Math.max(1, lists.length) * 40;
  const flow = useGuestlistFlow(open, height);
  return <InsetSheet open={open} onClose={onClose} height={height} animatedHeight={flow.height} keyboardMotion={flow.keyboard} freezeContent={flow.freeze} label={flow.page === 'origin' ? 'Guestlist' : flow.page === 'manage' ? 'Guestlists' : flow.editor.id ? 'Edit guestlist' : 'New guestlist'}>
    <GuestlistFlowPages flow={flow}><GuestSheetHeader title="Guestlist" back onClose={onClose} />
    <GuestlistFlowContent><GuestlistPicker selected={selected} onSelect={onSelect} onManage={() => flow.action('edit')} /></GuestlistFlowContent></GuestlistFlowPages>
  </InsetSheet>;
}
