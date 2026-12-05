import React from 'react';

const ACTIONS = [
  { direction: 'up', label: 'Recent apps' },
  { direction: 'right', label: 'All apps' },
  { direction: 'down', label: 'Home' },
  { direction: 'left', label: 'Back' },
];

export default function RadialWheel({ anchor, selected, onSelect, onClose }) {
  if (!anchor) return null;
  return (
    <div
      className="radial-wheel"
      role="menu"
      aria-label="Quick actions"
      tabIndex={-1}
      style={{ left: anchor.x, top: anchor.y }}
      onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}
    >
      <span className="radial-wheel-center" aria-hidden="true" />
      {ACTIONS.map(({ direction, label }) => (
        <button
          key={direction}
          type="button"
          role="menuitemradio"
          className={`radial-wheel-action radial-${direction}${selected === direction ? ' selected' : ''}`}
          aria-label={label}
          aria-checked={selected === direction}
          onClick={() => onSelect(direction)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
