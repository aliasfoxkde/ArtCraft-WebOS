/* App file-storage bridge: postMessage protocol between the WebOS shell and
   embedded app iframes. Apps get a private folder of the Files disk,
   /Apps/<appId>/, and ask for list/open/save/delete over window.postMessage.

   Trust model: a message is served only when (a) it carries
   source === 'webos-app' and a known type, (b) event.origin equals the
   origin of the embedded app's own URL, and (c) the event came from that
   iframe's window (checked by EmbedFrame before calling in). Replies go
   back targeted at the same origin. Paths are names relative to the app
   root: '..' and absolute names are rejected outright and the joined result
   is verified to stay under the root, so an app can never reach another
   app's files or /Home.
   handleBridge is pure (storage backend injected) so it unit-tests cleanly;
   EmbedFrame owns the window listener and the postMessage plumbing. */

const TYPES = new Set(['webos:file-list', 'webos:file-open', 'webos:file-save', 'webos:file-delete']);
// Single-file save cap — generous for settings/docs, hostile-blob-proof.
export const MAX_SAVE = 64 * 1024 * 1024;

// App document replies and notifications share the 64 MiB bridge limit.
export const MAX_APP_BYTES = MAX_SAVE;
export const APP_MESSAGE_TYPES = new Set(['ready', 'opened', 'applied', 'png', 'document', 'exportPng']);

export const appRoot = (appId) => `/Apps/${appId}`;

export function appOrigin(url) {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const origin = new URL(url, window.location.href).origin;
    return origin === 'null' ? null : origin;
  } catch {
    return null;
  }
}

export function appSource(app) {
  if (!app || typeof app !== 'object') return null;
  const declared = typeof app.appSource === 'string' ? app.appSource.trim() : '';
  if (declared) return declared;
  return typeof app.id === 'string' && app.id ? app.id : null;
}

export function isValidAppEvent(event, app, frameWindow) {
  if (!app || !frameWindow || !event || typeof event !== 'object') return false;
  const origin = appOrigin(app.url);
  return Boolean(origin && event.origin === origin && event.source === frameWindow);
}

export function appBytePayload(bytes, maxBytes = MAX_APP_BYTES) {
  if (bytes == null) return null;
  let u8;
  if (bytes instanceof Uint8Array) u8 = bytes;
  else if (bytes instanceof ArrayBuffer) u8 = new Uint8Array(bytes);
  else if (ArrayBuffer.isView(bytes)) u8 = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  else if (Array.isArray(bytes)) {
    if (!bytes.length || bytes.length > maxBytes) return null;
    if (!bytes.every((b) => Number.isInteger(b) && b >= 0 && b <= 255)) return null;
    u8 = new Uint8Array(bytes);
  } else return null;
  return u8.byteLength > 0 && u8.byteLength <= maxBytes ? u8 : null;
}

export function validateAppEnvelope(data, expectedSource) {
  if (!data || typeof data !== 'object' || !expectedSource || data.source !== expectedSource) return null;
  return data.type === undefined || APP_MESSAGE_TYPES.has(data.type) ? data : null;
}

