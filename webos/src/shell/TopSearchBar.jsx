/* Desktop search pill — the Android-style top search bar. Clicking it opens
   the Start menu with search focused (the Start menu's own input is the real
   search surface). Renders on desktop only. */
import React from 'react';

export default function TopSearchBar({ onOpen }) {
  return (
    <button className="tb-search" aria-label="Search apps and settings" onClick={onOpen} title="Search">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4.2-4.2" />
      </svg>
      <span className="tb-search-ph">Search apps, settings…</span>
    </button>
  );
}
