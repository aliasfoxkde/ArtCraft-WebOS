/* App file-storage bridge: postMessage protocol between the WebOS shell and
   embedded app iframes. Apps get a private folder of the Files disk,
   /Apps/<appId>/, and ask for list/open/save/delete over window.postMessage.

   Trust model: a message is served only when (a) it carries
   source === 'webos-app' and a known type, (b) event.origin equals the
   origin of the embedded app's own URL, and (c) the event came from that
   iframe's window (checked by EmbedFrame before calling in). App-protocol
   messages (FireCraft-style notifications and correlated replies, which
   carry document bytes) are held to the same bar: event.origin === the
   app's own URL origin, event.source === the exact iframe window, the
   declared source marker, a known type, and byte payloads that fit the
   cap. Replies go back targeted at the app's exact origin — never '*',
   never an unpinned origin. Paths are names relative to the app root: '..'
   and absolute names are rejected outright and the joined result is
   verified to stay under the root, so an app can never reach another
   app's files or /Home. handleBridge is pure (storage backend injected) so
   it unit-tests cleanly; EmbedFrame owns the window listener and the
   postMessage plumbing. */

const TYPES = new Set(['webos:file-list', 'webos:file-open', 'webos:file-save', 'webos:file-delete']);
// Single-file save cap — generous for settings/docs, hostile-blob-proof.
export const MAX_SAVE = 64 * 1024 * 1024;

// Document bytes the app hands back (exportDocument/exportPng replies and
// png/document notifications) are capped at the same 64 MiB the apps declare
// (FireCraft MAX_HOST_BYTES).
export const MAX_APP_BYTES = 64 * 1024 * 1024;

// Known firecraft-style notification types. Type-less messages are
// correlated replies — the contract deliberately omits `type` on those.
export const APP_MESSAGE_TYPES = new Set(['ready', 'opened', 'applied', 'png', 'document', 'exportPng']);
export const appRoot = (appId) => `/Apps/${appId}`;

export function appOrigin(url) {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    return new URL(url, window.location.href).origin;
  } catch {
    return null;
  }
}

/* The source identifier the app declares on every outbound message. The
   registry may declare `appSource` explicitly; otherwise the app id is the
   marker. The host must only ever serve messages whose data.source matches
   this string exactly. */
export function appSource(app) {
  if (!app || typeof app !== 'object') return null;
  const declared = typeof app.appSource === 'string' ? app.appSource.trim() : '';
  if (declared) return declared;
  return typeof app.id === 'string' && app.id ? app.id : null;
}

/* Join a relative name onto the app root. Returns the absolute store path,
   or null when the name is empty, absolute, or contains '..' (no silent
   re-rooting — bridge names are plain relative paths; the containment
   check afterwards is a second, independent guard). */
export function safeJoin(root, name) {
  if (typeof name !== 'string' || !name.trim() || name.startsWith('/')) return null;
  const parts = [];
  for (const seg of name.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') return null;
    parts.push(seg);
  }
  if (!parts.length) return null;
  const path = `${root}/${parts.join('/')}`;
  return path.startsWith(`${root}/`) ? path : null;
}

/* Validate one inbound app-protocol event against the app EmbedFrame hosts.
   True only when the event came from THIS app's iframe window and from THIS
   app's origin — the single gate every message in the shell passes before
   anything acts on it. `frameWindow` is the iframe's contentWindow. */
export function isValidAppEvent(event, app, frameWindow) {
  if (!app || !frameWindow) return false;
  const origin = appOrigin(app.url);
  if (!origin || event == null || typeof event !== 'object') return false;
  if (event.origin !== origin) return false;
  if (event.source !== frameWindow) return false;
  return true;
}

/* Normalize an app byte payload into a Uint8Array within the cap, or null.
   Accepts Uint8Array / ArrayBuffer / typed arrays / plain byte arrays. */
export function appBytePayload(bytes, maxBytes = MAX_APP_BYTES) {
  if (bytes == null) return null;
  let u8;
  if (bytes instanceof Uint8Array) u8 = bytes;
  else if (bytes instanceof ArrayBuffer) u8 = new Uint8Array(bytes);
  else if (ArrayBuffer.isView(bytes)) u8 = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  else if (Array.isArray(bytes)) {
    if (!bytes.length) return null;
    if (bytes.length > maxBytes) return null;
    if (!bytes.every((b) => Number.isInteger(b) && b >= 0 && b <= 255)) return null;
    u8 = new Uint8Array(bytes);
  } else return null;
  if (u8.byteLength === 0 || u8.byteLength > maxBytes) return null;
  return u8;
}

/* Validate an app-protocol envelope: source marker, and a type from the
   allowlist when one is declared (type-less messages are correlated
   replies, deliberately allowed). Returns the data object when acceptable,
   else null. */
export function validateAppEnvelope(data, expectedSource) {
  if (!data || typeof data !== 'object' || !expectedSource) return null;
  if (data.source !== expectedSource) return null;
  if (data.type !== undefined && !APP_MESSAGE_TYPES.has(data.type)) return null;
  return data;
}

/* Validate an app-protocol message's byte payload: envelope + bytes within
   the cap. Returns the validated Uint8Array, or null when the message is not
   acceptable (bad source, unknown type, missing/oversized payload). */
export function validateAppDocument(data, expectedSource, maxBytes = MAX_APP_BYTES) {
  const envelope = validateAppEnvelope(data, expectedSource);
  if (!envelope) return null;
  return appBytePayload(envelope.bytes, maxBytes);
}

