# Progress — ArtCraft WebOS

## Current verified state (2026-12-18)

Main is `2a9a53864492303a312af35342ec115994705251`. Main CI/E2E
`49392346403` and CodeQL `49393907158` pass on that exact SHA. Authenticated
GitHub APIs report zero open CodeQL, Dependabot and secret-scanning alerts;
draft PRs #96/#114 and issues #13/#16/#18/#19/#21/#37 remain open. Safeguards
ruleset `26216868` is active. Production still serves v3.25.0 assets
`index-Dngo8Y6x.js` and `index-DFkpqkYJ.css`; the latest release is v3.25.0.
Wiki HEAD is `a3ef3024ec734fc68036ac48fe3e891b242953de`.

On isolated `plan/webos-feature-completion-2026-12`, a focused app-store slice
removes unsourced catalog ratings and review counts and replaces rating-based
ordering with an explicit featured list. Search/category/detail/install
behavior remains. Focused tests pass 108/108; clean `npm ci` and `npm audit`
report zero vulnerabilities after updating transitive `semver` to 6.3.2.
Local `npm run ci` passes 106 files / 1,732 tests and build at 98.79%
statements, 94.86% branches, 99.03% functions and 99.86% lines; the 99%
statement/branch goal remains unmet. Aegis v0.6.7 scan and generated baseline
check pass at 1,468 findings, with seven source-resolved findings removed,
zero semantic additions and zero line movement after generation.

PR #114 is draft at `3a293e715b7d2faa990bb385fd6473ef408df6fc`.
CodeQL `50323403844` and dependency review `50323404008` passed. CI/E2E
`50323404348` passed 35/37 phases; only `firecraft-launch-ready` and
`firecraft-open-with` failed because live FireCraft serves 0.4.5 while WebOS
pins the checksum-verified 0.4.0 release. The new `store-install` phase passed.
Screenshot artifact `17237019798` contains 66 sweep images; the new
`48-store-installed-filter.png` was downloaded and inspected. A published,
checksum-bearing FireCraft 0.4.4 release does not match the live 0.4.5 site;
do not change the pin or relax the release assertion. PR #114 stays draft and
blocked by required CI. Safeguards ruleset `26216868` is active, strict and
requires the exact CI and CodeQL contexts; no bypass actor exists.

The App Store now has an Installed filter with an accessible pressed state,
live install/uninstall filtering, an empty state and focused regression tests.
Its E2E phase checks the filtered listing, captures a dedicated screenshot and
checks the empty state after uninstall. Focused App Store tests pass (42/42);
full `npm run ci` passes 106 files / 1,733 tests and build at 98.79%
statements, 94.87% branches, 99.03% functions and 99.86% lines. Workflow
`actionlint` and 12 packaging helper tests pass. Aegis 0.6.7's generated
candidate preserves 1,468 semantic findings, with 11 line fingerprints moved;
the generated baseline and scan pass with no new semantic findings. Local
Local targeted E2E fails before application assertions because Chromium's
`Page.captureScreenshot` times out in `boot-welcome`; it produced no images.
The exact-head hosted run passed the feature phase and its screenshot review.
The full gate remains blocked only by the known FireCraft version mismatch.
No merge, release or deployment occurred.

GitForge health endpoints 42780–42782 return HTTP 200, but `gitforge auth
--status` reports unauthenticated, so no local pipeline or runner run is
claimed. See the [current system improvement plan](SYSTEM-IMPROVEMENT-PLAN.md)
for the complete phase ledger, receipts and next actions.

## Previous verified state (2026-12-14)

Main is `815083e611a1d9ecce7aa76eba398424498b627b`, protected squash merge of
PR #112. PRs #108–#112 passed exact-head CI/E2E and CodeQL. Post-merge CodeQL
`49388618115` and main CI/E2E `49388618187` both passed. On previous main
`aac0f86`, CI/E2E `49384611554` initially failed one
offline-Notepad focus assertion (36/37 phases), then passed on the same commit
after hosted rerun (37/37 phases). The follow-up #112 makes the E2E readiness
condition wait for the new note row before asserting editor focus. Main CI also
passed Aegis and baseline verification, Shellcheck, docs coverage, WCAG
contrast, unit tests and build.
Authenticated GitHub APIs returned zero open CodeQL, Dependabot and
secret-scanning alerts. Draft PR #96 and six issues (#13, #16, #18, #19, #21,
#37) remain open. Eight non-main branches remain preserved for semantic
review. Aegis v0.6.7 remains pinned at 1,475 findings; no baseline edits were
made in PR #111.

