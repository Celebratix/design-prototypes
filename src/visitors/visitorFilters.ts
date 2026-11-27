import type { Visitor, VisitorTicket } from './visitorModel';
export const visitorFilterStatuses = ['Active', 'Scanned', 'Pending transfer', 'Transferred', 'Pending resale', 'Resold', 'Pending refund', 'Refunded', 'Cancelled', 'Charged back', 'Claimed ticket protection'] as const;
export const visitorSources = ['Online', 'Resale', 'Doorsale', 'Transfer', 'Guestlist', 'Manual', 'Import', 'Linked'] as const;
export type VisitorSource = typeof visitorSources[number];
export type VisitorFilters = { statuses: string[]; sources: VisitorSource[]; tickets: string[] };
export const emptyVisitorFilters: VisitorFilters = { statuses: [], sources: [], tickets: [] };
export const hasVisitorFilters = (filters: VisitorFilters) => !!(filters.statuses.length || filters.sources.length || filters.tickets.length);
const statusNames = { active: 'Active', scanned: 'Scanned', transfer: 'Pending transfer' };
export function matchesVisitorTicket(ticket: VisitorTicket, filters: VisitorFilters) {
  return (!filters.statuses.length || filters.statuses.includes(statusNames[ticket.status]))
    && (!filters.tickets.length || filters.tickets.includes(ticket.name));
}
export function matchesVisitorFilters(visitor: Visitor, filters: VisitorFilters) {
  return (!filters.sources.length || filters.sources.includes(visitor.source ?? 'Online')) && visitor.tickets.some(ticket => matchesVisitorTicket(ticket, filters));
}
export function visitorFilterCount(visitors: Visitor[], filters: VisitorFilters, query: string) {
  const text = query.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return visitors.reduce((sum, visitor) => {
    const name = `${visitor.name} ${visitor.email}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return !name.includes(text) || !matchesVisitorFilters(visitor, filters) ? sum : sum + visitor.tickets.filter(ticket => matchesVisitorTicket(ticket, filters)).length;
  }, 0);
}
