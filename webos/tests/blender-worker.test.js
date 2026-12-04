// The isolated Blender Pages project streams only its two oversized release
// payloads from R2; normal files remain static Pages assets.
// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import worker from '../../packaging/blender-web-worker.js';

const SITE = 'https://blender-web-webos.pages.dev';
const request = (path, init = {}) => new Request(`${SITE}${path}`, init);

describe('isolated Blender Pages Worker', () => {
  it('streams the two allowlisted compressed assets without shared caching', async () => {
    const get = vi.fn(async (key) => ({
      body: new Blob([key]).stream(), size: key.length,
      writeHttpMetadata(headers) { headers.set('etag', '"asset"'); },
    }));
    const assetsFetch = vi.fn();
    const response = await worker.fetch(request('/assets.tar.zst'), { CRAFTWEB: { get }, ASSETS: { fetch: assetsFetch } });

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/zstd');
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.text()).toBe('blender-web/1.0.0/assets.tar.zst');
    expect(get).toHaveBeenCalledWith('blender-web/1.0.0/assets.tar.zst', undefined);
    expect(assetsFetch).not.toHaveBeenCalled();
  });

  it('supports byte ranges and leaves every other request to static assets', async () => {
    const get = vi.fn(async () => ({
      body: new Blob(['part']).stream(), size: 12, range: { offset: 4, length: 4 },
      writeHttpMetadata() {},
    }));
    const assetsFetch = vi.fn(async () => new Response('static'));
    const env = { CRAFTWEB: { get }, ASSETS: { fetch: assetsFetch } };
    const response = await worker.fetch(request('/blender.wasm.zst', { headers: { range: 'bytes=4-7' } }), env);

    expect(response.status).toBe(206);
    expect(response.headers.get('content-range')).toBe('bytes 4-7/12');
    expect(get).toHaveBeenCalledWith('blender-web/1.0.0/blender.wasm.zst', { range: expect.any(Headers) });

    const fallback = await worker.fetch(request('/other.js'), env);
    expect(await fallback.text()).toBe('static');
    expect(assetsFetch).toHaveBeenCalledOnce();
  });

  it('returns 404 when a required R2 object is missing', async () => {
    const env = { CRAFTWEB: { get: vi.fn(async () => null) }, ASSETS: { fetch: vi.fn() } };
    const response = await worker.fetch(request('/assets.tar.zst'), env);
    expect(response.status).toBe(404);
  });
});
