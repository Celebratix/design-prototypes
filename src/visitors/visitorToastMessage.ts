import type { VisitorUndo } from './visitorModel';
export function visitorToastMessage(undo: VisitorUndo, ticketCount: number) {
  switch (undo.kind) {
    case 'add': return { message: `Added ${undo.name}` };
    case 'transfer-started': return { message: 'Transfer started for ', detail: undo.ticket.name };
    case 'transfer-cancelled': return { message: 'Transfer cancelled for ', detail: undo.ticket.name };
    case 'scan': return { message: `${undo.after > undo.before ? 'Scanned' : 'Unscanned'} ${undo.name} (${undo.after}/${ticketCount})` };
  }
}
