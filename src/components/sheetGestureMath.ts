export function sheetPull(distance: number, boundary: number) {
  'worklet';
  const limit = Math.max(48, boundary);
  if (distance <= limit) return Math.max(0, distance);
  const excess = distance - limit;
  return limit + excess * 0.35 / (1 + excess / limit);
}
export function sheetDragOpacity(distance: number, height: number) {
  'worklet';
  return 1 - 0.65 * Math.max(0, Math.min(1, distance / Math.max(240, height)));
}
export function shouldDismissSheet(distance: number, velocity: number) {
  'worklet';
  // A reversal should settle back even after a longer downward pull.
  return velocity > -0.12 && (distance >= 10 || (distance >= 5 && velocity > 0.3));
}

export function shouldDismissFullSheet(distance: number, velocity: number, fromScroll: boolean) {
  'worklet';
  return velocity > -120 && (distance >= (fromScroll ? 120 : 80) || (distance >= (fromScroll ? 96 : 40) && velocity >= 900));
}