export function validateAppDocument(data, expectedSource, maxBytes = MAX_APP_BYTES) {
  const envelope = validateAppEnvelope(data, expectedSource);
  return envelope ? appBytePayload(envelope.bytes, maxBytes) : null;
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

const ack = (msg, payload) => ({ source: 'webos-host', requestId: msg.requestId, ok: true, payload });
const nack = (msg, error) => ({ source: 'webos-host', requestId: msg.requestId, ok: false, error });

/* Handle one postMessage event. Returns the reply object, or null when the
   message is not a bridge request this app may make (caller sends nothing).
   `files` = { get, put, del, list } — the db.js API shape, injectable. */
export async function handleBridge(files, app, event) {
  const msg = event?.data;
  if (!msg || typeof msg !== 'object' || msg.source !== 'webos-app') return null;
  if (!TYPES.has(msg.type)) return null;
  if (typeof msg.requestId !== 'string' || !msg.requestId.trim()) return null;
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
   The caller must provide the trusted host origin; replies are accepted only
   from that origin and the exact target window. */
export function bridgeRequest(win, request, targetOrigin, timeoutMs = 10000) {
  const hostOrigin = new URL(targetOrigin).origin;
  if (hostOrigin === 'null') throw new TypeError('a trusted host origin is required');
  const requestId = `req-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
  let timer;
  let resolve;
  let reject;
  const handler = { current: null };
  const clear = () => { clearTimeout(timer); window.removeEventListener('message', handler.current); };
  handler.current = (event) => {
    if (event.source !== win || event.origin !== hostOrigin) return;
    const r = event.data;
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
    win.postMessage({ source: 'webos-app', requestId, ...request }, hostOrigin);
  }).finally(clear);
}

/* Post a message to an app iframe and resolve on the matching reply.
   Used by firecraft-style apps: shell drives the app via openDocument,
   apply, exportPng, exportDocument and resolves each call individually.
   The matching reply carries the same `source` string the app sets.
   Returns the reply payload on ok, throws on timeout or error reply. */
const APP_REPLY_TYPES = {
  ping: 'ready',
  openDocument: 'opened',
  apply: 'applied',
  exportPng: 'png',
  exportDocument: 'document',
};
const appRequestQueues = new WeakMap();
const activeAppRequests = new WeakMap();
const uncertainAppReplies = new WeakMap();
const POST_TO_APP_TIMEOUT = 'POST_TO_APP_TIMEOUT';
const POST_TO_APP_CANCELED = 'POST_TO_APP_CANCELED';

export function resetPostToAppState(frame) {
  if (!frame || (typeof frame !== 'object' && typeof frame !== 'function')) return;
  for (const cancel of activeAppRequests.get(frame) ?? []) cancel();
  activeAppRequests.delete(frame);
  appRequestQueues.delete(frame);
  uncertainAppReplies.delete(frame);
}

export function postToApp(frame, request, source, timeoutMs = 15000) {
  const expectedReplyType = APP_REPLY_TYPES[request?.type];
  const queueKey = expectedReplyType ?? request?.type;
  if (!frame || (typeof frame !== 'object' && typeof frame !== 'function')) {
    return Promise.reject(new TypeError('postToApp requires an iframe'));
  }
  if (expectedReplyType && uncertainAppReplies.get(frame)?.has(expectedReplyType)) {
    return Promise.reject(new Error(`${source} ${expectedReplyType} timed out; reload the app before retrying`));
  }
  let frameQueues = appRequestQueues.get(frame);
  if (!frameQueues) {
    frameQueues = new Map();
    appRequestQueues.set(frame, frameQueues);
  }
  const previous = frameQueues.get(queueKey);
  const dispatch = () => sendAppRequest(frame, request, source, timeoutMs, expectedReplyType);
  const pending = previous ? previous.catch((error) => {
    if (error?.code === POST_TO_APP_TIMEOUT || error?.code === POST_TO_APP_CANCELED) throw error;
  }).then(dispatch) : dispatch();
  const tracked = pending.finally(() => {
    if (frameQueues.get(queueKey) === tracked) frameQueues.delete(queueKey);
    if (frameQueues.size === 0 && appRequestQueues.get(frame) === frameQueues) appRequestQueues.delete(frame);
  });
  frameQueues.set(queueKey, tracked);
  return tracked;
}

function sendAppRequest(frame, request, source, timeoutMs, expectedReplyType) {
  const requestId = `req-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
  const targetOrigin = new URL(frame.src, window.location.href).origin;
  const targetWindow = frame.contentWindow;
  let timer;
  let resolve;
  let reject;
  let cancel;
  const handler = { current: null };
  const clear = () => {
    clearTimeout(timer);
    window.removeEventListener('message', handler.current);
  };
  handler.current = (event) => {
    if (event.source !== targetWindow || event.origin !== targetOrigin) return;
    const r = event.data;
    if (!r || r.source !== source) return;
    if (r.requestId !== requestId
      && !(expectedReplyType && r.requestId === undefined && r.type === expectedReplyType)) return;
    clear();
    if (r.ok === false) reject(new Error(r.error ?? `${source} error`));
    else resolve(r);
  };
  return new Promise((res, rej) => {
    resolve = res;
    reject = rej;
    const active = activeAppRequests.get(frame) ?? new Set();
    active.add(cancel = () => {
      clear();
      const error = new Error(`postToApp canceled (${source}); iframe reloaded`);
      error.code = POST_TO_APP_CANCELED;
      reject(error);
    });
    activeAppRequests.set(frame, active);
    timer = setTimeout(() => {
      clear();
      const error = new Error(`postToApp timeout (${source})`);
      error.code = POST_TO_APP_TIMEOUT;
      if (expectedReplyType) {
        const uncertain = uncertainAppReplies.get(frame) ?? new Set();
        uncertain.add(expectedReplyType);
        uncertainAppReplies.set(frame, uncertain);
      }
      reject(error);
    }, timeoutMs);
    window.addEventListener('message', handler.current);
    targetWindow.postMessage({ source: 'webos-host', requestId, ...request }, targetOrigin);
  }).finally(() => {
    clear();
    const active = activeAppRequests.get(frame);
    active?.delete(cancel);
    if (active?.size === 0) activeAppRequests.delete(frame);
  });
}
