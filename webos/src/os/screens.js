/* Desktop screens — multiple home screens (Android-style).
   Each screen has its own ordered list of icons (apps + groups). The first
   screen is always `Home`; later screens are named Home 2, Home 3, … and are
   appended from the screen-edge swipe area in the desktop.

   Migration: the pre-screens layout stored a single `desktop.order` under a
   fixed key. `normalizeScreens` folds any legacy order into screen 0, so the
   existing layout is preserved exactly as-is. */

let seq = 0;
const nextId = () => `screen-${Date.now().toString(36)}-${(++seq).toString(36)}`;

export function normalizeScreens(raw) {
  try {
    if (!raw) return [{ id: 'screen-home', name: 'Home', order: [] }];
    const list = Array.isArray(raw) ? raw.filter((s) => s && typeof s.id === 'string') : [];
    const screens = list.map((s, i) => ({
      id: s.id,
      name: typeof s.name === 'string' && s.name ? s.name : (i === 0 ? 'Home' : `Home ${i + 1}`),
      order: Array.isArray(s.order) ? s.order.filter((x) => typeof x === 'string') : [],
    }));
    if (!screens.length) return [{ id: 'screen-home', name: 'Home', order: [] }];
    return screens;
  } catch {
    return [{ id: 'screen-home', name: 'Home', order: [] }];
  }
}

export function addScreen(raw) {
  const list = normalizeScreens(raw);
  const screen = { id: nextId(), name: `Home ${list.length + 1}`, order: [] };
  return [...list, screen];
}

export function removeScreen(raw, id) {
  const list = normalizeScreens(raw);
  if (list.length <= 1) return list; // never empty
  const idx = list.findIndex((s) => s.id === id);
  if (idx < 0) return list;
  const removed = list[idx];
  const kept = list.filter((s) => s.id !== id);
  // The removed screen's icons fall back onto Screen 0 so nothing disappears.
  if (removed.order.length) {
    kept[0] = { ...kept[0], order: [...kept[0].order, ...removed.order.filter((x) => !kept[0].order.includes(x))] };
  }
  return kept;
}

export function activeScreenIndex(raw, activeId) {
  const list = normalizeScreens(raw);
  const idx = list.findIndex((s) => s.id === activeId);
  return idx >= 0 ? idx : 0;
}

export function screenOrder(screens, activeIndex) {
  return normalizeScreens(screens)[activeIndex]?.order ?? [];
}

export function setScreenActive(raw, id) {
  const list = normalizeScreens(raw);
  return list.some((s) => s.id === id) ? id : list[0].id;
}
