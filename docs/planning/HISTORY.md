# History — ArtCraft WebOS

Chronological record of what shipped, when, where it runs, and where the
evidence lives. Companion documents: [HANDOFF.md](HANDOFF.md) (plan for the
next agent), [SESSIONS.md](SESSIONS.md) (per-session work log),
[PROGRESS.md](PROGRESS.md) (live status board). Deep feature narratives:
[webos-apps/ARCHITECTURE.md](webos-apps/ARCHITECTURE.md) (versioned sections).
Quality-program record: [QUALITY-PROGRAM.md](QUALITY-PROGRAM.md).

## 2026-12-01 — repository remediation closeout

- Merged PRs #32, #35, #36, #38, #44–#47 and #51–#57 in independent steps, verifying main after merges. Changes paired CodeQL init/analyze and Dependabot grouping; upgraded Aegis to v0.6.6; resolved dependency alerts and compatible React/ReactDOM and Vite/plugin upgrades; recovered Page Agent work; fixed CodeQL issues; and corrected large backup payload validation.
- PR #58 merged the final docs audit at main `22d98a89dfa248e85543f5bdf53f99f67652f42b`; exact-head CI/E2E run `46639946614` and CodeQL run `46639946759` passed. Published Wiki Home and Sidebar in Wiki commit `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c`. In the post-#58 snapshot captured before `docs/remediation-final` was pushed, no PRs were open and six unique-work branches remained. PR #59 was opened afterward for final receipt/index correction. Issues #13/#16/#18/#19/#21/#37 remain open for follow-up. Production still serves an older build; no deployment was made.
- PR #59 merged at current main `8a85bddd8c64b341538e85045416efdeec50ff4a`; exact-head CI/E2E `46642619956` and CodeQL `46642619921` passed, followed by post-merge main CI/E2E `46643254281` and CodeQL `46643254301`. In the post-#59 snapshot before `docs/final-main-receipts` was pushed, no PRs were open; PR #60 was opened afterward. This was a docs-only merge; the application code SHA remains `a24c2bd45de5eb824f710da359b0c2515f339d50`.
- PR #60 merged at main `d07a50ac00f1b66d7c58ab49bad165aac8b4011f`; exact-head CI/E2E `46644753126` and CodeQL `46644753180` passed, followed by post-merge main CI/E2E `46645437331` and CodeQL `46645437336`. This was docs-only; the application code SHA remains `a24c2bd45de5eb824f710da359b0c2515f339d50`.
- Closed issue #17 after a headed Chrome persistent profile proved export and restore of 4 MiB binary data, SQLite bytes, directories and allowlisted settings; tamper rejection before mutation; unknown-key retention; and rollback after injected quota and interrupted-write failures.
- Authenticated GitHub alert queries returned 0 open CodeQL, Dependabot and secret-scanning alerts. Main `npm audit` returned 0 vulnerabilities. Aegis v0.6.6 semantic comparison remained 1,399/1,399 with zero fingerprint movement.
- Final application main SHA: `a24c2bd45de5eb824f710da359b0c2515f339d50`. Main CI/E2E `46635685658` and CodeQL `46635685743` passed; PR #57 CI/E2E `46634984735` and CodeQL `46634984665` passed.
- The FireCraft/runtime branch was reviewed and preserved. It needs CI app-bundle provisioning, an updated dependency lockfile and documentation corrections. Production still serves a pre-remediation v3.25.0 bundle and was not redeployed. Full evidence is in [GITHUB-STATE-AUDIT-2026-12-01.md](../research/GITHUB-STATE-AUDIT-2026-12-01.md).

## Release history

GitHub releases: https://github.com/aliasfoxkde/ArtCraft-WebOS/releases
Commits and tags are the primary record; the notes below are one-line
summaries (full notes live on each release page). WebOS now uses the `v0.x`
pre-1.0 version line; earlier `v3.x` identifiers remain historical.