The merged theme work includes the verified FireCraft v0.4.0 pins, KDE and
ChromeOS personas, seven light/dark palette families, System/Light/Dark mode,
and forced-colors shell support. On PR #110 before the final focus-only
selector assertion, local `npm run ci` passed (106 files, 1,728 tests, 98.79%
statements, 94.90% branches, 99.03% functions, 99.86% lines). Exact PR #110
hosted CI passed with the final diff and updated 1,475-finding baseline.
Hosted screenshots for Light and forced-colors modes were reviewed; forced
colors shows system surfaces and a visible keyboard focus outline. Manual
keyboard-only, zoom, non-text contrast, assistive-technology, and all-persona
responsive visual acceptance remain open under TH-106/TH-107. Production
returns HTTP 200 and still serves `webos-v3.25.0`; no release or deployment
was made. Local Cloudflare build token is active but its Pages/R2 write scope
is unproven; GitForge authentication remains unavailable. The enabled GitHub
Wiki was updated at `a3ef3024ec734fc68036ac48fe3e891b242953de`; rendered Home
and the canonical plan link both returned HTTP 200.
See the [current system improvement audit](SYSTEM-IMPROVEMENT-PLAN.md) and
[active execution task](../tasks/active/SYSTEM-IMPROVEMENT.md).

## Release promotion and upstream FireCraft correction (2026-12-08; in progress)

PR #92 merged into `main` as `3d418a255904c4358336cbbf4247a8dc9fb8b78a`. PR #93 carries unique upstream app audit and Paint.RS Store work and is synchronized with current main. Safeguards ruleset `26216868` is active with PR/linear-history/deletion/non-fast-forward protections; required status checks and the other user-disabled result requirements are absent. Main CI run `48188477749` failed only the two FireCraft metadata phases; CodeQL `48188477748` passed.

Correction after the exact-head rerun: PR #93's code-bearing head `dd6a249ccc3240bc9bdab3606f05d588217f60a1`; CodeQL `48193267621` passed, but CI `48193267636` failed only the two FireCraft bridge phases (35/37 phases passed). Documentation head `55080db37dde0df4fb90d11cf4261288647a631a` repeated those failures in CI `48195849762`; CodeQL `48195849224` passed. Latest completed head `acd2c5a5dfe59837191b383ff414ce19fe7f0f6c` passed lint, security scan, docs/contrast gates, unit tests/coverage and build, but exact-head CI `48198598101` again failed the two FireCraft bridge phases (35/37); CodeQL `48198598477` passed. Chromium/CDP observed the host ping arrive in the iframe and no outbound bridge reply. The v0.3.18 JS/WASM/service-worker asset hashes on production match the official ZIP. Upstream issue [FireCraft #248](https://github.com/aliasfoxkde/FireCraft/issues/248) tracks exact-release cross-origin bridge repair. PR #93 remains open and auto-merge is disabled; do not merge or tag until exact-head CI is green. Cloudflare Pages project access and remote R2 write/delete are verified with the active build token, which was synchronized to the repository secret; see the session receipt for exact preflight evidence.

Upstream `aliasfoxkde/FireCraft` is not a fork. Its latest v0.3.18 Web ZIP was verified against `RELEASE_SHA256.txt` (`2f461adb3bc394f7c61667c2964dd1cfea844cfa090b558f52a5f9c959d1ccd1`) and release manifest; upstream release CI `47622550051` passed. The exact archive is deployed to the existing `firecraft-web` production Pages project at deployment `9ee4de98-8878-4dc3-83b1-9527d57f531e`, source commit `045fcc827b541608622713ff7d0b165e1d87c29e`. Playwright confirmed the app title and canvas. The WebOS sweep now accepts upstream `BUILD-INFO.txt` while retaining the previous JSON marker and rejects HTML fallbacks.

Local package checks passed (8/8), focused registry/version/docs tests passed (23/23), Aegis v0.6.6 scan and baseline passed (1,508 findings), shellcheck passed, and `npm run ci` reported 1,698/1,698 tests with 98.78% statements, 94.88% branches, 98.98% functions, and 99.86% lines. The local full Chromium sweep stalled before its first screenshot after five minutes and was stopped; it is not a pass. Exact-head GitHub CI has since passed 35/37 phases, failing only the two FireCraft bridge checks; see the release-bridge blocker above. WebOS `v0.1.0` remains untagged/unreleased; do not create the tag until exact-head CI/CodeQL are green and release credential scope is verified.