const ack = (msg, payload) => ({ source: 'webos-host', requestId: msg.requestId, ok: true, payload });
const nack = (msg, error) => ({ source: 'webos-host', requestId: msg.requestId, ok: false, error });

/* Handle one postMessage event. Returns the reply object, or null when the
   message is not a bridge request this app may make (caller sends nothing).
   `files` = { get, put, del, list } — the db.js API shape, injectable. */
export async function handleBridge(files, app, event) {
  const msg = event?.data;
  if (!msg || typeof msg !== 'object' || msg.source !== 'webos-app') return null;
  if (!TYPES.has(msg.type)) return null;
  const origin = appOrigin(app.url);
  if (!origin || event.origin !== origin) return null;

  const root = appRoot(app.id);
  const prefix = `${root}/`;
  try {
    switch (msg.type) {
      case 'webos:file-list': {
        const all = await files.list();
        const items = all
          .filter((r) => !r.dir && r.path.startsWith(prefix))
          .map((r) => ({ path: r.path.slice(prefix.length), type: r.type, size: r.size, mtime: r.mtime }));
        return ack(msg, { files: items });
      }
      case 'webos:file-open': {
        const path = safeJoin(root, msg.path);
        if (!path) return nack(msg, 'invalid path');
        const rec = await files.get(path);
        if (!rec || rec.dir) return nack(msg, 'not found');
        return ack(msg, {
          path: rec.path.slice(prefix.length),
          blob: rec.blob,
          type: rec.type,
          size: rec.size,
          mtime: rec.mtime,
        });
      }
      case 'webos:file-save': {
        const path = safeJoin(root, msg.path);
        if (!path) return nack(msg, 'invalid path');
        if (!(msg.blob instanceof Blob)) return nack(msg, 'blob required');
        if (msg.blob.size > MAX_SAVE) return nack(msg, 'file too large');
        await files.put(path, msg.blob, msg.type);
        return ack(msg, { path: msg.path, size: msg.blob.size });
      }
      case 'webos:file-delete': {
        const path = safeJoin(root, msg.path);
        if (!path) return nack(msg, 'invalid path');
        const rec = await files.get(path);
        if (!rec) return nack(msg, 'not found');
        await files.del(path);
        return ack(msg, { path: msg.path });
      }
    }
  } catch (e) {
    return nack(msg, e?.message ?? 'storage error');
  }
}

/* Make a child→host request from the app side and await the matching reply.
   Used by tests and the same-origin fixture; real embedded apps can hand-roll
   the same three lines. targetOrigin must be the HOST's exact origin — the
   function refuses to send when the origin cannot be pinned. */
export function bridgeRequest(win, request, timeoutMs = 10000, targetOrigin) {
  if (!targetOrigin || typeof targetOrigin !== 'string') {
    return Promise.reject(new Error('bridgeRequest: refusing to send to an unpinned origin'));
  }
  const requestId = `req-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
  let timer;
  let resolve;
  let reject;
  const handler = { current: null };
  const clear = () => { clearTimeout(timer); window.removeEventListener('message', handler.current); };
  handler.current = (event) => {
    const r = event.data;
    // Reply matching by id + marker only — the tests hand-roll the
    // reply with a bare event object, so window/origin checks would skip it.
    if (!r || r.source !== 'webos-host' || r.requestId !== requestId) return;
    clear();
    if (r.ok) resolve(r.payload);
    else reject(new Error(r.error ?? 'bridge error'));
  };
  return new Promise((res, rej) => {
    resolve = res;
    reject = rej;
    timer = setTimeout(() => { clear(); reject(new Error('bridge timeout')); }, timeoutMs);
    window.addEventListener('message', handler.current);
    win.postMessage({ source: 'webos-app', requestId, ...request }, targetOrigin);
  }).finally(clear);
}

/* Post a message to an app iframe and resolve on the matching reply.
   Used by firecraft-style apps: shell drives the app via openDocument,
   apply, exportPng, exportDocument and resolves each call individually.
   The matching reply carries the same `source` string the app sets.
   Returns the reply object on ok, throws on timeout or error reply.

   Replies arrive at the HOST window (the app posts back to window.parent.
   with the app's origin), so the listener lives on the parent — the
   iframe's own window never sees them. The listener requires the reply to
   come from the exact iframe window and to carry the app's own origin;
   anything else is ignored. The request is posted to the app's exact origin
   (never '*'); an app whose origin cannot be pinned refuses to send. */
export function postToApp(frame, request, source, timeoutMs = 15000) {
  const requestId = `req-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
  const origin = appOrigin(frame?.src);
  const frameWin = frame?.contentWindow;
  const listenTarget = frameWin?.parent ?? frameWin;
  if (!origin || !frameWin || !listenTarget) {
    return Promise.reject(new Error(`postToApp: cannot pin the app origin (${source})`));
  }
  let timer;
  let resolve;
  let reject;
  const handler = { current: null };
  const clear = () => {
    clearTimeout(timer);
    listenTarget.removeEventListener('message', handler.current);
  };
  handler.current = (event) => {
    const r = event.data;
    if (!r || r.source !== source || r.requestId !== requestId) return;
    if (event.source !== frameWin) return;
    if (event.origin !== origin) return;
    clear();
    if (r.ok === false) reject(new Error(r.error ?? `${source} error`));
    else resolve(r);
  };
  return new Promise((res, rej) => {
    resolve = res;
    reject = rej;
    timer = setTimeout(() => { clear(); reject(new Error(`postToApp timeout (${source})`)); }, timeoutMs);
    listenTarget.addEventListener('message', handler.current);
    frameWin.postMessage({ source: 'webos-host', requestId, ...request }, origin);
  }).finally(clear);
}