| Version | Release status/date | Highlights |
|---|---|---|
| v0.1.0 | Failed before deployment — 2026-12-28 | The tag workflow passed CI/E2E and CodeQL, but release-time PWA validation failed before any production deployment because the registry accessed Vite-only environment data in plain Node. The tag remains immutable; see v0.1.1. |
| v0.1.1 | Failed before WebOS production deployment — 2026-12-28 | PWA validation passed, but the integrated Blender deploy targeted its `main` preview branch while the project's production branch is `master`; verification stopped before deploying the WebOS shell. The preview is available at `main.blender-wasm.pages.dev`; the configured production URL and shell remained unchanged. Tag is immutable; see v0.1.2. |
| v0.1.2 | Failed before WebOS shell deployment — 2026-12-28 | Cloudflare deployed Blender Web to production branch `master`; static assets and both R2 range endpoints were later verified against the pinned artifact. The release checker did not follow the production alias's 308 redirect from `/index.html` to `/`, so the shell deployment stopped. Tag is immutable; see v0.1.3. |
| v0.1.3 | Deployed; draft release — 2026-12-28 | Release run `52222049864` deployed Blender Web and WebOS, verified Blender static/R2-range bytes and WebOS service-worker/JS/CSS bytes, and passed production Editor and backup/restore smokes. SPDX SBOM and SHA256SUMS are attached to the draft release. Issue #37 workflow, recovery, accessibility and pilot acceptance remain open before broad availability. |
| v0.1.4 | Deployed; draft release — 2026-12-28 | PR #125 fixed backup export for Screen Capture's safe relative Files records. Release run `52241381597` deployed and byte-verified WebOS v0.1.4; issue #37 workflow, recovery, accessibility and pilot acceptance remain open. |
| v0.1.5 | Deployed; draft release — 2026-12-28 | PR #128 merged at `74f0542`; tagged release workflow `52249822402` attempt 2 passed deployment, served-byte checks and production Editor/backup recovery smokes. Draft awaits issue #37 acceptance and pilot. |

## 2026-12-05 — App experience candidate and hosting audit

