import { describe, expect, it } from 'vitest';
import { STORE_APPS } from '../src/os/registry.js';

describe('Tarahi store listing', () => {
  const app = STORE_APPS.find((candidate) => candidate.id === 'tarahi');

  it('uses the upstream-hosted browser build and refreshes it on new launches', () => {
    expect(app).toMatchObject({
      url: 'https://baradhili.github.io/Tarahi/',
      releasesUrl: 'https://github.com/baradhili/Tarahi/releases',
      embed: true,
      bridge: false,
      updatePolicy: 'upstream-launch',
      versionLabel: 'Refresh on launch',
      rating: null,
    });
  });

  it('discloses the browser build limitations in the app listing', () => {
    expect(app.description).toMatch(/do not persist across reloads/i);
    expect(app.description).toMatch(/downloading a file/i);
    expect(app.permissionsPolicy).toBe('fullscreen');
  });
});
