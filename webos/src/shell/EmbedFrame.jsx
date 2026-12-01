import React, { useEffect, useRef } from 'react';
import { fileGet, filePut, fileDel as _fileDel, fileList as _fileList } from '../os/db.js';
import { appOrigin, handleBridge, postToApp } from '../os/bridge.js';
import { useOS } from '../os/state.jsx';

/* FireCraft autosave: after each 'applied' reply, debounce and save the
   document bytes to /Apps/firecraft/autosave.fw.png via the Files disk.
   On launch, if the file exists, open it first (on 'ready' reply).
   Toggle: localStorage key 'webos.firecraft.autosave' (default true).
   Both paths pass the app's expected origin through to postToApp: the
   request carries document bytes, so it must never go to a wildcard target. */
const AUTOSAVE_KEY = 'webos.firecraft.autosave';
const AUTOSAVE_PATH = '/Apps/firecraft/autosave.fw.png';
let _debounceTimer = null;

export function firecraftAutosave(frame, targetOrigin) {
  if (localStorage.getItem(AUTOSAVE_KEY) === 'false') return;
  clearTimeout(_debounceTimer);
  _debounceTimer = setTimeout(async () => {
    try {
      const saved = await postToApp(frame, { type: 'exportDocument' }, 'firecraft', targetOrigin);
      if (saved.bytes) {
        const blob = new Blob([saved.bytes], { type: 'image/png' });
        await filePut(AUTOSAVE_PATH, blob, 'image/png');
      }
    } catch { /* autosave failures are silent */ }
  }, 1200);
}

export async function firecraftRestore(frame, path, targetOrigin) {
  if (localStorage.getItem(AUTOSAVE_KEY) === 'false') return;
  try {
    const filePath = path ?? AUTOSAVE_PATH;
    const rec = await fileGet(filePath);
    if (rec?.blob) {
      await postToApp(frame, { type: 'openDocument', bytes: await rec.blob.arrayBuffer() }, 'firecraft', targetOrigin);
    }
  } catch { /* no saved doc is fine */ }
}

/* Renders an app in an iframe, or an honest launch panel when the site
   forbids embedding (X-Frame-Options / CSP frame-ancestors).

   Embeds also get the file-storage bridge: a window 'message' listener that
   serves webos:file-* requests from this app's private /Apps/<id>/ folder.
   handleBridge checks the message itself; here we additionally pin the event
   to THIS iframe's window and the app's expected origin, so a navigated
   cross-origin page or a sibling frame can't impersonate the app, drive
   autosave, or be handed document bytes. */
export default function EmbedFrame({ app, onLoaded, onMessage, args, onExportRequest }) {
  // NB: no onError/failed fallback here — React never dispatches `error` for
  // iframes (it traps only `load`), so such a handler would be dead code.
  // Embed failures are handled by the honest blocked panel for non-embed apps.
  const frame = useRef(null);
  const os = useOS();
  const embed = Boolean(app.embed && app.url);
  useEffect(() => {
    if (!embed) return undefined;
    const targetOrigin = appOrigin(app.url);
    const onMsg = async (event) => {
      if (event.source !== frame.current?.contentWindow) return;
      // The origin must match the embedded app's URL — a navigated
      // cross-origin page (or a forged message) is never acted on.
      if (!targetOrigin || event.origin !== targetOrigin) return;
      const fd = event.data;
      // FireCraft: autosave on 'applied', restore on 'ready'.
      if (fd?.source === 'firecraft') {
        if (fd.type === 'applied') firecraftAutosave(frame.current, targetOrigin);
        if (fd.type === 'ready') firecraftRestore(frame.current, args?.path, targetOrigin);
        // exportPng: delegate to the onExportRequest callback so the window layer
        // can show a save-dialog before writing to the Files disk.
        if (fd.type === 'exportPng') {
          try {
            const result = await postToApp(frame.current, { type: 'exportPng' }, 'firecraft', targetOrigin);
            if (result.bytes && onExportRequest) {
              onExportRequest(result.bytes);
            }
          } catch { /* export failures are silent */ }
        }
        if (onMessage) onMessage(fd, frame.current);
        return;
      }
      const reply = await handleBridge({ get: fileGet, put: filePut }, app, event);
      if (reply) frame.current?.contentWindow?.postMessage(reply, targetOrigin);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [embed, app, onMessage, args, onExportRequest]);

  if (!embed) {
    return (
      <div className="blocked">
        <img src={app.icon} alt="" width="72" height="72" />
        <h3>{app.name}</h3>
        <p>This app sends <code>X-Frame-Options</code>, so it can&rsquo;t run inside a WebOS window.</p>
        <button className="btn accent" onClick={() => os.launch('browser', { url: app.url })}>
          Open in the WebOS Browser
        </button>
        <button className="btn" onClick={() => window.open(app.url, '_blank', 'noopener')}>
          Open {app.name} in a new tab ↗
        </button>
      </div>
    );
  }

  return (
    <div className="frame-wrap">
      <iframe
        ref={frame}
        src={app.url}
        title={app.name}
        allow="fullscreen; clipboard-read; clipboard-write; camera; microphone; autoplay"
        onLoad={onLoaded}
      />
    </div>
  );
}
