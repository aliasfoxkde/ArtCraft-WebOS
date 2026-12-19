/* Mobile status bar — the Android-style strip at the very top of the screen.
   Honest by construction: every value the browser exposes is shown live, and
   every value the browser doesn't expose renders '—' instead of a guess. */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOS } from '../os/state.jsx';
import { useClock, useBattery, useNetwork } from '../os/sensors.js';
import NotificationPanel from './NotificationPanel.jsx';

const pad = (n) => String(n).padStart(2, '0');
const formatTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const formatDate = (d) => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

function BatteryGlyph({ level, charging }) {
  if (level == null) return <span className="sb-noval" aria-label="Battery unavailable">—</span>;
  const pct = Math.round(level * 100);
  return (
    <span className="sb-battery" title={charging ? 'Charging' : 'Battery'}>
      <span className="sb-battery-shell" aria-hidden="true">
        <span className="sb-battery-fill" style={{ width: `${Math.min(100, pct)}%` }} />
      </span>
      {pct}%{charging ? ' ⚡' : ''}
    </span>
  );
}

function NetworkGlyph({ net }) {
  if (!net) return <span className="sb-noval" aria-label="Network unavailable">—</span>;
  if (net.online === false) return <span className="sb-noval" title="Offline">✕</span>;
  const label = net.effectiveType ? net.effectiveType.toUpperCase() : '—';
  return (
    <span className="sb-net" title={net.online ? 'Online' : 'Offline'}>
      <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
        <path d="M12 18.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z" />
        <path d="M8.4 14.4a5 5 0 0 1 7.2 0l-1.6 1.8a2.6 2.6 0 0 0-4 0l-1.6-1.8z" />
        <path d="M5 10.6a10 10 0 0 1 14 0l-1.6 1.8a7.4 7.4 0 0 0-10.8 0L5 10.6z" />
        <path d="M1.6 6.8a15 15 0 0 1 20.8 0l-1.6 1.8a12.4 12.4 0 0 0-17.6 0l-1.6-1.8z" />
      </svg>
      {label}
    </span>
  );
}

export default function StatusBar() {
  const os = useOS();
  const now = useClock(1000 * 10);
  const battery = useBattery();
  const net = useNetwork();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const pending = os.notifications?.length || 0;

  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    const back = (e) => {
      setOpen(false);
      if (e.detail && typeof e.detail === 'object') e.detail.handled = true;
    };
    document.addEventListener('pointerdown', h, true);
    document.addEventListener('keydown', k);
    window.addEventListener('webos:back', back);
    return () => {
      document.removeEventListener('pointerdown', h, true);
      document.removeEventListener('keydown', k);
      window.removeEventListener('webos:back', back);
    };
  }, [open]);

  return (
    <header className="sb" role="banner" aria-label="Status bar" ref={wrapRef}>
      <div className="sb-left">
        <span className="sb-clock">{formatTime(now)}</span>
        <span className="sb-date">{formatDate(now)}</span>
      </div>
      <div className="sb-right">
        <NetworkGlyph net={net} />
        <BatteryGlyph level={battery?.level} charging={battery?.charging} />
        <button
          className={`sb-bell ${open ? 'on' : ''}`}
          aria-label={`Notifications${pending ? ` (${pending} pending)` : ''}`}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
            <path d="M10.5 20a1.8 1.8 0 0 0 3 0" />
          </svg>
          {pending > 0 && <span className="sb-badge">{pending > 9 ? '9+' : pending}</span>}
        </button>
      </div>
      {open && createPortal(<NotificationPanel key="sb-panel" onClose={() => setOpen(false)} />, document.body)}
    </header>
  );
}
