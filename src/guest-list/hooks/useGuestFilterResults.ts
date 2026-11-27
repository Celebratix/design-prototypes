import { useEffect, useRef, useState } from 'react';
import { emptyGuestFilters, type GuestFilters } from '../../guests';

// Local prototype data: simulate a brief request so the loading motion can be tested.
export const filterResultsDelay = 450;
export function useGuestFilterResults() {
  const [filters, setFilters] = useState<GuestFilters>(emptyGuestFilters);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);
  function resetFilters() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null; setLoading(false); setFilters(emptyGuestFilters);
  }
  function applyFilters(next: GuestFilters) {
    if (filters.status === next.status && filters.lists.length === next.lists.length
      && filters.lists.every(list => next.lists.includes(list))) return;
    if (timer.current !== null) clearTimeout(timer.current);
    setFilters(next); setLoading(true);
    timer.current = setTimeout(() => { timer.current = null; setLoading(false); }, filterResultsDelay);
  }
  return { filters, loading, applyFilters, resetFilters };
}
