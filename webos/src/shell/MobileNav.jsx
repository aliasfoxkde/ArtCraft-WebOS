/* Mobile bottom navigation bar — back / home / apps / switcher.
   Back closes the topmost shell surface first, gives an app adapter a chance
   to handle in-app navigation, then minimizes the focused app as a fallback.
   - home: closes overlays and minimizes all windows (Android-like go-home).
   - apps: opens the apps drawer.
   - switcher: opens the app-switcher. */
import React from 'react';
import { useOS } from '../os/state.jsx';

export default function MobileNav({ onMenu, onBack, onDrawer, onSwitcher }) {
  const os = useOS();

  const goBack = () => {
    if (onMenu?.()) return;
    const backEvent = new CustomEvent('webos:back', { detail: { handled: false } });
    window.dispatchEvent(backEvent);
    if (backEvent.detail.handled) return;
    if (onBack?.()) return;
    const focused = os.windows.find((w) => w.id === os.focused);
    if (focused) os.minimize(focused.id);
  };

  const goHome = () => {
    if (onMenu) onMenu();
    for (const w of [...os.windows]) if (!w.min) os.minimize(w.id);
  };

  const switchApps = () => {
    if (onSwitcher) onSwitcher();
    else os.launch('store');
  };

  return (
    <nav className="mn" aria-label="System navigation">
      <button className="mn-btn" aria-label="Back" onClick={goBack} title="Back">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button className="mn-btn mn-home" aria-label="Home" onClick={goHome} title="Home">
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 11.5l8-7 8 7" />
          <path d="M6.5 10.5V20h11v-9.5" />
        </svg>
      </button>
      <button className="mn-btn" aria-label="All apps" onClick={() => onDrawer && onDrawer()} title="All apps">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7.4" height="7.4" rx="1.6" />
          <rect x="13.1" y="3.5" width="7.4" height="7.4" rx="1.6" />
          <rect x="3.5" y="13.1" width="7.4" height="7.4" rx="1.6" />
          <rect x="13.1" y="13.1" width="7.4" height="7.4" rx="1.6" />
        </svg>
      </button>
      <button className="mn-btn" aria-label="Recent apps" onClick={switchApps} title="Recent apps">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="5" width="12.5" height="12.5" rx="2.2" />
          <path d="M8.5 8.5h11v11" />
        </svg>
      </button>
    </nav>
  );
}
