/* Notifications — a minimal, honest in-shell notification log.
   Notifications persist in localStorage (capped) so the badge and history
   survive restarts; nothing leaves the browser. Apps and the shell dispatch
   them via `webos:notify` ({ title, body?, appId? }) — the OSProvider listens
   and stores them. No analytics, no third party. */
export const NOTIFICATIONS_KEY = 'webos.notifications';
export const MAX_NOTIFICATIONS = 30;

export function loadNotifications() {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((n) => n && typeof n.title === 'string' && n.title) : [];
  } catch {
    return [];
  }
}

export function saveNotifications(list) {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list.slice(0, MAX_NOTIFICATIONS)));
  } catch { /* private mode */ }
}

export function pushNotification(list, { title, body = '', appId = null } = {}) {
  if (!title || typeof title !== 'string') return list;
  const next = [
    { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, title, body: String(body || ''), appId: appId || null, at: Date.now() },
    ...list,
  ].slice(0, MAX_NOTIFICATIONS);
  return next;
}

export function clearNotifications(_list) { return []; }

export function removeNotification(list, id) {
  return list.filter((n) => n.id !== id);
}
