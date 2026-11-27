import React from 'react';
import { router, usePathname } from 'expo-router';
import { GuestCheckInToast } from '../components/GuestCheckInToast';
import { feedback, usePrototype } from '../prototype/PrototypeProvider';
import { visitorToastMessage } from './visitorToastMessage';
export function VisitorToast({ enabled = true }: { enabled?: boolean }) {
  const { visitorState, visitorDispatch, insets } = usePrototype(), pathname = usePathname();
  const undo = visitorState.undo;
  const count = visitorState.visitors.find(visitor => visitor.id === undo?.visitorId)?.tickets.length ?? 1;
  const copy = undo ? visitorToastMessage(undo, count) : undefined;
  return <GuestCheckInToast undo={undo} partySize={count} top={insets.top} enabled={enabled} message={copy?.message} detail={copy?.detail}
    testID="visitor-toast" icon={require('../../assets/figma/toast/visitor-check-circle.svg')} actionLabel="Undo last visitor action"
    onDismiss={() => { if (undo) visitorDispatch({ type: 'dismiss-toast', at: undo.at }); }}
    onUndo={() => {
      if (!undo) return; feedback();
      if (undo.kind === 'add' && pathname === `/visitors/${undo.visitorId}`) router.replace('/visitors');
      visitorDispatch({ type: 'undo' });
    }} />;
}
