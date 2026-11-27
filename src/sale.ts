export type Ticket = { id: string; name: string; cents: number; soldOut?: boolean };
export type Quantities = Record<string, number>;
export const tickets: readonly Ticket[] = [
  { id: 'midnight', name: 'Entry before 12am', cents: 7000 },
  { id: 'second', name: 'Entry before 1am - 2nd release', cents: 8000 },
  { id: 'balcony-early', name: 'Balcony VIP Before 1am', cents: 14000 },
  { id: 'balcony', name: 'Balcony VIP', cents: 20000 },
  { id: 'backstage', name: 'Backstage Dancing VIP', cents: 50000, soldOut: true },
];
export const event = { name: 'Marco Carola Presents Music On', date: 'Today', count: 206, capacity: 1500 };
export function changeQuantity(current: Quantities, id: string, delta: number): Quantities {
  const ticket = tickets.find(item => item.id === id);
  if (!ticket || ticket.soldOut) return current;
  return { ...current, [id]: Math.min(99, Math.max(0, (current[id] ?? 0) + delta)) };
}
export function summarize(quantities: Quantities) {
  return tickets.reduce((result, ticket) => {
    const quantity = ticket.soldOut ? 0 : Math.min(99, Math.max(0, quantities[ticket.id] ?? 0));
    return { count: result.count + quantity, cents: result.cents + ticket.cents * quantity };
  }, { count: 0, cents: 0 });
}
export function euro(cents: number): string {
  return `€${(cents / 100).toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
