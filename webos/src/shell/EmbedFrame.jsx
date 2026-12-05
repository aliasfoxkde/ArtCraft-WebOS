import React, { useEffect, useRef } from 'react';
import { fileGet, filePut, fileDel, fileList } from '../os/db.js';
import { appOrigin, appSource, appBytePayload, isValidAppEvent, validateAppEnvelope, handleBridge, postToApp } from '../os/bridge.js';
import { useOS } from '../os/state.jsx';

/* FireCraft autosave: after each 'applied' reply, debounce and save the
   document bytes to /Apps/firecraft/autosave.fw.png via the Files disk.
   On launch, if the file exists, open it first (on 'ready' reply).
   Toggle: localStorage key 'webos.firecraft.autosave' (default true). */
const AUTOSAVE_KEY = 'webos.firecraft.autosave';
const AUTOSAVE_PATH = '/Apps/firecraft/autosave.fw.png';
let _debounceTimer = null;

export function firecraftAutosave(frame, source = 'firecraft') {
  if (localStorage.getItem(AUTOSAVE_KEY) === 'false') return;
  clearTimeout(_debounceTimer);
  _debounceTimer = setTimeout(async () => {
    try {
      const saved = await postToApp(frame, { type: 'exportDocument' }, source);
      const bytes = appBytePayload(saved.bytes);
      if (bytes) {
        const blob = new Blob([bytes], { type: 'image/png' });
        await filePut(AUTOSAVE_PATH, blob, 'image/png');
      }
    } catch { /* autosave failures are silent */ }
  }, 1200);
}

export async function firecraftRestore(frame, path, source = 'firecraft') {
  if (localStorage.getItem(AUTOSAVE_KEY) === 'false') return;
  try {
    const filePath = path ?? AUTOSAVE_PATH;
    const rec = await fileGet(filePath);
    if (rec?.blob) {
      await postToApp(frame, { type: 'openDocument', bytes: await rec.blob.arrayBuffer() }, source);
    }
  } catch { /* no saved doc is fine */ }
}

/* Renders an app in an iframe, or an honest launch panel when the site
   forbids embedding (X-Frame-Options / CSP frame-ancestors).

   Embeds also get the file-storage bridge: a window 'message' listener that
   serves webos:file-* requests from this app's private /Apps/<id>/ folder.
   handleBridge checks the message itself; here we additionally pin the event
   to THIS iframe's window so sibling frames can't impersonate each other. */
export default function EmbedFrame({ app, onLoaded, onMessage, args, onExportRequest }) {
  // NB: no onError/failed fallback here — React never dispatches `error` for
  // iframes (it traps only `load`), so such a handler would be dead code.
  // Embed failures are handled by the honest blocked panel for non-embed apps.
  const frame = useRef(null);
  const os = useOS();
  const embed = Boolean(app.embed && app.url);
  const bridgeEnabled = app.bridge !== false;
  useEffect(() => {
    if (!embed || !bridgeEnabled) return undefined;
    const onMsg = async (event) => {
      // Gate every inbound message on THIS app's origin and window before
      // anything acts on it.
      if (!isValidAppEvent(event, app, frame.current?.contentWindow)) return;
      const fd = event.data;
      const expectedSource = appSource(app);
      // Remote-app protocol messages (FireCraft-style): served only when the
      // declared source marker matches, and never on the file-bridge path.
      if (fd?.source && expectedSource && fd.source === expectedSource) {
        const envelope = validateAppEnvelope(fd, expectedSource);
        if (!envelope) return; // unknown type on a known marker -> ignore
        if (envelope.type === 'applied') firecraftAutosave(frame.current, expectedSource);
        if (envelope.type === 'ready') firecraftRestore(frame.current, args?.path, expectedSource);
        // exportPng: delegate to the onExportRequest callback so the window layer
        // can show a save-dialog before writing to the Files disk.
        if (envelope.type === 'exportPng') {
          try {
            const result = await postToApp(frame.current, { type: 'exportPng' }, expectedSource);
            const bytes = appBytePayload(result.bytes);
            if (bytes && onExportRequest) onExportRequest(bytes);
          } catch { /* export failures are silent */ }
        }
        if (envelope.type === 'png' || envelope.type === 'document') {
          const bytes = appBytePayload(envelope.bytes);
          if (bytes && onMessage) onMessage({ ...envelope, bytes }, frame.current);
          return;
        }
        // Any bytes handed over — even on a type-less correlated reply — are
        // held to the same cap and normalization; an invalid payload is not acted on.
        let forward = envelope;
        if (envelope.bytes !== undefined) {
          const bytes = appBytePayload(envelope.bytes);
          if (!bytes) return;
          forward = { ...envelope, bytes };
        }
        if (onMessage) onMessage(forward, frame.current);
        return;
      }
      const reply = await handleBridge({ get: fileGet, put: filePut, del: fileDel, list: fileList }, app, event);
      const appOriginPinned = appOrigin(app.url);
      if (reply && appOriginPinned) frame.current?.contentWindow?.postMessage(reply, appOriginPinned);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [embed, bridgeEnabled, app, onMessage, args, onExportRequest]);

  if (!embed) {
    return (
      <div className="blocked">
        <img src={app.icon} alt="" width="72" height="72" />
        <h3>{app.name}</h3>
        <p>This app opens outside the WebOS window. Choose a browser tab to continue.</p>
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
        allow={app.id === 'blender-web'
          ? 'fullscreen; clipboard-read; clipboard-write; camera; microphone; autoplay; webgpu'
          : 'fullscreen; clipboard-read; clipboard-write; camera; microphone; autoplay'}
        onLoad={onLoaded}
      />
    </div>
  );
}
