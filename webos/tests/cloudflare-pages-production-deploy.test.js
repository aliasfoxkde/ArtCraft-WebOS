import { describe, it, expect } from 'vitest';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const publishScript = join(process.cwd(), '..', 'packaging', 'publish-blender-web.sh');

function runPublish(projectResponse) {
  const directory = mkdtempSync(join(tmpdir(), 'pages-production-branch-'));
  const bin = join(directory, 'bin');
  const app = join(directory, 'blender-web');
  const dist = join(app, 'dist');
  const fetchScript = join(directory, 'fetch-blender-web.sh');
  const argsFile = join(directory, 'npx-args');
  mkdirSync(bin);
  mkdirSync(dist, { recursive: true });
  writeFileSync(join(bin, 'curl'), '#!/usr/bin/env bash\nprintf %s "$FAKE_PROJECT_RESPONSE"\n', { mode: 0o755 });
  writeFileSync(join(bin, 'npx'), '#!/usr/bin/env bash\nprintf "%s\\0" "$@" >> "$CAPTURE_NPX_ARGS"; printf "\\0" >> "$CAPTURE_NPX_ARGS"\n', { mode: 0o755 });
  writeFileSync(fetchScript, '#!/usr/bin/env bash\nexit 0\n', { mode: 0o755 });
  writeFileSync(join(app, 'LICENSE'), 'fixture license');
  writeFileSync(join(app, 'SOURCE.txt'), 'fixture source');
  writeFileSync(join(dist, 'index.html'), '<main>Blender fixture</main>');
  writeFileSync(join(dist, 'assets.tar.zst'), 'assets');
  writeFileSync(join(dist, 'blender.wasm.zst'), 'wasm');

  try {
    const result = spawnSync('bash', [publishScript], {
      encoding: 'utf8',
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        BLENDER_WEB_APP_DIR: app,
        BLENDER_WEB_FETCH_SCRIPT: fetchScript,
        CAPTURE_NPX_ARGS: argsFile,
        FAKE_PROJECT_RESPONSE: JSON.stringify(projectResponse),
        CLOUDFLARE_API_TOKEN: 'test-token',
        CLOUDFLARE_ACCOUNT_ID: 'test-account',
      },
    });
    const calls = existsSync(argsFile)
      ? readFileSync(argsFile).toString().split('\0\0').filter(Boolean).map((call) => call.split('\0').filter(Boolean))
      : [];
    return { result, calls };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

describe('Blender Web production deployment', () => {
  it('passes the configured Pages production branch to Wrangler', () => {
    const { result, calls } = runPublish({
      success: true,
      result: { name: 'blender-wasm', production_branch: 'master' },
    });

    expect(result.status, result.stderr).toBe(0);
    const deployArgs = calls.at(-1);
    expect(deployArgs).toContain('--project-name');
    expect(deployArgs[deployArgs.indexOf('--project-name') + 1]).toBe('blender-wasm');
    expect(deployArgs).toContain('--branch');
    expect(deployArgs[deployArgs.indexOf('--branch') + 1]).toBe('master');
    expect(calls).toHaveLength(3);
  });

  it.each([null, '', 'master; echo unsafe'])('does not upload R2 objects for a missing or invalid production branch: %s', (branch) => {
    const { result, calls } = runPublish({
      success: true,
      result: { name: 'blender-wasm', production_branch: branch },
    });

    expect(result.status).not.toBe(0);
    expect(calls).toHaveLength(0);
  });

  it('does not upload R2 objects for a response about another Pages project', () => {
    const { result, calls } = runPublish({
      success: true,
      result: { name: 'artcraft-webos', production_branch: 'main' },
    });

    expect(result.status).not.toBe(0);
    expect(calls).toHaveLength(0);
  });
});
