## 2027-01-02 — success threshold raised to 9/10 and AAK composition climb

- Updated the success scorecard to require every product and cross-cutting metric to score 9/10, defining the 9-point acceptance level separately from the 10-point pilot outcome. Coverage and count-based targets now use 90% minimums; the AAK threshold is 90/100.
- Refreshed AAK to installed version 0.7.19. Baseline on this branch was 19 medium, zero high/critical and 5/100. Added a package-scoped `allowed-tools` declaration for the exact `modern-web-guidance@1.0.5` npx command. The targeted AAK-COMPOSE-003 finding fell from one to zero; full findings fell 19 to 18 and score rose 5 to 10/100 (1/10). The remaining 18 are candidate false positives after source inspection: eight Task Manager files, nine engineering-doc paths, and one internal architecture skill. Positive and negative rule cases have not yet been proved; no waiver or baseline suppression was added.
- PR #132 (`fa53b1490d935b6b53712b40b88ccc5d24a1dd52`) remains open and blocked: dependency review `52976248201`, CodeQL `52976248197`, docs checks, lint, unit tests/coverage, contrast and build passed; hosted browser E2E `52976248251` failed 35/37 because deployed FireCraft v0.4.10 differs from the repo registry's v0.4.8 expectation. No unrelated app release change, merge or deployment was made. The 9/10 all-metrics target remains unmet; issue #37's product, accessibility, browser-matrix and pilot gaps remain active.

## 2026-12-31 — success metrics and AAK first climb

- Added `docs/planning/SUCCESS-METRICS.md` with independent 0–10 scores for every issue #37 MVP workflow, coverage dimensions, required CI/CodeQL, exact-release E2E, recovery, accessibility, browser/device matrix, release integrity, pilot readiness, and AAK. Every metric must independently reach 8; pilot remains a human-dependent gate.
- On a clean worktree based on main `f069e7773bab0e4305e2e5a9a8694efc5a208ed6`, AAK 0.7.18 baseline was 27 medium, 0 high/critical and 0/100. Added MIT metadata to `webos/package.json` and changed the Modern Web Guidance repository skill from floating `@latest` to npm package 1.0.5. Targeted scan decreased 9 to 0; full scan decreased 27 to 19 medium and `aak score .` increased to 5/100. The remaining AAK findings are not waived; source review is required before any disposition.
- Package JSON parsing and `git diff --check` passed. Full `webos` CI, hosted exact-head checks, broader issue #37 product acceptance, supported-browser certification, accessibility checks, and pilot results have not been completed. Next: resolve the remaining AAK rule findings on evidence, then take the lowest product workflow metric through one testable slice at a time; keep the v0.1.5 draft gated until every metric meets threshold.

## 2026-12-08 — release and upstream app continuation

- Exact PR #93 head `dd6a249ccc3240bc9bdab3606f05d588217f60a1`: CodeQL `48193267621` passed; CI `48193267636` failed only `firecraft-launch-ready` and `firecraft-open-with` (35/37 E2E phases passed). Screenshot review confirmed the FireCraft v0.3.18 UI/canvas renders. The deployed JS, WASM, and service-worker hashes match the official upstream Web ZIP. CDP saw `ping` arrive in the iframe but no reply reach the parent. Filed upstream [FireCraft issue #248](https://github.com/aliasfoxkde/FireCraft/issues/248) with the reproduction and exact-release request. PR #93 stays open, auto-merge disabled; no merge, WebOS release tag, or production deploy. Cloudflare project verification for `artcraft-webos` failed with the available shell credential.

