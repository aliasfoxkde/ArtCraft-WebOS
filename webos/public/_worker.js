// Pages worker for the consolidated deployment. Two jobs:
//
// 1. /proxy — fail-closed compatibility endpoint. The legacy same-origin HTML
//    proxy was removed because it executed untrusted remote scripts with the
//    WebOS origin (issue #12). Never fetch, rewrite, or return remote HTML.
// 2. /apps/<name>/*.wasm — stream oversized wasm from the R2 `craftweb`
//    bucket. Pages caps a single static asset at 25 MiB; the craft apps'
//    bundles run up to 87 MiB (see docs/planning/HOSTING-CONSOLIDATION.md).
//    wasm that fits under the cap ships as a static asset — on an R2 miss we
//    fall through to the asset store instead of 404-ing.
//    Everything else under /apps/ falls through to the static asset store.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/proxy' || url.pathname.startsWith('/proxy/')) {
      return new Response(JSON.stringify({
        error: 'The WebOS same-origin browser proxy has been disabled for security. Open this site in a normal browser tab.',
      }), {
        status: 410,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
        },
      });
    }
    if (url.pathname.startsWith('/apps/') && url.pathname.endsWith('.wasm')) {
      const key = decodeURIComponent(url.pathname.split('/').pop());
      const obj = await env.CRAFTWEB.get(key);
      if (!obj) return env.ASSETS.fetch(request);
      const headers = new Headers();
      if (obj.writeHttpMetadata) obj.writeHttpMetadata(headers);
      headers.set('Content-Type', headers.get('Content-Type') || 'application/wasm');
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      headers.set('Etag', obj.httpEtag);
      return new Response(obj.body, { headers });
    }
    return env.ASSETS.fetch(request);
  },
};
