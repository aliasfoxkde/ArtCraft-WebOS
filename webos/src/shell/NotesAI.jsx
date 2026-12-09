/* NotesAI drawer (left) — recent notes + honest AI-chat tile.
   The chat adapters are honest: no model configured means no invented
   answers — the tile says exactly that. */
import React, { useState } from 'react';
import { useOS } from '../os/state.jsx';
import { loadState as loadNotes, searchNotes, byRecency } from '../apps/notepad/notes.js';

export default function NotesAI({ onClose }) {
  const os = useOS();
  const [notes] = useState(() => loadNotes().notes);
  const recent = searchNotes(notes, '').slice().sort(byRecency).slice(0, 5);

  return (
    <div className="drawer-panel drawer-left" role="dialog" aria-modal="true" aria-label="Notes & AI">
      <header className="dp-head">
        <h2>Notes &amp; AI</h2>
        <button className="tb-btn close" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <div className="dp-body">
        <section className="dp-tile">
          <h3>📝 Notes</h3>
          {recent.length ? (
            <ul className="dp-list">
              {recent.map((n) => (
                <li key={n.id}>
                  <button className="dp-row" onClick={() => { os.launch('notepad'); onClose(); }}>{n.title}</button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dp-empty">No notes yet.</p>
          )}
        </section>
        <section className="dp-tile">
          <h3>🤖 AI</h3>
          <p className="dp-empty">Chat adapters are honest — no model is configured by default, so no fabricated answers.</p>
          <button className="btn accent" onClick={() => { os.launch('chat'); onClose(); }}>Open AI chat</button>
        </section>
      </div>
    </div>
  );
}
