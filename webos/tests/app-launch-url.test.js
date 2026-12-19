import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildAppLaunchUrl } from '../src/os/app-launch-url.js';

describe('buildAppLaunchUrl', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('refreshes only the document URL for an upstream-hosted app', () => {
    expect(buildAppLaunchUrl({
      url: 'https://example.test/app?mode=webgl#canvas',
      updatePolicy: 'upstream-launch',
    }, 'launch-123')).toBe('https://example.test/app?mode=webgl&_webos_launch=launch-123#canvas');
  });

  it('preserves the configured URL for apps without an upstream launch policy', () => {
    const app = { url: 'https://example.test/app?mode=webgl' };
    expect(buildAppLaunchUrl(app, 'launch-123')).toBe(app.url);
  });

  it('returns apps without a URL unchanged', () => {
    expect(buildAppLaunchUrl({}, 'launch-123')).toBeUndefined();
  });

  it('generates a unique launch id with the platform UUID API', () => {
    vi.stubGlobal('crypto', { randomUUID: () => 'uuid-launch' });
    expect(buildAppLaunchUrl({ url: 'https://example.test/', updatePolicy: 'upstream-launch' }))
      .toBe('https://example.test/?_webos_launch=uuid-launch');
  });

  it('falls back to the clock when a UUID API is unavailable', () => {
    vi.stubGlobal('crypto', {});
    vi.spyOn(Date, 'now').mockReturnValue(123456);
    expect(buildAppLaunchUrl({ url: 'https://example.test/', updatePolicy: 'upstream-launch' }))
      .toBe('https://example.test/?_webos_launch=123456');
  });

  it('keeps the trusted registry URL if the launch URL cannot be parsed', () => {
    const app = { url: 'https://[invalid-host/', updatePolicy: 'upstream-launch' };
    expect(buildAppLaunchUrl(app, 'launch-123')).toBe(app.url);
  });
});
