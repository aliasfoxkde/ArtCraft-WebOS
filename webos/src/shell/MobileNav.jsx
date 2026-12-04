/* Mobile bottom navigation bar — back / home / apps / switcher.
   Back closes the topmost shell surface first, gives an app adapter a chance
   to handle in-app navigation, then minimizes the focused app as a fallback.
   - home: closes overlays and minimizes all windows (Android-like go-home).
   - apps: opens the apps drawer.
   - switcher: opens the app-switcher. */
import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../os/state.jsx';
import { pointerSample, pointerSamples, radialDirection } from '../os/pointerInput.js';
import RadialWheel from './RadialWheel.jsx';

export default function MobileNav({ onMenu, onBack, onDrawer, onSwitcher }) {
  const os = useOS();
  const [wheel, setWheel] = useState(null);
  const holdTimer = useRef(null);
  const pointer = useRef(null);
  const suppressHomeClick = useRef(false);

  const stopHold = () => {
    clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };

  useEffect(() => stopHold, []);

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

  const runRadialAction = (direction) => {
    setWheel(null);
    if (direction === 'left') goBack();
    else if (direction === 'down') goHome();
    else if (direction === 'right') onDrawer?.();
    else if (direction === 'up') switchApps();
  };

  const startHomePress = (event) => {
    if (event.button !== 0) return;
    const sample = pointerSample(event);
    const rect = event.currentTarget.getBoundingClientRect();
    const anchor = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    pointer.current = { id: sample.pointerId, anchor, origin: anchor, type: sample.pointerType };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* capture is optional */ }
    stopHold();
    holdTimer.current = setTimeout(() => {
      suppressHomeClick.current = true;
      setWheel({ anchor, selected: null, pointerType: sample.pointerType });
    }, sample.pointerType === 'pen' ? 350 : 480);
  };

  const moveHomePress = (event) => {
    const samples = pointerSamples(event);
    const sample = samples.at(-1) ?? pointerSample(event);
    const held = pointer.current;
    if (!held || held.id !== sample.pointerId || !wheel) return;
    setWheel((current) => current && ({ ...current, selected: radialDirection(held.origin, sample) }));
  };

  const finishHomePress = (event) => {
    stopHold();
    if (!wheel) { pointer.current = null; return; }
    const sample = pointerSample(event);
    const held = pointer.current;
    if (held && held.id !== sample.pointerId) return;
    const direction = wheel.selected || (held ? radialDirection(held.origin, sample) : null);
    pointer.current = null;
    if (direction) runRadialAction(direction);
    else setWheel(null);
  };

  const cancelHomePress = () => {
    stopHold();
    pointer.current = null;
    suppressHomeClick.current = false;
    setWheel(null);
  };

  const homeClick = (event) => {
    if (suppressHomeClick.current) {
      suppressHomeClick.current = false;
      event.preventDefault();
      return;
    }
    goHome();
  };

  return (
    <nav className="mn" aria-label="System navigation">
      <button className="mn-btn" aria-label="Back" onClick={goBack} title="Back">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        className="mn-btn mn-home"
        aria-label="Home"
        title="Home — hold for quick actions"
        onClick={homeClick}
        onPointerDown={startHomePress}
        onPointerMove={moveHomePress}
        onPointerUp={finishHomePress}
        onPointerCancel={cancelHomePress}
        onLostPointerCapture={cancelHomePress}
      >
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
      {wheel && <RadialWheel anchor={wheel.anchor} selected={wheel.selected} onSelect={runRadialAction} onClose={() => setWheel(null)} />}
    </nav>
  );
}
