/* Normalize PointerEvent data for shell tools that need consistent pen input. */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function pointerSample(event) {
  if (!event || typeof event !== 'object') return null;
  const types = new Set(['mouse', 'touch', 'pen']);
  const pointerType = types.has(event.pointerType) ? event.pointerType : 'mouse';
  return {
    pointerId: Number.isFinite(event.pointerId) ? event.pointerId : 0,
    pointerType,
    x: Number.isFinite(event.clientX) ? event.clientX : 0,
    y: Number.isFinite(event.clientY) ? event.clientY : 0,
    pressure: clamp(Number.isFinite(event.pressure) ? event.pressure : 0, 0, 1),
    tiltX: clamp(Number.isFinite(event.tiltX) ? event.tiltX : 0, -90, 90),
    tiltY: clamp(Number.isFinite(event.tiltY) ? event.tiltY : 0, -90, 90),
    twist: ((Number.isFinite(event.twist) ? event.twist : 0) % 360 + 360) % 360,
    buttons: Number.isInteger(event.buttons) ? event.buttons : 0,
  };
}

export function pointerSamples(event) {
  if (!event || typeof event !== 'object') return [];
  const coalesced = event.pointerType === 'pen' && typeof event.getCoalescedEvents === 'function'
    ? event.getCoalescedEvents()
    : [];
  const samples = Array.isArray(coalesced) && coalesced.length ? coalesced : [event];
  return samples.map(pointerSample).filter(Boolean);
}

export function radialDirection(origin, point) {
  if (!origin || !point) return null;
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;
  if (Math.hypot(dx, dy) < 30) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}
