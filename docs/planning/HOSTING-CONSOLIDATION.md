# Consolidated hosting + cleanup inventory (2026-11-03)

## Decision: one Pages project for all craft apps

Cloudflare account hit the 100-Projects limit (`code: 8000027`), so new
per-app projects (`filmcraft-web`, `figcraft-web`, `texturecraft-web`,
`materialcraft-web`) cannot be created. Instead all craft apps are served
from the **artcraft-webos** project under `/apps/<name>/`:

- Bundles are already sub-path-safe: `packaging/web/package.sh` fails on
  root-absolute URLs; every index.html uses `./` relative paths.
- Wasm over 25 MiB (Pages per-asset cap) streams from the R2 `craftweb`
  bucket via `_worker.js` (existing `packaging/r2-publish.sh` pattern),
  merged with the `/proxy` 410 fail-closed handler.
- Registry rows for the four new apps use relative sub-path URLs
  (`apps/figcraft/` etc.); `appOrigin()` in `webos/src/os/bridge.js`
  resolves them against `location.href`, so the bridge origin pin
  (`event.origin !== origin`) keeps working same-origin.
- Existing `<name>-web.pages.dev` projects stay live until explicitly
  retired; new apps never need new projects.

### Wasm sizes (R2-routed where > 25 MiB)
| app | wasm MB |
|---|---|
| vectorcraft 0.21.0 | 87.4 → R2 |
| filmcraft 0.17.0 | 48.0 → R2 |
| figcraft 0.15.0 | 25.03 → R2 (just over cap) |
| gridcraft | 20.4 (ok static) |
| texturecraft 0.3.0 | 19.1 (ok) |
| soundcraft | 16.7 (ok) |
| firecraft | 13.0 (ok) |
| materialcraft 0.1.0 | 11.6 (ok) |
| photocraft | boot wasm 0.1 (ok) |

Deploy totals: ~199 MB static (3,744 files) + 3 big wasm blobs in R2 —
inside the Pages 20k-file deploy limit.

## GitHub forks deleted (all verified 0 commits ahead of canonical)

Checked with `storytold/<r>/compare/main...aliasfoxkde:main` → `ahead_by=0`
for every one. Canonical homes are `storytold/<app>` (releases live there;
`packaging/fetch-apps.sh` only reads `storytold/*` and
`aliasfoxkde/firecraft`, which is NOT a fork — canonical, kept).

Deleted aliasfoxkde forks (craft apps, 0-ahead, work continued on
storytold upstream):
cadcraft, deckcraft, designcraft, gridcraft, lightcraft, pdfcraft,
photocraft, vectorcraft, wordcraft, effectcraft, soundcraft.

Local checkouts that pointed at the deleted forks (now re-pointed at
storytold or kept as archive): `/nas/Temp/repos/{deckcraft,effectcraft,soundcraft}`
were clean (0 modified) at `storytold`-equivalent commits; their `origin`
URLs were updated to `storytold/<app>.git`.

NOT deleted (external-project forks, unrelated to ArtCraft): lapce-ide,
zed, BrowserInBrowser (parent HeyPuter/firefox-wasm — FireCraft embed
source), horizon, and the ~80 LLM/misc forks (llama.cpp, bolt.diy, …).
firecraft-swap-mark.sh depends on upstream aliasfoxkde/firecraft assets.

## Pages projects: candidates NOT deleted (user review pending)

Kept everything; this repo only *owns* the craft set:
artcraft-webos, cadcraft-web, deckcraft-web, designcraft-web,
effectcraft-web, firecraft-web, gridcraft-web, lightcraft-web,
pdfcraft-web, photocraft-web, solidcraft-web (tangency-labs upstream),
soundcraft-web, vectorcraft-web, wordcraft-web.

The other ~86 projects (cyopsys/taskwizer/amortyx/bolt-* etc.) belong to
other systems — out of this repo's scope; do not delete from here.
After the consolidated deploy is verified, retiring the 11 redundant
craft per-app projects frees the slots (registry URLs switch to
`artcraft-webos.pages.dev/apps/<name>/`).
