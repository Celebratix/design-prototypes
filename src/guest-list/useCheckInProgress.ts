import { useEffect, useState } from 'react';

export const checkInProgressDuration = 2000;
export function useCheckInProgress(checkedIn: number) {
  const [feedback, setFeedback] = useState({ count: checkedIn, sequence: 0, processing: false });
  // Only a new increase starts feedback; existing partial parties stay empty,
  // and Undo immediately cancels the transient state.
  if (checkedIn !== feedback.count) {
    setFeedback({ count: checkedIn, sequence: feedback.sequence + 1, processing: checkedIn > feedback.count });
  }
  useEffect(() => {
    if (!feedback.processing) return;
    const sequence = feedback.sequence;
    const timer = setTimeout(() => setFeedback(current => current.sequence === sequence
      ? { ...current, processing: false } : current), checkInProgressDuration);
    return () => clearTimeout(timer);
  }, [feedback.processing, feedback.sequence]);
  return { processing: feedback.processing, sequence: feedback.sequence };
}
