import React, { useState } from 'react';
import { useOS } from '../os/state.jsx';
import { STORE_APPS } from '../os/registry.js';

const CATS = ['All', ...new Set(STORE_APPS.map((a) => a.category))].sort((a, b) => (a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b)));

const versionLabel = (app) => app.versionLabel || `v${app.version}`;

/* Store rows may carry relative URLs (bridge-demo.html) — resolve for display. */
const sourceHost = (url) => {
  try { return new URL(url, location.href).host; } catch { return url; }
};

/* Per-persona store voice follows each platform's
   store convention (MS Store "Get", Mac App Store "GET", terminals speak in
   bracket verbs). Layout differences live in the persona CSS block. */
const LABELS = {
  win: { install: 'Get', open: 'Open', remove: 'Uninstall' },
  mac: { install: 'GET', open: 'OPEN', remove: 'DELETE' },
  linux: { install: 'Install', open: 'Open', remove: 'Uninstall' },
  kde: { install: 'Install', open: 'Open', remove: 'Uninstall' },
  android: { install: 'Install', open: 'Open', remove: 'Uninstall' },
  chromeos: { install: 'Install', open: 'Open', remove: 'Uninstall' },
  tui: { install: '[ install ]', open: '[ open ]', remove: '[ remove ]' },
};

function InstallActions({ app }) {
  const os = useOS();
  const installed = os.installed.includes(app.id);
  const L = LABELS[os.persona] || LABELS.linux;
  if (installed) {
    return (
      <div className="store-actions row">
        <button className="btn accent" onClick={() => os.launch(app.id)}>{L.open}</button>
        <button className="btn danger" onClick={() => os.uninstall(app.id)}>{L.remove}</button>
      </div>
    );
  }
  return (
    <div className="store-actions">
      <button className="btn accent" onClick={() => os.install(app.id)}>{L.install}</button>
      {!app.embed && <span className="dim">opens in a tab</span>}
    </div>
  );
}

/* Full-page detail view for one listing. */
function StoreDetail({ app, onBack }) {
  const os = useOS();
  const installed = os.installed.includes(app.id);
  const L = LABELS[os.persona] || LABELS.linux;
  return (
    <div className="store-detail">
      <button className="btn slim back" onClick={onBack}>← All apps</button>
      <header className="sd-head">
        <img src={app.icon} alt="" />
        <div>
          <h2>{app.name}</h2>
          <span className="dim">{app.developer} · {versionLabel(app)}</span>
        </div>
        <span className="flex1" />
        {installed
          ? <button className="btn accent" onClick={() => os.launch(app.id)}>{L.open}</button>
          : <button className="btn accent" onClick={() => os.install(app.id)}>{L.install}</button>}
      </header>
      <p className="sd-desc">{app.description}</p>
      <dl className="props-grid">
        <dt>Category</dt><dd>{app.category}</dd>
        <dt>Version</dt><dd>{versionLabel(app)}</dd>
        {app.updatePolicy === 'upstream-launch' && <><dt>Updates</dt><dd>Loads the upstream web build on each new launch.</dd></>}
        <dt>Developer</dt><dd>{app.developer}</dd>
        <dt>Runs</dt><dd>{app.embed ? 'Inside WebOS (embedded)' : 'Outside WebOS (external launch)'}</dd>
        <dt>Source</dt><dd><a href={app.url} target="_blank" rel="noopener noreferrer">{sourceHost(app.url)} ↗ <span className="visually-hidden">(opens in a new tab)</span></a></dd>
        {app.releasesUrl && <><dt>Releases</dt><dd><a href={app.releasesUrl} target="_blank" rel="noopener noreferrer">GitHub releases ↗ <span className="visually-hidden">(opens in a new tab)</span></a></dd></>}
        <dt>Storage</dt><dd>{installed ? 'Uses this browser’s local storage only' : 'Nothing installed yet'}</dd>
      </dl>
      {installed ? (
        <button className="btn danger" onClick={() => os.uninstall(app.id)}>Uninstall from this device</button>
      ) : null}
    </div>
  );
}

export default function AppStore() {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState(null);

  if (detail) return <StoreDetail app={detail} onBack={() => setDetail(null)} />;

  const needle = q.trim().toLowerCase();
  const list = STORE_APPS.filter((a) => {
    if (cat !== 'All' && a.category !== cat) return false;
    if (!needle) return true;
    return [a.name, a.tagline, a.description, a.developer, a.category].join(' ').toLowerCase().includes(needle);
  });
  return (
    <div className="store">
      <header className="store-head">
        <h2>App Store</h2>
        <input
          className="store-search"
          type="search"
          placeholder="Search the store…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search the App Store"
        />
        <div className="store-cats">
          {CATS.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </header>
      <div className="store-grid">
        {list.map((app) => (
          <article key={app.id} className="store-card" style={{ '--win-accent': app.accent }}>
            <button className="store-icon" onClick={() => setDetail(app)} title={`${app.name} details`}>
              <img src={app.icon} alt="" />
            </button>
            <div className="store-meta">
              <strong>{app.name}</strong>
              <span className="dim">{app.tagline}</span>
              <span className="store-tags">
                <em>{app.category}</em>
                <em>{app.developer}</em>
                {!app.embed && <em className="warn">new tab only</em>}
              </span>
            </div>
            <InstallActions app={app} />
          </article>
        ))}
        {!list.length && <p className="dim">No apps match “{q}” in {cat}.</p>}
      </div>
      <p className="dim store-note">Installed apps appear on the desktop and in the Start menu. Selection persists in this browser — nothing is uploaded anywhere.</p>
    </div>
  );
}
