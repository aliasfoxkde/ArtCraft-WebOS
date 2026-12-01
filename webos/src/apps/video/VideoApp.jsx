import React, { useEffect, useRef, useState } from 'react';

/* Video player window: youtube.com itself forbids framing, so we build
   /embed/ URLs from a pasted link or ID, plus a few presets. */

function toEmbedUrl(input) {
  const inputText = input.trim();
  if (!inputText) return null;
  if (/^[\w-]{11}$/.exec(inputText)) return `https://www.youtube.com/embed/${inputText}?autoplay=1`;
  let url;
  try { url = new URL(inputText); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  const host = url.hostname.toLowerCase();
  if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be'].includes(host)) return null;
  const id = host.endsWith('youtu.be')
    ? url.pathname.slice(1)
    : url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})$/)?.[1];
  if (id && /^[\w-]{11}$/.exec(id)) return `https://www.youtube.com/embed/${id}?autoplay=1`;
  const list = url.searchParams.get('list');
  if (list && /^[\w-]+$/.exec(list)) return `https://www.youtube.com/embed/videoseries?list=${list}`;
  return null;
}

const PRESETS = [
  { label: 'Lofi Girl — beats to relax/study to', value: 'jfKfPfyJRdk' },
];

export default function VideoApp() {
  const [src, setSrc] = useState(null);
  const [val, setVal] = useState('');
  const inputRef = useRef(null);
  // focus the URL box when the home view appears (autoplay=1 embeds replace it)
  useEffect(() => {
    if (!src) inputRef.current?.focus();
  }, [src]);

  return (
    <div className="video-app">
      {src ? (
        <iframe
          src={src}
          title="video player"
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="video-home">
          <img src="icons/video.svg" alt="" width="72" height="72" />
          <h3>Video</h3>
          <p>Paste a YouTube link, video ID or playlist ID — it plays here via the official embed player.</p>
          <form
            onSubmit={(e) => { e.preventDefault(); const u = toEmbedUrl(val); if (u) setSrc(u); }}
            className="video-form"
          >
            <input ref={inputRef} value={val} onChange={(e) => setVal(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" />
            <button className="btn accent" type="submit">Play</button>
          </form>
          <div className="video-presets">
            {PRESETS.map((p) => (
              <button key={p.value} className="btn" onClick={() => setSrc(toEmbedUrl(p.value))}>{p.label}</button>
            ))}
          </div>
          <p className="dim">Note: youtube.com itself can’t be embedded — this uses the official <code>/embed/</code> player.</p>
        </div>
      )}
    </div>
  );
}
