import { describe, it, expect } from 'vitest';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const verifier = join(process.cwd(), '..', 'packaging', 'verify-blender-web-deployment.sh');

async function verifyDeployment({ corruptStatic = false } = {}) {
  const directory = mkdtempSync(join(tmpdir(), 'blender-deployment-verify-'));
  const dist = join(directory, 'dist');
  const index = Buffer.from('<html><title>Blender test</title></html>');
  const logo = Buffer.from('<svg>logo</svg>');
  const assets = Buffer.alloc(2048, 0x41);
  const wasm = Buffer.alloc(2048, 0x42);
  mkdirSync(dist);
  writeFileSync(join(dist, 'index.html'), index);
  writeFileSync(join(dist, 'logo.svg'), logo);
  writeFileSync(join(dist, 'assets.tar.zst'), assets);
  writeFileSync(join(dist, 'blender.wasm.zst'), wasm);

  const server = createServer((request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    if (pathname === '/index.html') {
      response.writeHead(308, { location: '/' });
      response.end();
      return;
    }
    const body = pathname === '/' ? index : pathname === '/logo.svg' ? (corruptStatic ? Buffer.from('changed') : logo) : pathname === '/assets.tar.zst' ? assets : pathname === '/blender.wasm.zst' ? wasm : null;
    if (!body) {
      response.writeHead(404);
      response.end();
      return;
    }
    if (pathname.endsWith('.zst') && request.headers.range === 'bytes=0-1023') {
      response.writeHead(206, {
        'content-type': 'application/zstd',
        'content-range': `bytes 0-1023/${body.length}`,
        'content-length': '1024',
      });
      response.end(body.subarray(0, 1024));
      return;
    }
    response.writeHead(200, { 'content-type': pathname === '/' ? 'text/html' : 'image/svg+xml' });
    response.end(body);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  try {
    return await new Promise((resolve, reject) => {
      const child = spawn('bash', [verifier, `http://127.0.0.1:${address.port}`, dist]);
      let stdout = '';
      let stderr = '';
      child.stdout.setEncoding('utf8').on('data', (data) => { stdout += data; });
      child.stderr.setEncoding('utf8').on('data', (data) => { stderr += data; });
      child.on('error', reject);
      child.on('close', (status) => resolve({ status, stdout, stderr }));
    });
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    rmSync(directory, { recursive: true, force: true });
  }
}

describe('Blender Web deployment verification', () => {
  it('follows the canonical index redirect and verifies exact static and range bytes', async () => {
    const result = await verifyDeployment();
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('entry document and both byte-range runtime assets verified');
  });

  it('fails when a deployed static file differs from the pinned artifact', async () => {
    const result = await verifyDeployment({ corruptStatic: true });
    expect(result.status).not.toBe(0);
  });
});
