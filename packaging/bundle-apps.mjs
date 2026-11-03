// Node twin of packaging/bundle-apps.sh — wired into `npm run build` so the
// consolidated deploy always carries the fetched craft bundles. Copies each
// APPS_LIST entry from apps/<name> into webos/dist/apps/<name>, strips nested
// worker/routing files, and removes wasm over the Pages 25 MiB per-asset cap
// (those live in the R2 `craftweb` bucket; _worker.js streams them).
// See docs/planning/HOSTING-CONSOLIDATION.md.
import { cpSync, existsSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const apps = join(root, 'apps');
const dist = join(root, 'webos', 'dist', 'apps');
const CAP = 25 * 1024 * 1024;

const src = await import('node:fs').then((fs) => fs.readFileSync(join(root, 'packaging', 'fetch-apps.sh'), 'utf8'));
const block = src.slice(src.indexOf('APPS_LIST=('), src.indexOf(')', src.indexOf('APPS_LIST=(')));
const names = [...block.matchAll(/"([a-z]+) [0-9][0-9.]*[a-z0-9 -]*"/g)].map((m) => m[1]).sort();
if (!names.length) throw new Error('no apps parsed from fetch-apps.sh APPS_LIST');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

let files = 0;
for (const name of names) {
  const from = join(apps, name);
  if (!existsSync(from)) throw new Error(`${from} missing — run fetch-apps.sh first`);
  cpSync(from, join(dist, name), { recursive: true });
  for (const stripped of ['_worker.js', '_routes.json', 'wrangler.toml']) {
    rmSync(join(dist, name, stripped), { force: true });
  }
  console.log(`copied ${name}`);
}

const oversized = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p);
    else if (entry.endsWith('.wasm') && statSync(p).size > CAP) oversized.push(p);
  }
};
walk(dist);
for (const p of oversized) {
  console.log(`oversized wasm (R2-routed): ${p} (${(statSync(p).size / 1048576).toFixed(1)} MB) — removed from dist`);
  rmSync(p);
}
console.log(`dist/apps ready`);
