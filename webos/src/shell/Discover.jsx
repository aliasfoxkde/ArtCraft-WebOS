/* Discover drawer (right) — weather, storage, recents, honest coming-soon.
   Every tile ships real data or an honest 'Coming soon' note. */
import React, { useEffect, useState } from 'react';
import { useOS } from '../os/state.jsx';
import { loadLoc, fetchWeather, fmtTemp, fmtWind, wmo } from '../apps/weather/api.js';

function storageBytes() {
  let total = 0;
  try {
    for (const k of Object.keys(localStorage)) total += (k.length + (localStorage.getItem(k) || '').length) * 2;
  } catch { /* private mode */ }
  return total;
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Discover({ onClose }) {
  const os = useOS();
  const [wx, setWx] = useState(() => {
    const loc = loadLoc();
    return loc ? null : { unavailable: 'No weather location set — open the Weather app to add one.' };
  });

  useEffect(() => {
    const loc = loadLoc();
    if (!loc) return undefined;
    let alive = true;
    fetchWeather(loc.lat, loc.lon)
      .then((r) => { if (alive) setWx(r?.current ? { ...r, loc } : { unavailable: 'Weather data unavailable.' }); })
      .catch(() => { if (alive) setWx({ unavailable: 'Weather unavailable — no connection or API blocked.' }); });
    return () => { alive = false; };
  }, []);

  const recents = [...os.windows].sort((a, b) => (b.openedAt || 0) - (a.openedAt || 0)).slice(0, 5);

  return (
    <div className="drawer-panel drawer-right" role="dialog" aria-modal="true" aria-label="Discover">
      <header className="dp-head">
        <h2>Discover</h2>
        <button className="tb-btn close" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <div className="dp-body">
        <section className="dp-tile">
          <h3>☁ Weather</h3>
          {wx && !wx.unavailable ? (
            <p className="dp-value">
              {fmtTemp(wx.current.temp, 'metric').toFixed(0)}°C · {wmo(wx.current.code).label} · wind {fmtWind(wx.current.wind, 'metric').toFixed(0)} km/h
              <span className="dp-sub">{wx.loc?.name || ''}</span>
            </p>
          ) : (
            <p className="dp-empty">{wx ? wx.unavailable : 'Loading…'}</p>
          )}
        </section>
        <section className="dp-tile">
          <h3>💾 Storage</h3>
          <p className="dp-value">{formatBytes(storageBytes())} saved locally · {os.installed.length} store apps</p>
        </section>
        <section className="dp-tile">
          <h3>🕐 Recent</h3>
          {recents.length ? (
            <ul className="dp-list">
              {recents.map((w) => (
                <li key={w.id}>
                  <button className="dp-row" onClick={() => { os.minimize(w.id, true); os.focus(w.id); onClose(); }}>
                    {os.findApp(w.appId)?.name || w.appId}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dp-empty">No windows open.</p>
          )}
        </section>
        <section className="dp-tile dp-coming">
          <h3>📰 News &amp; Camera</h3>
          <p className="dp-empty">Coming soon — a news feed and camera tile need a real backend or permissioned device API.</p>
        </section>
      </div>
    </div>
  );
}
