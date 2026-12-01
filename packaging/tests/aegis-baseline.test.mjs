import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import test from 'node:test';

const normalizer = fileURLToPath(new URL('../aegis-baseline.mjs', import.meta.url));

function normalize(scan) {
  const directory = mkdtempSync(join(tmpdir(), 'aegis-baseline-test-'));
  const input = join(directory, 'scan.json');
  const output = join(directory, 'normalized.json');
  try {
    writeFileSync(input, JSON.stringify(scan));
    execFileSync(process.execPath, [normalizer, input, output]);
    return readFileSync(output, 'utf8');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test('normalizes inspection ledger units independent of scanner traversal order', () => {
  const unit = (unit_id) => ({ unit_id, status: 'analyzed', required: true });
  const scan = (units) => ({
    findings: [],
    stats: { inspection_ledger: { schema_version: 1, units } },
  });

  assert.equal(
    normalize(scan([unit('src/b.js'), unit('src/a.js')])),
    normalize(scan([unit('src/a.js'), unit('src/b.js')])),
  );
});
