/* Recent-apps overlay — the mobile switcher. Lives in the shell (not an app),
   lists every open window with its app icon and name, tap to focus + restore,
   close to kill. Empty state is honest. */
import React from 'react';
import { useOS } from '../os/state.jsx';

export default function RecentApps({ onClose }) {
  const os = useOS();
  const wins = os.windows || [];

  return (
    <div id="recent-apps" className="drawer-panel drawer-full" role="dialog" aria-modal="true" aria-label="Recent apps">
      <header className="dp-head">
        <h2>Recent apps</h2>
        <button className="tb-btn close" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      {wins.length ? (
        <div className="ra-list">
          {wins.map((w) => {
            const app = os.findApp(w.appId);
            return (
              <button
                key={w.id}
                className="ra-tile"
                onClick={() => { os.minimize(w.id, true); os.focus(w.id); onClose(); }}
              >
                {app?.icon && <img src={app.icon} alt="" width="44" height="44" />}
                <span className="ra-name">{app?.name || w.appId}</span>
                <span className="ra-meta">{w.min ? 'Minimized' : 'Running'}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="dp-note">No recent apps.</p>
      )}
    </div>
  );
}