## Upstream app adoption (2026-12-07; in progress)

The upstream-only adoption policy and curated queue are in [the app candidate reference](../reference/upstream-app-candidates.md); the active follow-up is [UPSTREAM-APP-ADOPTION](../tasks/active/UPSTREAM-APP-ADOPTION.md). Paint.RS `v0.8.0` is now an optional Store app via external handoff. The audit covered OpenPlayground and all repositories in `artcraft-candidates`, resolving forks to canonical parents. The `obs-rust/obs-studio` Rust rewrite is queued for a maintainer Web/WASM request: its latest `v1.0.0` release contains native packages only. `packaging/audit-upstream-apps.py` reproduces the read-only inventory. `npm run ci` passes locally (103 files, 1,595 tests, coverage and build). Aegis initially caught registry line-fingerprint movement; the generated baseline was updated with no semantic finding changes, and local Aegis scan/check now pass. PR #93 CodeQL run `48008211881` passes, but its required E2E run `48008211882` fails the two FireCraft bridge phases (35/37, zero page errors); `main` has the same failure. Playwright reproduced the missing bridge response on the deployed FireCraft page. Auto-merge remains blocked by required CI. A Pages preview for commit `6b3157e` deployed successfully to `pr-93.artcraft-webos.pages.dev`, but the preview route returns HTTP 403, so browser smoke/hash verification is pending. Production remains on `v3.25.0`; no release tag or production deployment was made. Paint.RS iframe E2E and FireCraft bridge support remain open.

## Release and guard refresh (2026-12-08)

Live GitHub state was refreshed against `main` `a45d4b323c8029129ad14a260d56d39abafd5519`. Safeguards ruleset `26216868` is active and the requested code-scanning, code-quality, dedicated coverage-restriction and automatic Copilot-review requirements are absent. Pull requests, linear history, deletion/non-fast-forward protection and the full `webos — lint, test, coverage gate, contrast audit, build, e2e` required check remain active; its coverage gate is still required as part of CI. This confirms the settings save persisted.

On `main` at `a45d4b323c8029129ad14a260d56d39abafd5519`, required CI is red (run [47793835115](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/47793835115)). At the 2026-12-08 10:19 UTC verification, PR #90 head `5d905807665657ef57c941b1aa14cabdfa771b75` completed CI [48037887389](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/48037887389): lint, Aegis, docs coverage, contrast, tests/coverage and build pass, then two FireCraft phases fail at 35/37 with zero page errors. CodeQL [48037888346](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/48037888346) passes. Aged cached `version.json` JSON is not current evidence: the cache-busted live path returns the HTML app shell, so launch-ready/open-with cannot reach the bridge check. All other E2E phases, including 320/480 px Notepad, Browser, mobile layout, offline/reconnect, and keyboard Files, pass. This is a dated status snapshot; refresh GitHub before any merge decision. Do not merge the feature PRs or create a release until required CI is green and the live integration passes.

Latest published release remains v3.25.0. Production at `https://artcraft-webos.pages.dev/` still serves the v3.25.0 build; no new release or deployment was attempted. Local `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` verify with HTTP 401. `CLOUDFLARE_BUILD_TOKEN` is active but Pages/R2 write permission is unverified. The Playwright CLI launch stalled before navigation; browser acceptance instead uses the GitHub CI Chromium sweep and reviewed desktop, 480 px, 390 px and 320 px screenshots. Physical-device certification remains outstanding.

## Repository remediation closeout (2026-12-01)

The application code SHA remains `a24c2bd45de5eb824f710da359b0c2515f339d50`; docs-only PRs #58–#60 updated the closeout records without changing runtime behavior. PR #60 and its post-merge main CI/E2E and CodeQL receipts are recorded in [the 2026-12-01 closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md). GitHub's `main` ref is authoritative for the latest repository SHA. The GitHub Wiki Home and Sidebar were published at Wiki commit `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c`. Issue #17 is closed after populated-profile backup/restore and rollback acceptance; the six remaining open issues (#13, #16, #18, #19, #21, #37) are product/roadmap work. The latest authenticated Security API snapshot recorded zero open CodeQL, Dependabot, and secret-scanning alerts; main `npm audit` returned zero vulnerabilities. Full evidence and current exceptions are in [the 2026-12-01 closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md).

The FireCraft/WASM runtime branch remains preserved and is not merge-ready: clean-checkout build provisioning fails, its older lockfile has two high and one critical npm audit findings, and review found stale docs. Production still serves an older v3.25.0 bundle and was not redeployed in this remediation. Keep both facts visible as follow-ups; refresh live GitHub state before future action.

