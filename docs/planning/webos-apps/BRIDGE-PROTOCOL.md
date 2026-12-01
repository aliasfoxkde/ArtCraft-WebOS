# WebOS File-Storage Bridge Protocol

How an embedded app (iframe) reads and writes its own slice of the WebOS
disk. Host implementation: `webos/src/os/bridge.js` + the listener in
`webos/src/shell/EmbedFrame.jsx`. Working fixture: `/bridge-demo.html`
(installable as "Bridge Demo" from the App Store).

## Model

- Every embedded app owns **`/Apps/<appId>/`** in the Files virtual disk
  (IndexedDB). There is no read or write access outside it — an app cannot
  see another app's files or `/Home`. Users can still reach those files via
  the Files app (paths are ordinary disk paths).
- All bridge paths in requests are **relative names** (`settings.json`,
  `saves/slot1.json`). The host joins them under the app root, rejects `..`
  and absolute paths outright, and verifies containment before touching
  storage.

## Trust model

A request is served only when **all** hold:

1. `event.data.source === 'webos-app'` and `type` is a known method.
2. `event.origin` equals the origin of the app's own `url` in the registry
   (so only the real app origin can bridge).
3. The event's `source` window is the iframe WebOS created for that app
   (checked by EmbedFrame — sibling frames can't impersonate each other).

Replies are posted back **targeted** at the app origin only.

## Wire format

Child → host (via `window.parent.postMessage(msg, hostOrigin)`):

```js
{
  source: 'webos-app',
  requestId: 'unique-per-request',   // echoed in the reply
  type: 'webos:file-list' | 'webos:file-open' | 'webos:file-save' | 'webos:file-delete',
  // webos:file-open / file-delete / file-save:
  path: 'saves/slot1.json',          // relative to /Apps/<appId>/
  // webos:file-save only:
  blob: new Blob([...], { type: 'text/plain' }),   // structured-cloneable
}
```

Host → child (`event.source.postMessage(reply, appOrigin)`):

```js
{
  source: 'webos-host',
  requestId: '…same as request…',
  ok: true,
  payload: {
    // file-list:  { files: [{ path, type, size, mtime }, …] }
    // file-open:  { path, blob, type, size, mtime }
    // file-save:  { path, size }
    // file-delete:{ path }
  },
}
// on failure:
{ source: 'webos-host', requestId: '…', ok: false, error: 'reason string' }
```

Unknown/malformed/trust-failing messages get **no reply at all** (silent —
do not confirm liveness to untrusted frames). Storage errors and missing
files come back as `ok: false` with an `error` string.

Limits: single-save cap is 64 MiB (`MAX_SAVE` in bridge.js). The `blob` field
must be a `Blob`; it is structured-cloneable across `postMessage`. Other
payload types are rejected. Text apps typically use
`new Blob([JSON.stringify(state)], { type: 'application/json' })`.

## Shell-to-app RPC

This request/reply protocol is separate from the Files API. The shell sends
commands such as `openDocument`, `exportDocument`, `exportPng` and `apply` to
an embedded app. Each call has a unique request ID and is targeted at the
app URL's exact origin:

```js
// Shell → app
{ source: 'webos-host', requestId: 'unique-per-call', type: 'exportDocument' }

// App → shell (success)
{ source: 'firecraft', requestId: 'unique-per-call', ok: true, bytes: ArrayBuffer }

// App → shell (failure)
{ source: 'firecraft', requestId: 'unique-per-call', ok: false, error: 'reason' }
```

The app label is app-specific (`firecraft` here). The shell accepts a reply
only from the exact iframe window and URL origin, with the expected app label
and matching request ID. Calls time out after 15 seconds by default and
remove their message listener after a reply or timeout. Lifecycle events such
as `ready` and `applied` are unsolicited app-to-shell messages and are checked
against the same frame and origin boundary. The implementation is
`postToApp` in `webos/src/os/bridge.js`; see also
[`docs/architecture/bridge.md`](../../architecture/bridge.md).

## Minimal client

```js
const WEBOS_HOST_ORIGIN = 'https://artcraft-webos.pages.dev'; // set to the trusted embedding host

function bridgeRequest(type, payload = {}) {
  const requestId = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const onMsg = (e) => {
      if (e.source !== window.parent || e.origin !== WEBOS_HOST_ORIGIN) return;
      const r = e.data;
      if (r?.source === 'webos-host' && r.requestId === requestId) {
        window.removeEventListener('message', onMsg);
        r.ok ? resolve(r.payload) : reject(new Error(r.error));
      }
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ source: 'webos-app', requestId, type, ...payload }, WEBOS_HOST_ORIGIN);
  });
}

await bridgeRequest('webos:file-save', { path: 'state.json', blob: new Blob([s]) });
const { blob } = await bridgeRequest('webos:file-open', { path: 'state.json' });
```

## Same-origin fixture

`bridge-demo.html` (shipped in `webos/public/`) is a complete client: save,
open, delete, list — install **Bridge Demo** from the App Store and open it;
files appear under `/Apps/bridge-demo/` in Files. When run standalone it
times out gracefully, which also demonstrates the host-absent path.

## Craft apps (Rust/WASM)

The craft apps embed cross-origin today (their Pages origins ≠ WebOS
origin), and the protocol is deliberately origin-agnostic: the app's Rust
side can call `window.parent.postMessage` through `wasm-bindgen` (`js_sys`),
matching `event.origin` against its own `location.origin` — no extra config
on either side. The craft repos' "no handwritten JS" rule is unaffected:
the client lives in Rust (`js_sys` postMessage), and the wire format above
is the only contract.
