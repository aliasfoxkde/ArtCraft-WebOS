export function resolveSweepTarget({ baseUrl, port = 4219 } = {}) {
  if (!baseUrl) {
    return { mode: 'local', baseUrl: `http://127.0.0.1:${port}` };
  }

  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new TypeError('SWEEP_BASE_URL must be an HTTP or HTTPS origin');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)
    || parsed.pathname !== '/' || parsed.search || parsed.hash || parsed.username || parsed.password) {
    throw new TypeError('SWEEP_BASE_URL must be an HTTP or HTTPS origin');
  }

  return { mode: 'remote', baseUrl: parsed.origin };
}