## System improvement execution (2026-12-03 UTC; in progress)

Main is `7b5b8470ff21d5652f311a76fa99199c1fc56051` after PR #88 reset the WebOS source version to `0.1.0` and reduced shell version labels to `v0.1.0`. PR #88 exact-head CI/E2E `47219932563` and CodeQL `47219932549`, followed by post-merge CI/E2E `47220792187` and CodeQL `47220792304`, passed. No PRs were open immediately after that merge. The latest published release and production service-worker version remain v3.25.0. Tag v3.26.0 exists, but its release workflow failed at Cloudflare authentication (9109); no v0.1.0 release has been published. Screen-reader acceptance, full app handoff and release/deployment verification remain open. The [system-improvement plan](SYSTEM-IMPROVEMENT-PLAN.md) owns product acceptance, and the [2026-12-02 state audit](../research/GITHUB-STATE-AUDIT-2026-12-02.md) is a historical branch/GitHub snapshot.

## Historical repository audit (2026-11-30)

The snapshot below is a historical starting point, not live GitHub state. It recorded 7 open issues and 9 open PRs at main `d08d2d11f6c5`. See [the 2026-11-30 inventory](../research/GITHUB-STATE-AUDIT-2026-11-30.md). The active execution plan is [REMEDIATION-HILLCLIMB.md](REMEDIATION-HILLCLIMB.md).


Live status board. Update this (and [SESSIONS.md](SESSIONS.md)) at the end
of every working session. Plan-of-record for open work:
[HANDOFF.md](HANDOFF.md).

## Snapshot (runtime baseline 2026-11-02; repository and CI verified 2026-11-02)

