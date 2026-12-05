/* Desktop screen dots — one dot per home screen + a '+' to add one.
   Renders only on desktop; clicking a dot jumps to that screen. */
import React from 'react';
import { useOS } from '../os/state.jsx';

export default function ScreenDots() {
  const os = useOS();
  const screens = os.screens || [];
  if (os.mobile || screens.length <= 0) return null;

  return (
    <div id="screen-dots" role="group" aria-label="Home screens">
      {screens.map((s, i) => (
        <button
          key={s.id}
          className={`sd-dot ${os.activeScreenId === s.id ? 'on' : ''}`}
          aria-label={`Screen ${i + 1}`}
          title={s.name}
          aria-current={os.activeScreenId === s.id ? 'true' : undefined}
          onClick={() => os.setActiveScreen(s.id)}
        />
      ))}
      <button
        className="sd-add"
        aria-label="Add screen"
        title="Add screen"
        onClick={() => os.addScreen()}
      >
        +
      </button>
    </div>
  );
}
