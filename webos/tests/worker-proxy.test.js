// The /proxy Pages Function (public/_worker.js) fails closed. The legacy
// same-origin HTML proxy executed untrusted remote scripts with the WebOS
// origin (issue #12), so the endpoint now serves a fixed 410 for every
// request and never fetches remote content — no matter the path, method,
// or caller.
// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import worker from '../public/_worker.js';

const SITE = 'https://artcraft-webos.pages.dev';
// Minimal Pages env: the worker's non-proxy paths fall through to the asset
// store. The stub records what the store saw instead of serving anything.
const calls = [];
const env = {
  ASSETS: { fetch: (req) => { calls.push(req.url); return new Response('stub'); } },
  CRAFTWEB: { get: async () => null },
};
const call = (path, init = {}) => worker.fetch(new Request(`${SITE}${path}`, init), env);

describe('fail-closed endpoint', () => {
  it('answers 410 on every proxied path, with a JSON error and no fetch', async () => {
    for (const path of [
      '/proxy?url=https%3A%2F%2Fa.b%2F',
      '/proxy/form?url=https%3A%2F%2Fa.b%2F&q=cats',
      '/proxy',
    ]) {
      const resp = await call(path);
      expect(resp.status).toBe(410);
      const body = await resp.json();
      expect(body.error).toMatch(/disabled for security/);
    }
  });

  it('never touches the network', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    try {
      await call('/proxy?url=https%3A%2F%2Finternal.example%2Fsecret');
      await call('/proxy/form?url=https%3A%2F%2Fa.b%2F', { method: 'POST', body: 'x=1' });
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('response hygiene: no-store, nosniff, json', async () => {
    const resp = await call('/proxy?url=https%3A%2F%2Fa.b%2F');
    expect(resp.headers.get('cache-control')).toBe('no-store');
    expect(resp.headers.get('x-content-type-options')).toBe('nosniff');
    expect(resp.headers.get('content-type')).toContain('application/json');
  });

  it('non-wasm asset paths fall through to the asset store', async () => {
    await call('/apps/filmcraft/index.html');
    expect(calls).toEqual([`${SITE}/apps/filmcraft/index.html`]);
  });

  it('wasm under /apps/ streams from R2 with immutable caching', async () => {
    const obj = {
      body: new ReadableStream({ start: (c) => { c.enqueue(new Uint8Array([0, 0x61, 0x73, 0x6d])); c.close(); } }),
      writeHttpMetadata: (h) => h.set('Content-Type', 'application/wasm'),
      httpEtag: '"abc123"',
    };
    env.CRAFTWEB = { get: async () => obj };
    const resp = await call('/apps/filmcraft/filmcraft_web_bg.wasm?v=839d474d4dd2dedc');
    expect(resp.status).toBe(200);
    expect(resp.headers.get('content-type')).toBe('application/wasm');
    expect(resp.headers.get('cache-control')).toContain('immutable');
    expect(resp.headers.get('etag')).toBe('"abc123"');
    env.CRAFTWEB = { get: async () => null };
  });

  it('a wasm R2 miss falls through to the asset store, not a bare 404', async () => {
    const resp = await call('/apps/figcraft/missing_bg.wasm');
    expect(calls[calls.length - 1]).toContain('/apps/figcraft/missing_bg.wasm');
    expect(resp.status).toBe(200); // stub asset store answer
  });

  it('does not reflect the target URL or honor caller-supplied headers', async () => {
    const resp = await call('/proxy?url=https%3A%2F%2Fevil.example%2Fx',
      { headers: { origin: 'https://evil.example' } });
    const text = await resp.text();
    expect(text).not.toContain('evil.example');
    expect(resp.headers.get('access-control-allow-origin')).toBeNull();
  });
});