Changes and validation limits are recorded in the
[session log](SESSIONS.md#2026-12-05--app-experience-and-release-hosting-audit)
and [active task](../tasks/active/WEBOS-APP-EXPERIENCE.md). This work is not
merged, released, or deployed. Cloudflare inventory is at 99 Pages projects;
release archives are not browser-loadable, and a single Worker/R2 host with
per-app origins is the candidate consolidation path.
| v3.26.0 | 2026-12-02 | Candidate: #63–#77 deliver typed embedded-app protocol ownership, Page Agent lifecycle control, a maintained 35-phase browser sweep, keyboard Files and offline/reconnect acceptance, backup restore failure/rollback feedback, dependency remediation, and an exact-artifact tag-release/deployment gate. Not released or deployed until the tagged workflow passes. |
| v3.5.0 | 2026-10-10 | (tag; pre-release-train work — FX wallpapers, store wave 3) |
| v3.6.0 | 2026-10-10 | Liquid Glass design language (frost, specular rim, refraction) |
| v3.7.0 | 2026-10-11 | Chromium-style Browser (tabs reducer, URL intelligence) |
| v3.7.1 | 2026-10-11 | Editor, Photos, Task Manager fixes |
| v3.8.0 | 2026-10-11 | App Store fourth wave; store/settings singleton shell apps |
| v3.9.0 | 2026-10-11 | Start menu & taskbar alignment options |
| v3.10.0 | 2026-10-11 | Crash containment (ErrorBoundary) + gentle saver motion |
| v3.11.0 | 2026-10-11 | WebGL2 water wallpaper ported from webbg-demo + FX controls |
| v3.12.0 | 2026-10-11 | SoundCraft + EffectCraft join the desktop |
| v3.13.0 | 2026-10-11 | Theme builder + wallpaper compositor/studio |
| v3.14.0 | 2026-10-12 | WCAG AAA token enumeration + real contrast fixes; 1017-spec suite; coverage floors 96.5/88.5/95.8/99.8 (99.92% lines); docs-coverage gate (Module index ⇄ src/); strict lint; CI hardening; GitForge clean-container validation; full-tree Aegis triage |
| v3.15.0 | 2026-10-13 | FireCraft joins the desktop as the twelfth craft app (default app, own Pages project, original code-drawn mark); Welcome copy → 12 |
| v3.16.0 | 2026-10-18 | FireCraft v0.2.1 integrated; 4 Settings edge-case specs; H3.3 photocraft corrected |
| v3.17.0 | 2026-10-19 | FireCraft H2 complete (bridge/autosave/open-with/exportPng→Photos/E2E probe); H4 quality forward path complete (deps refreshed, Aegis clean, docs synced); H5.3 container revalidation clean; 1037 specs, coverage floors maintained |
| v3.18.0 | 2026-10-19 | fix(bridge): close event-listener-leak in bridgeRequest/postToApp; chore(.gitforce): add docs-coverage gate; chore(aegis): regenerate baseline (1810 findings, 111 files); H3.2 firecraft fetch-apps entry complete; 1052 specs, 99.78% lines |
| v3.19.0 | 2026-10-20 | fix(ci): coverage made reproducible (fake-timer clock specs) and the ratchet repaired — CI had been red on every push since v3.18.0 was cut; dead `makeFirecraftExportHandlers` export removed; export-to-Files, Files "Open in FireCraft" and SaveDialog backdrop covered; e2e sweep repaired (module-URL import, DevTools port, container sandbox, browser detection) and promoted to a hard CI gate; shared husky pre-commit hook committed; 1058 specs, 99.92% lines |
| v3.25.0 | 2026-11-02 | Security + app wave: same-origin browser proxy removed (fail-closed 410 worker, proxy mode stripped from the shell, fail-closed contract tests, docs rewritten — closes #12); Snippet capture tool and CastCraft scene compositor added; store fifth catalog wave + curated banner strip; **SolidCraft registered as the thirteenth craft app** (tangency-labs/solidcraft v0.30.1, registry row + pipeline + PWA wiring + version-sync test); automated release workflow on tag push (#25); aegis baselines regenerated for each wave |
| v3.24.0 | 2026-11-01 | E2E sweep hardening: `assertPoll` helper rolled across every DOM/async one-shot assertion (P14.1/P14.2 regression class — a slow mount or fetch can no longer fail a phase one-shot); tiling phase gained a half-width poll and lost a dangling variable reference; `npm run sweep` added so contributors don't learn the incantation from the file header; verified 31/31 phases, 0 page errors locally; docs/task updates (OSS readiness plan landed) |
| v3.23.1 | 2026-11-01 | Docs/community release (no runtime change): README hero + screenshot + public-clone instructions, community files (CONTRIBUTING, CODE_OF_CONDUCT, SUPPORT, issue/PR templates), layered docs tree with docs/README index, CodeQL safeguard satisfied; PR #14 |
| v3.22.0 | 2026-10-24 | Quality-infrastructure hardening: **reproducible Aegis baseline** (`packaging/aegis-baseline.sh` + normalizer `aegis-baseline.mjs` — findings sorted by file/line/column/pattern, volatile timing/nonce fields dropped, drift check refuses a baseline whose finding set changed beyond line shifts; regenerations are now minimal reviewable diffs instead of whole-file churn); **Dependabot** added (weekly npm + github-actions, patch/minor grouped, 5-PR cap; out-of-range majors stay deferred per SESSIONS.md 2026-10-21); e2e sweep gains **shell-state assertions** over CDP (window registry in the OS reducer: two launches → two windows in state and DOM, recents, single-instance dedupe) and the legacy CDP driver was deprecated; dev/preview servers pinned to 127.0.0.1 (Vite `localhost` resolved to `[::1]` on this host, leaving the e2e/CDP address unreachable); os/db.js **error-path coverage** (failed open, transaction error/abort, connection memoization); 1349 specs / 89 files, coverage 98.64/94.33/98.32/99.92; deployed and production-verified (`webos-v3.22.0`) |
| v3.21.0 | 2026-10-22 | **Every craft app upgraded to its current upstream web release** (cadcraft 0.3.0→0.10.0, designcraft 0.4.0→0.11.0, gridcraft 0.3.0→0.10.0, lightcraft 0.4.0→0.11.0, pdfcraft 0.4.0→0.11.0, photocraft 0.5.0→0.12.0, vectorcraft 0.7.0→0.14.0, wordcraft 0.3.0→0.9.0, deckcraft 0.4.0→0.9.0, soundcraft 0.5.0→0.11.0, effectcraft 0.8.0→0.14.0; firecraft was already current at 0.2.2) — DeckCraft/SoundCraft/EffectCraft now publish upstream release zips and ride the standard pipeline (their source checkouts moved to `/nas/Temp/repos/<name>` so `fetch_one`'s `rm -rf apps/<name>` cannot destroy them); seven wasm bundles of 29–74 MiB exceed the 25 MiB Pages asset cap and moved to the R2 `craftweb` route through the new `packaging/r2-publish.sh`; PWA wiring injected for deck/sound (effectcraft ships its own glue); registry rows, SW cache stamps and `tests/registry-versions.test.js` re-pinned; two load-dependent test flakes fixed (RTL async timeout budget, registry-derived version assertion); e2e sweep 27/27; deployed and production-verified (`webos-v3.21.0`) |
| v3.20.0 | 2026-10-21 | FireCraft v0.2.2 adopted from the upstream release zip (standard fetch pipeline, registry + SW cache stamp moved 0.2.1→0.2.2); registry version audit pinned by a new test (12/12 rows match deployment); coverage sprint to 1344 specs / 88 files (98.59% stmts, 94.20% branches, 98.16% funcs, 99.92% lines); **the Aegis CI gate repaired** — it had never scanned anything (nonexistent setup-python SHA, wrong tool, nonexistent `--format github`, a baseline from a mismatched scanner build); scanner pinned to aliasfoxkde/aegis v0.6.4 with checksum verification and the baseline regenerated with it; shellcheck made green on the remaining packaging scripts and added to GitHub Actions; CI green (run 39629797419), e2e sweep 27/27, deployed and production-verified (`webos-v3.20.0`) |

## Deployment map

Static Pages deployments only — no compute on the rendering path.

| Target | Deploys from | What |
|---|---|---|
| https://artcraft-webos.pages.dev | `webos/dist` via `npx wrangler pages deploy dist --project-name artcraft-webos --branch main` (run from `webos/`) | The OS shell |
| https://firecraft-web.pages.dev | `apps/firecraft` (fetched from the `aliasfoxkde/firecraft` release zip via `packaging/fetch-apps.sh`) → `wrangler pages deploy apps/firecraft --project-name firecraft-web` | FireCraft (twelfth craft app; upstream publishes a web zip since v0.2.2) |
| cadcraft-web, designcraft-web, gridcraft-web, lightcraft-web, pdfcraft-web, photocraft-web, vectorcraft-web-9y7, wordcraft-web, deckcraft-web, soundcraft-web, effectcraft-web (.pages.dev) | upstream release zips via `packaging/fetch-apps.sh` — all twelve craft apps, fetched into `apps/<name>/` and deployed from there; URLs as registered in `webos/src/os/registry.js` | The craft apps |
| R2 bucket `craftweb` + `_worker.js` | `packaging/r2-publish.sh <app>` — moves the wasm into `r2-blobs/`, writes `_worker.js` + `wrangler.toml` (binding `CRAFTWEB`), uploads with `wrangler r2 object put … --remote`; the deploy then runs from the app directory | wasm blobs over the 25 MiB Pages asset cap (deckcraft, designcraft, effectcraft, lightcraft, pdfcraft, vectorcraft, wordcraft) |

## Verification history (what was proven, and how)

- **2026-10-12 (v3.14.0)**: full `npm run ci` green; GitHub Actions green on
  the release commit (`be1137c`); the exact `.gitforce.yml` job ran clean in
  a fresh `node:24-trixie-slim` container (five steps, 67 files / 1015
  specs, identical coverage); 24-phase headless-Chromium sweep of the built
  bundle — PASS, 0 page errors; production served asset hash matched local
  dist and `sw.js` cache name `webos-v3.14.0`.
- **2026-10-13 (v3.15.0)**: `npm run ci` green (68 files / 1017 specs);
  Actions green on `50ed137`; FireCraft embed probe green against the local
  build **and** against production (desktop icon click → live iframe →
  bridge `{source:'firecraft',type:'ready'}` → full window UI: menus,
  Pages/Layers/States/Library/History, status bar `ready`); production
  verified (bundle hash match, `webos-v3.15.0`, FireCraft row + icon live).
- **2026-10-19 (v3.17.0)**: `npm run ci` green (72 files / 1037 specs);
  full FireCraft H2/H4 work shipped; container revalidation clean in
  `node:24-trixie-slim`; Actions green on `376b509`; production verified
  (bundle hash `index-DT3Qpkrn.js`, `webos-v3.17.0` cache, FireCraft
  autosave/open-with/exportPng→Photos all wired).
- **2026-10-21 (v3.20.0)**: GitHub Actions green on the release commit
  (`0b2dbbc`, run 39629797419) — lint, Aegis scan, shellcheck, docs-coverage
  gate, WCAG contrast audit, coverage ratchet (88 files / 1344 specs,
  98.59/94.18/98.16/99.92), build, 27-phase e2e sweep, artifact upload;
  local coverage run green (1344/1344, exit 0); 27-phase headless-Chromium
  sweep of the built bundle — PASS, 0 page errors; Aegis gate proven live
  (negative control: injected AWS key → 4 findings, exit 1); production
  verified (served `assets/index-5l-KssXj.js` equals local dist,
  `sw.js` cache `webos-v3.20.0`).
- E2E tooling (committed, survives scratch GC): `packaging/e2e/webos-sweep.mjs`
  (full-system sweep) and `packaging/e2e/firecraft-embed-probe.mjs`
  (FireCraft bridge probe; `FC_BASE_URL=` for production runs).

## 2026-12-03 — Cloudflare credential procedure

Recorded safe token discovery and validation steps after confirming the local
`CLOUDFLARE_BUILD_TOKEN` is active while the other two local candidates return
HTTP 401. The separate GitHub Actions secret and Pages/R2 write scopes remain
unverified. See [the reusable procedure](../development/cloudflare-deployment-auth.md)
and [session evidence](SESSIONS.md#2026-12-03--cloudflare-credential-audit).

## 2026-12-05 — WebOS app experience and upstream release hosting

- Implemented local camera/voice capture, desktop groups and typeahead, Files navigation/filter improvements, mobile lifecycle fixes, and Blender deployment project correction on PR #90. Upstream Craft builds already come from GitHub release archives without forks; direct browser loading is blocked by ZIP/CORS constraints. Worker/R2 per-app subdomains remain the candidate to avoid the Pages project ceiling while preserving origin isolation.
- Local CI passed (1,679 tests and coverage ratchets). Aegis candidate reviewed; browser visual pass, current PR checks, release and deployment remain outstanding. See [the active task](../tasks/active/WEBOS-APP-EXPERIENCE.md) and [hosting audit](../research/CRAFT-RELEASE-HOSTING-2026-12-05.md).

- Follow-up: exact PR head `7bbfa04` passed CodeQL and all CI gates except two live FireCraft bridge checks (35/37 browser phases pass). The 390×844 screenshots and drawer geometry are verified; the mobile sheet footer overlap is fixed. Cloudflare write credentials remain unavailable; PR #90 stays open and no release/deployment occurred.

## 2026-12-07 — audit refresh and keyboard input fix

- Refreshed PR, security, release and production state. GitHub APIs report zero open CodeQL, Dependabot and secret-scanning alerts; `npm audit` reports no vulnerabilities. Active Safeguards remains enabled.
- Fixed IME-confirmation Enter handling in six shell/app input flows and added chat and Save As regressions. Full local suite reports 1,681 tests passing with coverage floors intact.
- PR #90 remains unmerged because the deployed FireCraft host fails `ready` and `open-with` bridge checks. GitHub's latest release is v3.25.0; the v3.26.0 release workflow failed Cloudflare authentication, and production still serves the v3.25.0 bundles. No publish/deploy claim.

## 2026-12-07 — FireCraft bridge handshake and baseline stability

- Fixed FireCraft startup by retrying correlated pings until both the request-ID reply and `ready: true` are observed; duplicate ready notifications restore only once per iframe load. Browser sweep now verifies both handshake signals and successful open-with.
- Made Aegis baseline drift comparison stable for aggregate file-size/comment-ratio measurements while preserving finding identity and strict descriptions elsewhere; regression tests cover dynamic and ordinary findings.
- Local WebOS CI passed (1,684 tests, all coverage floors); packaging tests, Aegis, Shellcheck and syntax checks passed. Fedora Chromium full sweep on `94d31e0` passed 35/37 phases; FireCraft launch-ready/open-with failed without page errors. Targeted Chromium on `25b36b8` confirmed FireCraft 0.3.16 loads and renders, receives a parent-origin `webos-host` ping, but emits no reply or notification. Live JS/WASM and `index.html` differ from the official v0.3.16 release ZIP despite identical `version.json`; live `sw.js` is an HTML fallback and no service worker registers. Exact-head run `47811714015` failed 35/37 phases with zero page errors because both FireCraft phases received HTML instead of JSON after three retries; CodeQL `47811714012` passed. This confirms Pages/release asset drift and inconsistent metadata delivery. Release/deployment remains blocked on upstream Pages correction, bridge acceptance and valid Cloudflare write credentials.

## 2026-12-08 — FireCraft bridge gate remains open

- PR #93 exact-head CI `48193267636` passed 35/37 Chromium phases; the only failures were FireCraft `ready` and open-with. CodeQL `48193267621` passed. The v0.3.18 page rendered in Chromium, and deployed JS/WASM/SW hashes matched the upstream release archive. CDP confirmed a host ping reached the iframe without an outbound response. Filed the evidence and exact-release cross-origin test request at [FireCraft issue #248](https://github.com/aliasfoxkde/FireCraft/issues/248).
- Kept PR #93 open with auto-merge disabled. No merge, WebOS release tag, or production deployment was made. The available local Cloudflare credential could not verify access to the documented `artcraft-webos` Pages project. Physical-device certification and the opt-in pilot remain separate release acceptance work.

## 2026-12-08 — exact-head and credential follow-up

- Documentation-only PR #93 head `55080db37dde0df4fb90d11cf4261288647a631a` completed CI `48195849762` with only the two FireCraft bridge phases failing (35/37); CodeQL `48195849224` passed. The previous note's HTTP 401 applied to the checked local `CLOUDFLARE_API_TOKEN`; the active `CLOUDFLARE_BUILD_TOKEN` was later verified against Pages project `artcraft-webos` and remote `craftweb` write/delete. The verified token was synchronized to the repository secret `CLOUDFLARE_API_TOKEN` at 2026-12-09 00:32 UTC. No WebOS production deployment, tag or release was made.

## 2026-12-08 — Cloudflare credential verification correction

- Correction to the preceding session snapshot: the noted HTTP 401 applied to the local `CLOUDFLARE_API_TOKEN` variable; the active `CLOUDFLARE_BUILD_TOKEN` had not yet been tested against the WebOS Pages project/R2 bucket. The build token can see Pages project `artcraft-webos`; a zero-byte preflight object was created and deleted remotely in `craftweb`; the token was synchronized to the GitHub `CLOUDFLARE_API_TOKEN` secret at 2026-12-09 00:32 UTC. This verifies credential access, not a production deployment. CI `48195849762` remains red only on the two FireCraft bridge phases; CodeQL `48195849224` passed.

## 2026-12-08 — final exact-head closeout

- Pushed documentation closeout `acd2c5a5dfe59837191b383ff414ce19fe7f0f6c` to PR #93. Exact-head CI `48198598101` passed lint, Aegis, Shellcheck, docs coverage, contrast, unit tests/coverage, and build; E2E failed only the two FireCraft bridge phases (35/37). CodeQL `48198598477` passed. FireCraft issue #248 remains open. No merge, WebOS release tag, or production deployment was made.