| Dimension | State |
|---|---|
| Released / deployed version | **3.25.0** ([v3.25.0](https://github.com/aliasfoxkde/ArtCraft-WebOS/releases/tag/v3.25.0)) |
| Production | https://artcraft-webos.pages.dev — served bundle hash matches local `webos/dist`, `sw.js` cache `webos-v3.25.0` |
| Craft apps | all thirteen on their current upstream web release (2026-11-02): cadcraft 0.13.0, deckcraft 0.11.1, designcraft 0.13.0, effectcraft 0.17.0, firecraft 0.2.3, gridcraft 0.12.1, lightcraft 0.14.0, pdfcraft 0.14.0, photocraft 0.16.0, **solidcraft 0.30.1** (tangency-labs), soundcraft 0.13.1, vectorcraft 0.17.0, wordcraft 0.11.0 — eight of them served from the R2 `craftweb` route |
| FireCraft | https://firecraft-web.pages.dev — **v0.2.3**, served from the upstream release zip (wasm `firecraft-web-d13f1a83e8a1a76f`) on the standard `fetch-apps.sh` pipeline; bridge autosave/open-with/exportPng→Photos + export-to-Files (2026-10-21) |
| Tests | 1475 specs / 95 files, `npm run ci` green |
| Coverage | 98.88% stmts / 94.86% branches / 98.95% funcs / **99.91% lines**; floors 98.6/94.6/98.8/99.85 in `webos/vitest.config.js` (95 files, measured − tolerance) |
| Lint | strictest ruleset, zero warnings |
| Accessibility | WCAG 2.1 AAA token gates incl. wallpaper-extreme flattening + desktop scrim pills |
| Docs coverage | ARCHITECTURE.md Module index ⇄ src/ enforced by `tests/docs-coverage.test.js` — now in GitForge CI pipeline |
| Registry versions | 13/13 craft-app rows match the deployed bundle (verified by asset + wasm hash); pinned by `tests/registry-versions.test.js`. The shell SW cache version is pinned to `src/version.js` by `tests/version.test.js` (added after the v3.25.0 SW-bump miss) |
| CI | GitHub Actions: lint, docs gate, WCAG audit, coverage ratchet, build, E2E sweep, **Shellcheck**, **Aegis**, and **CodeQL**. The active GitHub Safeguards ruleset requires PRs, linear history, deletion/non-fast-forward protection, and full WebOS CI (which includes coverage); CodeQL runs separately but is not a required ruleset status. Separate code-scanning, code-quality, dedicated coverage-restriction and automatic Copilot-review rules are disabled as of 2026-12-08. GitForge mirrors the application gates. Historical GitForge trigger issue remains in R2. |
| Aegis | scanner pinned to `aliasfoxkde/aegis` **v0.6.4** (checksum-verified) via `packaging/aegis-scan.sh`; baseline regenerated with that binary (1809 findings / 111 files / 22 categories); the gate fails only on findings outside the baseline |

## Done (evidence in HISTORY.md / SESSIONS.md)

- [x] Quality program phases A–G (audit → plan → lint → AAA → coverage →
      cleanup/triage → docs gate → release) — complete at v3.14.0.
- [x] FireCraft deployed + integrated as twelfth craft app — complete at
      v3.15.0.
- [x] E2E tooling committed to `packaging/e2e/`.
- [x] Docs-reference gate (`tests/docs-references.test.js`) + full-docs
      staleness pass — 18+ stale references fixed, superseded plans
      (PROGRAM-3, QUALITY-PLAN) bannered (2026-10-15).
- [x] OSS readiness merged in PR #14 (2026-11-01): public repository,
      prototype scope and product vision documented, MIT license for
      first-party shell/tooling, security-reporting guidance, clone/setup
      instructions, and pinned CodeQL workflow. GitHub CI and CodeQL passed;
      Pages was not redeployed because no runtime code changed.

## Open (ordered; atomic tasks in HANDOFF.md)

- [ ] **P17** Integration and mobile platform plan — audit and phased implementation plan recorded in [INTEGRATION-MOBILE-AGENT-PLAN.md](INTEGRATION-MOBILE-AGENT-PLAN.md). Runtime implementation has not started; the five requested agent skills are installed under [../../.agents/skills/](../../.agents/skills/).

- [ ] **P15/P16** OSS-readiness refinements in
      [OSS-READINESS-PLAN.md](OSS-READINESS-PLAN.md) — dependency-review
      workflow, branch-coverage ratchet trial, P16.3 accessibility audit
      beyond contrast.
- [ ] **H1** Routine-change loop — standing procedure, apply per change.
- [x] **H2** FireCraft: H2.0–H2.6 complete — v0.2.1 deployed, v3.17.0 shipped.
      H2.1 contract documented; H2.2 postToApp correlate implemented; H2.3
      autosave (applied→exportDocument→filePut, ready→fileGet→openDocument);
      H2.4 open-with via Files context menu; H2.5 exportPng→Photos and
      export-to-Files (shared SaveDialog component, 2026-10-19); H2.6 E2E probe
      open→apply→exportDocument round-trip verified.
- [ ] **H3** Upstream adoption watch — H3.1 FireCraft app mark swap when
      upstream ships one (waiting on aliasfoxkde/FireCraft#2, still open
      2026-10-25). All twelve apps were re-adopted 2026-10-25 (P13, v3.23.0);
      SolidCraft joined as the thirteenth 2026-11-02 (v3.25.0); the watch
      continues for the next upstream release of any app. H3.3 registry
      audit holds — pinned by
      `tests/registry-versions.test.js`.
- [x] **P9** Future-work items — P9.1 and P9.5 closed with the craft-app
      upgrade (2026-10-22); P9.2 preview server pinned to 127.0.0.1;
      P9.3 the sweep asserts internal state (window registry + IndexedDB);
      P9.4 the legacy driver deprecated, its surfaces ported into the sweep.
- [x] **P10** Adopt the upstream craft-app releases — complete 2026-10-22:
      all twelve craft apps upgraded to their current upstream web release
      (cadcraft 0.3.0→0.10.0 … vectorcraft 0.7.0→0.14.0, deck/sound/effect
      joined the standard release-zip pipeline), seven oversized wasm
      bundles moved to the R2 route via `packaging/r2-publish.sh`, registry
      rows + SW cache stamps re-pinned, each deployment production-verified
      (asset hash + `application/wasm`), shell released as v3.21.0.
- [x] **H4** Quality forward path — H4.1 coverage floors met (96.5/88.5/95.8/99.6), H4.2 deps refreshed (vitest 5.0.5, coverage-v8, fake-indexeddb; re-refreshed 2026-10-21: sql.js 1.15.1, vite 6.4.5 — React 19 / Vite 8 / ESLint 10 / happy-dom 21 deferred with reasons in SESSIONS.md), H4.3 Aegis re-scan zero new findings (baseline suppresses all), H4.4 sweep synced.
- [x] **H5** H5.3 container revalidation complete in node:24-trixie-slim; H5.1 pipeline registered (push, 4e1079cd…ccc957); H5.2 GitHub Actions as primary gate (runner dispatch pending for GitForge).
- [x] **H7** Coverage determinism + CI repair (2026-10-20) — three one-second
      clock intervals (Taskbar, Sidebar clock widget, Screensaver big clock)
      were covered only when the test file outlived the timer, so the same
      commit measured 95.87% functions on CI and 96.02% locally. The ratchet
      was set from the local number and turned CI red on every push.
      `tests/clock-timers.test.jsx` drives all three timers with fake timers;
      the metric is now reproducible (two consecutive full runs agree exactly)
      and the floors sit a fixed tolerance below the measured value.
      Also in this pass: the dead `makeFirecraftExportHandlers` export was
      removed from `src/shell/Window.jsx` (it duplicated the live
      state-driven handlers and existed only for its own test), the live
      export-to-Files path got component-level tests, and the E2E sweep's
      FireCraft open-with phase was repaired (it imported a module URL the
      production build does not serve) — the sweep is green 27/27.
- [x] **H6** Releases — v3.18.0 shipped 2026-10-19 (its gate was red; fixed in v3.19.0), v3.19.0 shipped 2026-10-20 with a green gate, v3.20.0 shipped 2026-10-21 (FireCraft v0.2.2 sync, coverage sprint, Aegis gate repaired), v3.21.0 shipped 2026-10-22 (all craft apps upgraded to their current upstream releases; R2 publish automated), v3.22.0 shipped 2026-10-24 (reproducible Aegis baseline, Dependabot, e2e shell-state assertions, os/db error-path coverage), v3.22.1 shipped 2026-10-25 (e2e DevTools-port timeout fix), v3.23.0 shipped 2026-10-25 (all twelve craft apps upgraded to current upstream releases — P13), v3.24.0 shipped 2026-11-01 (e2e sweep hardening), v3.25.0 shipped 2026-11-02 via the automated tag-push release workflow (#25) — first release cut through CI (same-origin proxy removal #26 closing #12; Snippet + CastCraft; store fifth wave; SolidCraft as the thirteenth craft app #27; SW-cache version pinned to src/version.js #30 after the release's missed sw.js bump). Checklist in HANDOFF.md.

## Deliberately closed (do not reopen without new evidence)

- The 4 uncovered lines — 3 are unreachable reducer/switch `default:` arms
  (calcState.jsx:126, state.jsx:483, MarkdownView.jsx:81) and Panels.jsx:336
  is a V8 attribution quirk; documented in QUALITY-PROGRAM.md. The paths
  that were genuinely reachable (Files.jsx:304 "Open in FireCraft",
  SaveDialog.jsx:50 backdrop cancel, Window.jsx:81-87 export-to-Files) are
  covered as of 2026-10-20. Ratchets only ever go up.
- Istanbul conditional-JSX attribution — covering those lines requires
  invoking the arrow functions (click the buttons), not refactoring JSX.
- Cloudflare compute on the rendering path — verified absent; keep it that
  way (static Pages + thin proxy worker only).

## Risk register

| ID | Description | Impact | Mitigation | Status |
|---|---|---|---|---|
| R1 | H3.1 blocked on FireCraft upstream shipping an official app icon (aliasfoxkde/FireCraft#2) | WebOS uses a code-drawn placeholder for FireCraft; official mark unavailable until upstream ships one | Swap script ready; upstream issue filed with exact requirements | ACCEPTED — placeholder glyph is the permanent design (2026-10-19) |
| R2 | Coverage ratchet was set from a non-reproducible local measurement (2026-10-19) | Every push from 594e579 to 7a6e12c had a red CI; v3.18.0 shipped with a failing gate and the release notes/progress board wrongly claimed CI was green | Root cause found (timer-dependent coverage); `tests/clock-timers.test.jsx` pins the metric; floors now sit a fixed tolerance below a measured value two consecutive runs agree on | RESOLVED 2026-10-20 |
| R3 | The Aegis CI step added 2026-10-20 never scanned anything: nonexistent `setup-python` SHA, wrong tool (the PyPI `aegis-cli` is an unrelated project), nonexistent `--format github`, and a baseline built by a different aegis version (8 categories vs 22) whose fingerprints matched nothing | The security gate was reported as wired but was in fact dead — the repo was unscanned in CI while the progress board claimed a scan ran | `packaging/aegis-scan.sh` pins the real scanner (aliasfoxkde/aegis v0.6.4) with a verified checksum; the baseline was regenerated with that binary; a negative control (injected AWS key) proves the gate fails on new findings | RESOLVED 2026-10-21 |
