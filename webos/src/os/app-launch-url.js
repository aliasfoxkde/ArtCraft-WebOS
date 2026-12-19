/**
 * Resolve an external app's document URL for one iframe mount.
 * Rolling upstream sites opt out of a cached entry document while their
 * content-hashed JS/WASM assets remain cacheable by the browser/CDN.
 */
export function buildAppLaunchUrl(app, launchId = globalThis.crypto?.randomUUID?.() ?? String(Date.now())) {
  if (!app?.url || app.updatePolicy !== 'upstream-launch') return app?.url;

  try {
    const url = new URL(app.url, globalThis.location?.href);
    url.searchParams.set('_webos_launch', launchId);
    return url.href;
  } catch {
    return app.url;
  }
}
