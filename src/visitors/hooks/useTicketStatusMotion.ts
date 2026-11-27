import { useLayoutEffect } from 'react';
import { cancelAnimation, Easing, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import type { VisitorTicket } from '../visitorModel';

export const ticketStatusLabels = { active: 'Active', scanned: 'Scanned', transfer: 'Pending transfer' } as const;
export type TicketStatus = VisitorTicket['status'];
export const ticketStatuses: TicketStatus[] = ['active', 'scanned', 'transfer'];
export const statusMotion = { duration: 250, fadeIn: 180, fadeOut: 120, blur: 8, slide: 10, padding: 24, fontSize: 13, lineHeight: 18 } as const;
export type TicketStatusProps = { status: TicketStatus; cents: number };

export function useTicketStatusMotion(selected: boolean) {
  const reduced = useReducedMotion();
  const opacity = useSharedValue(selected ? 1 : 0);
  const slide = useSharedValue(selected ? 0 : statusMotion.slide);
  const blur = useSharedValue(selected ? 0 : statusMotion.blur);
  useLayoutEffect(() => {
    cancelAnimation(opacity); cancelAnimation(slide); cancelAnimation(blur);
    if (reduced) { opacity.set(selected ? 1 : 0); slide.set(0); blur.set(0); return; }
    if (selected) {
      // Retarget a partially visible label in place when a change is interrupted.
      if (opacity.get() < 0.01) { slide.set(statusMotion.slide); blur.set(statusMotion.blur); }
      opacity.set(withTiming(1, { duration: statusMotion.fadeIn, easing: Easing.out(Easing.quad) }));
      slide.set(withSpring(0, { duration: statusMotion.duration, dampingRatio: 1, overshootClamping: true }));
      blur.set(withTiming(0, { duration: statusMotion.duration, easing: Easing.inOut(Easing.cubic) }));
    } else {
      // Outgoing text only fades. Reset its entrance after it is fully invisible.
      opacity.set(withTiming(0, { duration: statusMotion.fadeOut }, finished => {
        if (finished) { slide.set(statusMotion.slide); blur.set(statusMotion.blur); }
      }));
    }
  }, [selected, reduced, opacity, slide, blur]);
  return { opacity, slide, blur };
}
