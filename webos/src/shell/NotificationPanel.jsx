/* Notification dropdown — one scrollable panel, honest empty state, per-item
   removal, and a clear-all footer. Every mutation goes through the OS reducer
   so the badge, the count and the persisted store stay in sync. */
import React from 'react';
import { useOS } from '../os/state.jsx';

export default function NotificationPanel({ onClose }) {
  const os = useOS();
  const items = os.notifications || [];

  return (
    <div className="np" role="dialog" aria-label="Notifications">
      <header className="np-head">
        <h2>Notifications</h2>
        {items.length > 0 && <button className="np-clear" onClick={() => os.clearNotifications()}>Clear all</button>}
      </header>
      {items.length === 0 ? (
        <p className="np-empty">No notifications.</p>
      ) : (
        <ul className="np-list">
          {items.map((n) => (
            <li key={n.id} className="np-item">
              <span className="np-title">{n.title}</span>
              {n.body ? <span className="np-body">{n.body}</span> : null}
              <span className="np-meta">{n.appId ? os.findApp(n.appId)?.name || n.appId : 'System'} · {timeAgo(n.at)}</span>
              <button className="np-x" aria-label="Dismiss" onClick={() => os.removeNotification(n.id)}>✕</button>
            </li>
          ))}
        </ul>
      )}
      <button className="np-done" onClick={onClose}>Close</button>
    </div>
  );
}

function timeAgo(ts) {
  if (!ts) return '';
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(ts).toLocaleDateString();
}
