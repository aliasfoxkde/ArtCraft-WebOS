import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

describe('release-time registry import', () => {
  it('loads from plain Node without Vite-provided import.meta.env', () => {
    const result = spawnSync(process.execPath, [
      '--input-type=module',
      '--eval',
      "import('./src/os/registry.js')",
    ], { cwd: process.cwd(), encoding: 'utf8' });
    expect(result.status, result.stderr).toBe(0);
  });
});
