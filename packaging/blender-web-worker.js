// Blender is hosted on a separate Pages origin so upstream HTML and WASM
// never execute with the WebOS shell's origin or access its browser storage.
const ASSETS = new Map([
  ['/assets.tar.zst', 'blender-web/1.0.0/assets.tar.zst'],
  ['/blender.wasm.zst', 'blender-web/1.0.0/blender.wasm.zst'],
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const key = ASSETS.get(url.pathname);
    if (!key || request.method !== 'GET') return env.ASSETS.fetch(request);

    const object = await env.CRAFTWEB.get(key, request.headers.has('range') ? { range: request.headers } : undefined);
    if (!object) return new Response('Blender runtime asset not found', { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('Content-Type', 'application/zstd');
    headers.set('Cache-Control', 'no-store');
    headers.set('Accept-Ranges', 'bytes');
    if (object.range) {
      const { offset, length } = object.range;
      headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
      headers.set('Content-Length', String(length));
      return new Response(object.body, { status: 206, headers });
    }
    headers.set('Content-Length', String(object.size));
    return new Response(object.body, { headers });
  },
};
