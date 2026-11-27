import { TopScrollBackdrop } from '../components/TopScrollBackdrop';
import { GuestCompletionToast } from '../guest-list/GuestCompletionToast';
import React from 'react';
import { usePathname } from 'expo-router';
import { Chrome } from '../components/Chrome';
import { EventPill } from '../components/EventPill';
import { EventPickerSheet } from '../components/EventPickerSheet';
import { VisitorToast } from '../visitors/VisitorToast';
import { feedback, usePrototype } from './PrototypeProvider';

export function PrototypeOverlay() {
  const pathname = usePathname();
  const { selectedTab, insets, width, scrollY, eventOpen, setEventOpen,
    selectedEvent, setSelectedEvent, setQuantities } = usePrototype();
  const visitors = selectedTab === 'Visitors';
  const detail = pathname.startsWith('/guest/') || pathname.startsWith('/visitors/');
  return <>
    {!detail && <>
      {selectedTab === 'Overview' && <TopScrollBackdrop top={insets.top} scrollY={scrollY} />}
      <Chrome guests={selectedTab === 'Guests' || visitors} />
      <EventPill horizontalInset={selectedTab === 'Guests' || visitors ? 16 : 20} subtitle={selectedEvent.id === 'music-on' ? 'Today · 266 / 1,500' : undefined} top={insets.top} width={width} scrollY={scrollY} open={false} pickerOpen={eventOpen} selectedEvent={selectedEvent}
        compact={selectedTab === 'Guests' || selectedTab === 'Visitors'}
        onToggle={() => { feedback(); setEventOpen(value => !value); }} />
      <EventPickerSheet open={eventOpen} selectedId={selectedEvent.id} onClose={() => setEventOpen(false)}
        onSelect={event => { feedback(); setSelectedEvent(event); if (event.id !== selectedEvent.id) setQuantities({}); setEventOpen(false); }} />
    </>}
    <GuestCompletionToast enabled={selectedTab === 'Guests'} />
    <VisitorToast enabled={visitors && !detail} />
  </>;
}
