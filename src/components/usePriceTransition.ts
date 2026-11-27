import { useState } from 'react';

export function usePriceTransition(cents: number, active: boolean) {
  const [frame, setFrame] = useState({ cents, previous: cents, active, wasActive: active, countsDown: false, session: 0 });
  // Animate only while the review bar remains visible across the price change.
  if (frame.cents !== cents || frame.active !== active) {
    setFrame({ cents, previous: frame.cents, active, wasActive: frame.active, countsDown: cents < frame.cents,
      session: frame.session + (active && !frame.active ? 1 : 0) });
  }
  return { ...frame, shouldAnimate: frame.active && frame.wasActive && frame.cents !== frame.previous };
}
