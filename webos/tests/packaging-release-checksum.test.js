import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const verifier = join(process.cwd(), '..', 'packaging', 'verify-release-checksum.sh');
const digest = (value) => createHash('sha256').update(value).digest('hex');

function verify(checksum, target) {
  const dir = mkdtempSync(join(tmpdir(), 'webos-checksum-'));
  try {
    const checksumFile = join(dir, 'RELEASE_SHA256.txt');
    const targetFile = join(dir, 'firecraft-web-0.4.8.zip');
    writeFileSync(checksumFile, checksum);
    writeFileSync(targetFile, target);
    return spawnSync('bash', ['-c', 'source "$1" && verify_release_checksum "$2" "$3"', 'bash', verifier, checksumFile, targetFile], {
      encoding: 'utf8',
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('upstream web release checksum verification', () => {
  it('accepts the checksum row whose filename exactly matches the downloaded archive', () => {
    const archive = Buffer.from('verified web archive');
    const output = verify(`${digest('other')}  unrelated.zip\n${digest(archive)}  firecraft-web-0.4.8.zip\n`, archive);
    expect(output.status).toBe(0);
  });

  it('rejects a checksum filename that only contains the downloaded archive name', () => {
    const archive = Buffer.from('downloaded archive');
    const decoy = Buffer.from('different archive');
    const output = verify(`${digest(decoy)}  shadow-firecraft-web-0.4.8.zip\n`, archive);
    expect(output.status).not.toBe(0);
  });

  it('rejects a matching filename after the archive bytes have changed', () => {
    const output = verify(`${digest('expected archive')}  firecraft-web-0.4.8.zip\n`, 'modified archive');
    expect(output.status).not.toBe(0);
  });
});
