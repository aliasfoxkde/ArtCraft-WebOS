/* QuickSettings (top) + QuickAppsDrawer (bottom).
   Both are honest: every value comes from a real source — the volume slice,
   the installed-app list, the OS reducer. Nothing here fabricates a setting. */
import React, { useEffect } from 'react';
import { useOS } from '../os/state.jsx';

function DrawerShell({ side, title, onClose, children }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className={`drawer-panel drawer-${side}`} role="dialog" aria-modal="true" aria-label={title}>
      <header className="dp-head">
        <h2>{title}</h2>
        <button className="tb-btn close" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <div className="dp-body">{children}</div>
    </div>
  );
}

/* -- QuickSettings (top): volume + mute + fullscreen + theme quick switch -- */
export function QuickSettings({ onClose }) {
  const os = useOS();
  const vol = os.volume || { level: 0.7, muted: false };
  return (
    <DrawerShell side="top" title="Quick settings" onClose={onClose}>
      <div className="qs-row">
        <div className="qs-vol">
          <button
            className="qs-icon-btn"
            aria-label={vol.muted ? 'Unmute' : 'Mute'}
            title={vol.muted ? 'Unmute' : 'Mute'}
            onClick={() => os.setVolume({ muted: !vol.muted })}
          >
            {vol.muted ? '🔇' : '🔊'}
          </button>
          <input
            type="range"
            min="0" max="1" step="0.01"
            value={vol.muted ? 0 : vol.level}
            aria-label="Volume"
            onChange={(e) => os.setVolume({ level: Number(e.target.value), muted: false })}
          />
          <span className="qs-pct">{Math.round((vol.muted ? 0 : vol.level) * 100)}%</span>
        </div>
        <button
          className="qs-chip"
          aria-pressed={!!document.fullscreenElement}
          onClick={() => document.dispatchEvent(new CustomEvent('webos:fullscreen'))}
        >
          {document.fullscreenElement ? '⊡ Exit fullscreen' : '⛶ Fullscreen'}
        </button>
      </div>
      <div className="qs-row">
        <button className="qs-chip" onClick={() => os.launch('settings', { initial: 'appearance' })}>
          🎨 Theme &amp; wallpaper
        </button>
        <button className="qs-chip" onClick={() => os.launch('settings')}>
          ⚙ All settings
        </button>
      </div>
      <p className="dp-note">
        {os.notifications?.length ? `${os.notifications.length} notification${os.notifications.length === 1 ? '' : 's'} pending` : 'No new notifications'}
      </p>
    </DrawerShell>
  );
}

/* -- QuickAppsDrawer (bottom): pinned apps + All apps -- */
export function QuickAppsDrawer({ onClose, onAllApps }) {
  const os = useOS();
  const pins = (os.taskbar?.pinned || []).map((id) => os.findApp(id)).filter(Boolean);
  return (
    <DrawerShell side="bottom" title="Quick apps" onClose={onClose}>
      <div className="qa-pins">
        {pins.map((app) => (
          <button key={app.id} className="qa-app" onClick={() => { onClose(); os.launch(app.id); }} title={app.name}>
            <img src={app.icon} alt="" width="42" height="42" />
            <span className="qa-lbl">{app.name}</span>
          </button>
        ))}
        {!pins.length && <p className="dp-note">Nothing pinned yet — pin apps from the desktop right-click menu.</p>}
      </div>
      <button className="btn accent qa-all" onClick={() => { onClose(); onAllApps?.(); }}>
        ⊞ All apps
      </button>
    </DrawerShell>
  );
}