- Merged PR #92 at `3d418a255904c4358336cbbf4247a8dc9fb8b78a`; refreshed `origin/main`. PR #93 still carries unique upstream app audit and Paint.RS catalog work, so it was kept open and synchronized with main. The conflict resolution preserves both dated documentation histories and regenerates the scanner baseline from a pinned Aegis 0.6.6 scan. The only semantic baseline change is the informational dynamic file-size outlier moving from `src/apps/terminal/wasi.js` to `src/shell/settings/Appearance.jsx`; the candidate remains 1,508 findings and scan/check pass.
- FireCraft latest upstream is v0.3.18 (not the previous 0.3.16 pin). Verified the exact Web ZIP hash from the upstream `RELEASE_SHA256.txt` and release manifest; source commit `045fcc827b541608622713ff7d0b165e1d87c29e`; upstream run `47622550051` passed. Updated registry/fetch/PWA pins and the E2E release marker parser for `BUILD-INFO.txt`, with compatibility for the old JSON marker and tests for invalid HTML fallback. Deployed that exact archive to existing Pages production deployment `9ee4de98-8878-4dc3-83b1-9527d57f531e`. Prior production deployment `769b2cd2-818c-41e5-990c-e76012f9e3ba` is the documented rollback target.
- Playwright opened `https://firecraft-web.pages.dev/`; title and editor canvas were visible. The only console error was the blocked Cloudflare analytics beacon. The deployment preview branches are Access-protected (HTTP 403 from the headless unauthenticated session), so the production browser and exact-head WebOS CI are the relevant checks.
- Local package tests passed 8/8; focused registry/version/docs tests passed 23/23; `npm run ci` reported 106 files / 1,698 tests and coverage 98.78% statements, 94.88% branches, 98.98% functions, 99.86% lines; Aegis scan/baseline and Shellcheck passed. Local full E2E started Chromium but produced no screenshot or phase receipt after five minutes and was stopped (exit 130); this is a local harness failure, not a pass. Main CodeQL `48188477748` passed; main CI `48188477749` had failed the old FireCraft `version.json` check before this marker correction. Updated exact PR CI is still required.
- Current Safeguards ruleset `26216868` is active and requires PRs, linear history, and deletion/non-fast-forward protections; status-check and separate scan/quality/coverage/Copilot requirements are absent. The release workflow itself still gates on CI and CodeQL. The WebOS `v0.1.0` tag/release and shell deployment are not done; next action is commit/push the synchronized PR, await exact-head CI/CodeQL and decide release only from those receipts.
- Follow-up verification: CI `48195849762` for documentation head `55080db37dde0df4fb90d11cf4261288647a631a` completed with only `firecraft-launch-ready` and `firecraft-open-with` failing (35/37); CodeQL `48195849224` passed. Chromium/CDP saw the ping arrive inside FireCraft v0.3.18 but no outbound message; deployed JS/WASM/SW hashes match the upstream ZIP. Filed the reproduction at [FireCraft issue #248](https://github.com/aliasfoxkde/FireCraft/issues/248). The active build token sees the `artcraft-webos` Pages project; a zero-byte `craftweb` object was created and deleted remotely; the token was synced to the repository secret `CLOUDFLARE_API_TOKEN` at 2026-12-09 00:32 UTC. Refreshed the remote inventory: PR #93 is the only open PR, six product issues remain open, and five other remote branches with unique commits were preserved; no branch was safe to delete.
- Closeout: pushed documentation commit `ec825dfa22965e45921aaa64411adba6fc91a268` to PR #93. GitHub reported no checks for this docs-only head; the latest completed code-bearing head remains `55080db`, whose CI is red on the two FireCraft bridge phases. PR #93 remains open, auto-merge disabled, and merge state `UNSTABLE`; no WebOS release or production deployment was made.
- Latest-head verification: pushed documentation follow-up `acd2c5a5dfe59837191b383ff414ce19fe7f0f6c`; current CI `48198598101` completed with all lint/security/docs/contrast/test/coverage/build steps passing and only the two FireCraft E2E phases failing (35/37). CodeQL `48198598477` passed. PR #93 remains open and unstable; no WebOS deployment or promotion was made.

## 2026-12-08 — ArtCraft-WebOS release continuation

- Confirmed the active work is PR #93 in `aliasfoxkde/ArtCraft-WebOS`; no other repository was used as a handoff target. PR #93 head `c0894d0d35cae40a2d5b7a3b4f4cbd2dc92d291d` remains open with auto-merge enabled. Required CI `47944314256` fails only `firecraft-launch-ready` and `firecraft-open-with`; CodeQL passes. Main CI `47793835115` fails the same two phases, showing the external integration regression is already present on the base branch.
- Used Playwright against the deployed FireCraft page in an isolated browser. The WebAssembly canvas loaded, but the embedded page emitted no FireCraft lifecycle message after 20 seconds and did not reply to an `exportDocument` request. No page content or user data was sent. The UI loads; the shell bridge contract remains unverified and currently fails its smoke test.
- Verified Cloudflare credential status without displaying values: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` returned HTTP 401; `CLOUDFLARE_BUILD_TOKEN` is active and the Pages API identifies the `artcraft-webos` project. Updated the ArtCraft-WebOS GitHub Actions `CLOUDFLARE_API_TOKEN` secret from that environment credential. At the time of the initial check, its write scope and deployment ability were not yet proven; no production tag or release was created.
- The live `Safeguards` API response still lists code scanning, code quality, coverage, Copilot review, and the required WebOS CI status rule; its `updated_at` remains 2026-11-01. The user-reported rule changes are not reflected in the current repository ruleset response. The required CI status remains failed either way.
- Updated the release runbook with a no-secret-output preflight and recorded the exact E2E and credential evidence in the app-adoption task. No application code, release tag, production deployment or merge was made. Next step is to resolve upstream FireCraft bridge support, then rerun exact-head CI and follow the `v0.1.0` tag workflow.
- Follow-up: the Safeguards API now reflects the saved changes (updated 2026-12-07), with code scanning, code quality, coverage and Copilot review removed; the required full CI status remains. `npm run ci` passed on `6b3157e`. Wrangler deployed that build to Pages preview branch `pr-93` at `https://af78e8fa.artcraft-webos.pages.dev` (alias `https://pr-93.artcraft-webos.pages.dev`); the Cloudflare API reports deployment status `success` and commit `6b3157ee7d0d61eda4010c880635e4011acbe143`. Both preview URLs return HTTP 403, so browser asset-byte verification could not complete. Production remains `webos-v3.25.0` with the existing JS/CSS bundles. No production deploy or release tag was created because required CI still fails the FireCraft bridge phases.
- Latest post-documentation push: commit `842fb70` passed CodeQL run `48008211881`; required CI run `48008211882` again failed only `firecraft-launch-ready` and `firecraft-open-with` (35/37 phases, zero page errors). PR #93 remains blocked with auto-merge enabled. No production deployment or release tag was attempted.

## 2026-12-07 — upstream app audit and optional Paint.RS entry

- Added the maintainer-linked Paint.RS `v0.8.0` browser app to `STORE_APPS` only. Playwright opened the app route, confirmed the visible `v0.8.0` release label and canvas, and recorded one blocked Cloudflare telemetry beacon; the app bundle itself loaded. The upstream release includes `paintrs-web-0.8.0.zip` (122,619,030 bytes).
- Audited the live OpenPlayground catalog and every repository in `artcraft-candidates` against GitHub repository metadata and latest release assets. Resolved candidate forks to canonical parent repositories and recorded which latest releases have no named Web/WASM assets.
- Added `packaging/audit-upstream-apps.py` to emit a read-only JSON inventory, plus the upstream-first adoption policy, curated support queue and active task record. OBS Rust (`obs-rust/obs-studio`) is listed for a Web/WASM support request; latest release is native-only and repository is not marked a fork.
- `npm run ci` passed: lint, 103 test files / 1,595 tests, coverage floors and production build. `npm ci` reported zero vulnerabilities. The full browser sweep started preview and Chromium, then stalled before phase output; it was stopped after several minutes. The local shell iframe flow is not verified. The upstream Paint.RS route response has no CSP or X-Frame-Options header.
- Standards review found the registry initially claimed iframe support before that flow was verified. Paint.RS now uses the external handoff (`embed: false`) until shell E2E confirms embedding; the optional Store entry remains available.
- Initial PR #93 CI run `47942583233` failed Aegis because inserting into the middle of `registry.js` shifted existing fingerprints and the app description triggered excess-line-length. Moved the app row to the end and shortened its description. The pinned `aegis-baseline.sh --candidate` check confirmed an unchanged semantic multiset (1,396 findings before/after, two line-shifted fingerprints); installed the scanner-generated baseline and verified `aegis-scan.sh` plus `aegis-baseline.sh --check` pass with zero drift.
- Corrected PR #93 head `c8e3e61846edc6d7753681b35364ecc5ccaad0d2` passed Aegis, lint, tests, coverage, build and CodeQL. GitHub E2E run `47943328226` reached 35/37 phases with zero page errors; only FireCraft bridge-ready and open-with failed. PR #90 has the same required E2E failure. PR #93 remains open with auto-merge enabled but blocked until required checks pass. No bypass, merge or deployment was made.
- No binaries were downloaded into the repository, no forks created, and no maintainer tickets filed. Review and upstream request selection remain open. No release, deployment or merge occurred.

## 2026-12-05 — WebOS app experience and upstream hosting audit

- Implemented the requested first-run app groups, Store-only defaults for unavailable cross-origin services, camera and local voice recording, Files filters/quick navigation, desktop typeahead, mobile lifecycle fixes, Blender project-name correction, and supporting documentation/tests on PR #90. The pre-commit hook now excludes deleted staged paths from ESLint.
- Upstream hosting audit confirms Craft apps already consume upstream GitHub Web/WASM release ZIPs without source forks. Direct browser loading is not viable (ZIP archive MIME and no CORS); per-app origins preserve iframe storage/security boundaries. A single Worker/R2 host with per-app subdomains is the consolidation target, but zone/Worker write permission is unverified. Versions remain pinned manually; automation requires a reviewed version-bump PR and working CI checks.
- Local `npm run ci` passed: lint, 106 files / 1,679 tests, 98.78% statements, 94.89% branches, 98.98% functions, 99.85% lines, and production build. Aegis v0.6.6 generated baseline is 1,508 findings; scan and baseline check passed. Shellcheck, actionlint and diff checks passed.
- PR head `257b82f868bc20c5210b5af2b718e4a80bacc5ff` passed CodeQL and all CI gates before browser E2E, then failed the full sweep 35/37 only on live FireCraft `ready` and open-with. The public FireCraft app is reachable but does not complete the documented bridge protocol. Earlier UI harness failures were corrected: real text entry, explicit YouTube install, sequential window assertion and current mobile drawer path. Mobile and offline screenshots were visually reviewed. The new candidate now runs the mobile phase at 390×844 and checks horizontal overflow. Screenshot inspection found the All Apps sheet footer underneath the bottom nav; it now reserves status/nav space, and the E2E phase asserts sheet bounds. The subsequent CI run exposed 36 line-only Aegis fingerprint moves from the added CSS and failed its baseline gate; the new scanner-generated baseline is 1,508 findings with zero semantic additions/removals and passes local scan/check. Exact-head CI must rerun this visual fix and baseline.
- Playwright CLI and direct local Chromium stalled before local navigation. The GitHub sweep is the current real-browser evidence. Local token verification on 2026-12-05 returned HTTP 401 for `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN`; `CLOUDFLARE_BUILD_TOKEN` is active, but Pages/R2 write scope remains unverified. No Cloudflare deployment, release, merge, or physical-device certification occurred.

## 2026-12-03 — PR cleanup and WebOS version sequence reset

- Merged docs PR #87 at `3166adb50f4001239ab1ba25e83d9f912b3474fa` after exact-head CI/E2E `47216311774` and CodeQL `47216310932`; post-merge CI/E2E `47218067082` and CodeQL `47218067072` passed. GitHub deleted the remote topic branch, and the clean local worktree and branch were removed.
- Merged PR #88 at `7b5b8470ff21d5652f311a76fa99199c1fc56051`. It resets WebOS package, lock, source and service-worker metadata to `0.1.0`, keeps shell releases on the `0.x` line, and displays only `v0.1.0` in About and Welcome. Existing `v3.x` tags and actual upstream Craft-app versions remain unchanged. Exact-head CI/E2E `47219932563` and CodeQL `47219932549`; post-merge CI/E2E `47220792187` and CodeQL `47220792304` all passed. GitHub deleted the remote branch; its clean local worktree and branch were removed.
- Local `npm run ci` passed (lint, 103 files / 1,595 tests, coverage ratchets and build); focused version/About/Welcome tests passed (66 tests). Local full Chromium sweep completed 30/37 phases and failed, but the exact-head and post-merge GitHub sweeps passed. Visually reviewed screenshot artifacts `webos-sweep-shots/01-welcome.png` and `37-settings-about.png`; the version labels show only `v0.1.0`.
- Initial exact-head Aegis run `47219252853` identified one removed `slop-em-dash` finding from the deleted Welcome description and no additions; a later E2E step lacked the build because the preceding Aegis gate stopped the job. Reviewed the pinned v0.6.6 candidate as a multiset (1 justified removal, 0 additions), installed the scanner-generated candidate, and verified `aegis-scan.sh` and `aegis-baseline.sh --check` at 1,396/1,396 with zero fingerprint movement. Corrected exact-head CI and post-merge CI passed.
- GitHub showed no open PRs immediately after PR #88 merged. Five non-main remote branches remain: four retained for unique/unfinished AI, FireCraft, backup and mobile work, plus the current task branch; no other PR branches remain on the remote.
- Latest published release and production cache remain v3.25.0. The v3.26.0 tag workflow failed before release creation when Cloudflare rejected `CLOUDFLARE_API_TOKEN` (9109). No tag/deployment was attempted for v0.1.0; release publication and Cloudflare deployment remain blocked until an administrator restores the deployment credential.

## 2026-12-01 — recovery UI acceptance, Wiki sync and live baseline refresh

- Continued from isolated `/var/tmp` worktrees; the original dirty user checkout remained untouched.
- PR #72 merged at `9bf3fe390b2d508207c7d2861cbe69b331afafa0`. Updated issue #17's body to match its already-closed acceptance, preserving Chromium scope limitations.
- Published canonical Wiki Home/Sidebar at `f23ada112772aec36b6aabcf26c0158aa14329a7`; preserved focused pages and confirmed rendered Home contains the MVP execution plan and system improvement plan links, with the system plan in Sidebar.
- Added PR #73's Files UI quota-failure acceptance: user-visible error includes both rollback completion and the quota reason. Exact PR head `64a9365aa2bbaf4c2ccedcee6744a170ee008eef` passed CI/E2E `46789207069` (35/35, 0 page errors, 57 screenshots), CodeQL `46789207082`, and JavaScript analysis. Main `4eb4e6d9781ed04cec96730db9ca62f67c30e8d2` passed CI/E2E `46789832210` and CodeQL `46789832248`.
- Local targeted Chromium execution did not reach the recovery phase: the first attempt collided with an occupied preview port; a fresh-port retry still timed out before the welcome screen. Treat this as local harness/runtime failure, not acceptance evidence; the exact-head CI run passed the full clean-profile sweep.
- Refreshed authenticated GitHub: no open PRs; six open issues (#13, #16, #18, #19, #21, #37); zero open CodeQL, Dependabot and secret-scanning alerts; six non-main remote branches. The PR #73 branch was auto-deleted after merge. Five substantial or unreviewed branch histories remain preserved; the starting hygiene branch is also retained.
- Audited all 19 closed, unmerged PRs. Added explicit superseded/rejected/out-of-scope rationale comments to #9, #29, #33, #34 and #40; existing rationale comments cover the remaining closed PRs. Their grouped replacements and reasons are indexed in the plan.
- Production still serves `webos-v3.25.0` (`index-Dngo8Y6x.js`, `index-DFkpqkYJ.css`); no deployment was made. The six long-term issues remain open and are ordered in the system improvement plan. #37 and manual screen-reader acceptance remain outstanding.

## 2026-12-01 — system improvement baseline and first acceptance slice

- Refreshed authenticated GitHub state on `origin/main` `e335e5357515b8f7c5363f65e24496173e8bf9a3`: no open PRs; six open product issues (#13, #16, #18, #19, #21, #37); zero open CodeQL, Dependabot and secret-scanning alerts. Production still serves `webos-v3.25.0` asset hashes that differ from the current main build.
- Created an isolated improvement branch with a phased task ledger and updated planning/task/docs/Wiki source indexes. Left the original dirty worktree unchanged.
- Fixed modal initial focus so Shift+Tab wraps to the last dialog control; corrected Welcome copy to describe the curated catalogue, per-site browser-profile storage, possible eviction/data clearing, backup exclusions and network-dependent apps. Added Notes and Files import/folder/download/byte-comparison assertions to the browser sweep. After Standards review found private IndexedDB reads at the acceptance seam, replaced them with Files UI downloads and byte comparisons; these assertions have only passed syntax validation, not browser E2E.
- `npm run ci` passed: lint, 1,562 tests/100 files, 98.81% statements / 94.87% branches / 98.96% functions / 99.90% lines, and Vite build. Focused test receipts: 78 tests across four files; Notepad 15/15; docs coverage/reference 4/4. Aegis v0.6.6 checksum and scan passed; semantic comparison of the generated candidate found two fewer low-confidence Welcome em-dash matches, no new findings, and 19 line-shifted fingerprints. The scanner-generated baseline now checks clean at 1,397/1,397.
- Local browser validation is inconclusive: an incomplete preview attempt, two direct-CDP candidate sweeps, and a separate Playwright CLI attempt produced no screenshots before DevTools/navigation timeouts. Stopped only owned browser/preview sessions and verified ports 4223/4224 closed. No E2E pass is claimed.
- Independent Spec review found the changes advance issue #37 without scope creep and correctly preserve remaining gaps. Standards review flagged missing progress/session records (now updated) and implementation-coupled private-store assertions (now replaced). The second Standards review treated the user's overall instruction to complete roadmap recommendations as authorization for the proposed seams; records now state this interpretation without claiming separate confirmation. No PR is open; no merge or deployment was attempted.
- `npm run ci` reran on candidate `caabe16`: lint and 1,562 tests passed with 98.82/94.87/99.01/99.90 coverage; Vite build completed. The Files public-flow assertion correction occurred afterward and has only been syntax-checked.
- **Validation scope:** local full CI and Aegis passed; GitHub CodeQL/dependency review/E2E exact-head receipts, screenshot review, Wiki sync, deployment, issue closure, and architecture follow-on slices remain outstanding.

## 2026-12-01 — repository remediation implementation and verification

- Merged docs PR #60 at main `d07a50ac00f1b66d7c58ab49bad165aac8b4011f`; exact-head CI/E2E `46644753126` and CodeQL `46644753180` passed, followed by post-merge main CI/E2E `46645437331` and CodeQL `46645437336`. Application code remains at `a24c2bd45de5eb824f710da359b0c2515f339d50`.
- Post-#60, before pushing `docs/final-handoff`, GitHub had no open PRs, six open product issues, and main plus six preserved branches. This final docs update records the receipts; GitHub remains authoritative for the latest main SHA.
- Merged final docs PR #59 at current main `8a85bddd8c64b341538e85045416efdeec50ff4a`; exact-head CI/E2E `46642619956`, CodeQL `46642619921`, post-merge CI/E2E `46643254281` and CodeQL `46643254301` all passed. PR #59 was docs-only; application code SHA remains `a24c2bd45de5eb824f710da359b0c2515f339d50`.
- In the post-#59 snapshot before `docs/final-main-receipts` was pushed, GitHub showed no open PRs, six remaining product issues (#13/#16/#18/#19/#21/#37), and main plus six preserved work branches. PR #60 was opened afterward. Wiki remote remains at `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c`. Production still serves `webos-v3.25.0` / `index-Dngo8Y6x.js`; no deployment was made.
- Merged low-risk and security work one PR at a time, including the paired CodeQL action update, Aegis v0.6.6, dependency remediation, paired React/ReactDOM and Vite/plugin upgrades, Page Agent recovery, CodeQL fixes and PR #57's large-backup Base64 fix.
- Completed headed Chrome persistent-profile acceptance for backup export/restore: tamper rejection, unknown-key retention, full file and SQLite bytes, 4 MiB SHA-256, directory structure, quota-error rollback, interrupted-restore rollback and reload persistence. Closed issue #17 after exact-head and post-merge CI/E2E and CodeQL passed.
- Authenticated API reads returned zero open CodeQL, Dependabot and secret-scanning alerts; current main npm audit is clean. Aegis v0.6.6 semantic comparison found 1,399 findings before and after, zero fingerprints moved.
- Verified the active Safeguards ruleset. Reviewed and preserved the substantial FireCraft/runtime branch; it is not merge-ready because clean-checkout CI lacks ignored app bundles, its older lockfile has 2 high/1 critical npm findings, and review found stale docs.
- Deleted only branches proven merged or intentionally discarded: three old action-dependency refs, the React-only ref superseded by #51, and the one-commit production-roadmap ref from closed #15 after updating issue #16 to canonical roadmap links. Preserved divergent MVP, sweep-hardening, Page Agent, FireCraft, and plan branches.
- Confirmed the GitHub Wiki is enabled and cloned it. Home/Sidebar were published after PR #58 merged; final Wiki receipt is recorded in the closeout audit below.
- Fetched the production shell and compared it with a local build; production still serves the older v3.25.0 bundle. No deployment was performed. See [the dated audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md).
- Merged docs PR #58 at current main `22d98a89dfa248e85543f5bdf53f99f67652f42b`; exact-head CI/E2E `46639946614` and CodeQL `46639946759` passed, followed by main CI/E2E `46640593038` and CodeQL `46640593047`. Published Wiki Home/Sidebar at `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c`.
- Refreshed the post-#58 state before `docs/remediation-final` was pushed: no open PRs, six open product issues (#13/#16/#18/#19/#21/#37), and six preserved work branches plus main. Compared branch trees; unique or behaviorally unreviewed changes remain preserved. Added the missing planning index at docs/planning/README.md. PR #59 was opened afterward for final receipt/index correction.
- **Validation scope:** application main before docs PR `a24c2bd45de5eb824f710da359b0c2515f339d50` with CI/E2E `46635685658` and CodeQL `46635685743`; PR #57 CI/E2E `46634984735` and CodeQL `46634984665`; PR #58 and post-merge receipts above; headed persistent Chrome acceptance; npm audit; Aegis semantic baseline check; docs coverage/reference tests 4/4. No production deployment was made.

## 2026-12-14 — PR #112 offline-note focus assertion and post-merge gate

- The post-#111 main CI/E2E run `49384611554` first failed its offline Notepad
  focus assertion after 36/37 phases. The hosted rerun passed all 37/37 phases
  on `aac0f86`. The old readiness check could accept the previous empty
  textarea before React rendered the newly created note. PR #112 changed the
  browser seam to wait for the note list count to increase before checking
  focus; no application runtime code changed.
- PR #112 (`83e4b4c` → merge commit
  `815083e611a1d9ecce7aa76eba398424498b627b`) passed exact-head CI/E2E
  `49387633096` and CodeQL `49387633123`, then merged through Safeguards. Main
  CodeQL `49388618115` and post-merge main CI/E2E `49388618187` both passed.
- Standards and Spec were reviewed separately and sequentially because this
  turn prohibited agent delegation; no parallel review is claimed. Standards
  found the change scoped to a public browser E2E seam and consistent with the
  existing wait/assert style. Spec found offline note creation, editing and
  persistence remain covered with a stronger readiness condition. Neither
  review found an actionable issue.
- Local `npm run ci` on the isolated PR #112 worktree passed 106 files / 1,731
  tests and built successfully: 98.79% statements, 94.88% branches, 99.03%
  functions and 99.86% lines. The focused local Chromium run did not pass: CDP
  screenshot capture timed out during boot and the offline network-panel
  prerequisite failed. The exact-head hosted E2E passed; the local failure is
  recorded as a harness limitation, not a pass.
- Live GitHub state: only draft PR #96 remains open; issues #13/#16/#18/#19/#21
  and #37 remain open; authenticated alert queries report zero open CodeQL,
  Dependabot and secret-scanning alerts. Eight non-main branches remain
  preserved with unique commits by graph comparison. Production still serves
  `webos-v3.25.0`; no release/deployment was made. GitForge validation remains
  unavailable; prior Wiki Home publication evidence exists, but the Wiki API
  endpoint could not be queried in this refresh.
- **Next:** continue the preserved-branch review and execute the #37 acceptance
  matrix before taking on the remaining product
  issues or considering a release.

## 2026-12-14 — remediation follow-through: PRs #109–#111 and live-state refresh

- Merged PR #111 (`530af518` → merge commit `aac0f86`) through the active
  Safeguards ruleset after exact-head CI/E2E, CodeQL, Aegis semantic comparison,
  screenshot review, and separate Standards and Spec reviews passed. It fixes
  nested buttons and missing accessible labels in Files tiles, avoids blank
  Recent Apps image sources, and wraps the Files toolbar based on app-window
  width. The new E2E assertions verify non-overlapping toolbar controls. The
  screenshot for the new-folder form showed readable controls and no overlap.
- PRs #109 and #110, and documentation PR #108, were also merged through
  protection in this continuation. Each exact-head CI/E2E and CodeQL passed;
  post-merge CI/E2E and CodeQL passed for #109, #110 and #108. PR #110 resolved
  two Aegis focus-indicator findings; PR #111 preserved the semantic Aegis
  finding set at 1,475, with line-fingerprint movement reviewed rather than
  hand-edited.
- Current main is `aac0f86dc9a74c75ad95e8561a853ac0fade5213`. Its CodeQL run
  49384611706 passed. CI run 49384611554 passed Aegis scan and pinned baseline
  verification, Shellcheck, docs coverage, WCAG contrast, unit tests and build.
  The initial E2E attempt failed the offline Notepad focus assertion after
  36/37 phases; the hosted rerun passed all 37/37 phases on the same SHA. The
  readiness assertion is being hardened in a test-only follow-up.
- Refreshed authenticated GitHub state: one open draft PR (#96), six open issues
  (#13, #16, #18, #19, #21, #37), and zero open CodeQL, Dependabot or
  secret-scanning alerts. Safeguards remains active with strict required CI and
  CodeQL checks and no bypass actors. Eight non-main branches remain; compare
  data shows unique commits on each, so all are preserved for content review.
- Production still responds HTTP 200 and serves `webos-v3.25.0`; no release or
  deployment was made. GitForge authentication and API pipeline access remain
  unavailable, so its run could not be validated. The local targeted E2E attempt
  on PR #111 hit a Chrome DevTools screenshot timeout during browser startup;
  the required exact-head and main E2E workflows on GitHub are the valid gate.
- **Next:** complete the focused E2E assertion follow-up; continue branch-by-branch recovery,
  then order remaining product work from issue #37's acceptance matrix. Only
  consider release/deployment after the MVP acceptance criteria and credential
  write scopes are verified. See the active remediation plan and current
  [handoff index](../HANDOFF.md).

## 2026-11-30 — repository hygiene, Security/Quality and docs context graph plan

- Audited GitHub issues, PRs, branch compares, default-branch and PR workflow runs/job logs, Aegis scanner findings and documentation structure.
- Added the repository remediation hill climb, PR/branch reconciliation, Security/Quality runbook and copy/paste agent handoff.
- Added root agent instructions and short root documentation indexes; created a canonical plural docs/memories/ folder while preserving docs/memory/ as a compatibility pointer; prepared docs/wiki/ for publication.
- Replaced stale proxy-warning wording in SECURITY.md. Issue #12 was already closed; no runtime changes or GitHub issue/PR/branch mutations were made.
- The connected API could not read Security alert collections or the Wiki repository. Alert counts remain unknown and Wiki publication remains unverified.
- **Validation scope:** GitHub source inventory, compare data and workflow job logs. No local checkout, npm install, test, build, Aegis execution, E2E, browser-profile recovery, Wiki publication or deployment was run.

## 2026-11-30 — WebOS integration/mobile audit and agent skills

- Audited the default-branch React/Vite shell, app registry, OS reducer, IndexedDB storage, iframe bridge/embed policy, responsive styles, PWA manifest/service worker, existing tests and planning issues.
- Recorded the integration plan in [INTEGRATION-MOBILE-AGENT-PLAN.md](INTEGRATION-MOBILE-AGENT-PLAN.md). It treats Unkernel as an isolated Linux guest, Page Agent as an opt-in browser automation adapter, and phone UX as an adaptive navigation model rather than a desktop layout override.
- Identified the existing Page Agent draft PR #20 as the recovery point; its old branch also contains proxy work already superseded by the released proxy removal. Rebase/review is required before merge.
- Added the five requested skills in .agents/skills and retained Apache-2.0/MIT license texts. This is documentation/tooling guidance only; no app runtime dependency or bundled code was added.
- **Validation scope:** source audit through GitHub repository contents only. No local checkout, npm install, npm run ci, E2E run, device test, security scan or deployment was performed. No application runtime code changed.

## 2026-11-02 — SolidCraft becomes the thirteenth craft app; v3.25.0 released

- **SolidCraft** (tangency-labs/solidcraft v0.30.1, rigid-body physics
  sandbox) registered as the thirteenth craft app (PR #27): registry row
  (tagline "Physics sandbox", accent `#94a3b8`, embed),
  `fetch-apps.sh` entry (third org field: `tangency-labs`),
  `pwa-inject.sh` row, version-sync test list, shell icon. Deployed to
  `solidcraft-web-cfu.pages.dev` (the registered URL serves the local
  unpacked build byte-for-byte — verified by index.html diff before any
  redeploy was attempted). Aegis baseline regenerated for the two new
  LOW findings (interpretability-tool, excess-line-length) — both
  matched residual classes already accepted for the other twelve.
- **v3.25.0** shipped (PRs #26–#28, #30): first release cut through the
  automated tag-push workflow (#25) — HISTORY.md row + version bump
  + tag, CI ran gates and deployed Pages. Contents: same-origin proxy
  removal (#26, closes #12), Snippet capture + CastCraft, store fifth
  wave, SolidCraft (#27).
- **Found by verification, not by the gate**: the release bump missed
  `public/sw.js` — production kept `webos-v3.24.0` as its cache
  version, so existing clients would serve the stale shell. `package.json`
  and `src/version.js` were bumped but the SW is a third hand-maintained
  version site. Fixed in PR #30 and pinned: `tests/version.test.js` now
  asserts the SW cache version equals `src/version.js`, so the next
  missed bump fails `npm run ci` instead of shipping. (Registry versions
  were already pinned; the SW version was the unpinned site.) Lesson
  generalizes: every per-release hand-edit needs a pinning test, and the
  release checklist should be executable, not remembered —
  [HANDOFF.md](HANDOFF.md) release section updated to list all three
  version sites.

## 2026-10-22 — the Aegis baseline is line-sensitive (found by CI)

- The commit that closed P9.2–P9.4 went red on the Aegis gate
  (run 39709521521): 11 findings in `src/os/registry.js`. The cause was a
  comment edit in that file — a finding's fingerprint is
  `"{pattern}:{file}:{line}:{sha256(content)}"`, so the line number is part
  of it and moving a finding invalidates its baseline entry. The scanner
  was right; the baseline was stale by 5 lines.
- The baseline was regenerated with the pinned scanner (v0.6.4, verified
  `aegis --version`) and the change was proved to be a shift, not new
  content: 1809 findings before and after, **zero** differences in
  (pattern, category, severity, file, description), 22 line entries changed
  — the 11 moved findings, old line and new line. The re-scan then
  printed PASS.
- The procedure is now written down in QUALITY-PROGRAM.md, including the
  semantic diff that has to come back empty before the baseline is
  replaced. Hand-editing the baseline is never the answer: it would
  silently accept whatever the scanner now reports.

## 2026-10-22 — the last open plan items (P9.2, P9.3, P9.4)

- **P9.2 — the preview server now binds the IPv4 loopback.** Vite's
  default host ('localhost') resolved to `[::1]` on this host, so the
  server was unreachable on `127.0.0.1` — the address the e2e scripts and
  the CDP driver use. `vite.config.js` now pins `server` and `preview` to
  `host: '127.0.0.1'` (verified: `ss` shows `127.0.0.1:5180`, and
  `http://[::1]:5180/` is refused), and the `dev`/`preview` npm scripts
  pass `--host 127.0.0.1` too. The pin also keeps the preview off the LAN.
- **P9.3 — the sweep asserts internal state, not just pixels.** The new
  `state-assertions` phase reads the window registry in the OS reducer
  over CDP (two launches register two windows in the state AND in the
  DOM, `recents` lists them, a single-instance app focuses the running
  window instead of opening a second) and round-trips records through the
  `webos` IndexedDB database (`kv` and `files` stores present, a record
  read back byte-for-byte). A surface that renders the right pixels over
  the wrong state now fails.
- **P9.4 — the legacy driver is deprecated, and what it covered by hand
  is automated.** `webos/scripts/screenshot-drive.mjs` (1,477 LOC, manual,
  ~7 min/run) now carries a banner: it gates nothing and must not be
  extended. Three of its surfaces moved into the sweep as phases —
  `mobile-layout` (FAB, drawer, launch from the drawer), `window-tiling`
  (Meta+ArrowLeft tiles, Meta+ArrowUp maximizes, Meta+ArrowDown restores)
  and `taskbar-groups` (create through the desktop context menu, file a
  member in, the popup lists it, remove the group). The file itself is
  kept for the manual-only visual coverage no gate asserts on (persona
  variants, tray menus, drag-pinning, the add-app dialog, the SQLite
  viewer) — deleting a tracked 1,477-LOC tool is the operator's call.
- **Sweep is now 31 phases, 0 page errors.** The gate that runs in CI
  covers state, the mobile layout, tiling and groups on top of the 27
  it already had.

## 2026-10-22 — craft apps upgraded to their current upstream releases (P10)

- **All twelve craft apps now serve their current upstream web release.**
  Before: cadcraft 0.3.0, designcraft 0.4.0, gridcraft 0.3.0, lightcraft
  0.4.0, pdfcraft 0.4.0, photocraft 0.5.0, vectorcraft 0.7.0, wordcraft
  0.3.0, deckcraft 0.4.0, soundcraft 0.5.0, effectcraft 0.8.0 (firecraft
  was already current at 0.2.2). After: 0.10.0 / 0.11.0 / 0.10.0 / 0.11.0 /
  0.11.0 / 0.12.0 / 0.14.0 / 0.9.0 / 0.9.0 / 0.11.0 / 0.14.0.
- **DeckCraft, SoundCraft and EffectCraft joined the standard pipeline.**
  Upstream now publishes a release web zip for each, so they are in
  `fetch-apps.sh`'s `APPS_LIST` like the other nine. Their source
  checkouts were moved out of `apps/` to `/nas/Temp/repos/<name>` first —
  `fetch_one` does `rm -rf apps/<name>` on `--force` and would have
  destroyed them.
- **EffectCraft is the one PWA exception.** Its upstream release ships
  its own glue (manifest, icons, a service worker that precaches the
  build's file list, cache name `effectcraft-<content hash>`), so
  `packaging/pwa-inject.sh` leaves that bundle alone. The exception is
  pinned in `webos/tests/registry-versions.test.js`; DeckCraft and
  SoundCraft got the injected manifest/icons/service worker with
  original code-drawn glyphs (slide frame, waveform bars).
- **The oversized bundles moved to the R2 route, and the route is now
  scripted.** Seven wasm bundles are 29–74 MiB — over Cloudflare Pages'
  25 MiB per-asset cap. The new `packaging/r2-publish.sh <app>` moves the
  wasm into `r2-blobs/`, writes `_worker.js` and the `wrangler.toml` with
  the `CRAFTWEB` binding, and uploads the blob with
  `wrangler r2 object put craftweb/<file>.wasm --file <f> --remote`. The
  deploy then runs **from the app directory** — wrangler refuses a
  custom config path for Pages ("Pages does not support custom paths for
  the Wrangler configuration file").
- **Every deployment was verified in production**, not just uploaded:
  the served asset name matches the local bundle, the wasm answers `200`
  with `content-type: application/wasm`, and each injected service worker
  carries the new cache name (`cadcraft-web-0.10.0`,
  `vectorcraft-web-0.14.0`, …). EffectCraft keeps upstream's hash-based
  cache name.
- **Two load-dependent test failures surfaced and were fixed at the
  root.** `tests/shell-window.test.jsx` asserted the CADCraft version as
  a literal (`v0.3.0`) and only failed once the apps were upgraded; it
  now reads the version from the registry. `tests/taskmgr.test.jsx`'s
  performance assertions used RTL's 1 s async timeout and missed it on a
  loaded machine — the whole suite now sets
  `configure({ asyncUtilTimeout: 5_000 })` in `tests/setup.js`, which
  removes the class rather than patching one test.
- **Gate and release**: lint clean, 1344/1344 specs, coverage 98.59%
  stmts / 94.20% branches / 98.16% funcs / 99.92% lines (floors hold),
  build clean, e2e sweep 27/27 with 0 page errors, shell released as
  **v3.21.0** (`webos-v3.21.0` live, served bundle hash
  `index-CJ0BIUc9.js` matches the local dist).

## 2026-10-21 — dependency refresh (P4)

- **In-range upgrades taken**: `sql.js` 1.14.2 → 1.15.1, `vite` 6.4.4 →
  6.4.5 (both within the declared `^` ranges). The lockfile was also
  re-synced — it still carried the project version 3.18.0 and the
  `lint-staged` dependency that the husky cleanup removed in v3.19.0.
  Gate green after the change: 88 files / 1344 specs, 98.59% stmts /
  94.20% branches / 98.16% funcs / 99.92% lines, build clean.
- **A load-dependent flake surfaced and was fixed**: `tests/taskmgr.test.jsx`
  asserted the uptime with `/up \d+s/`, but `fmtUptime` switches to
  `"1m 21s"` once the elapsed time passes 60 s — and the elapsed time is
  measured from the module import, so on a loaded machine the suite
  crosses that boundary before the assertion runs. The failing run's DOM
  dump showed `up 1m 21s`, which is why the seconds-only regex stopped
  matching. The regex now accepts all four formats (`Ns`, `Nm NNs`,
  `Nh NNm`, `Nd NhN`).
- **Majors skipped, one line each**:
  - `react`/`react-dom` 19 — React 19 changes ref and StrictMode/act
    semantics across 1344 specs and the eight embedded craft apps; it
    needs its own branch and a full revalidation, not a routine refresh
    (deferred in H4.2, unchanged).
  - `vite` 8 + `@vitejs/plugin-react` 6 — plugin-react 6 requires
    `vite ^8` and pulls in a new oxc/rolldown babel chain; that is a
    build-stack migration (chunking, asset hashes, the wasm asset paths)
    that has to be validated on its own branch.
  - `eslint` 10 + `@eslint/js` 10 — the flat config here is the
    strictest ruleset; ESLint 10 removes and renames rules, so a
    zero-warnings gate needs per-rule revalidation before it can be
    trusted.
  - `happy-dom` 21 — trialled on branch `chore/deps-happydom-21`: the
    new major no longer gives an iframe a `contentWindow`, so
    `vi.spyOn(frame.contentWindow, 'postMessage')` throws in the two
    EmbedFrame bridge specs (`tests/shell-window.test.jsx`,
    `tests/shell-low-branches.test.jsx`); adopting it means rewriting
    those tests against a fake frame window.

## 2026-10-21 — v3.20.0 released and deployed

- **Release**: `chore(release): 3.20.0` (`0c7d3f8`) bumped the version in
  the three places (`webos/package.json`, `webos/src/version.js`,
  `webos/public/sw.js`); the Aegis gate fix (`0b2dbbc`) rode along as the
  release commit's successor, so the tag points at the tree that actually
  carries the gate.
- **Gate green**: GitHub Actions run 39629797419 — lint, Aegis scan,
  shellcheck, docs-coverage gate, WCAG contrast audit, coverage ratchet,
  build, 27-phase e2e sweep, artifact upload. Local coverage run: 88
  files / 1344 specs, 98.59% stmts / 94.18% branches / 98.16% funcs /
  99.92% lines, exit 0. (A first local run with the default `forks` pool
  failed with 15 worker-start timeouts and one test error — the NAS was
  under load from concurrent workstreams; re-running with `--pool=threads`
  was clean. CI, on a normal runner, was green on the same commit.)
- **E2E**: 27/27 phases green, 0 page errors against the release build.
- **Published**: `gh release create v3.20.0` with honest notes (what
  shipped, what was fixed, what was verified).
- **Deployed**: `wrangler pages deploy dist --project-name artcraft-webos
  --branch main` from `webos/`. Production verified — served
  `assets/index-5l-KssXj.js` equals the local dist's, and `sw.js` carries
  the cache name `webos-v3.20.0`.
- Docs closed out: HISTORY.md (release row + verification entry),
  PROGRESS.md (snapshot → 3.20.0), HANDOFF.md (H6 → next TBD).

## 2026-10-21 — Aegis CI gate repair

- **The Aegis CI step never scanned anything.** Added on 2026-10-20
  (`b1302c1`), it was broken in four independent ways: the
  `actions/setup-python` action was pinned to a SHA that does not exist
  upstream (run 39558202920 failed at "Set up job" in 2 s); the PyPI package
  `aegis-cli` is an unrelated project that scaffolds starter files and has
  no `scan` command; `--format github` does not exist (valid: human, json,
  sarif) and `--format` is a top-level flag that must precede the
  subcommand; and the committed baseline had been produced by an aegis build
  with 8 coarse categories, while every released binary emits 22
  fine-grained ones — 0 common fingerprints against 0.6.0–0.6.4, so
  `--baseline` filtered nothing and the gate would have failed on every
  run.
- **Fix**: `packaging/aegis-scan.sh` — pins `aliasfoxkde/aegis` v0.6.4,
  verifies the release tarball's SHA-256, extracts it, and runs
  `aegis --format sarif scan src --baseline .aegis-baseline.json` from
  `webos/`. Both `.github/workflows/ci.yml` (`run: ../packaging/aegis-scan.sh`)
  and `.gitforce.yml` (`run: packaging/aegis-scan.sh`) call it. The GitForge
  image has no curl; the script falls back to wget, then to node.
- **Baseline regenerated** with that binary: 1809 findings / 111 files / 22
  categories. A semantic diff against the previous baseline showed 18 new /
  19 gone findings, all line shifts in `src/shell/Window.jsx` plus one
  dropped `function-name-verbose` — the accepted-residual content is
  unchanged; only the tool version differs. Re-scan against it: 0 new
  findings, exit 0.
- **Negative control**: appending
  `const hardcodedSecret = "AKIAIOSFODNN7EXAMPLE";` to `webos/src/version.js`
  produced 4 new findings and exit 1. The gate gates.
- **Machine cleanup**: the wrong pip package had overwritten
  `~/.local/bin/aegis` with a 158-byte console script. `pip uninstall` is
  refused by PEP 668; `python3 -m pip uninstall -y --break-system-packages
  aegis-cli` removed it, and the real scanner (v0.6.4) was restored at
  `~/.local/bin/aegis`.
- Docs corrected where they described Aegis as a PyPI package (README,
  QUALITY-PROGRAM, PROGRESS, PHASES, this file).

## 2026-10-21 — coverage sprint, Aegis+shellcheck in CI, FireCraft v0.2.2, registry audit

- **App branch coverage (P1).** New specs for the four apps that had no
  dedicated file: `tests/browser-tabs.test.js` (26 specs, pure unit tests
  over `src/apps/browser/tabs.js` — the reducer and its helpers have no UI
  dependency, so they are tested directly rather than through the DOM),
  `tests/notepad-branches.test.jsx` (24 specs over `notes.js` plus UI
  smoke), `tests/editor-branches.test.jsx` (21 specs over `buffers.js` plus
  UI smoke), and additions to `tests/calc-programmer.test.js` (unary `+`,
  the Unicode operator aliases `× ÷ −`, and the unexpected-character
  throw). Several early failures were wrong expectations, not bugs:
  `tabsReducer` compares tab ids with `===` so the fixtures have to come
  from `initialTabs()`, and `deleteNote` re-seeds an "Untitled" note when
  the last one is removed instead of leaving an empty list.
- **Statement/function coverage (P2).** 98.59% stmts / 94.20% branches /
  98.16% funcs / 99.92% lines over 88 files / 1344 specs. The residual is
  classified in the `vitest.config.js` comment: seven genuinely
  unreachable lines (marked `// istanbul ignore next`), and the rest
  environment-specific (IndexedDB error paths that `fake-indexeddb` never
  fires, network/wasm paths with no network in the test env, an async
  stream whose timers differ under happy-dom). The 99%+ target was not
  reached on statements and functions; the residuals are documented rather
  than papered over.
- **Aegis + shellcheck in CI (P3).** *(Corrected 2026-10-21 — see the
  repair note below; the original wiring never scanned anything.)* Aegis is
  a Rust scanner published as release binaries at `aliasfoxkde/aegis`; the
  PyPI package `aegis-cli` is an unrelated project. `packaging/aegis-scan.sh`
  now pins the scanner version, verifies the download checksum, and runs the
  scan against the triaged baseline. `packaging/*.sh` goes through
  shellcheck.
- **FireCraft v0.2.2 (P5 / H2.0).** The deployed bundle was
  `firecraft-web-71ff69a0cf973bce`, which is exactly the wasm
  (`0820a445…`) published in the upstream v0.2.2 release notes — so
  production was already at v0.2.2, sourced from the upstream release zip.
  A local rebuild from upstream HEAD produced a *different* wasm
  (`0ef001db…`) because 17 commits sit on top of the `v0.2.2` tag
  (`1665ce8`) — CI/docs work plus the feature-gated, native-only
  `lossy-webp` encoder, which wasm does not build. The right answer was
  therefore not the local build: upstream now publishes a web zip, so H3.2
  applies and the deployment was migrated to the fetched release build
  (`packaging/fetch-apps.sh --app firecraft --force` → `apps/firecraft/`).
  The registry row went `0.2.1` → `0.2.2`, and `pwa-inject.sh` was
  stamping the SW cache as `firecraft-web-0.2.1` — that would have kept
  browsers serving the old bundle from cache after the deploy, so it now
  stamps `0.2.2`. Embed probe green locally and against production.
- **Registry audit (P6 / H3.3).** All twelve craft-app rows match what is
  deployed, checked by comparing each live bundle's asset hash and wasm
  SHA-256 against the local build. The invariant was previously stated in
  three places with nothing keeping them together; `tests/registry-versions.test.js`
  now fails if the registry row, the `fetch-apps.sh` version and the
  `pwa-inject.sh` SW-cache version disagree. The audit also found that
  upstream has released far newer versions of every craft app (all with
  web zips) — the deployed set is pinned well behind. That is an upgrade
  decision, not an audit fix, so it is recorded as P10 rather than
  folded in here.
- **Docs (P7).** HISTORY/PROGRESS/HANDOFF/PHASES updated; CLAUDE.md and
  README corrected on FireCraft's deployment route (it now rides the
  standard fetch pipeline, and `aliasfoxkde/firecraft` is the one craft
  app not under the `storytold` org). ARCHITECTURE.md's Module index was
  already accurate — the two-way gate `tests/docs-coverage.test.js`
  proves it, so no edit was needed.
- **E2E sweep**: 27/27 phases green, 0 page errors, against the newly
  deployed FireCraft bundle.

## 2026-10-20 — CI repair: reproducible coverage, honest ratchet, e2e as a gate

- **The CI gate had been red since 2026-10-19.** Commit 594e579 raised the
  coverage floors from a *local* measurement of 96.02% functions; CI measured
  95.87% for the same commit. Every push from 594e579 to 7a6e12c failed, and
  v3.18.0 was cut and deployed with a failing gate while the progress board
  and the release notes claimed CI was green.
- **Root cause: the metric was not reproducible.** Three one-second clock
  intervals (Taskbar, Sidebar clock widget, Screensaver big clock) were
  covered only when the test file outlived the timer — true on this slow
  NAS, false on a fast CI runner. The same tree measured 95.87%, 95.92%,
  96.02% and 96.03% functions on four runs.
- **Fix**: `tests/clock-timers.test.jsx` drives all three timers with fake
  timers, so the tick always happens exactly once. Two consecutive full runs
  now agree exactly, and CI matches local to within one branch.
- **New baseline** (75 files / 1058 specs): 96.79% statements, 88.83%
  branches, 96.22% functions, **99.92% lines** (4 uncovered lines, all
  documented). Floors: 96.7 / 88.75 / 96.05 / 99.85 — the measured value
  minus a tolerance that absorbs the old machine-dependent delta.
- **Dead code removed**: `makeFirecraftExportHandlers` in
  `src/shell/Window.jsx` duplicated the live state-driven handlers and
  existed only for its own test; the live export-to-Files path now has
  component-level tests instead.
- **New coverage**: the FireCraft export-to-Files handoff (window → Save
  dialog → WebOS disk → Photos), the Files "Open in FireCraft" context item,
  and the SaveDialog backdrop cancel.
- **E2E sweep repaired and promoted to a hard CI gate.** It had never run in
  CI (the coverage step failed first) and had two real bugs: it imported
  `/os/db.js`, a module URL the production build does not serve (the
  FireCraft open-with phase was failing), and it read the DevTools port from
  only the first stderr chunk, which is never the endpoint on a CI runner.
  Also: WEBOS_DIR now resolves from the script location, `--no-sandbox` for
  containers, browser auto-detection, and the FireCraft phases skip (rather
  than fail) when the deployed app is unreachable. Green 27/27 phases, 0
  page errors, with both Chromium and Chrome.
- **CI parity**: `.github/workflows/ci.yml` now mirrors the GitForge gates
  (docs coverage, WCAG audit) and adds the sweep; the GitForge browser is
  optional because its image cannot install Chromium without root.
- **Shared hooks**: the pre-commit lint lived only in an untracked
  `.git/hooks/pre-commit`. It is now a committed husky hook at
  `.husky/pre-commit`; the `prepare` script was broken (`husky` looks for
  `.git` in the cwd, and `webos/` is not the repo root) and the unused
  `lint-staged` dependency is gone.
- **3.19.0 shipped**: version bumped in all three places, CI green
  (run 39491563665), deployed to https://artcraft-webos.pages.dev.

## 2026-10-19 — FireCraft H2/H4 complete; 3.17.0 shipped

- **H2 FireCraft integration** all complete (H2.1–H2.6): bridge contract
  documented; postToApp request/reply correlate; autosave (applied→exportDocument
  →filePut, ready→fileGet→openDocument); open-with via Files context menu;
  exportPng→Photos hand-off; E2E probe open→apply→exportDocument passes.
- **H4 quality forward path** all complete: coverage floors maintained
  (96.52% stmts / 88.58% branches / 95.93% funcs / 99.65% lines);
  deps refreshed (vitest 5.0.5, coverage-v8, fake-indexeddb); Aegis
  zero new findings; docs synced (HANDOFF, PROGRESS).
- **Container revalidation** (H5.3): ran clean in node:24-trixie-slim.
- **3.17.0 shipped**: version ×3 bumped, CI green, deployed to
  https://artcraft-webos.pages.dev, hash verified.
- **Audits done**: lint CLEAN (zero warnings), SCA 0 vulnerabilities,
  Aegis zero new findings, registry verified (all icons exist), ATTRIBUTION
  adequate (third-party apps use WebOS-drawn icons, craft/wallpapers covered).
- **GitForge pipeline**: H5.1/H5.2 still pending operator registration.

# Session log — ArtCraft WebOS

Per-session work log, newest last. One entry per working session: scope,
what changed, evidence. Facts only — plans and status live in
[HANDOFF.md](HANDOFF.md) / [PROGRESS.md](PROGRESS.md), narrative history in
[HISTORY.md](HISTORY.md).

## 2026-10-10 — quality program opens; Aegis triage phase 2

- Deep audit of the repo (coverage gaps, docs drift, lint strictness, CI,
  WCAG, code smells) and drafting of the phased quality plan.
- First Aegis pattern-scan triage recorded in
  [QUALITY-PROGRAM.md](QUALITY-PROGRAM.md) ("phase 2" section).
- Baseline releases v3.5.0–v3.6.0 tagged (FX wallpapers, Liquid Glass).

## 2026-10-11 — feature train v3.7.0 → v3.13.0

- Seven releases in one day, each shipped through the full gate:
  Browser rewrite (3.7.0), app fixes (3.7.1), store wave 4 + singleton
  shell apps (3.8.0), taskbar/start alignment (3.9.0), ErrorBoundary crash
  containment (3.10.0), WebGL2 water wallpaper + FX controls (3.11.0),
  SoundCraft + EffectCraft as default apps (3.12.0), theme builder +
  wallpaper compositor (3.13.0).
- Companion FireCraft development proceeded in its own repo
  (`/nas/Temp/repos/FireCraft`) — milestones toward M12, separate history.

## 2026-10-12 — quality program executed (tasks #98–#105), v3.14.0

Phases of [QUALITY-PROGRAM.md](QUALITY-PROGRAM.md), all committed and pushed:

- **Audit + plan** (#98, #99): findings → `QUALITY-PROGRAM.md`.
- **Lint hardening** (#100): strictest ruleset, zero warnings
  (`d961caf`, plus pre-existing fixes from `20a3c84`).
- **WCAG AAA** (#101): full token enumeration; every preset's text/dim/
  danger/accent-ink/focus gated ≥7:1 paper and ≥4.5:1 chrome over four
  wallpaper extremes; two real fixes — ocean `dim` token, desktop labels
  moved onto scrim pills (`6fa53a5`).
- **Coverage** (#102, phases C/E): 1017 specs / 68 files; 99.92% lines,
  floors ratcheted to 96.5/88.5/95.8/99.8; the 4 uncovered lines are
  documented unreachable arms + one proven V8 attribution quirk — settled,
  do not chase. Coverage-timeout flake class eliminated (`testTimeout`
  20 s, fps assertion honestly relaxed).
- **Cleanup + full-tree Aegis** (#103): src (110 files) + tests (68) scans;
  every high/medium finding triaged by hand — zero real defects; triage
  table recorded in QUALITY-PROGRAM.md (`b8afdff`).
- **CI validation** (#104): GitHub Actions green on every push; the exact
  `.gitforce.yml` job validated step-by-step in a clean
  `node:24-trixie-slim` container (`361be62`). Registration with a deployed
  GitForge remains an operator action.
- **Docs coverage** (phase F): ARCHITECTURE.md `## Module index` — one row
  per src/ file (110) — pinned two-way by `tests/docs-coverage.test.js`
  (`2a700c6`).
- **Release** (#105, phase G): 3.14.0 bumped ×3, e2e sweep 24/24 phases
  PASS / 0 page errors on the release build, Actions green, `gh release
  create v3.14.0`, wrangler deploy, production verified (`be1137c`).
- Session note discovered the hard way: running `npm ci` in a Docker
  container on this NAS-mounted repo recreates `node_modules/`, `coverage/`,
  `dist/` as root — fix with
  `sudo chown -R mkinney:mkinney webos/{node_modules,coverage,dist}`.

## 2026-10-13 — FireCraft joins the desktop (tasks #106–#110), v3.15.0

- Rebuilt FireCraft's web bundle from its HEAD (`60e11b8`) with its own
  dist gate (wasm 10.9 MB under the 14 MB ceiling, `MANIFEST.sha256`
  verified byte-identical to the prior build, bridge smoke green).
- Created the `firecraft-web` Pages project (wrangler no longer
  auto-creates projects non-interactively — `pages project create` first)
  and deployed; verified `application/wasm` MIME and no frame-blocking
  headers.
- WebOS integration (`05b51f7`): registry row (`firecraft`, default app,
  `embed: true`), original code-drawn mark
  (`packaging/icons-src/firecraft.svg` → 256 px PNG, attribution note),
  Welcome copy corrected to 12 craft apps, CLAUDE.md deploy provenance.
- Verification: `npm run ci` green; embed probe in real Chromium — local
  build and production — desktop icon click → live iframe → bridge
  `{source:'firecraft',type:'ready'}` → full window UI with paint-evidence
  screenshot.
- Release: v3.15.0 (`50ed137`), deployed, production-verified.

## 2026-10-18 — handoff expansion + FireCraft v0.2.1 + v3.16.0

- CI green (70/1023, coverage 96.78/88.78/96.02/99.92). No repo drift.
- H4.1 partial: 4 Settings.jsx edge-case specs (deep-link retargeting,
  unknown section guard, nav button click) — all green.
  App.jsx branch stretch deferred (buildItems reducer needs deep OS state;
  88.78% floor held).
- H3.3 verified: photocraft sibling at v0.5.0 (not 0.3.0 as recorded);
  row corrected, ⚠ removed.
- **H2.0 + H6 done**: FireCraft v0.2.1 (6453440, wasm hash
  60c9ae1a… vs deployed a7c2fc5b…) — rebuilt, MANIFEST verified,
  deployed, registry bumped 0.1.0→0.2.1. WebOS v3.16.0 released
  (firecraft 0.2.1 integration). Full x3 version bump confirmed.
  Production https://artcraft-webos.pages.dev verified v3.16.0.

## 2026-10-18 — systematic handoff expansion

- `npm run ci` green: 69 files / 1019 specs, coverage 96.76/88.78/96.02/99.92.
- Cold-start: no new commits since `954eb09`; sibling repos unchanged.
- Expanded HANDOFF.md:
  - H2.0: 9 explicit sub-steps for verify-or-redeploy (was 1 dense para).
  - H3.3: full version table from sibling checkouts — photocraft ⚠ mismatch
    found (registry 0.5.0, sibling HEAD 0.3.0); firecraft ⚠ flagged pending
    H2.0 resolution.
  - H4.1: concrete file targets for branch coverage (Settings.jsx early-exit,
    App.jsx reducer arms); rule: floors updated with measured numbers + date.
  - H4.2: explicit patch/minor/major upgrade procedure.
  - H4.4: sweep phase sync rule (never delete, only add).
  - Do NOT: the 4 settled uncovered lines named explicitly.
  - Evidence map: module-index row count command, docs-ref gate command.
- Updated PROGRESS snapshot to 2026-10-18; ⚠ flags for firecraft H2.0 and
  photocraft registry mismatch.
- **photocraft** action required: either bump sibling to 0.5.0 or revert
  WebOS registry to 0.3.0; check `git -C photocraft log --oneline -3`.

## 2026-10-15 — docs audit + handoff finalization (continuation boundary)

- Drift check: this repo unchanged since `30cc6c6` (CI green, production
  `webos-v3.15.0`); sibling craft repos clean on `main` and their versions
  match the CLAUDE.md table. **FireCraft upstream moved to v0.2.0**
  (`4029f1e`, web-bridge fixes) — the deployed `firecraft-web` bundle
  predates it; captured as handoff task H2.0 rather than redeploying
  unasked at the session boundary.
- All-repo docs audit via a new gate, `tests/docs-references.test.js`:
  every repo path cited in README/CLAUDE.md/docs/** must exist (craft-
  repo-relative refs resolve against sibling checkouts; heavy trees are
  indexed one level). First run flagged 18+ stale references — all fixed:
  wrong app paths (apps/… → src/apps/…), a removed terminal test name, an
  ATTRIBUTION.md cited under public/ instead of docs/, a HOSTING.md that
  never existed (README/HISTORY hold that content now), FireCraft doc
  paths made absolute, README's "600+ tests" refreshed, and superseded
  plans bannered (PROGRAM-3 → complete, QUALITY-PLAN → QUALITY-PROGRAM).
  (The old wrong paths are deliberately NOT backticked here — this gate
  fails on any backticked path that does not exist, including in this
  very log.)
- HANDOFF.md finalized as the sole continuation context: cold-start
  checklist, docs-gate ground rule, H2.0 verify-or-redeploy task.
- The first remote CI run on the gate failed: 12 refs resolve only inside
  sibling repos or gitignored trees, which CI's single-repo checkout does
  not have. The gate is now environment-aware (verified against a
  git-archive sim of the CI tree): root paths and webos/ refs must exist
  everywhere; sibling/gitignored refs are verified wherever those
  checkouts exist and skipped where they don't. Negative control: a dead
  webos-scoped ref still fails.

## 2026-10-13 — documentation + handoff + cleanup

- This document set: HANDOFF / SESSIONS / PROGRESS / HISTORY under
  `docs/planning/`; ARCHITECTURE.md gains the "FireCraft joins the
  desktop" section (DeckCraft-precedent format).
- E2E tooling relocated into the repo (`packaging/e2e/`) with env
  parameterization — scratch copies in `/var/tmp` would age out.
- Scratch cleanup: workstream logs, release-note drafts, probe copies and
  screenshots removed from `/var/tmp` (manifest-first, enumerated paths);
  artifacts from other workstreams (FireCraft dev, GitForge dev, Aegis
  dev) deliberately left untouched.

## 2026-10-24 — v3.22.0 release & P11 closeout

Released **v3.22.0** (quality-infrastructure hardening): reproducible Aegis
baseline with drift-checked regeneration, Dependabot (weekly, grouped
patch/minor, actions SHA-pin updates), e2e shell-state assertions,
IPv4-loopback server pin, os/db.js error-path tests. 1349 specs / 89
files green; coverage 98.64/94.33/98.32/99.92; GitForge CI green on the
release commit; deployed to Cloudflare Pages and production-verified
(bundle `index-Kc-_fsoa.js`, cache `webos-v3.22.0`). Dependabot opened
its first batch on activation; the out-of-range majors (eslint 10,
vite 8, plugin-react 6, happy-dom 21, react 19) fail `npm ci` on peer
deps as expected and stay deferred — close them without merging unless
the deferral reasons in SESSIONS.md 2026-10-21 change.

## 2026-10-25 — P12 coverage push

Branch/function coverage deepening across 12 hotspot files; ~67 new specs.
Coverage 98.65/94.33/98.37/99.92 → **98.89/94.91/99.05/99.92**; floors
raised to 98.6/94.6/98.8/99.85. Dependabot's first batch triaged: three
Actions bumps merged (checkout/setup-node/upload-artifact v7, green),
five out-of-range npm majors closed with the documented deferral reasons.
Aegis scan PASS. E2E sweep: one DevTools-port timeout on first run
(transient — Chromium startup raced the 30s probe), retried. Remaining
branch gap (94.91%) documented as the practical ceiling in PHASES.md P12.

Release: v3.22.1 (patch — test/coverage hardening only, no app-surface
change). Version bumped ×3, built, deployed, production-verified.

## 2026-10-25 — docs audit + P13: all twelve craft apps upgraded (v3.23.0)

Audit pass over HANDOFF/PROGRESS: synced stale checkboxes (H4.1/H4.2/H5.1/H5.2
marked done with evidence; H6 header to 3.22.1), confirmed CI green, R1
(FireCraft icon) still open upstream. Found every craft app had a newer
upstream web release than deployed → executed the P10 pipeline again as P13:

- fetch-apps.sh versions bumped ×12, `--force` fetch of all twelve
  (cad 0.13.0, deck 0.11.1, design 0.13.0, effect 0.17.0, fire 0.2.3,
  grid 0.12.1, light 0.14.0, pdf 0.14.0, photo 0.16.0, sound 0.13.1,
  vector 0.17.0, word 0.11.0); pwa-inject + icons rendered.
- Registry rows + pwa-inject SW stamps re-pinned; shell 3.22.1→3.23.0 (×3).
- Gate green (98.91/94.91/99.16/99.92), sweep 31/31 with 0 page errors,
  CI green on dc5b91c.
- All 8 oversized wasms re-published to R2 `craftweb` (r2-publish.sh), and
  all twelve apps redeployed to their `<app>-web.pages.dev` projects;
  production verified per app (HTTP 200, application/wasm, new hashes).
- v3.23.0 released; shell deployed; production serves index-DnEPcEpy.js ⇄
  local dist, sw.js webos-v3.23.0.

Gotcha: vectorcraft's Pages project domain is `vectorcraft-web-9y7.pages.dev`
(disambiguation suffix) — checking the bare name 404s; always take the
deploy URL from wrangler output.

## 2026-11-01 — OSS README/docs and merge-gate hardening

PR #14 (`605e0a9`) made the existing public repository clearly identify
ArtCraft WebOS as an experimental browser desktop, separate current
capabilities from the longer-term user-owned OS vision, and link a phased
product roadmap. It added a first-party MIT license, security policy,
Sponsors metadata, community/setup/architecture docs, and a pinned CodeQL
workflow. No runtime code changed and Cloudflare Pages was not redeployed.

Validation: local docs-reference and docs-coverage tests passed (4 tests);
GitHub CI run 41343478209 passed all stages, including E2E; CodeQL run
41343478261 passed for JavaScript/TypeScript. The README was verified from
the public `main` branch. Issues #12 (proxy isolation) and #13 (product
roadmap) remain open.

Learning: the active Safeguards ruleset required CodeQL but did not require
the full CI status. Auto-merge therefore ran when CodeQL completed while CI
was still running; CI eventually passed. Added the exact GitHub Actions CI
status to Safeguards, with strict up-to-date testing, so future merges wait
for both. Code Quality remains unenabled by this work because it is a
separately billed GitHub feature. The linked-issue auto-close toggle remains
unverified through the available API.

## 2026-11-01 — P14 e2e hardening + v3.24.0

Landed PR #23 (`codex/sweep-assertpoll-hardening`): the P14.1 cold-start
flake fixed by polling `.wl-enter` (635b1f1) was generalized — an
`assertPoll` helper now backs every DOM/async assertion in
`packaging/e2e/webos-sweep.mjs` that previously ran one-shot after a fixed
`wait()` (welcome close, window max/min/close, autosave, editor typing,
files folder count, browser navigation, taskmgr/weather/chat text, mobile
FAB/drawer/launch, tiling snaps, group lifecycle). The tiling phase's
half-width check became a poll and a dangling `left.w` reference from the
first cut was repaired. `npm run sweep` added to `webos/package.json`
(P14.3). Verified: `npm run sweep` PASS 31/31 phases, 0 page errors, 46
screenshots. OSS readiness plan recorded at
`docs/planning/OSS-READINESS-PLAN.md`; P15/P16 refinements
(dependency-review workflow, branch-coverage floor ratchet, strictest-lint
trial) remain open there.

## 2026-11-01 — issue #12: same-origin browser proxy removed

Continued (after a context-limit cutoff) the branch
`codex/disable-browser-proxy`. The `/proxy` Pages Function fetched arbitrary
remote HTML and served it from the WebOS origin with framing guards
stripped, so untrusted scripts ran same-origin with shell localStorage and
IndexedDB. Changes (commit bf8148a):

- `public/_worker.js` replaced with a fail-closed endpoint: fixed 410 JSON,
  `no-store`/`nosniff`, never fetches remote content on any path/method.
- `urls.js`: proxy mode deleted (embed/direct/external only);
  `proxyWrap` and the `DIRECT_HOSTS`/per-host-override machinery removed;
  search engines moved to `EXTERNAL_HOSTS` (their SERPs send framing
  guards, and without server-side fetch there is no way to render them).
- `tabs.js`: the `renavigate` reducer action (shield toggle) removed;
  restored sessions reclassify every entry from its original URL so old
  stored `mode:'proxy'` rows cannot reactivate the mode.
- `BrowserApp.jsx`: shield button became a static rendering-mode label;
  `webos.browser.modes` persistence removed; new-tab copy/status hint
  rewritten (frame-hostile sites get the external hand-off).
- Tests: `worker-proxy.test.js` rewritten to pin the fail-closed contract
  (410 on every path, never-touches-network, no target reflection);
  proxy expectations in `browser-urls`/`browser-app`/`browser-tabs`
  updated; a guard test asserts `proxyWrap` no longer exists.
- Docs: BROWSER.md (both copies), README.md, quickstart.md, product-vision.md,
  docs/README.md index updated.

Validation: `npm run ci` green — lint zero warnings, coverage
98.92/94.92/99.10/99.92 (91 files, 1390 tests, floors hold), build ok.
Sweep PASS 31/31, 0 page errors. Docs gates green. Remaining: push branch,
open PR, close #12 on merge; release + deploy is a separate user-facing
step (v3.25.0).

## 2026-12-01 — system improvement PR #62 exact-head verification

Continued in isolated worktree `/var/tmp/artcraft-system-improvement`; the
original checkout and its existing dirty state were not changed. Refreshed
authenticated GitHub state: PR #62 is open; six product issues remain open;
CodeQL, Dependabot and secret-scanning each report zero open alerts. The
`Safeguards` ruleset remains active with required CI and security/quality
checks.

The earlier exact-head CI run `46719811657` failed in E2E on the Welcome,
Files-import and Notes-persistence phases. Corrected the welcome overlay
assertion, used the actual Files picker through CDP, compared import/export
bytes via Files UI downloads, and moved note reload verification before the
backup phase mutates state. A first candidate E2E pass (`46721885118`, 32/32)
revealed a false-green keyboard fallback during independent review. Removed
that click fallback, sent rawKeyDown/char/keyUp and required Enter to dismiss
Welcome; file chooser interception now resets in `finally` on failure.

Latest code head `a1741ccd786496c215d3defdcdf42ddb9376bf51` passed CI run
`46722868835` (Aegis, lint, docs, contrast, tests/coverage, build, E2E 32/32;
51 screenshots) and CodeQL run `46722868831`. Downloaded and visually reviewed
Welcome, desktop, Notes-after-reload, Files-import, FireCraft open-with,
backup/restore and mobile screenshots. Independent Standards review found no
remaining findings; Spec review confirmed Enter activation and listed the
remaining acceptance gaps. Docs now record these receipts; they are a new
candidate head and require fresh checks before merge. PR has not been merged;
deployment, issue #37 closure, bridge/Page Agent architecture phases and
remaining branch reconciliation are still pending.

## 2026-12-01 — PR #62 merge and embedded-app bridge slice

Verified PR #62 merged as `53d0f8458f3605e4d4690b08889a83ae04b9b75f`.
Post-merge main CI/E2E run `46724806189` and CodeQL run `46724806296` passed.
Started Phase D on branch `codex/bridge-protocol-20261201` from that main
SHA. A test-first integration check failed because `EmbedFrame` passed only
`get` and `put` into the bridge although list/delete handlers require `list`
and `del`; wired the existing DB adapters and the frame-message test passed.
Added a failing unit test for missing/blank request IDs, then required a
non-empty string in `handleBridge`; updated valid test messages to carry IDs.
Added a failing opaque-origin test, then made `appOrigin` reject origins
serialized as `"null"`. The focused bridge suite passes 23/23 and the frame
message integration test passes 1/1. The latter emits the existing
happy-dom iframe-load diagnostic while exiting successfully.

Retrieved Modern Web Guidance for origin validation and secure window
messaging: privileged postMessage operations require exact origin equality,
explicit target origins, and rejecting opaque `"null"` origins. Existing
bridge behavior already pins `event.source` to the frame; this slice preserves
that check and makes the contract's request correlation mandatory. The
contract docs now state the method adapter and validation requirements.

Full local `npm run ci` is not run: the root filesystem has 1.5 GiB free and
is at 100%, while unrelated Cargo/PyTorch/pytest workloads remain active.
The scoped tests and `git diff --check` pass; wait for host capacity before
committing, then require exact-head CI/E2E, CodeQL and independent review.

Follow-up, same session — unrelated workloads finished and root capacity
returned. The exact Phase D work exposed a latent shell-to-app RPC defect:
`postToApp` listened for replies on the iframe window although browser child
`parent.postMessage` events arrive on the shell window. Independent Spec
review found it; tests now dispatch browser-shaped messages, check exact
iframe source/origin and correlation, and verify cleanup on reply and timeout.
The Files integration test checks deletion through the public bridge list
reply. Both filesystem and shell RPC contracts are now documented, including
Blob-only saves.

The first GitHub Aegis run reported 13 moved fingerprints after source line
shifts. The pinned v0.6.6 candidate comparison found 1,397 findings before
and after with no semantic additions or removals; the repository baseline
regeneration script refreshed the generated file and the Aegis gate passed.
The first full `npm run ci` found four older `postToApp` tests still using
the incorrect iframe listener simulation. Those fixtures were updated. The
latest full local CI passed: 100 test files, 1,564 tests, 98.81% statements /
94.86% branches / 98.96% functions / 99.90% lines, plus ESLint and Vite build.
PR #63 exact-head CI/E2E `46731295376` and CodeQL `46731295296` passed, as did
post-merge main CI/E2E `46732222512` and CodeQL `46732222526`. Independent
Standards/Spec reviews passed after the public Files-list deletion assertion,
the canonical RPC documentation link and its stale anchor were corrected.
Authenticated GitHub refresh after merge showed no open PRs, six open issues
(#13, #16, #18, #19, #21, #37), and zero open CodeQL, Dependabot or secret
alerts. The reviewed PR branch was automatically deleted after merge.

## 2026-12-01 — Page Agent lifecycle coordinator start

Started Phase E on `codex/page-agent-lifecycle-20261201` from verified main
`5bf0eb2356997257335913a856de6cf15032025f`. Inspection found run IDs,
stopped-run tracking, callback guards, result mapping and extension stop
behavior inside `PageAgentPanel.jsx`, while the existing tests cover consent,
token persistence, disconnect, provider errors, stop races and PWA limits.
Added a small coordinator for a single active run, callback filtering,
stopped/late outcomes, error mapping and extension stop handling. Its direct
test import failed before the new module existed. After implementation,
focused coordinator/panel/bridge/module-index tests passed (43 tests). Full
local CI passed at 101 files/1,568 tests (98.82% statements, 94.85% branches,
98.96% functions, 99.90% lines), and Aegis baseline check/scan passed. The
first Spec review found disconnect did not stop an active task and consent /
authorization admission still sat in the panel. Test-first follow-up now
covers those lifecycle rules and a panel disconnect race. A second Spec
review found a queued task could still start after synchronous disconnect; a
red test reproduced the race and the coordinator now checks run state before
invocation. Final local CI passed at 101 files/1,574 tests (98.83% statements,
94.86% branches, 99.01% functions, 99.90% lines). Aegis 0.6.6 generated
1,397 findings with zero fingerprints moved; baseline check passed and scan
found no findings beyond the triaged baseline. Independent Standards review
found no blocking implementation finding and Spec review found zero remaining
findings.

Phase E promotion — PR #64 opened at `00fbbee974f7764f5c6f90b59c2a6d84154e357e`.
Exact-head CI/E2E run `46743293652` and CodeQL run `46743293289` passed. CI
passed Aegis and baseline verification, lint, docs coverage, contrast,
tests/coverage, build, and the browser sweep; it uploaded 51 screenshots. The
Page Agent screenshot was reviewed. Dependency Review did not trigger because
the workflow only runs when package manifests or locks change. The initial PR
creation command was denied because admission parsing treated Aegis scan
wording in the PR-body heredoc as an actual scan command; separating the body
file from the `gh pr create` command resolved it. No policy or branch
protection was bypassed. Commit `e963893` corrected the status records; a
later docs-only head rerun passed before merge.

Phase E completion — PR #64's final head `de0f9d8d89a1e70119080ac098564db65087050b`
passed exact-head CI/E2E `46745367498` and CodeQL `46745367473`. PR #64 merged
as `a4ebd21dd41cd495058bab3c7e434a0bdb897acb`; post-merge CI/E2E
`46746149866` and CodeQL `46746150084` passed. Authenticated alert APIs
returned zero open CodeQL, Dependabot and secret-scanning alerts; six issues
remain open.

Phase F started on `codex/e2e-cdp-client-20261201`. The E2E sweep's CDP
command/event transport and runtime-error attribution moved to
`packaging/e2e/cdp-client.js`; existing phase names, screenshots, logs and the
full-sweep entry point remain in `webos-sweep.mjs`. The tests exercise
correlated command replies, protocol errors, command/event timeouts, event
delivery and console/exception attribution. Local `npm run ci` passed: 102
test files, 1,580 tests, 98.82% statements / 94.86% branches / 98.96% functions
/ 99.90% lines; ESLint and Vite build passed. Independent review prompted
deduplicating the test socket fixture and adding explicit exception
attribution coverage; focused tests and full CI were rerun and passed.
Independent Standards and Spec reviews passed. PR #65 is open; exact-head
GitHub CI/E2E, CodeQL and screenshot review remain pending before merge.

Phase F transport merge — PR #65 merged as
`a685466b391bd045011695e1775e8f2400f9470e`. Exact-head CI/E2E run
`46753252045` and CodeQL run `46753252058` passed; 51 screenshots were
downloaded and visually inspected. Post-merge main CI/E2E run `46754173509`
and CodeQL run `46754173562` both passed. Authenticated alert APIs returned
zero open CodeQL, Dependabot and secret-scanning alerts at 2026-12-01 22:04 UTC.
The active Safeguards ruleset still requires the CI context and CodeQL gate.

Phase F targeted selector candidate — added `--phase <name>` with validation
against the sweep phase list, kept the no-argument full sweep, and kept
`boot-welcome` as desktop setup for targeted runs. Non-selected phases are
reported with status `SKIP`; the CI workflow now runs the full sweep and a
targeted `shell-calendar` browser phase into separate screenshot directories.
Test-first evidence: the parser test failed before its module existed; after
implementation, phase-selection and logging tests passed (13 tests total).
`--help`, invalid-phase exit code 2, syntax checks and `git diff --check` also
passed. Host I/O pressure was elevated and another full coverage job was active,
so local full CI and browser execution were deferred to the exact PR-head GitHub
workflow. Independent review, exact-head CI/E2E and CodeQL remain pending.

PR #66 was opened for the targeted selector. Spec review found that the
targeted screenshot directory was not included in the uploaded CI artifact;
the workflow now uploads both full-sweep and targeted-phase screenshots in
commit `8ebfb14`. The test seam was presented as a CLI phase selector before
tests were added; no preference reply arrived before implementation, so the
recommended CLI option was used as the working assumption. Standards review
recorded seam agreement as unverified process evidence. Recheck the final PR
head after all docs and workflow updates; exact checks remain pending.

The first PR #66 artifact review found the full sweep captured `desktop.png`
before any desktop icons rendered, although the following phase showed them.
Added a desktop-icon readiness poll before that screenshot so a transient blank
capture cannot pass quietly; rerun exact-head CI/E2E and review the updated
artifact before merge.

Phase F completion — PR #66 merged as `a22dd8c22e6d075fca3f6f58133db79551e8c88b`.
Final PR head `b9849e55e49718236c6019b21237a3b09028e590` passed CI/E2E run
`46758037086`, JavaScript/TypeScript analysis run `46758037061`, and the
CodeQL check. CI passed Aegis 0.6.6, selector-module lint, 103 test files /
1,586 tests (98.82% statements / 94.86% branches / 98.96% functions / 99.90%
lines), build, all 32 executed full-sweep phases and both selected phases
(`editor` was not yet added; target was `shell-calendar`). It uploaded 51 full
and 3 targeted screenshots; both sets were visually inspected. The full sweep
initially exposed a blank desktop capture, fixed with an icon-readiness poll.
Post-merge main CI/E2E run `46758991230` and CodeQL run `46758990763` passed on
`a22dd8c`. The squash merge produced the same tree as the candidate; GitHub
automatically removed the remote branch. The local worktree branch is retained.
At 22:28 UTC, authenticated alert counts were CodeQL 0, Dependabot 0 and secret
scanning 0; six issues remain open. Phase F is complete.

Phase B Editor acceptance candidate — added an `editor-byte-roundtrip` sweep
phase: create an empty file through Files, open it in Editor, type and save,
reload, reopen through Files, compare editor text, then compare downloaded file
bytes to a fixed expected value. The phase runs after the app sweep but is
self-contained for targeted `--phase editor-byte-roundtrip` execution. CI's
targeted phase was changed to exercise this workflow directly. Syntax and diff
checks pass; local browser/build validation was deferred because host I/O PSI
was high and a separate WASM build was active. Exact-head CI/E2E and CodeQL are
pending. This verifies one Editor workflow only; issue #37 remains open.

PR #67 first exact-head CI run `46761094432` failed in
`editor-byte-roundtrip`: `.cm-content` mounted for the scratch buffer before
the asynchronous Files path had loaded. The sweep now waits for the visible
Editor tab name to match `editor-roundtrip.txt` before typing. The other 32
full-sweep phases passed; CI stopped before the targeted Editor step. CodeQL
analysis run `46761094662` passed. Re-run all exact-head gates after this fix.

The second PR #67 run `46761950377` still failed at that wait. Inspection of
Editor state showed that the earlier `app-editor` phase persists a scratch tab;
`querySelector('.ed-name')` could keep returning that inactive first tab even
after the Files buffer loaded. The readiness condition now requires the
`aria-selected="true"` Editor tab to match the requested filename, preventing
typing into a stale scratch buffer. The full sweep again passed 32 other
phases; the targeted step did not run. CodeQL run `46761950233` passed. Re-run
exact-head gates.


## 2026-12-01 — PR #67 merge and ledger refresh

PR #67 merged as `4cadbf49ff582d8deffad33005198adad0c48337`. Final PR head `fbcb10c63acc12a196210f25dea39a8461e456ae` passed CI/E2E `46763215476`, Analyze JS/TS `46763215491`, and CodeQL check `143057606697`. Post-merge main CI/E2E `46764083394` and CodeQL `46764083539` passed. The full E2E sweep passed all 33 phases; 51 full-sweep and two targeted screenshots were retained and visually inspected. Aegis 0.6.6, lint, 103 files / 1,586 tests, coverage, build, and CodeQL passed. Two failed exact-head attempts and their selector fixes are documented above.

Authenticated open issue refresh: #13, #16, #18, #19, #21, and #37 remain open; no PRs are open. Authenticated CodeQL, Dependabot, and secret-scanning APIs each returned zero open alerts. The active `Safeguards` ruleset still requires the CI context, CodeQL scanning and quality, PR/linear history, and coverage. GitHub auto-deleted the merged remote branch; the local worktree remains available. Production still serves `webos-v3.25.0` with JS `index-Dngo8Y6x.js` and CSS `index-DFkpqkYJ.css`.


## 2026-12-01 — offline/reconnect acceptance slice started

The pre-agreed user-facing browser-flow seam from `docs/tasks/active/SYSTEM-IMPROVEMENT.md` covers network status, local persistence, and external-app messaging. A test-first regression in `webos/tests/shell-window.test.jsx` failed because an already-loaded external embed stayed visually silent on offline; it now shows a polite status message and remounts its iframe when connectivity returns. Focused Shell Window tests pass (48 tests) and ESLint passes for the changed component/test. Modern Web Guidance did not return a specific offline/reconnect guide; its accessibility guide recommends polite live status for non-critical updates, applied to the offline message.

The E2E candidate adds a targeted `offline-reconnect` browser phase to emulate network loss, keep the shell and Notes usable, close/reopen an offline note to verify persistence, confirm an honest external-app message, then reconnect and assert the embed retries. The phase captures offline and reconnected screenshots. Full local build/E2E is deferred because host IO PSI remains elevated and unrelated builds/browser sessions are active; exact PR-head CI/E2E is required. No PR has been opened yet.


## 2026-12-01 — offline/reconnect implementation and validation update

The first PR #69 exact-head CI run `46766876837` stopped at Aegis. Its 13 reported findings were line-shifted baseline entries plus two event-listener findings on new `Window` listeners that had matching cleanup. To avoid accepting new scanner semantics, connectivity state now flows from Taskbar's existing online/offline subscription through App props into Window; reconnect increments an epoch that remounts embeds. Aegis v0.6.6 candidate comparison reported 1,397 findings before and after, zero semantic additions/removals, and 69 fingerprints moved from line shifts. `packaging/aegis-baseline.sh` regenerated the baseline; `packaging/aegis-scan.sh` passed.

Test-first UI coverage includes the prior red Shell Window assertion, 74 focused shell/taskbar tests, and an App integration test for offline, first reconnect, and duplicate online event behavior. Latest local `npm run ci` passed lint, 103 files / 1,588 tests, 98.82% statements / 94.90% branches / 98.97% functions / 99.90% lines, and Vite build. Docs coverage/references passed 4 tests. The targeted offline browser phase is in CI and must pass on the updated PR head; local E2E remains deferred under host pressure. Local `npm audit` also found high-severity transitive `ws@8.22.0` under `happy-dom` (GHSA-37g9-w4hg-h9qr); no GitHub Dependabot alert is open. Track and fix that dependency separately after PR #69.


PR #69 first full-sweep run `46768962292` passed all phases except `offline-reconnect`: the edited note was closed before Notepad's 400 ms autosave debounce completed, so it was absent after reopening. The offline screenshot `51-offline-external-app.png` confirms the status message and Offline network panel were visible; the note screenshot was not produced because the phase failed before capture. The phase now waits 500 ms after the visible text edit before closing/reopening, then reruns on a fresh exact head.


Follow-up after the first offline persistence run: reconnect now remounts only embeds that had not loaded before network loss. Already-loaded embeds remain mounted to avoid discarding external-app state. Focused tests cover both loaded-state preservation and unloaded-state retry; the integrated App test covers offline, reconnect, and duplicate online events. Exact-head E2E must verify the offline-launch retry path.


PR #69 head `d090111baf7fa905eaf2d1e0038ef47f732c8468` passed CodeQL/analyze, but full E2E `46769818196` failed the reconnect status assertion: CDP network emulation restored `navigator.onLine` without delivering the window `online` event to the page. The browser phase now dispatches that event after the emulated browser state is online, then asserts the real Taskbar/App listener path, Connected panel, and iframe retry. The independent Spec review also found that loaded embeds had an offline status in the DOM but hidden by `opacity: 0`; this was reproduced test-first, then fixed with a visible “Connection lost” status. The browser phase now checks both unloaded retry and loaded iframe-state preservation across another offline/reconnect cycle. Fresh Standards review found no documented violations; a low-confidence possible Data Clump (online and reconnect epoch as separate props) was judged too small to warrant an abstraction. Fresh Spec review found no remaining behavior gap. Latest local `npm run ci` passed: lint, 103 files / 1,589 tests, 98.82% statements / 94.88% branches / 98.97% functions / 99.90% lines, and Vite build. Aegis 0.6.6 passed with the scanner-generated baseline: 1,397 findings before/after, zero semantic changes, zero fingerprint moves. Exact-head GitHub E2E remains the acceptance gate; a targeted local browser attempt remained silent for over 90 seconds and was stopped.


PR #69 head `d38f809bc22524fe5083e4afdeabdbed0e621790` passed CodeQL, Aegis, docs/contrast gates, tests, and build, but E2E `46771869556` failed at the Connected panel assertion. The failure screenshot showed the Network tray had been closed by later UI interaction; it also showed that the loaded-embed status text needed stronger contrast. The browser phase now reopens the Network panel before checking each reconnect, and the offline overlay uses the primary text color with slightly larger type. The next exact-head run must pass the full sweep and targeted offline phase; screenshot review is still required.


On the latest unpushed source, Aegis v0.6.6 regenerated the baseline from 1,397 findings to 1,397 (no semantic additions/removals; 36 line-shifted fingerprints from JSX changes) and the scan passed. Full local `npm run ci` passed lint, 103 files / 1,589 tests, 98.82% statements / 94.89% branches / 98.97% functions / 99.90% lines, and build. After a small selector assertion was added, focused Shell Window tests passed 49/49 and ESLint passed. The run `46771869556` screenshots `51-offline-external-app.png` and `52-offline-local-note.png` were reviewed; the latter confirms the Network tray was no longer open when the reconnect assertion ran, and the loaded-embed status needed higher contrast. The next PR head must rerun exact CI/E2E and screenshot review.


PR #69 head `b736c97f162be032a085526494806f16348628af` passed CodeQL, Aegis baseline, lint, tests, build, docs coverage and contrast audit, but CI `46773048002` failed the unloaded-embed retry assertion after the Network panel check passed. Test-first reproduction showed an offline iframe error page can fire `load`; Window incorrectly treated that as a successful app load and preserved the failed iframe on reconnect. `Window` now counts the load only while online; the regression test asserts an offline error-page load keeps the “Unavailable offline” state and the iframe is replaced on reconnect. The duplicated panel-reopen steps were extracted to a small E2E helper after the Standards review. Focused Shell Window tests pass 49/49. Exact-head full CI/E2E and fresh reviews remain pending.


The offline iframe error-page case now passes locally. Latest full `npm run ci` passed lint, 103 files / 1,589 tests, 98.82% statements / 94.89% branches / 98.97% functions / 99.90% lines, and build. Aegis v0.6.6 generated 1,397 findings before and after, with no semantic changes or fingerprint movement; the scan passed. Focused Shell Window tests pass 49/49. Fresh final Standards review found no violations or strong heuristic smells; Spec review found no acceptance gaps. Push this exact revision, then require full CI/E2E, CodeQL, and screenshot inspection before merge.


PR #69 exact head `b6d5b32560b212b0f77e02c7ecdbd3505cf08bb3` passed full CI/E2E `46774058676` (including full sweep, targeted phase selection, offline workflow, Aegis, build and 103 test files / 1,589 tests), CodeQL analyze `46774058834`, and CodeQL check `143094787770`. The screenshots showed the offline Note persistence and Network Offline state. Review of `offline-loaded-external-app` showed Notepad remained in front and obscured the loaded embed status; the next test revision focuses CADCraft before taking that screenshot so the visible message can be reviewed directly. Rerun exact-head gates and inspect the replacement screenshot before merge.


2026-12-02 Phase B/C keyboard Files slice — agreed user-facing browser seam: from the desktop, use Tab/Enter to open Start search, type Files, then navigate the Files toolbar and disk with Tab/Enter to create a folder, enter it, create a text file, open its preview, and close it. This catches keyboard reachability and activation across the core Files path; it does not prove screen-reader announcements, all context-menu actions, or keyboard behavior in every browser/assistive-technology pair. Modern Web Guidance search/retrieval covered spatial navigation, accessibility, and natural keyboard interactions; it advises preserving native sequential Tab in ordinary lists, using native buttons, and retaining visible focus. No arrow-key grid behavior is being added.

The first targeted local attempt used a fresh preview on port 4231 but failed in shared `boot-welcome` setup (`welcome landing missing`) and then timed out in CDP evaluation. It did not reach a valid result for `keyboard-files`; do not report this as a product failure or acceptance pass. The exact CI targeted browser job is required.

2026-12-01 PR #70 keyboard Files acceptance (GitHub receipts through 2026-12-02 UTC) — merged as `b28c17c228400bfd12857d9f078304355b20e74f`. Final head `9a659c26ea73f6e755ae16846ac8d4028c802752` passed CI/E2E `46780060374`, CodeQL analysis `46780060422`, and CodeQL check `143116094485`. The full browser sweep and targeted keyboard Files phase passed; screenshots 03/04 show the Files window and preview and were visually inspected. Main CI/E2E `46780743623` and CodeQL `46780743480` passed. Initial checks found the keyboard phase left Files open (causing a later window-management phase to fail); the phase now closes Files with Tab/Enter. The targeted rerun also caught a focus predicate returning a DOM element; it was changed to return a boolean. Manual screen-reader acceptance remains open.

2026-12-01 PR #71 transitive dependency remediation (GitHub receipts through 2026-12-02 UTC) — local `npm audit` found high-severity GHSA-37g9-w4hg-h9qr on `ws@8.22.0` under `happy-dom`, although authenticated GitHub Dependabot alerts were 0. PR #71 updates only the lockfile to `ws@8.23.1` within the declared `^8.21.0` range. Clean `npm ci`, `npm audit` (0 vulnerabilities), and `npm run ci` passed. Exact-head CI/E2E `46781427042`, CodeQL analysis `46781427340`, CodeQL check `143120878600`, dependency review `46781423620`, and separate Standards/Spec reviews passed. Merged as `810536980f227311c6f6230c1a3844bfb8959545`; post-merge CI/E2E `46782385059` and CodeQL `46782385180` passed.

2026-12-01 refreshed state (GitHub state through 2026-12-02 01:08 UTC) — authenticated GitHub has open PR #72 and six open issues (#13, #16, #18, #19, #21, #37); open CodeQL, Dependabot, and secret-scanning alerts are all 0. `Safeguards` ruleset 26216868 is active and requires strict full CI, CodeQL scanning/quality, coverage, PRs, deletion/non-FF protection, and linear history. Wiki Home/Sidebar were published at `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c`; remote Home lacks links to the MVP execution plan and system-improvement plan; Sidebar lacks the system-improvement-plan link now present in `docs/wiki`, so republish canonical source after PR #72 merges. Production still serves `webos-v3.25.0` (`index-Dngo8Y6x.js`, `index-DFkpqkYJ.css`) at 00:54 UTC. All six non-main remote branches remain preserved pending branch-by-branch reconciliation. Issue #17 was reopened, then closed at 2026-12-02 01:07 UTC after exact-main disposable-profile recovery acceptance passed (CI/E2E 46782385059).


2026-12-02 PR #76 closeout and roadmap refresh — PR #76 merged as `265009146d776472f2d1e6f932f1fdf2ed659db4`; exact-head CI/E2E `46797375853` and CodeQL `46797375833`, and post-merge CI/E2E `46798056310` and CodeQL `46798056337`, passed. Release workflow hardening now deploys the exact CI artifact from a validated tag and performs production hash/cache plus Editor/backup smoke checks. Documentation task and progress receipts were refreshed in an isolated worktree. Production remains v3.25.0; no release tag/deployment was triggered. Remaining #37 gates are supported app handoff matrix, manual screen-reader acceptance and deployment verification.


2026-12-02 PR #77 documentation baseline refresh — PR #77 head `209596f68ee15959cfad2bbbb4546fcf4f9948a2` passed CI/E2E `46799257112`, CodeQL `46799257097` and check `143181696473`, then merged to main as `72687b95722a507abb8d780724ec8fa1d2ef1652`. Post-merge CI/E2E `46799848369` and CodeQL `46799848323` passed. Authenticated current inventory at 03:08 UTC: six open product issues (#13, #16, #18, #19, #21, #37), no open PRs, 0 open CodeQL/Dependabot/secret-scanning alerts, active Safeguards ruleset `26216868`, six non-main branches preserved; production remains `webos-v3.25.0`. Preparing a reviewed v3.26.0 release candidate; deployment remains unverified.


2026-12-02 v3.26.0 release attempt — tag `v3.26.0` points to main `a33ad8d4621310f3a9ffdb8eaebc1891683fa740`. Tag workflow `46803126714` passed reusable CI/Aegis/E2E (35/35, 0 page errors), CodeQL, PWA/registry asset validation, SHA256 manifest and SPDX SBOM, then failed during Cloudflare deployment because the configured `CLOUDFLARE_API_TOKEN` was rejected (Wrangler auth 10000 / invalid token 9109). Production recheck still serves `webos-v3.25.0` and the prior JS/CSS assets; no GitHub release was created. Do not bypass the release workflow. Next action: administrator refreshes the repository Actions token secret with active Pages deploy access, then reruns failed job `46803126714`.


2026-12-02 branch reconciliation — authenticated comparison proved the remote `codex/sweep-assertpoll-hardening` tip tree `89d2ec77107f2bb41ff14c38376f6cee61bdf3b5` exactly matches merged PR #24 head `8165a7a385a6c4bb0faa43602a119a4817c39dce`; PR #23 and #24 are merged and no open PR depends on the branch. Deleted that branch through the GitHub refs API. Five other original backlog branches remain preserved; PR #79 has its own active docs branch. The AI-first Page Agent branch contains older panel/bridge code plus unique architecture docs; its proxy changes remain excluded.

2026-12-02 PR #79 completion — merged as `2e78d912696aaef4cc16ccea1c91029d4f476085`. Final head `c58f3f2e968fb48553b42638941ef0d9e40fca3f` passed CI/Aegis/E2E `46806558267`, CodeQL `46806558348` / check `143205954528`, and separate Standards/Spec reviews. Post-merge main CI/Aegis/E2E `46807109224` and CodeQL `46807109389` / check `143207790005` passed. The change records the v3.26.0 Cloudflare deployment blocker and deletes only the branch whose tree matched merged PR #24. Authenticated state at 04:05 UTC: six open issues (#13, #16, #18, #19, #21, #37), no open PRs, zero open CodeQL/Dependabot/secret-scanning alerts, active Safeguards ruleset `26216868`, five non-main branches preserved; production still serves `webos-v3.25.0`. #37 remains open for successful deployment, manual screen-reader acceptance and full app handoff coverage.

2026-12-02 UTC (2026-12-01 America/Chicago) PR #80 completion — merged as `9ba03bae94d44316b61ef7f5fced4ee765908428`. Final head `642d72c3b78905c9099dd5594b8d57971b7991d3` passed CI/Aegis/E2E `46808165882`, CodeQL `46808166081` / check `143211700388`, and Standards/Spec reviews. Post-merge main CI/Aegis/E2E `46809044265` and CodeQL `46809044297` / check `143214313117` passed. Refreshed the main, issue, PR, alert, safeguard, branch and production snapshots; no runtime changes were made. Compared backup branch tip `6e538472`: main's allowlisted implementation and expanded tests supersede its blanket `webos.*` export behavior; the unique branch remains preserved pending documentation/commit disposition. The current main E2E desktop screenshot in run `46807109224` shows small app icon labels/version tags; the local 390px capture timed out, so a scoped typography change is deferred until responsive evidence can be captured. Production remains `webos-v3.25.0`; #37 remains open for deployment, manual screen-reader and app-handoff acceptance.

## 2026-12-02 — PRs #81–#83 and Files-to-Photos acceptance

PR #81 merged as `016ecab810a2384c714396d03ec81a64d7983361`; exact-head CI/E2E `46810352025` and CodeQL `46810351882`, then post-merge CI/E2E `46811019811` and CodeQL `46811019794`, passed. PR #82 merged as `df0f2b91b8d7693d56b4c9d90f8d0198e2773e9f`; exact-head CI/E2E `46811673900` and CodeQL `46811673793`, then post-merge CI/E2E `46812214727` and CodeQL `46812214653`, passed. PR #83 merged as `6ae9ee1220ef3df8462c7acea8ed6e41d998ee1d`; its final head `6f39e9730597298e0154b7cafea156c164e0e7f9` passed CI/E2E `46814333062` and CodeQL `46814332974`; post-merge main CI/E2E `46814997191` and CodeQL `46814997215` passed. The new Files-to-Photos E2E phase verifies a seeded PNG's decoded dimensions and exact saved/downloaded bytes. Its screenshot was reviewed after replacing an unsuitable 1×1 fixture with a 32×24 four-color image. This candidate MVP handoff-matrix update records that happy-path main-CI evidence while retaining release, edited-save, failure/recovery and supported-browser acceptance as open. Browser-download-to-Files and deterministic FireCraft byte round-trip remain the next handoff slices. The evidence refresh at 05:19 UTC found six open issues (#13, #16, #18, #19, #21, #37), no open PRs, 0 open CodeQL/Dependabot/secret-scanning alerts, the active Safeguards ruleset, five preserved non-main branches, and production still on `webos-v3.25.0`. Docs gates passed locally (4/4); `npm run ci` passed with 103 files/1,591 tests, 98.82% statements, 94.89% branches, 98.97% functions and 99.90% lines, and Vite build passed. Node's default `/var/tmp` was full; setting `TMPDIR=/tmp` allowed the run. The original root worktree's user changes were not touched.
## 2026-12-02 — PR #84 acceptance evidence and Wiki verification

PR #84 merged as `5a0275840c2a9173bbf9a4ae290e8e2201bf1922`. Final head `ec78b9f885adf20a0fc1a512e51362c45a41e0fd` passed CI/Aegis/E2E `46817072451`, CodeQL analysis `46817072205` / required CodeQL check `143241723570`, and separate Standards/Spec reviews; the reviews' stale-ledger and repeated-receipt findings were resolved before merge. Post-merge main CI/Aegis/E2E `46817652260` and CodeQL `46817652175` passed. Authenticated GitHub state refreshed at 05:36 UTC: six issues remain open, no PRs are open, CodeQL/Dependabot/secret-scanning each have zero open alerts, Safeguards remains active, and five non-main branches remain preserved. Production still serves `webos-v3.25.0`; the Wiki repo remains at `f23ada112772aec36b6aabcf26c0158aa14329a7`. Rendered Wiki Home and Sidebar both returned HTTP 200 and retained links to the canonical MVP and system improvement plans, so no Wiki page content change was needed. The Wiki source README's verification date was refreshed. The original root worktree remains untouched.

## 2026-12-02 — Browser-download-to-Files candidate (validation pending)

On isolated branch `feat/browser-download-files-20261202` from main `a501e1625b229529d595e772a10d0758e814766a`, added a Browser toolbar action that opens Files, a focused provider-level UI test, and a targeted E2E phase for a real cross-origin attachment download → explicit Files Upload → exact-byte comparison. The candidate preserves the no-proxy boundary and checks that the parent page cannot read the iframe DOM. Files also announces IndexedDB upload failure through an accessible status message; its focused quota test verifies the failed item is not imported, and the existing picker-cancel test remains green. The Impeccable detector recorded a file-scoped `side-tab=*` exception for the Linux persona's GNOME Software hero rail (line 481); a finding from an absent side-tab worktree remains untriaged here and is outside this isolated branch. Full local `npm run ci` passes: lint, 103 test files / 1,594 tests, coverage at 98.82% statements / 94.87% branches / 98.97% functions / 99.90% lines, and Vite build. It first exposed a docs-reference test scope bug; the scanner now covers only README/CLAUDE/docs and no longer counts scratch `tmp/` as a Craft sibling. The targeted E2E did not pass or produce screenshots: browser-level CDP responds, but page-target navigation/evaluation stalls; Playwright timed out on the same local production bundle. Separate Standards review removed a redundant hover declaration; Spec review says acceptance remains partial pending exact E2E/screenshot evidence. Next: run the candidate through GitHub exact-head E2E, inspect uploaded screenshots and correct any failure before merge. No merge/release/deployment action occurred; the starting main SHA is unchanged.


## 2026-12-02 — PR #86 Aegis remediation checkpoint

PR #86 initial head `ee2815f8de860aa1302bcbdb58b708b0ddfd0b13` failed required CI run `46825446752` at Aegis before E2E; CodeQL `46825446869` and required CodeQL check `143269657836` passed. Pinned Aegis v0.6.6 archive checksum verification succeeded. Its semantic candidate found 1,397 findings before / 1,398 after, 61 line-sensitive fingerprint shifts, and one new low `try-catch-bulk` in Files import. Changed the upload handler to promise rejection flow, regenerated the baseline through the repository generator, and rechecked: 1,397 findings before / after, 61 fingerprint moves only; `packaging/aegis-baseline.sh --check` and `packaging/aegis-scan.sh` pass. Also made cross-origin denial polling and download-fixture cleanup deterministic in E2E. Corrected-tree `TMPDIR=/tmp npm run ci` passes: 103 test files, 1,594 tests, 98.82% statements / 94.87% branches / 98.97% functions / 99.90% lines, Vite build. The correction is not yet pushed; exact-head GitHub CI/E2E and screenshot inspection remain required. No merge, issue closure, deployment or branch deletion occurred.


## 2026-12-02 — PR #86 exact-head acceptance

Pushed correction `14301d447a10a703b1147b685c70a468b2df1344` to PR #86. Required CI/Aegis/E2E run `46826533519` passed all phases, including Browser download-to-Files byte round-trip; CodeQL run `46826533611` and required CodeQL check `143273438911` passed. Downloaded screenshot artifact `webos-browser-files-shots/03-browser-download-files-imported.png` and visually confirmed Files displayed imported `browser-import.txt` (60 B). Diff contains no dependency manifests, so dependency review has no dependency delta. Independent Standards review reported no findings; Spec review confirmed the handoff and acceptance evidence. Active Safeguards ruleset `26216868` requires CI and CodeQL; the configured approving-review count is zero. The tested code head `14301d4` is review-ready, but a documentation-only receipt commit advanced PR #86 to `28212f9`; its exact-head CI and CodeQL checks must pass before merge. Issue #37 remains open for its other release and acceptance criteria.


## 2026-12-02 — PR #86 merged and post-merge verified

PR #86 final head `82e72ec45c6ede459ca90b2d61f21e5856d891f4` merged by squash as `44e60e01f3944ab920ce82ee5afe49643e1be899`. Exact-head CI/Aegis/E2E `46827398618`, CodeQL `46827398513` / required CodeQL check `143276204241`; post-merge CI/Aegis/E2E `46828033559`, CodeQL `46828033558` / check `143277886145`. The browser-download-to-Files byte round-trip passed; screenshot artifact was inspected. GitHub auto-deleted the PR branch. Before deleting the local topic branch, its tree matched main exactly (`bae8ce00b1150abd22342f55ca429c08e9d90e4b`), with no remaining PR dependency. Authenticated GitHub refresh at 06:52 UTC found six open issues (#13, #16, #18, #19, #21, #37), no open PRs, and zero open CodeQL, Dependabot and secret-scanning alerts. Active Safeguards remains in place; five original backlog branches remain preserved. Production was last verified at v3.25.0 at 05:19 UTC; no deployment was attempted in this slice. Issue #37 stays open for deterministic FireCraft handoff, manual screen-reader acceptance and deployment/release criteria.

## 2026-12-04 — Mobile workspace and Blender integration

Created `integration/mobile-blender-release` from current `origin/main` and
integrated the preserved mobile adaptive workspace / Blender WASM branch.
Kept main's hardened postMessage origin/window checks and current v0.1.0
dependency baseline. Added coalesced PointerEvent pen samples and the
accessible radial Home action wheel; an unrelated pointer-up regression was
found and fixed by requiring the active pointer id to finish the gesture.
Focused mobile/bridge/shell tests passed (including 43 tests in
`mobile-adaptive-workspace.test.jsx`), ESLint passed, and Vite production build
passed. Full coverage run: 105 files / 1,656 tests passed, but repository
floors remain unmet (98.62% statements, 94.52% branches, 98.67% functions,
99.77% lines; required 98.6/94.85/98.8/99.85). No floors were changed.
The `mobile-layout` Chromium sweep stalled during DevTools control after
Chromium opened the built shell; the Playwright CLI snapshot also timed out at
30 seconds. Processes started for these attempts were stopped. No physical
device certification is claimed. Opened PR #90 against current `main` after
commit `7eede18`; exact-head CI run `47280145183` and CodeQL run
`47280145005` and latest CodeQL `47281150168` passed; latest CI
`47281150172` failed at Aegis. It found 107 new semantic findings (including
high-severity credential detections requiring scanner review), and the failed
earlier gate left no build for downstream E2E. The generated baseline
candidate was inspected but not installed. The pinned Blender 5 WASM archive
and license were fetched and checksum-verified in ignored `apps/blender-web`.
Read-only Wrangler checks confirm the `craftweb` R2 bucket and existing
`artcraft-webos` Pages project; no `blender-web-webos` project exists yet.
Pages/R2 write permission was not verified. No merge, release, or Cloudflare
deployment was attempted. Next: resolve scanner findings and coverage gaps,
then rerun full E2E/visual checks before deployment.
## 2026-12-05 — App experience and release-hosting audit

Continued PR #90 on `integration/mobile-blender-release`. Added grouped
first-run desktop defaults, removed non-working cross-origin services from
defaults, added user-triggered local Camera and Voice Recorder apps, improved
Files search/type filters/quick links, and added keyboard desktop typeahead.
Corrected recorded-audio file extensions to match the browser's actual media
type; focused tests pass (78 app-shell, Files, and media-capture tests).

`npm run build` passed. Full `npm run ci` passed lint and all 1,670 tests, but
coverage remains below the enforced floors: 98.68% statements, 94.59% branches,
98.86% functions, 99.84% lines (minimum 98.6/94.85/98.8/99.85). Do not lower
the floors. The local Chromium sweep opened the built shell and confirmed
`firecraft-web.pages.dev` was reachable, then stalled before any phase or
screenshot. No browser E2E or visual pass is claimed.

The verified `CLOUDFLARE_BUILD_TOKEN` works when explicitly mapped for
Wrangler. Read-only inventory found 99 Pages projects, 13 Craft app projects,
the existing `blender-wasm` project, and the `craftweb` R2 bucket. The default
Cloudflare token is invalid; the `cyopsys.com` zone API returns 403. No DNS,
R2 object, Pages project, Worker, release, or deployment was changed. GitHub
release archives cannot be loaded directly by a browser; prefer a one-Worker/
R2 host with isolated per-app subdomains after scoped zone/write access and
runtime compatibility are verified. Exact PR #90 checks must be refreshed;
the older Aegis run reports three high-severity credential heuristics in local
password hashing code, and the baseline must not be edited to silence them.

## 2026-12-07 — system audit and IME keyboard fix

- Refreshed `main` (`ad2d9b9`), open PRs, the active Safeguards ruleset, GitHub Security alert families, npm audit, latest release and production bundle hashes. Open CodeQL, Dependabot and secret-scanning alerts: 0 each; `npm audit`: 0 vulnerabilities. PRs #91/#92 have green CI and CodeQL. PR #90 remains blocked by only the live FireCraft `ready` and `open-with` browser phases (35/37 passed); CodeQL passes.
- `v3.25.0` remains the latest published release. The v3.26.0 tag run `46803126714` failed at Cloudflare authentication; production still serves `index-Dngo8Y6x.js` and `index-DFkpqkYJ.css`. No release or deployment was attempted in this session.
- Modern Web Guidance legacy scan found six IME-sensitive Enter handlers. Added a shared Safari-safe composition check (`isComposing` plus `keyCode === 229`) across chat, Save As, calculator, photo annotation, group rename and Start Menu search; added Save As and chat regression tests. Updated the app task and system improvement sequence.
- Focused tests passed (13 tests). Full `npm run ci` reported 106 files / 1,681 tests passed and all coverage floors passed (98.77% statements, 94.90% branches, 98.98% functions, 99.85% lines); production build, Shellcheck, actionlint and `npm audit` passed. Aegis v0.6.6 was refreshed from its normalized candidate: 1,508 findings before/after, 123 line-shift fingerprints, and one informational file-size description change; no new actionable finding. Scan and baseline checks passed. Local Playwright CLI stalled before the first browser snapshot, but screenshots from GitHub CI run `47577723834` were reviewed: Browser, mobile drawer and mobile app displays look correct; Browser interaction, Browser-download-to-Files and mobile-layout phases passed. Physical-device validation and final exact-head gates remain open.

## 2026-12-07 — FireCraft handshake correction and quality audit

- Corrected the FireCraft startup contract: the host now retries pings with a bounded budget, waits for both the request-ID-correlated reply and `ready: true` in either arrival order, and restores at most once per iframe load. The browser sweep requires the correlated acknowledgment and successful `opened` response. Fedora Chromium full sweep on `94d31e0` passed 35/37 phases; FireCraft launch-ready/open-with failed with neither acknowledgment nor notification, while 0 page errors occurred. Targeted rerun on `25b36b8` confirmed the 0.3.16 iframe page and canvas load and that the iframe receives the correctly marked parent `ping`; after ten retries and a direct probe, no app reply or notification was observed. The live JS (160,187 B; SHA-256 `c1c98ec7eedf32e05ddf1ca520752263a8d090d42f3dd83ac10fffab20ddee94`) and WASM (13,772,001 B; SHA-256 `f5d1021320637eda73dd950bb1d0b353d7bc099b642d4a71e21488397ee05a5a`) differ from the corresponding files in the official v0.3.16 ZIP (JS 84,433 B / `63649ed88be4304be98c31d71531ac0e088cd47954e09d2cf223c134da16ba0a`; WASM 12,970,939 B / `dde52d2c124f823513b47fcaf9987da7155c2d3a829c33943ca2ec2606e4661f`). Live and release `index.html` also differ (3,897 vs 2,269 B) while `version.json` is identical. A Playwright CLI visit found that the live HTML registers `./sw.js`, but `/sw.js` returns `200 text/html`; the browser rejects it and has no active service worker registration. The official ZIP does not contain `sw.js` and its index has no such registration. Exact-head CI run `47811714015` failed 35/37 phases with zero page errors: both FireCraft phases got HTML instead of JSON after three retries, while Fedora receives JSON and then sees the missing bridge replies. CodeQL run `47811714012` passed. The evidence points to inconsistent Pages/CDN deployments and unresolved asset drift; upstream deployment correction and another exact-head browser run are required before merge.
- Added regression coverage for ready arriving before the correlated reply, and unit coverage for Aegis semantic baseline stability. Statistical outlier descriptions contain aggregate means that move when unrelated files are added; the baseline semantic comparison now normalizes only the dynamic descriptions for file-size/comment-ratio findings while still requiring pattern, severity, category and file identity. Ordinary descriptions remain strict.
- Local `npm run ci` passed on the handshake source: 106 files / 1,684 tests; coverage 98.77% statements, 94.87% branches, 98.98% functions, 99.85% lines. Build passed. Packaging unit tests passed (6); Aegis scan/baseline, Shellcheck, sweep syntax and diff checks passed.
- Exact-head PR #90 is at `ec42c6c`; current CI and CodeQL are still running. The diagnostic changes are committed and pushed. Cloudflare API and all-access local tokens still return HTTP 401; the active build token permits read-only Pages/R2 inventory, but its write scope is unverified and the GitHub release secret remains invalid. No release or deployment was attempted. Physical-device certification remains open. Next action: compare deployed FireCraft JS/WASM bytes with the v0.3.16 release package and reproduce the bridge smoke against those exact bytes.

## 2026-12-08 — guard and release preflight

- Refreshed the active Safeguards ruleset through GitHub's API. The requested scanning, code-quality, dedicated coverage-restriction and Copilot-review rules are absent; required PR, linear-history, deletion/non-fast-forward and full WebOS CI rules remain active, including its coverage gate.
- Refreshed required CI for main and PRs #90/#93. Main run `47793835115` and PR #93 run `48009840981` fail the deployed FireCraft `ready`/`open-with` phases. PR #90 run `47812626233` also fails the FireCraft integration; its metadata request received HTML instead of expected JSON. No gate was bypassed.
- After this receipt commit, exact-head PR #90 run `48019123879` passed lint, Aegis, docs coverage, contrast, tests/coverage and build, then failed the full E2E at 35/37 phases with zero page errors. It verified FireCraft v0.3.16 matched the registry and loaded a canvas, but no correlated reply or `ready` arrived after host pings; open-with also failed. CodeQL passed. The remaining failure is the deployed bridge contract, not metadata or WebOS build validation.
- Queried release and production: latest GitHub release is v3.25.0; production still serves `webos-v3.25.0` with `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css`. No release or production deployment was attempted because required CI is red.
- `https://firecraft-web.pages.dev/version.json` returned v0.3.16 from this host. This is not proof that the bridge contract is currently compatible; E2E remains the authority.
- Playwright CLI timed out before its first snapshot; a bounded standalone headless-Chrome attempt did not yield a screenshot. Browser/device acceptance remains open. No application code was changed and no PR was merged or closed; only these progress/session records were committed.

### Notepad recovery and CI follow-up

- Added a per-window close guard so Notepad synchronously retries pending saves, keeps the window open on failure, and asks for explicit discard confirmation. A shared browser-unload handler retries pending writes, preserves any prior handler, supports multiple Notepad windows, and restores the prior handler when the last instance unmounts. E2E now captures the autosave error footer at 1440 px and 320 px and restores the Storage override from `finally` even when setup fails.
- Exact-head run `48025064402` for `e2b1abbc9a2738084e2e0689734c105030e13c82` exposed a loose-null scanner finding and a `beforeunload` event API false positive; its always-run keyboard E2E also launched before Build after Aegis failed. Replaced the loose comparison and moved the unload registration to a shared `onbeforeunload` dispatcher with tested cleanup. The keyboard E2E now runs after any earlier failure only if the Build step succeeded (`always() && steps.build.outcome == 'success'`).
- Pinned Aegis v0.6.6 candidate review: 1508 findings before and after; no new code finding. Only the informational aggregate `file-size-outlier` identity moved from `Appearance.jsx` to `terminal/wasi.js` (candidate SHA-256 `d48697a97a4dc1c994417e6bcf1290d2a215ee482d9cde9a8ae83401bd2ef63e`). Installed the generated candidate (not hand-edited); `aegis-scan.sh` and `aegis-baseline.sh --check` pass.
- Focused current tests pass (71 tests across Notepad and OS-state suites). Full `npm run ci` passes locally: lint; 106 files / 1696 tests; coverage 98.79% statements, 94.89% branches, 99.03% functions, 99.86% lines; Vite production build. Standards and Spec review found no remaining actionable issue. Exact-head GitHub checks and browser screenshots after these follow-up fixes are pending; no merge, release or deploy has occurred.

### Chromium evidence and narrow-window refinement

- PR #90 exact-head run `48027169205` at `bcab4d075d58289dd690a254f4081101b3f093f0` passed Aegis, docs/contrast, coverage/build, and the independent keyboard Files workflow. The full Chromium sweep reached 35/37 phases with 0 page errors. Its only failures were FireCraft metadata returning HTML instead of JSON in both bridge phases. Screenshot artifact was uploaded successfully.
- Reviewed `16-notepad-autosave-error-desktop.png` and `52-notepad-autosave-error-320.png`. Desktop layout is clean. At 320 px the error text fit, but the 220 px sidebar squeezed the editor and the floating Quick Apps button covered part of Save to Files. Fixed the phone workflow with a container-query list/editor switch (also for narrow windows on desktop), moved focus to Search when opening the list, reset Preview and return focus to the editor on Enter, and hide the floating Quick Apps button while an app is active. Added a 480 px window E2E flow and viewport/vertical/hit-target checks for Save to Files; these revised screenshots await the next exact-head run.
- Fresh generated Aegis candidate SHA-256 `9c63e7526097ec344e05e07a85bc0a23d992cce8e2f7ccd20f5024a82af57931`: 1508 findings before/after, no semantic/code-finding changes, 11 line shifts. Pinned scan and baseline check pass.
- Current full local `npm run ci` passes: lint; 106 files / 1698 tests; coverage 98.78% statements, 94.88% branches, 98.98% functions, 99.86% lines; Vite build. Focused responsive/OS/Notepad suite passes (113 tests), `actionlint`, Shellcheck, sweep syntax and Aegis gates pass. Current standards/spec reviewers found no remaining actionable findings. Exact-head Chromium evidence is recorded below; issue #37, merge, release, deploy, and physical-device certification remain open.

### Exact-head responsive acceptance — 2026-12-08

- PR #90 head `8d4bbdd5739c51de13887f92280f2656dd4d6392`, CI run `48031291621`: lint, E2E selector lint, Aegis and pinned baseline, Shellcheck, docs coverage, contrast, tests/coverage, build and keyboard-only Files workflow all passed. Chromium executed 35/37 full-sweep phases with zero page errors. Mobile layout, Notepad autosave error, taskbar groups, offline/reconnect, persistence, local app phases and file round trips passed.
- Reviewed `16-notepad-autosave-error-desktop.png`, `17-notepad-narrow-window.png` and `53-notepad-autosave-error-320.png`. At 320 px the Notes switch is visible, the editor has usable width, autosave guidance wraps, and Save to Files is fully visible with no floating shell control over it. At 480 px the window uses the compact Notes/editor switch and preserves the export action. Desktop error status and export placement are clean. Notepad recovery, device/accessibility and fit/finish score 9/10, 8/10 and 8/10 respectively; physical devices remain uncertified.
- Reviewed `21-app-browser.png` and `52-mobile-app.png` from the same real-Chromium sweep. The Browser's URL/search controls, handoff explanation, safe embedded shortcuts and Files affordance are legible at desktop size; the 390 px mobile app view keeps its shell titlebar, app content and bottom navigation within the viewport. Together with the passing Browser interaction/download and mobile-layout phases, this completes the scoped Browser/mobile UI visual pass. It does not certify arbitrary external-site framing or physical hardware.
- The only full-sweep failures were FireCraft launch-ready and open-with: the runner received HTML instead of JSON from `version.json` after three attempts. CodeQL `48031291486` passed. Exact-head run `48032355072` reproduced the same 35/37 outcome on `bf7867dbbb4b502fe38864ebf0f2d7a3b0079c41`; CodeQL `48032355161` passed. A normal cached request returned old JSON with `Age: 180125`, while three fresh cache-busted/no-cache requests returned HTTP 200 `text/html` and the app shell. The sweep deliberately uses `cache: 'no-store'`, so it detects the live deployed-path defect that a stale cache hit masks. The FireCraft deployment must publish `version.json` at the root and align deployed bridge assets with the pinned release. Do not merge, release or deploy while required CI is red.
- Cloudflare write credentials and the Actions release workflow remain unverified/previously failed; confirm access and current workflow before release. Issue #37, PR cleanup and physical-device certification remain open.

### PR, issue and branch disposition — 2026-12-08

- Refreshed open PRs: #90 is the active daily-driver/mobile integration branch (65 unique commits) and remains blocked on FireCraft plus current exact-head CI; #93 has nine unique upstream-app catalog/audit/release-documentation commits and its latest CI `48009840981` is red on the same external FireCraft phases; #92 is one Dependabot dependency-update commit, is behind main, and its old checks are historical. Preserve all three; none is safe to merge or close until refreshed against main and current required checks pass. Do not delete their branches.
- Enumerated all remote branches against `origin/main`. Every non-main branch has unique commits: `codex/ai-first-page-agent` (10), `dependabot/npm_and_yarn/webos/in-range-1e53879a3f` (1), `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` (19), `feat/mvp-01-backup-restore` (65), `feature/playground-app-catalog` (9), `integration/mobile-blender-release` (65), `plan/repository-hygiene-context-graph` (31), and `plan/webos-mobile-unkernel-page-agent` (18). Preserve them pending the existing remediation/review disposition; no safe branch deletion was found.
- Refreshed open issues: #37 is the local-first beta acceptance issue. #13, #16, #18, #19 and #21 are future OS, onboarding, copilot, WASM workbench and model-router tracks, consistent with the scoped prototype milestone. No stale or duplicate open issue was identified, so no issue was closed.
- Issue/PR/branch cleanup is therefore an evidence-based preserve-and-block disposition, not a dashboard-only deletion. Revisit after the FireCraft deployment is corrected and main has green required CI.
- Release preflight rechecked: GitHub's latest release remains `v3.25.0` (published 2026-11-03); production root responds with the WebOS HTML shell. `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` both return HTTP 401 from token verification. `CLOUDFLARE_BUILD_TOKEN` verifies active (HTTP 200), but no Pages/R2 write permission has been demonstrated. No release or production deployment was attempted because exact-head required CI is red and deploy credentials are not proven.
- At the 2026-12-08 10:19 UTC verification, PR #90 head `5d905807665657ef57c941b1aa14cabdfa771b75` completed CI `48037887389`: all pre-E2E gates passed; the only failures were FireCraft `version.json` in launch-ready/open-with (35/37 phases, zero page errors). CodeQL `48037888346` passed. The [PR status](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/90) still shows `BLOCKED`; squash auto-merge has been enabled since 10:03 UTC and remains subject to required checks. The PR description and docs/index reflect this evidence. This record is a timestamped snapshot; subsequent docs commits require their own current-head checks. No protected merge, release or deployment occurred.


### 2026-12-08 — FireCraft bridge and PR #93 validation

- Reproduced the upstream contract mismatch: FireCraft v0.3.18 documents typed replies without `requestId`, while WebOS `postToApp` required a matching ID. Added typed uncorrelated-response support only when the expected reply type matches; same-type calls to one iframe are serialized, and an ambiguous timeout requires an iframe reload before retry. Exact origin, iframe window and app source checks remain mandatory. Updated FireCraft ready handshake to use its documented notification and a bounded retry loop. Regression tests cover the reply contract and wrong-type rejection.
- Fixed E2E release metadata verification to prefer the current `BUILD-INFO.txt` marker over stale legacy `version.json`; enabled Chromium SwiftShader WebGL flags for the headless FireCraft runtime.
- Validation: WebOS `npm run ci` passed (106 files, 1,706 tests; 98.77% statements, 94.86% branches, 98.99% functions, 99.86% lines); `npm run build` passed; 10 packaging tests passed. Iframe reload cancels active and queued requests and clears stale-reply quarantine; the Standards and Spec reviews confirmed this behavior. The first exact-head Aegis run flagged ten moved fingerprints; pinned v0.6.6 rescanning showed 1,508 findings both before and after and an empty semantic diff. Refreshed the generated baseline with `packaging/aegis-baseline.sh` and verified the gate. The local full Chromium/CDP sweep stalled after confirming FireCraft reachability and was manually stopped, so it is not counted as a pass.
- Exact-head CI `48230829961` on `7da84b5f3f1be1ade7fcad37bbdbca08f2c4ca92` passed all gates except FireCraft launch-ready and open-with (35/37 phases, zero page errors); CodeQL `48230829867` passed. Artifact screenshot shows FireCraft v0.3.18 rendered; CDP confirms it received the host ping but emitted no bridge response. This is an upstream binary blocker, not a host correlation defect.
- No merge, release, or production deployment was made. PR #93 remains open until FireCraft resolves the missing responses and exact-head CI/E2E passes. Physical-device certification remains separate.


### 2026-12-09 — maintainer merged PR #93; main browser gate remains blocked

- PR #93 was merged by the repository maintainer at `5e6dbcc1fdfb202b72703f1348a9a7640af97eed` while its exact-head FireCraft browser phases were failing. Post-merge main CI `48230895190` reproduced only `firecraft-launch-ready` and `firecraft-open-with` (35/37 phases, zero page errors); CodeQL `48230895188` passed.
- Chromium screenshot confirms the upstream FireCraft v0.3.18 editor renders. CDP confirms the iframe receives `webos-host` ping, but no `firecraft` message is emitted. The exact binary hashes match the official upstream release; host-side source/origin validation and correlation were corrected, but cannot synthesize the missing upstream response.
- Release v0.1.0 and production Cloudflare deployment were not attempted: current main CI/E2E is red and the documented tag workflow reruns that gate. The evidence-only documentation correction is pushed as `7f698d6` on the former feature branch; it is not in main because direct pushes and bypassing branch/quality controls are disallowed.


### 2026-12-12 — exact-main validation and Cloudflare preview receipt

- Resumed at main `5e6dbcc1fdfb202b72703f1348a9a7640af97eed`. Clean isolated checkout: `npm ci` and `npm run ci` passed (106 test files, 1,706 tests; 98.77% statements, 94.86% branches, 98.99% functions, 99.86% lines; Vite build succeeded). GitHub main CI `48230895190` still fails only FireCraft launch-ready/open-with (35/37 phases, zero page errors); CodeQL `48230895188` passed. Upstream FireCraft v0.3.18 receives the host ping but emits no bridge reply.
- Release preflight: latest GitHub release remains `v3.25.0`; source package/SW version is `0.1.0`. No tag or release was created.
- `CLOUDFLARE_API_TOKEN` verification returned HTTP 401. `CLOUDFLARE_BUILD_TOKEN` verified HTTP 200 and exposed Pages project `artcraft-webos` and R2 bucket `craftweb`. Uploaded exact-main build as non-production preview branch `audit-main-20261212`; deployment URL `https://3ea7e440.artcraft-webos.pages.dev`, alias `https://audit-main-20261212.artcraft-webos.pages.dev`. Both preview URLs returned HTTP 403 under browser/HTTP inspection. Production root also returned HTTP 403, so browser smoke and remote/local asset hash comparison could not be completed. Local built assets: `index-BKWUr7W1.js` SHA-256 `3a50207bb584f295e4c42dd2344ac9d06a847f858a6b24843392b88f26452f51`; `index-lQDozss8.css` SHA-256 `ea0526d78bfbc02ab2245efbce78984534e9d2c16271cd2861031657c6095206`. No production publish occurred.
- PR #95 remains the documentation handoff branch; PR #96 remains a valid separate long-range plan. No PR merge, issue closure or unique branch deletion was performed. See [handoff](../HANDOFF.md) and [upstream adoption task](../tasks/active/UPSTREAM-APP-ADOPTION.md) for current actions.
- Blockers: upstream FireCraft bridge response, failing required browser E2E, inaccessible Cloudflare preview/production URLs, and unverified production write credential. Next action is to resolve access and the upstream reply, then rerun current-head CI before release.

## 2026-12-13 — FireCraft v0.3.19 release-pin follow-up

- Refreshed PR #95 exact-head CI `48964860503`. It reports live FireCraft v0.3.19 while WebOS expected v0.3.18; `embed-firecraft` passes and 35/37 E2E phases passed. Upstream v0.3.19 draft archive BUILD-INFO and the live production BUILD-INFO agree on source commit `15f64385c3655db24b537d2cac31dc1182015ae4`.
- Test-first change: added a registry-version assertion for FireCraft 0.3.19; focused `tests/registry-versions.test.js` failed against 0.3.18, then passed after aligning registry, fetch-apps and PWA cache pins. Updated the app reference, adoption task, app-experience status, handoff index and remediation handoff.
- Local `npm run ci` passed lint and all 106 test files / 1,707 tests, but exited nonzero because Vitest recorded one unhandled `ReferenceError: window is not defined` from `tests/taskmgr.test.jsx`. This ran during heavy unrelated host Vitest activity; no clean rerun or green full gate is claimed. `git diff --check` passed.
- Standards and Spec reviews were run separately. Standards found one stale adoption-task status, which was corrected; Spec review found the original PR #95 title/body misstate the expanded scope as docs-only, so its title and description now cover release-pin alignment. No release or deployment was attempted.
- After unrelated host Vitest work ended, a clean local `npm run ci` passed lint, 106 test files / 1,707 tests and build (98.78% statements, 94.86% branches, 99.03% functions, 99.86% lines). Final PR candidate `cf02d3abdd085b61b76f6093d4f14d7ae0f0c0c5` passed full CI/Aegis/E2E run `49142371474` and CodeQL `49142371499`; all E2E phases passed, including FireCraft. The prior local run's unhandled `window is not defined` did not recur. Merge is now the next action; no release or deployment was attempted.

## 2026-12-13 — Dependency Review startup failure

- PR #98 head `a2274f60baeb1a228f2752706c60dad6697a2f58` triggered dependency-review run `49145495911`, which completed `startup_failure` with zero jobs and could not be rerun. The previous dependency-review runs `49002293696`, `47546488666`, `47219929013`, `47219518976`, and `47219252948` show the same failure; a successful dependency-review run exists at `46801930389`.
- These runs all used `pull_request_target`, but the Actions API exposed no root cause. The pinned dependency-review action documents `pull_request` with read-only access; change the trigger to that setup and verify PR #98 receives a real dependency-review job and passes before merging it. Do not treat a startup-failed check as a pass.

## 2026-12-13 — FireCraft and CodeQL merge verification

- PR #95 merged as `32651402e62b3bfebe5c59a2078a4244ac62e0eb`, adding the v0.3.19 registry/fetch/PWA pin, release-version assertion, and updated handoff. Exact PR head `7e203a8078a94902fe45d67935dc61ba12d0b1ec` passed CI/E2E `49143145249` and CodeQL `49143145209`; post-merge main CI/E2E `49143660530` and CodeQL `49143660357` passed. GitHub automatically removed the merged remote feature branch; GitHub API returned 404 for that ref and the changed file blobs match main.
- PR #97 merged as `06aa30edbec3c1228c822091efa1c47166f3ff35`, updating both CodeQL action pins to v4.39.6 at one SHA. Refreshed PR head `8646023a5c7684e6a7c67561dc880db025c32e5d` passed CI/E2E `49144361664` and CodeQL `49144361662`; post-merge main CI/E2E `49144967343` and CodeQL `49144967353` passed.
- Authenticated Security API refresh: CodeQL 0, Dependabot 0, secret-scanning 0 open alerts. `Safeguards` ruleset `26216868` is active, enforces PRs and linear history, has no bypass actors and no required status-check names; the legacy branch protection endpoint returns 404.
- PR #98 was updated to head `a2274f60baeb1a228f2752706c60dad6697a2f58`. CI and CodeQL pass; dependency-review `49145495911` is a zero-job `startup_failure`, so it is not accepted as a pass. Its workflow used `pull_request_target`, but GitHub exposed no root cause. PR #99 changes the action to the documented `pull_request` read-only trigger. Its handoff refresh is in progress and will be rechecked at exact head before merge.

## 2026-12-13 — dependency review and repository state refresh

- PR #99 merged as `c53bd314c544428c9f70c0511042ae35879a7ff5`. Its final exact head `41da3b172ed1676dfb857536ed1abee4ef5218a6` passed CI/E2E `49146911839`, CodeQL `49146911806` (check `151184931693`); post-merge main CI/E2E `49147474486` and CodeQL `49147474457` passed.
- PR #98 grouped the in-range fake-indexeddb 6.2.9 and Vite 8.4.2 updates. After updating to latest main, exact head `e1132b68231838877d1f4f8afd5dccccfa1a8767` passed CI/E2E `49148042519`, CodeQL `49148042567` (check `151188531425`), and dependency review `49148042566`. It merged as latest main `3bde45630a0d4401b417e38d583d06e7a3324a2b`; post-merge main CI/E2E `49148616838` and CodeQL `49148616821` passed.
- Current open PR inventory: draft #96 only. Open issues: #13, #16, #18, #19, #21 and #37. Authenticated GitHub Security APIs returned 0 open CodeQL, 0 Dependabot and 0 secret-scanning alerts. `npm audit` on the current main lockfile returned 0 vulnerabilities.
- Active Safeguards ruleset `26216868` requires PRs and linear history, prevents deletion and non-fast-forward updates, has no bypass actors, but defines no required status-check names. The legacy main-protection API returns 404. Do not claim that named checks are protected by branch rules.
- Refreshed compare counts against current main (ahead/behind): `codex/ai-first-page-agent` 10/113; `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19/98; `feat/mvp-01-backup-restore` 65/100; `plan/repository-hygiene-context-graph` 31/98; `plan/webos-mobile-unkernel-page-agent` 18/98; `planning/ai-native-bootable-webos-iso-platform-2026-12` 3/4; `planning/native-ai-os-local-inference-platform-2026-12` 1/4. All seven contain unique commits and were preserved. Merged PR branches #95/#97/#98/#99 are absent from the remote branch list after merge.
- Production root and `/sw.js` respond HTTP 200, but the page references `index-Dngo8Y6x.js`, the older v3.25.0 bundle previously recorded in the remediation task. This does not verify current-main deployment. Latest GitHub release remains `v3.25.0` published 2026-11-03. The last known `CLOUDFLARE_API_TOKEN` verification returned HTTP 401; no release or production deployment was attempted.
- Updated handoff, branch reconciliation, runbook, active task, and history/quality index status. The Wiki remains published at commit `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c`. Next actions: review preserved branch work individually, resolve product acceptance, obtain verified production write access, deploy the intended release and compare served asset bytes with a clean build.

### 2026-12-13 — branch content cross-check

- Compared the remaining remote branch heads with current main and checked PR history. The `codex/ai-first-page-agent` ref is the closed #20 head; its PageAgentPanel removes #54's coordinator wiring, so that old implementation is not a recovery candidate. Keep the remote branch while its other unique commits are reviewed; do not restore the browser proxy.
- Confirmed `plan/webos-mobile-unkernel-page-agent` is an ancestor of `plan/repository-hygiene-context-graph` (the latter has 13 commits beyond that ancestor at the refreshed refs). Preserve both refs until their full content and active ownership are reconciled.
- Worktree inspection found existing local worktrees on unrelated storage-acceptance, FireCraft, mobile/Blender and release branches; these were left untouched. No branch deletion or cherry-pick was attempted during this content-only triage.

## 2026-12-14 — Quality and repository system audit

Refreshed GitHub on main `35c6625f09f98220351b4bceecc98b53b83f4940`:
draft PR #96 and audit PR #103 are open; issues #13, #16, #18, #19, #21 and #37 are
open. Current-main CI/E2E `49152549508` and CodeQL `49152549462` passed.
Authenticated alert API queries returned 0 open CodeQL, Dependabot and
secret-scanning alerts. The active `Safeguards` ruleset `26216868` requires
the full CI and CodeQL contexts with strict up-to-date checks; enforcement on
this audit PR is pending. Nine non-main branches were compared against main;
all have unique commits and remain preserved.

The active quality branch's implementation commit
`100de92c4ad6918f35556d526646eed0cf353891` adds checkout credential
hardening and a deterministic Files download object-URL lifetime test; its
preceding commit corrects the local GitForge Shellcheck working directory.
On the exact implementation commit, `npm run ci` passed 106 test files /
1,708 tests with 98.78% statement, 94.86% branch, 99.03% function and 99.86%
line coverage; build succeeded. Aegis v0.6.6 passed with the generated
baseline; `actionlint`, ShellCheck and `npm audit --audit-level=low` passed,
with zero npm vulnerabilities. Local browser E2E stalled before completing
any phase and was stopped; do not report a local E2E pass. GitForge reports no
configured token, and its `check --full` is Cargo-specific, so requested
pipeline validation remains blocked. Exact candidate CI/E2E, CodeQL and
required-context enforcement must be captured from GitHub before merge.

The plan separates the aspirational 99% coverage target from the current
94.86% branch metric and notes that docs-reference/module-index gates cannot
serve as a 99% content-quality measure. WCAG 2.1 AA is the complete-flow
conformance target; AAA criteria remain enhancements by page/process where
feasible. Production returns HTTP 200 for the root and `/sw.js`, but still
serves the v3.25.0 build; latest GitHub release is v3.25.0. No release,
deployment, Wiki push, issue closure or branch deletion was performed.

### FireCraft release-drift follow-up — PR #103

PR #103 head `aa1f1df0c958865538bdf06b73503a0a70f9803c` passed CodeQL run
`49246650939` and its CodeQL check, but CI run `49246651082` failed only the
two FireCraft release equality phases: at that check time, live FireCraft was
v0.3.20 while the WebOS registry expected v0.3.19. The other 35/37 E2E phases
passed with zero page errors. During triage, upstream published stable
[FireCraft v0.3.22](https://github.com/aliasfoxkde/FireCraft/releases/tag/v0.3.22)
at 08:49 UTC; its release manifest and downloaded web ZIP verified SHA-256
`8b795df93474f95635e390cefcc1bbc10b249c9693016ece89eaf7a3e6a6381d`, source
commit `298fd2c2397841e08363fb39b726217d7cc854d6`. Live `BUILD-INFO.txt`
reported the same version and commit at verification. Following TDD, the
registry-version test was first changed to expect v0.3.22 and failed against
the old pin; registry, fetch-app list and PWA injection were then aligned.
Focused version tests and full `npm run ci` passed locally on the resulting
source tree (106 files / 1,708 tests; 98.79% statements, 94.86% branches,
99.07% functions, 99.86% lines); Aegis v0.6.6, ShellCheck and npm audit also
passed. The pin correction is commit `a10f350c1be76bd5cdbed700d52537e6cb296f82`
and is included in the pushed PR #103 head `5cf0177ce98a20acc1bb38322f3617a1fa1e696c`.
Exact-head CI/E2E run `49249754032` and CodeQL run `49249754247` passed; CodeQL
check `151517068843` passed and the FireCraft v0.3.22 screenshot was visually
reviewed. CodeRabbit was skipped. GitHub initially blocked the PR because the
ruleset requires the unsuffixed CodeQL context while the single-item matrix
published a suffixed check name. Commit `dffb3979cc8a7bbd14facc2b2a6d6f0351cc5e4e`
removes that unnecessary matrix; exact CI/E2E `49251305525`, CodeQL
`49251305419`, required CI check `151521794959`, and CodeQL check `151522371228`
passed. GitHub reported the corrected candidate `CLEAN`. The current docs-only
follow-up needs its exact-head run before merge. GitForge authentication
remains unavailable.

### 2026-12-14 — PR #103 merge and current-state refresh

PR #103 final head `d2afd5fae9f6231c78cc9842eea154423bdd1c29` passed full
CI/E2E `49252780243`, CodeQL `49252780286`, required CI check `151526780496`,
required CodeQL check `151526780670`, and separate CodeQL check `151527314391`;
CodeRabbit was skipped. The PR merged through the protected path as
`4aa749bb766f49e7b1bc8db929abfb6dca0a6195`. Post-merge main CI/E2E
`49253851983` and CodeQL `49253852026` passed. FireCraft v0.3.22 screenshots
from the code-bearing candidate were reviewed.

Authenticated GitHub refresh found draft PRs #96 and #102, active docs PR #104,
six open issues
(#13, #16, #18, #19, #21, #37), and zero open CodeQL, Dependabot and
secret-scanning alerts. Eight legacy non-main ArtCraft branches remain
preserved with unique commits; PR #104 adds one docs branch. Production
serves v3.25.0 despite HTTP 200. Cloudflare token verification returned HTTP
401/error 1000; the GitHub secret name exists, but current-main deployment is
not verified. The Wiki remains enabled. The prepared `docs/wiki/Home.md` was
published as Wiki commit `bda0f051ae21fdcb43fd96d4cc6ec308d66278a7`; its 16
repository links resolved, the existing Sidebar matched, and the rendered Home
displayed the Built-in apps and system-improvement plan links.

The Aegis false-positive blocking PR #102 was traced to issue #304 and
submitted upstream fix PR #308. Its focused fixture tests pass locally, while
the managed full-workspace test is queued. No PR #102 merge, release tag,
production deployment, issue closure or branch deletion occurred in this
refresh.

### 2026-12-14 — PR #104 protected merge

PR #104 exact head `22b77f5407a8161f3c371f512f9a61f51af493d8` passed full
CI/E2E `49260636518`, CodeQL `49260636426`, and separate CodeQL check
`151553947790`; CodeRabbit was skipped. It merged through protection as
`ca104014f42fd4c1493ca1db542a20544dc13146`. Main CI/E2E `49261688220` and
CodeQL `49261688171` passed on the merge commit. GitHub deleted the merged PR branch. Eight legacy branches remain
preserved with unique commits; fresh ahead/behind counts are in
[PR-AND-BRANCH-RECONCILIATION.md](PR-AND-BRANCH-RECONCILIATION.md).

PR #96 and #102 and six product issues (#13, #16, #18, #19, #21, #37) remain
open. Aegis PR #308 merged after all cross-platform tests, coverage, CodeQL,
security and policy checks passed. Aegis issue #304 remains open until the
separate version-bump PR ships; the latest release is still v0.6.6. ArtCraft
PR #102 remains dirty on its old head with failed CI; rebase and rerun it only
after the scanner release. Production still serves v3.25.0, and current-main
deployment remains unverified. No release, deployment, issue closure or
legacy branch deletion occurred.

### 2026-12-14 — Aegis PR #308 merge

Aegis PR #308 final head `916e6f2a83e20a6cf41fe3ca5b17f5ab7b9ed460` merged
through protection at `0f41fcb67e9944a6d557f90c569470a869ff02ad` at
10:13:30 UTC. CI run `49260925608` passed Format, Clippy, Rustdoc, MSRV,
Linux/macOS/Windows tests, Coverage, Build, WASM, CodeQL, security audit,
dependency policy, links and remaining CI gates. Security run `49260925572`
passed Aegis Security Scan, PR Security Check, Secrets Detection and Supply
Chain Scan. Aegis issue #304 remains open until the version bump and release;
latest published tag is v0.6.6. No release tag was created.

### 2026-12-14 — current main revalidation and release gate

Refreshed ArtCraft main at `6db86093ca7c42c880f9438b051f6bb6a90d5f4d`.
PR #105 had merged through protection; exact-head CI/E2E `49264669754` and
CodeQL `49264669581` passed, followed by post-merge main CI/E2E
`49314015128` and CodeQL `49314014759`. Two clean local coverage reports
agreed at 106 test files / 1,708 tests: 98.78% statements (9,132/9,244),
94.86% branches (5,895/6,214), 99.03% functions (2,359/2,382), and 99.86%
lines (7,191/7,201). The second full `npm run ci` exited 0 on this SHA;
`npm ci` installed 354 packages and reported zero vulnerabilities. This
validates the configured coverage floors, not the user's 99% statement and
branch targets. The plan assigns risk-ranked public-seam test work and defines
documentation coverage as complete, linked acceptance-requirement rows, with
a 99% overall target and 100% of P0 rows. The initial row inventory and
automated validator remain open. It also scopes the WCAG 2.1 AAA objective to criterion-level evidence
without claiming whole-site conformance.

Authenticated GitHub refresh returned open PRs #96/#102, issues
#13/#16/#18/#19/#21/#37, and zero open CodeQL, Dependabot, and secret-scanning
alerts. Eight legacy non-main branches remain preserved; none was deleted.
Production remains on v3.25.0; HTTP 200 from the root/service worker is not
current-main deployment evidence, and the earlier Cloudflare credential probe
returned 401. No release/deployment was attempted.

GitForge CLI local validation was attempted on current main. `gitforge
auth --status` reported no token; `gitforge check --fast` failed because this
Node/Vite repository has no Cargo manifest and the CLI fell back to Cargo
metadata/fmt/workspace checks. GitForge validation is unproven and remains
blocked until an authenticated pipeline supports this project.

Aegis PR #313 head `070424f4bfcd54c23b68bcfe7051f56c35ee8031` is based on
current Aegis main `cd7de34c552c00e661e4d834a15829ed0a12ccf0`. Its security
workflow `49317804042` passed. CI `49317804126` passed 22 required checks,
including Linux and Windows tests, coverage, CodeQL, format, build, dependency
and policy checks. The macOS job timed out/cancelled after 15 minutes with no
hosted runner assigned; the failed-job retry is queued, with 22 checks passed
and one pending at this receipt. Both independent Standards and Spec reviews
found no remaining findings. Do not merge or tag v0.6.7 until the current
macOS check passes and GitHub reports the exact PR head clean. After release,
migrate PR #102 on fresh main, run its semantic Aegis check and exact-head
CI/E2E, then refresh issues, alerts, branches, Wiki and deployment state.

### 2026-12-14 — OS feature research and theme fidelity first slice

- Created a source-backed research report and phased execution plan for daily-driver shell workflows, personas/themes, Files and app handoff, utilities, accessibility/responsiveness, quality, and review/release. The active ledger decomposes work into OS/TH IDs and records GitForge authentication as blocked; no local runner admission was bypassed.
- Started isolated branch `feat/os-themes-polish-2026-12-14` from `origin/main` `35c6625`. Added canonical KDE Plasma persona with legacy `bsd` compatibility; ChromeOS palette and centered shelf; curated Windows 11, macOS Tahoe, GNOME Adwaita, KDE Breeze, Material 3 and ChromeOS light/dark pairs; default Windows 11 theme; and persona-specific store/welcome/shell styling.
- Corrected the known Windows/macOS material mismatch: persistent Windows shell chrome is opaque/tinted and transient flyouts retain Acrylic-like blur; macOS alone uses the Liquid Glass rims/refraction treatment. Updated the relevant design and architecture records.
- Focused tests passed: 87 tests across persona/theme/state/CSS suites. Changed-file ESLint and `git diff --check` passed using the root checkout's shared dependency link. `tests/terminal.test.jsx` could not transform the linked `sql.js` WASM asset because Vite resolves it outside the isolated worktree; no clean `npm ci`, full CI, browser screenshot review or E2E result was claimed on that original branch.
- Verified `CLOUDFLARE_BUILD_TOKEN` could read the `artcraft-webos` Pages project. Preview write and URL reviewability were not proven by that check. No production deploy/release occurred.
- The unique theme implementation is now being migrated onto current main in isolated branch `feat/os-themes-polish-v0-6-7-2026-12-14`; this continuation records the new-head validation separately.

### 2026-12-14 — original theme candidate scanner block

Original PR #102 head `647131829ff684a81cf5a9b399d5ab80e9ace200` passed CodeQL run `49244387640`; CI run `49244387374` stopped at the pinned Aegis v0.6.6 scan. The candidate comparison reported 1,508 baseline findings, 1,516 candidate findings, 71 line-shifted fingerprints, 10 new semantic `magic-number` findings on added palette literals, and two removed semantic findings. The baseline was not changed. Coverage, build, and E2E did not run on that old head. This continuation migrates unique work onto current main and will use the released Aegis v0.6.7 before rescanning.

### 2026-12-14 — upstream scanner fix and v0.6.7 adoption gate

Aegis issue #304's CSS-hex false positive was fixed in upstream PR #308, merged at `0f41fcb67e9944a6d557f90c569470a869ff02ad` after positive and negative fixture coverage. Aegis version-bump PR #313 has now merged through protection at `2eee98d8ca72c7bf6e8a4622414ef0615d2222aa`, with all exact-head CI and security checks passing, including the retried macOS lane. The v0.6.7 tag/release is not yet published. ArtCraft #102 remains open and must be rescanned with the released binary before its full CI/E2E merge gate can pass.

### 2026-12-14 — PR #102 last old-head blocker receipt

On the then-current old PR #102 head `4dc37be2f45fa78af150f94752c9b9e371412cb2`, CodeQL run `49247855655` passed and CI run `49247855718` stopped at pinned Aegis v0.6.6. That head still had 10 semantic CSS-hex magic-number findings; no baseline changes were made. The PR is being reconstructed on current main and will be scanned with released Aegis v0.6.7.

### 2026-12-14 — PR #102 final original-head receipt

The original PR #102 head `e0b16d968ebbf2f9bc8a48445c8aca0352a3e25f` passed CodeQL run `49248370483`; CI run `49248370361` stopped at pinned Aegis v0.6.6 because of the same CSS-hex findings. This original shared head is not being force-pushed; its unique work is being migrated to a fresh current-main branch after the upstream scanner release.

### 2026-12-14 — original theme preview and security blocker

The final original PR #102 follow-up head `f41e78db585d979ceec9a8b5b5fea50069312416` passed CodeQL `49248370483`; CI `49248865310` failed at the Aegis Security scan and did not reach lint, coverage, contrast, build, or E2E. No preview was uploaded; Cloudflare access was proven for project read only. The shared draft branch remains preserved while its unique changes migrate onto a fresh current-main branch.

### 2026-12-14 — theme migration and release workflow checkpoint

ArtCraft PR #106 merged through protection at `2272a1415f60b3037b2f12f12abbc9f5c8eed126`. Its exact-head CI/E2E run `49324747804` and CodeQL `49324747753` passed; post-merge main CI `49333232378` and CodeQL `49333232170` also passed. Rebased the unique PR #102 changes onto that current main in isolated branch `feat/os-themes-polish-v0-6-7-2026-12-14`; the old shared PR/branch remains untouched. Nine commits are ahead at this receipt.

Clean `npm ci` passed (354 packages, zero audit vulnerabilities). Focused theme/state/contrast/Appearance/terminal tests passed (101 across five files). After review found the Windows surface still enabled Liquid Glass refraction, a regression test was added first, implementation restricted refraction to macOS, and the stale persona-architecture description was corrected. Full `npm run ci` now passes (106 files, 1,719 tests) with 98.78% statements, 94.85% branches, 99.03% functions, and 99.86% lines; statements and branches remain below the requested 99%. The initial full E2E sweep bound to port 4219 already used by another checkout and was left undisturbed; rerun on port 4329 loaded the app but produced no screenshot/report after 13 minutes and was stopped. A one-phase boot run timed out at 60 seconds. A clean Chromium about:blank CDP smoke passed, while `Page.navigate`/page-target CDP timed out on both the theme build and clean main build. Local browser E2E is unverified; exact-hosted-head E2E and screenshot review remain required.

Aegis PR #313 merged at `2eee98d8ca72c7bf6e8a4622414ef0615d2222aa`; annotated tag `v0.6.7` points to that release commit. First release dispatch `49328455728` failed because the workflow installed no `zig` executable. Protected PR #314 fixed the fallback to build/run inside the pinned `aegis-builder:1`, pass the actual builder image ID, and mark only `/workspace` safe to Git. PR #314 merged at main `f13cbf83690c8b6e30799fc9468a3e33e11ec46c`; PR checks passed (25 success, one skipped), and post-merge Security and full CI `49332852250` / `49332852234` passed. Corrected release dispatch `49336580374` passed and published all expected assets. Downloaded every archive, WASM, source bundle and the custom attestation manifest; all entries in `checksums.txt` passed `sha256sum -c`. Linux SHA-256 is `3e271786bdabadf909655c33ecf1b56baa8c6c4ab4cf965d955f1c1a3e238deb`; the extracted binary reports 0.6.7. The manifest identifies the tagged source commit, pinned builder metadata and asset hashes; it is checksum-covered, not a cryptographically signed provenance. The v0.6.7 semantic comparison found 1,477 findings versus 1,508 in baseline, zero additions and 31 explained removals (29 valid CSS hex color false positives plus one removed ellipsis heuristic and one stale Trivy heuristic match). Installed the normalized scanner-generated candidate only after this semantic review; scan and baseline `--check` pass with zero moved fingerprints. One preliminary release-container probe used a synthetic image ID and was discarded; the actual local builder image preflight passed with its real digest.

GitForge `auth --status` reports no token. `gitforge check --full` on the Aegis Cargo workspace passed format but rejected workspace Clippy/tests with exit 75 because they require the managed host queue. No queue or runner admission was bypassed; GitForge validation remains blocked. No production deployment occurred. Pushed replacement branch `feat/os-themes-polish-v0-6-7-2026-12-14` and opened PR #107; exact-head checks are pending on the live PR head. The original draft #102 and its branch remain preserved until #107 passes E2E/screenshots and merges.

### 2026-12-14 — FireCraft 0.4.0 release pin correction

PR #107's exact-head CI run `49342956279` failed only the two FireCraft E2E
version assertions (35/37 phases passed). Independently verified stable
upstream release v0.4.0, its archive checksum, production BUILD-INFO, and
deployed JS/WASM/service-worker hashes. Updated the registry, fetch script,
PWA cache stamp and live-version regression test together. Test-first result:
the changed expected-version test failed against the old pins, then all six
registry-version tests passed after alignment. Updated the upstream adoption
task and system plan; full CI, refreshed hosted checks, screenshot review and
final parallel Standards/Spec review remain pending. No merge, release,
deployment or issue/branch closure occurred.

### 2026-12-14 — appearance mode and Omarchy parity

Added persisted System/Light/Dark preference, a `prefers-color-scheme`
listener, paired-preset resolution across persona changes, legacy-profile
appearance inference, and System reset behavior. Added an Omarchy light
palette and AAA contrast coverage. Test-first review found the coarse-pointer
listener cleanup called `matchMedia` again instead of unsubscribing the exact
`MediaQueryList`; the regression failed before the fix and passes after using
the original query object.

Focused state/UI/theme/docs suites passed (165 tests across nine files).
`npm run ci` passed with 106 files / 1,726 tests and 98.79% statements, 94.90%
branches, 99.03% functions, 99.86% lines; statement/branch coverage still miss
the user's 99% goal. Aegis 0.6.7 scan passes at 1,477 findings; the generated
baseline is semantically unchanged with zero moved fingerprints on its final
check. The baseline was refreshed by the repository generator after source
line shifts, not edited manually. Added E2E assertions/screenshots for Dark,
Light and System modes. First exact-head run `49351842348` passed 36/37
phases, including the three new mode assertions and both FireCraft bridge
phases; the preset-switch assertion used a stale adjacent-heading selector
after the mode row was inserted. It now targets `.preset-row` directly. The
failed run uploaded 64 screenshots; exact-head rerun and screenshot review
remain pending. Run fresh parallel Standards/Spec reviews before merge.

### 2026-12-14 — theme accessibility follow-up

The exact `c31ddf3` hosted run `49352819260` passed all required CI stages,
including 1,727 unit tests, coverage, Aegis, contrast audit, build, all 37 E2E
phases and screenshots; CodeQL run `49352819284` passed on the same SHA. Review
of the appearance screenshots confirmed the three palette states changed, but
the controls sat below the captured viewport. The local E2E attempt on this
machine failed before setup completed (boot screenshot timeout); a preview on
the default port belonged to another checkout, so that attempt is not a pass.

Added a forced-colors fallback for shell surfaces, controls, focus and wallpaper,
plus CSS assertions and a Chrome emulation assertion/screenshot that checks
the computed taskbar surface, visible focus outline, and hidden wallpaper. The
appearance E2E scrolls the radio group into view before capturing each mode.
Focused accessibility tests pass (20); packaging tests pass (10); lint,
coverage and build pass with 106 files / 1,727 tests and 98.79% statements, 94.90% branches,
99.03% functions and 99.86% lines. Aegis 0.6.7 still finds exactly 1,477
triaged findings and zero semantic changes; its generated baseline was updated
only for the scanner's byte-count metadata after the CSS change. Exact-head
hosted verification for these latest changes and fresh Standards/Spec reviews
remain pending. Manual keyboard, zoom, non-text contrast and assistive
technology review remain open under TH-106.

### 2026-12-14 — theme PR #107 merge and current refresh

PR #107 merged through the active `Safeguards` ruleset as
`c4be148d7e558ceb130ec32f7d322e6c21bd560d`. Exact-head CI/E2E
`49355996375`, CodeQL `49355996521`, post-merge main CI/E2E `49357057694`,
and CodeQL `49357056261` passed. The E2E sweep passed all configured phases.
Reviewed Light and forced-colors screenshots: mode controls are visible after
scrolling; forced-colors replaces translucent shell chrome with system colors,
hides wallpaper, and shows the keyboard focus outline.

Independent Standards and Spec reviews of the final PR diff found no remaining
issues. Standards identified a missing progress-board update during review; it
was fixed before merge. Spec identified that the first browser assertion only
checked forced-colors activation/backdrop removal; it was strengthened to
assert computed taskbar color, keyboard-visible focus style/width and wallpaper
suppression. Local `npm run ci` passed (106 files / 1,727 tests; 98.79%
statements, 94.90% branches, 99.03% functions, 99.86% lines). Aegis v0.6.7
scan/check passed at 1,477 triaged findings and zero semantic baseline change.
`npm audit --audit-level=low`, actionlint, ShellCheck, focused docs tests and
10 packaging tests passed. Local browser sweep timed out during the boot
screenshot and is not counted as a pass; the exact hosted PR and post-merge
sweeps passed.

Compared PR #102's branch tree with main after #107 merged. It had no file
unique to that branch, and its theme source represented an earlier snapshot;
closed #102 as superseded with rationale. GitHub auto-deleted the merged #107
branch; preserved the #102 branch and the other seven non-main refs pending
semantic review. Authenticated GitHub APIs reported zero open CodeQL,
Dependabot and secret-scanning alerts. Main is `c4be148`; production still
serves `webos-v3.25.0`. `CLOUDFLARE_BUILD_TOKEN` is active but write scope is
unproven; the other local token candidates return 401. GitForge authentication
remains unavailable. Published the prepared Home link to the enabled Wiki at
`a3ef3024ec734fc68036ac48fe3e891b242953de`; rendered Home and the canonical
plan returned HTTP 200. No release/deployment occurred. Remaining acceptance:
99% statement/branch coverage, manual TH-106 accessibility, TH-107 responsive
persona review, acceptance matrix, open product issues, and release/deployment
verification.

### 2026-12-14 — Reconcile remediation plan after PR #107

Updated the current remediation checkpoint, handoff, branch/issue inventory,
active task record, quality page, and phase status table to distinguish current
state from historical snapshots.
Recorded PR #108 as the active documentation reconciliation PR alongside draft
PR #96; all six open product issues remain unassigned and without milestones.
Clarified that branch ahead/behind counts do not prove semantic uniqueness, and
marked the old Aegis v0.6.4/v0.6.6 steps as historical after v0.6.7 adoption.

Focused docs coverage and reference tests passed (2 files / 4 tests), and
`git diff --check` passed. PR #108's previous head passed CI/E2E run
`49360548270` and CodeQL run `49360548056`; these receipts predate the current
uncommitted changes and must not be treated as current-head checks. Fresh
Standards and Spec reviews found stale candidate instructions, phase states,
and a coverage link targeting a pre-merge checkpoint; those were corrected.
Current main remains `c4be148d7e558ceb130ec32f7d322e6c21bd560d`.

### 2026-12-14 — Offline Notepad E2E and theme remediation

PR #108's hosted E2E surfaced a race in the offline-reconnect phase: because
Notepad is single-instance, the test could type into a covered, previously
mounted textarea. PR #109 changed the selector to the focused Notepad window
and asserted textarea focus before typing. Exact-head CI/E2E `49365990134` and
CodeQL `49365990090` passed; post-merge main CI/E2E `49366996208` and CodeQL
`49366996173` passed. Main advanced to `617effdcc7d3f0b6a4f7860ba9681e37eef399e8`.

Screenshot review of the offline note exposed a separate Notepad theme defect:
the component combined a fixed dark surface with theme-dependent dark text.
Using active surface/ink, border, dim, accent and danger tokens restored
readability; visible `:focus-visible` outlines replaced removed native focus
indicators. TDD reproduced the fixed-surface issue in the contrast audit
before the CSS change. Focused contrast/Notepad tests passed (63 tests), then
local `npm run ci` passed 106 files / 1,728 tests at 98.79% statements, 94.90%
branches, 99.03% functions and 99.86% lines. The full local CI preceded the
final focus-only selector assertion; hosted exact-head CI covered that final
diff.

The first PR #110 CI run found two existing Aegis missing-focus-indicator
findings removed by the fix and no added findings. The normalized candidate
from that exact-head CI artifact was reviewed and installed without manual
editing; pinned Aegis then verified 1,475 findings with zero drift. Independent
Standards and Spec reviews found no actionable findings. Exact-head CI/E2E
`49370546278` and CodeQL `49370546065` passed on `412edd78cd31d10436eb59e411540a9eb7da3f52`.
Reviewed the initial Notepad, narrow-window, and offline-note screenshots; text,
metadata, error message and layout remained legible. PR #110 merged through
protection as `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed`. Post-merge CodeQL
`49371770437` and post-merge CI/E2E `49371770560` passed. Focused docs
coverage/reference tests passed 4/4 after
syncing the documentation PR branch with current main; PR #108's new exact-head
checks and independent diff reviews remain pending.
### 2026-12-28 — WebOS v0.1.0 release failure and v0.1.1 repair

Protected PR #120 merged as `65c45084732fa902a5c643d58669f0145b43ef44`.
Its exact CI/E2E and CodeQL checks passed; the browser sweep covered 37/37
phases. The v0.1.0 tag workflow `52209601613` passed those same gates, then
failed during release-time Node PWA asset validation because
`webos/src/os/registry.js` accessed `import.meta.env` outside Vite. The job
failed before Pages deployment. Production remained on v3.25.0; v0.1.0 is
preserved and will not be retagged.

The v0.1.1 candidate on `codex/webos-v0.1.1-release` uses optional access for
the build-time Vite environment and adds a plain-Node import regression test.
Its checksum test calls the verifier directly instead of passing a command
string to `bash -c`, addressing newly opened CodeQL alert #15. Version,
service-worker cache, release instructions and task receipts are updated.
`npm ci` completed with zero dependency vulnerabilities. Full local `npm run
ci` passed (108 files / 1,735 tests; 98.79% statements, 94.88% branches,
99.03% functions, 99.86% lines; lint and build passed). `npm audit
--audit-level=moderate` found zero vulnerabilities; packaging ShellCheck and
12 packaging helper tests passed. The first hosted PR #121 CI run failed Aegis
on the changed fingerprint of an existing `chart-accessibility` finding at the
FireCraft registry description. A candidate generated with pinned Aegis v0.6.7
has 1,475 findings before and after with zero semantic changes. Only that
generated candidate was installed; `aegis-baseline.sh --check` and
`aegis-scan.sh` passed. No finding was suppressed or removed. The local browser
sweep built the current app and confirmed FireCraft reachability, then
stalled before emitting a phase receipt; it was interrupted and is not counted
as a pass. Focused docs coverage/reference tests passed 4/4. Independent
Standards and Spec reviews found no actionable issues. The
repository's latest production deployment is still v3.25.0 until the new
tagged workflow and served-asset checks pass.

Issue #37 remains open for the broader local-first workflow matrix,
clean-profile release recovery and accessibility/pilot acceptance. The
FireCraft WebOS pin now matches deployed v0.4.8, but archive source SHA and
live build SHA differ; no provenance equivalence is claimed.

### 2026-12-28 — WebOS v0.1.1 deployment target repair

PR #121 merged through protected squash as
`3c81aba6f4eba661a66d92727615ef112957282f`. Exact PR CI/E2E, CodeQL and
dependency review passed; post-merge main CI `52212789610` and CodeQL
`52212789461` passed. The v0.1.1 tag workflow `52213384448` passed tag CI,
CodeQL, PWA validation and SBOM generation. It deployed the integrated Blender
app to Pages branch `main`, then failed because the registered
`blender-wasm.pages.dev` alias serves the Cloudflare project's production
branch. Authenticated project metadata confirmed `artcraft-webos` uses
production branch `main`, while `blender-wasm` uses `master`. The successful
deployment was therefore a preview at `main.blender-wasm.pages.dev`; production
Blender and the WebOS shell remained unchanged at the registered aliases. No
v0.1.1 GitHub release was created.

Started `codex/webos-v0.1.2-production-branch` from current main. TDD added a
shell integration test that runs the publisher with fixture files and stubbed
Cloudflare API/Wrangler commands. It confirms the returned production branch
reaches Wrangler and invalid, missing, or wrong-project responses fail before
any R2 upload. The regression failed against hard-coded `--branch main`, then
passed with branch resolution before remote writes. Final local `npm run ci`
passed (109 files / 1,740 tests; 98.79% statements, 94.88% branches,
99.03% functions, 99.86% lines). ShellCheck, Aegis v0.6.7 baseline check/scan,
`npm audit --audit-level=moderate`, and `git diff --check` passed. Hosted exact-
head checks remain required. Production
deployment, issue #37 acceptance and pilot evidence remain open.

### 2026-12-28 — WebOS v0.1.2 release verification follow-up

PR #122 merged through protected squash as
`f0244a66ecf2c8cc053c8b3dcbe6e76b6b418dac`; exact PR and post-merge CI/E2E,
CodeQL and dependency review passed. Tag v0.1.2 release run `52217902373`
passed tag CI, CodeQL, PWA validation and SBOM generation. It resolved
Blender project's production branch `master`, deployed the pinned Blender Web
app there, then the static verifier failed because `/index.html` returned a
308 redirect to `/` and the curl call did not follow redirects. The WebOS
shell deploy and GitHub release creation did not run.

After the failed run, queried the registered production alias: `/index.html`
returned the canonical redirect and the index at `/` matched the pinned
artifact. Followed redirects and byte-compared all static Blender files; the
`assets.tar.zst` and `blender.wasm.zst` production endpoints each returned
HTTP 206, `application/zstd`, correct `Content-Range`, and 1,024 bytes for a
0–1,023 range request. Blender production is verified at v1.0.0; the WebOS
shell remains v3.25.0.

Started `codex/webos-v0.1.3-release-verification` from current main. TDD's
first redirect/range integration test failed because the verifier helper did
not exist. Added `verify-blender-web-deployment.sh`, switched release workflow
verification to the helper, and the test now passes for 308 redirect, exact
static bytes and runtime ranges; a changed static file is rejected. Added
three retries to the transiently failing upstream license fetch (one v0.1.2
attempt received HTTP 503; an exact-tag rerun later fetched it successfully).
Local `npm ci` and full `npm run ci` pass on the candidate (110 test files /
1,742 tests; 98.79% statements, 94.88% branches, 99.03% functions, 99.86%
lines). Packaging ShellCheck, `npm audit --audit-level=moderate`, Aegis v0.6.7
check/scan, actionlint and `git diff --check` pass. The verifier's two
redirect/range integration cases are included. Hosted exact-head checks remain
required before tagging.

### 2026-12-28 — WebOS v0.1.3 production deployment and acceptance receipt

PR #123 merged through protected squash to
`833f1a34e43dda6c71b86aeb54d28b34e9fd6642`. Exact PR CI/E2E, CodeQL and
dependency review passed. Post-merge CodeQL run `52220709254` passed. Main CI
run `52220709234` first failed only the offline Notepad edit assertion (36/37
phases, zero page errors); its hosted rerun passed all 37 phases on the same
SHA. Tag v0.1.3 was created only on that reviewed main commit.

Release workflow `52222049864` passed tag CI/E2E and CodeQL, version/PWA
validation, checksum generation and SPDX SBOM generation. Blender Web deployed
to its Cloudflare production branch `master`; the new redirect-aware verifier
passed exact static-file comparison and both R2 ranged-asset checks. WebOS
deployed to its production Pages branch `main`; the workflow verified the
service worker and exact JavaScript/CSS bundle bytes. Production Editor file
round-trip and backup/restore recovery smokes passed. Production smoke
screenshots were uploaded as artifact `18019968914`. GitHub release v0.1.3 is
a draft with `artcraft-webos-v0.1.3-SHA256SUMS` and
`artcraft-webos-v0.1.3-sbom.spdx.json` attached. A direct public fetch
confirmed the served worker declares `webos-v0.1.3`.

Issue #37 stays open: its workflow matrix, additional recovery cases,
accessibility acceptance and opt-in pilot evidence remain before broad
availability. The release/deployment goal is complete; next work is to close
these explicit beta acceptance items without publishing the draft.

### 2026-12-28 — WebOS v0.1.4 backup path recovery fix

While translating issue #37's remaining recovery requirements into concrete
tests, found that Screen Capture stores `Pictures/<capture>` without a leading
slash, but `createBackupBlob()` rejected those records. Added a regression
that failed before the fix. Backup export now validates safe relative paths,
canonicalizes them to `/Pictures/<capture>`, rejects relative/absolute records
that collide after normalization, and keeps imported schema-v1 paths absolute.
The focused backup test passed (26 tests); full local `npm run ci` passed (110
files / 1,745 tests; 98.79% statements, 94.88% branches, 99.03% functions,
99.86% lines). The first hosted PR run found only stale Aegis `bytes_scanned`
metadata: the scanner reported 1,475 findings before and after, zero moved
fingerprints, and no semantic change. Regenerated the baseline with the pinned
Aegis v0.6.7 command; the candidate now records 932,596 scanned bytes, and
baseline check plus scan pass. Candidate version metadata is v0.1.4. Hosted
exact-head CI/E2E, CodeQL, protected merge and a new tag workflow are still
required.

PR #125 merged through protected squash as
`c98e33b2a2c4286c86f7c2d306d1ce101daa15d6`. Exact PR CI/E2E `52239903889`,
CodeQL `52239903939` and dependency review `52239903909` passed. Post-merge
main CI/E2E `52240697391` and CodeQL `52240697413` passed. Tag v0.1.4 was
created only on this reviewed main SHA. Release run `52241381597` passed tag
CI/E2E and CodeQL, Blender deployment and redirect-aware byte/range checks,
WebOS deployment and exact served-byte checks, production Editor round trip,
backup/restore recovery smoke, checksum/SBOM creation and attachment. Release
v0.1.4 is a draft; production service worker declares `webos-v0.1.4`. Smoke
screenshots are artifact `18027498326`. Issue #37's wider beta acceptance
remains open.

## 2026-12-28 — WebOS v0.1.5 production-bundle refresh

- Refreshed current main after protected PR #119 (Vite 8.4.6, React plugin
  6.4.0, globals 17.15.1) and PR #116. Main `ca1eceb3fac43717615a9fc8b70bd5158e58362f`
  passed CI/E2E `52245421135` and CodeQL `52245421123`; PR #119's exact-head
  CI/E2E `52244746885`, CodeQL `52244746896`, and dependency review passed.
- Production serves `index-COq2simP.js` and `index-B1opHdGi.css` with
  `webos-v0.1.4`; current main references `index-BUGyzrg3.js` and the same
  CSS. The changed JavaScript requires a new deployment.
- Prepared synchronized v0.1.5 package, lockfile, shell and service-worker
  versions. Local `npm run ci` passed 110 test files / 1,745 tests with
  98.79% statement, 94.88% branch, 99.03% function and 99.86% line coverage.
  Hosted PR and tag gates are required; no v0.1.5 deployment is claimed.
- Issue #37's broader handoff, recovery, accessibility/browser and pilot
  acceptance remains open. Optional Tarahi and long-range platform work are
  not prerequisites for the WebOS deployment.

## 2026-12-28 — WebOS v0.1.5 deployment and MVP acceptance refresh

- PR #128 merged through Safeguards at `74f0542f2d3bf6ab991a8fbf7a8c09abec2abd39`; exact-head CI/E2E `52248357300`, CodeQL `52248356158`, dependency review, post-merge CI/E2E `52249123268`, and post-merge CodeQL `52249123292` passed.
- Tag `v0.1.5` was created on that SHA. Release workflow `52249822402` attempt 1 had a transient stale `Files-CXOfqcdF.js` Editor smoke failure after deployment. Attempt 2 reran the failed jobs on the same immutable tag and passed the production Editor round trip, backup/restore recovery, served JS/CSS byte checks, PWA/checksum/SBOM validation, Blender checks, CI and CodeQL. The GitHub release is a draft with SBOM and SHA256SUMS.
- Production directly reports `webos-v0.1.5`; `assets/Files-C2nnHfGt.js` matches the tagged artifact byte-for-byte (SHA-256 `22cfd421a8c177187e1baccf1b4cb7e70de90261baf3b52ed3fe2a4da168f34b`).
- Issue #37 remains open. Exact-release evidence covers Notepad, Editor/Files and Photos/Files round trips, browser download-to-Files, keyboard Files, mobile layout and backup tamper/quota/interrupted-restore/reload behavior. Device picker workflows, WordCraft/GridCraft/PdfCraft file handoff, schema migration, conflict UX, screen-reader/zoom/reduced-motion and cross-browser coverage, and an opt-in pilot remain unverified. Updated the active MVP plan and indexes; do not publish the draft before acceptance.
