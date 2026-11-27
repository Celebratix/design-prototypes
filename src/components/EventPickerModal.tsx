import React from 'react';
import { InsetSheet } from './InsetSheet';
import { EventPickerContent, type EventPickerProps } from './EventPickerContent';

export function EventPickerModal({ open, ...props }: EventPickerProps) {
  return <InsetSheet open={open} onClose={props.onClose} height={362} label="Event picker"><EventPickerContent {...props} /></InsetSheet>;
}
