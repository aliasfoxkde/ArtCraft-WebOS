# System improvement task

Status: active<br>
Owner: repository maintainers<br>
Started: 2026-12-01<br>
Last reviewed: 2026-12-14<br>
Source: user's request to complete the 2026-12-01 system improvement recommendations and reach 99% code/test/documentation coverage; product acceptance source is [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37).<br>
Plan: [SYSTEM-IMPROVEMENT-PLAN.md](../../planning/SYSTEM-IMPROVEMENT-PLAN.md)

## Objective

Bring the current product acceptance, quality evidence, architecture boundaries, frontend assurance, documentation/Wiki and deployment in line with the verified state of `main`, completing the browser-first productivity MVP only when its user workflows pass on the exact release build.

## Scope

- Reconcile the #37 scenario matrix against the implementation and record the unverified paths.
- Fix the highest-value missing user-facing MVP slice, with focused regression coverage.
- Refresh quality/alert/production receipts and verify ruleset behavior on the candidate PR.
- Clarify embedded-app protocol and Page Agent lifecycle ownership through separate reviewable slices.
- Reduce E2E sweep and CSS ownership friction incrementally while retaining full-run behavior and screenshots.
- Keep docs indexes, session history and Wiki navigation aligned; publish only after review and link checks.
- Run full candidate CI/Aegis/CodeQL/dependency review/E2E and verify the deployed asset hashes.

## Latest verified state (GitHub state refreshed 2026-12-14)

Acceptance criteria and phase status are tracked in the [system-improvement plan](../../planning/SYSTEM-IMPROVEMENT-PLAN.md). The dated GitHub, branch and deployment evidence is in the [2026-12-02 state audit](../../research/GITHUB-STATE-AUDIT-2026-12-02.md); refresh GitHub and production before acting. This task record owns the remaining product acceptance work and its historical session notes. The user's 2026-12-14 instruction makes 99% coverage an active metric goal; it does not authorize lowering existing floors or treating coverage as proof of correctness.

### Current checkpoint — 2026-12-14

Current main `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed` passes PR #110 exact-head
CI/E2E `49370546278`, CodeQL `49370546065`, post-merge CI/E2E `49371770560`,
and CodeQL `49371770437`. PR #109's offline focus-race fix passed its own
exact-head and post-merge CI/E2E and CodeQL checks. Local `npm run ci` on PR
#110 before the final focus-only assertion passed with 106 files / 1,728 tests:
98.79% statements, 94.90% branches, 99.03% functions, 99.86% lines.
The configured floors pass; the requested 99% target remains open for
statements and branches. `npm audit --audit-level=low` found zero vulnerabilities.
Draft PR #96 and documentation PR #108 remain open; PR #102 was closed as
superseded and its branch is preserved. Open issues are #13, #16, #18, #19,
#21 and #37. Authenticated
GitHub alert APIs report zero open CodeQL, Dependabot and secret-scanning
alerts. Aegis v0.6.7 is released and pinned at 1,475 findings after PR #110
resolved two Notepad focus findings without adding new findings. Production
still serves `webos-v3.25.0`; the local
Cloudflare build token is active but write scope is not proven. GitForge
authentication remains unavailable. Documentation coverage is measured as the share of
unique in-scope acceptance-requirement rows with source, owner/status,
canonical docs, acceptance criteria and implementation/test evidence when
implemented; the target is at least 99% overall and 100% of P0 rows. The
initial matrix and validator are not yet built. See the current
[latest remediation receipt](../../planning/SESSIONS.md#2026-12-14--offline-notepad-e2e-and-theme-remediation).

## Non-goals

Issue #37 does not authorize claiming native OS parity, a complete browser engine, complete Craft-app feature parity, universal browser storage durability, cloud identity/sync, AI provider availability, arbitrary WASM execution or a particular workflow-completion percentage. Do not fold issues #13, #16, #18, #19 or #21 into the MVP unless they are necessary for a tested #37 scenario.

## Dependencies and gates

1. Baseline and task ledger in the plan.
2. Use the public behavior seams selected under the user's explicit remediation handoff to apply TDD, focused tests, and exact-head E2E. Record the seam and limits before each slice.
3. Exact candidate PR checks and independent Standards/Spec review before merge.
4. Deployment only after merge and release acceptance; record rollback build first.

## Proposed behavior seams

| Seam | Catches | Does not prove |
|---|---|---|
| User-facing browser flow for first run, Files, Notes/Editor and PWA/offline behavior | User-visible status, persistence, navigation, keyboard/focus and reload outcomes | Every browser/OS implementation or every external Craft app's upstream behavior |
| Public bridge handlers plus iframe origin/source/request events | Message authorization, correlation, malformed data handling and iframe teardown | Security of remote app servers outside the host boundary |
| Page Agent coordinator methods plus panel user flows | Start/stop races, consent renewal, token lifetime, disconnect and stale callback behavior | Correctness of a user's third-party provider or browser extension |

## Acceptance

- Every #37 P0 workflow has a status and evidence row; no unsupported capability is presented as verified.
- The exact candidate build passes clean-profile import/export/recovery and core supported workflows with byte-level checks where data is persisted.
- Keyboard and screen-reader paths have automated and manual evidence for the selected workflows; contrast tests are described as scoped contrast checks, not full WCAG conformance.
- Quality receipts identify exact SHAs and current alert counts; ruleset-required contexts are verified on a candidate PR.
- Architecture and E2E changes preserve existing contracts and complete-run checks.
- Responsive screenshots are reviewed at agreed desktop and mobile sizes for UI changes.
- Wiki publication, deployment hashes, rollback and issue status are recorded after verified promotion.

## Current evidence

The [system-improvement plan](../../planning/SYSTEM-IMPROVEMENT-PLAN.md) is the canonical home for the current baseline, PR receipts, and issue dispositions. Current main `c4be148d7e558ceb130ec32f7d322e6c21bd560d` passes post-merge CI/E2E `49357057694` and CodeQL `49357056261`; PR #107's exact-head checks also passed. Current coverage is 98.79% statements, 94.90% branches, 99.03% functions and 99.86% lines; statements/branches remain below 99%. Only draft PR #96 is open; six product issues remain open; authenticated Security APIs show zero open alerts. The deployment still serves v3.25.0; Cloudflare write scope and GitForge authentication are unverified. Issue #37 remains open until its P0 workflow and release criteria pass.

### Expanded audit task — 2026-12-14

**Status:** active; phase 0 is partially complete. Exact PR checks and
post-merge main checks passed; local E2E stalled, GitForge validation is
blocked, and production deployment lacks a verified token. **Source:** user request and
GitHub issue #37 plus active roadmap issues. **Owner:** repository
maintainers. **Dependencies:** current `main` baseline and issue/PR/alert
refresh. **Canonical sequence:** [System improvement plan](../../planning/SYSTEM-IMPROVEMENT-PLAN.md),
phases 0–8.

**Behavior seams:** use the complete built browser workflow, persisted bytes
and recovery outcomes for product acceptance; use required ruleset contexts and
a test PR for merge-control acceptance; use clean pinned commands and exact-SHA
receipts for quality acceptance. Each seam's limits are stated in the plan.

**Acceptance:** run phase 0 on one exact SHA; fix verified regressions without
lowering coverage floors or editing Aegis baselines; keep unfinished work
visible with dependencies and stop reasons; update task/index/history records
at each milestone. Do not claim deployment, 99% conformance, zero alerts, or
GitForge validation without current evidence. Audit branch started at
`35c6625f09f98220351b4bceecc98b53b83f4940` and merged to main as
`ca104014f42fd4c1493ca1db542a20544dc13146`; post-merge main CI/E2E
`49261688220` and CodeQL `49261688171` passed. PR #104 exact-head CI/E2E
`49260636518`, CodeQL `49260636426` and separate CodeQL `151553947790` passed.
Six product issues, draft PRs #96/#102, and eight preserved legacy branches
remain. Aegis PR #308 merged the scanner fix for #304; a separate v0.6.7
version bump/release is pending before PR #102 can be rebased. Authenticated
Security APIs report zero open
CodeQL, Dependabot and secret-scanning alerts. Safeguards requires CI and
CodeQL; PR #103 verified the exact contexts and protected merge. Its first
head exposed live FireCraft pin drift; the verified v0.3.22 correction is
committed. Corrected head `5cf0177ce98a20acc1bb38322f3617a1fa1e696c` passed
CI/E2E run
`49249754032`, CodeQL run `49249754247`, and CodeQL check `151517068843`; the
FireCraft v0.3.22 screenshot was reviewed. The check-name fix in
`dffb3979cc8a7bbd14facc2b2a6d6f0351cc5e4e` passed CI/E2E run `49251305525`,
CodeQL run `49251305419`, required CI check `151521794959`, and CodeQL check
`151522371228`; GitHub reported PR #103 `CLEAN`. Final PR head
`d2afd5fae9f6231c78cc9842eea154423bdd1c29` passed CI/E2E `49252780243`,
CodeQL `49252780286`, required checks `151526780496` and `151526780670`, and
separate CodeQL check `151527314391`; CodeRabbit was skipped. PR #103 merged as
`4aa749bb766f49e7b1bc8db929abfb6dca0a6195`. The original merge was blocked because the
ruleset requires `Analyze JavaScript and TypeScript`, while the one-item
workflow matrix published the suffixed context
`Analyze JavaScript and TypeScript (javascript-typescript)`; the workflow now
uses a stable non-matrix check name. Implementation commit `100de92c4ad6918f35556d526646eed0cf353891`
passed CI at 98.78% statements, 94.86% branches, 99.03% functions, and 99.86%
lines. The following FireCraft pin commit `a10f350c1be76bd5cdbed700d52537e6cb296f82`
passed local CI (106 files / 1,708 tests, 98.79% / 94.86% / 99.07% / 99.86%),
Aegis, focused version test, ShellCheck and `npm audit`. Local browser sweep
stalled before completing a phase; GitForge has no configured token and cannot
run its pipeline. Production root and service worker return HTTP 200 but still
serve v3.25.0. The GitHub secret name exists, but Cloudflare verification
returned HTTP 401/error 1000; no release or deployment was made. Draft PR #102
is blocked by the Aegis magic-number false positive; scanner fix is proposed in
Aegis PR #308 against issue #304.

2026-12-14 — Expanded audit baseline. Refreshed live main, PR, issue, alert,
ruleset, branch and release state; updated the phased quality/product plan and
task indexes. Added a fake-timer regression test for the five-second download
URL lifetime, disabled persisted checkout credentials in the four GitHub
workflows that check out code, and corrected `.gitforce.yml` Shellcheck's
working directory in the preceding commit. A first remote run on PR #103
passed 35/37 E2E phases and CodeQL, with the two failures identifying a live
FireCraft release mismatch. No release, deploy, Wiki push, issue closure or
branch deletion was performed.

2026-12-02 — Browser-download-to-Files candidate started on isolated branch `feat/browser-download-files-20261202`, based on main `a501e1625b229529d595e772a10d0758e814766a`. The Browser now has a user-activated Files action; focused coverage confirms it opens Files. A targeted E2E phase is drafted to download an attachment from a cross-origin fixture, explicitly select it through Files Upload, compare exact bytes, and assert the parent cannot inspect the page DOM. Files now also announces storage failure through an accessible status message; a quota-rejection test confirms the failed file is not imported, and existing tests cover picker cancellation. Phase selection, CI registration, and quality docs are updated. Local `npm run ci` passes after correcting the docs-reference test's scope (README/CLAUDE/docs only; scratch `tmp/` is not a Craft sibling): lint, 103 files / 1,594 tests, 98.82% statements / 94.87% branches / 98.97% functions / 99.90% lines, and Vite build. The targeted E2E has not passed: browser-level CDP responds, but page-target navigation/evaluation stalls in local Chrome; Playwright also timed out navigating the same production bundle. No screenshot or browser acceptance claim is made. Independent Standards review found and removed a duplicate hover declaration; Spec review marks acceptance partial pending exact E2E/screenshot evidence. Next: get exact-head CI/E2E and screenshot review in GitHub, then resolve any failure before merge. No PR/issue merge, release or deployment occurred; `origin/main` still matches base SHA `a501e1625b229529d595e772a10d0758e814766a`.

## Completion record

2026-12-01 — PR #62 head `a1741ccd786496c215d3defdcdf42ddb9376bf51`: CI/E2E run `46722868835` passed (32/32 phases; 51 screenshots); CodeQL run `46722868831` passed. Independent Standards and Spec reviews completed. The first review exposed a false-green keyboard fallback; the current head now asserts Enter activation without a programmatic click and resets file-picker interception in `finally`. At the time this entry was written, PR merge/release/deployment had not happened; the current-evidence section below records the later merge and post-merge receipts. Remaining #37 acceptance gaps are in the plan table; do not close #37 until those and exact deployed-bundle acceptance are resolved.

Append dated implementation, review, test, merge, deployment and issue receipts here. Do not close this task or issue #37 while any P0 workflow or release criterion remains unverified.

2026-12-14 — PR #107 merged as `c4be148d7e558ceb130ec32f7d322e6c21bd560d` after independent Standards and Spec review. Exact-head CI/E2E `49355996375`, CodeQL `49355996521`, post-merge CI/E2E `49357057694`, and CodeQL `49357056261` passed. PR #102 was closed as superseded after tree comparison showed no files unique to its branch; the branch remains preserved. Open product issues #13, #16, #18, #19, #21 and #37 remain. Statements/branches remain below the requested 99%; full manual accessibility, responsive visual review, release/deployment, GitForge authentication, and acceptance-matrix work are still open. Production remains `webos-v3.25.0`; no release or deploy occurred.

2026-12-02 — PR #79 merged as `2e78d912696aaef4cc16ccea1c91029d4f476085`. Exact-head CI/Aegis/E2E `46806558267` and CodeQL `46806558348` / check `143205954528` passed; post-merge main CI/Aegis/E2E `46807109224` and CodeQL `46807109389` / check `143207790005` passed. The current main/state, issue, alert, safeguard, production and branch receipts are refreshed in the [plan](../../planning/SYSTEM-IMPROVEMENT-PLAN.md). #37 remains open: deployment still awaits a valid Cloudflare Actions token, and manual screen-reader acceptance plus the full per-app handoff matrix are incomplete.

2026-12-02 — PR #80 merged as `9ba03bae94d44316b61ef7f5fced4ee765908428`. Exact-head CI/Aegis/E2E `46808165882`, CodeQL `46808166081` / check `143211700388`, and post-merge main CI/Aegis/E2E `46809044265` plus CodeQL `46809044297` / check `143214313117` passed. A review of the main E2E desktop capture (`webos-e2e-screenshots/webos-sweep-shots/02-desktop.png` from `46807109224`) found that icon labels and version tags use 0.72rem and 0.6rem. Local 390px screenshot capture timed out, so no UI change was made; narrow and zoom behavior must be verified before adjustment.

2026-12-01 — Phase F completed with PR #66; see the [plan](../../planning/SYSTEM-IMPROVEMENT-PLAN.md) and [session receipt](../../planning/SESSIONS.md). PR #67 merged the Editor byte-roundtrip and exact-head/post-merge CI/E2E and CodeQL passed. #37 remains open pending release-bundle acceptance and the remaining offline, keyboard, assistive-technology, recovery-feedback, second-profile, and deployment evidence.

2026-12-01 — PR #67 merged as `4cadbf49ff582d8deffad33005198adad0c48337`; see the [plan](../../planning/SYSTEM-IMPROVEMENT-PLAN.md) for exact-head and post-merge run receipts.

2026-12-01 — PR #69 merged (GitHub merge 2026-12-02 00:03 UTC) as `c38a09bcf50a5d501e1c5ca84efa39da9ecfb88f`. Exact-head CI/E2E run `46774767822` and CodeQL `46774767743` passed; CodeQL check `143097829714` passed. Post-merge main CI/E2E `46775545632` and CodeQL `46775545602` passed. The offline/reconnect screenshots were visually reviewed. #37 remains open for keyboard Files, screen-reader, second-profile, recovery-feedback, and release/deployment acceptance.

2026-12-01 — PR #70 merged (GitHub merge 2026-12-02 UTC) as `b28c17c228400bfd12857d9f078304355b20e74f`. Final head `9a659c26ea73f6e755ae16846ac8d4028c802752` passed CI/E2E `46780060374`, CodeQL analysis `46780060422`, and CodeQL check `143116094485`; full sweep and dedicated keyboard Files phase passed. Screenshots were reviewed. Main CI/E2E `46780743623` and CodeQL `46780743480` passed. #37 remains open for screen-reader/manual AT, recovery, second-profile, and release/deployment acceptance.

2026-12-01 — PR #71 merged (GitHub merge 2026-12-02 UTC) as `810536980f227311c6f6230c1a3844bfb8959545`. Final head `9520a50879371e5444f3747751c14bab9268332b` passed CI/E2E `46781427042`, CodeQL analysis `46781427340`, CodeQL check `143120878600`, and dependency review `46781423620`. Main CI/E2E `46782385059` and CodeQL `46782385180` passed. Clean `npm ci` and `npm audit` report zero vulnerabilities; authenticated open GitHub alerts remain zero. Six product issues remain open; #17 was reopened and closed after disposable-profile acceptance passed in CI/E2E 46782385059; production still serves `webos-v3.25.0`, so release deployment is outstanding.

2026-12-01 — PR #72 documentation refresh merged as `9bf3fe390b2d508207c7d2861cbe69b331afafa0`; exact-head CI/E2E `46786078448` and CodeQL `46786078439`, then main CI `46786749129` and CodeQL `46786749131`, passed. Issue #17's body was corrected after acceptance to remove stale unmerged/open claims and record its limits. Canonical Wiki Home/Sidebar were published at `f23ada112772aec36b6aabcf26c0158aa14329a7`; rendered Home links to MVP and system plans were verified.

2026-12-01 — PR #73 merged as `4eb4e6d9781ed04cec96730db9ca62f67c30e8d2`. Its exact head `64a9365aa2bbaf4c2ccedcee6744a170ee008eef` passed CI/E2E `46789207069` (35/35 phases, 0 page errors, 57 screenshots), CodeQL `46789207082`, and JavaScript analysis. It adds user-facing evidence that a quota-triggered restore failure displays the quota reason and confirms rollback. Post-merge main CI/E2E `46789832210` and CodeQL `46789832248` passed. GitHub automatically deleted the merged branch. Six non-main remote branches remain preserved pending semantic reconciliation. Production still serves `webos-v3.25.0`; no deployment was made.

2026-12-02 — PR #76 merged as `265009146d776472f2d1e6f932f1fdf2ed659db4`; exact-head CI/E2E `46797375853`, CodeQL `46797375833`, and Standards/Spec reviews passed; post-merge main CI/E2E `46798056310` and CodeQL `46798056337` passed. The release workflow is ready but uninvoked. Production still serves v3.25.0; next gates are exact v3.26.0 tag/deployment smoke, supported app handoff coverage, and manual screen-reader acceptance. Keep #37 open until these P0 criteria pass.

2026-12-02 — PR #77 merged as `72687b95722a507abb8d780724ec8fa1d2ef1652`; exact-head CI/E2E `46799257112`, CodeQL `46799257097`, and post-merge main CI/E2E `46799848369` and CodeQL `46799848323` passed. Candidate v3.26.0 metadata is now being prepared in a separate reviewed PR; no tag or deployment is being claimed until the exact tagged workflow passes.

2026-12-02 — Tag `v3.26.0` workflow `46803126714` passed CI/Aegis/E2E, CodeQL, release asset checks, checksum and SBOM generation, then stopped before deployment: Cloudflare rejected GitHub Actions `CLOUDFLARE_API_TOKEN` (invalid token code 9109). Production was verified unchanged at `webos-v3.25.0`; no draft release was created. The next release step requires an administrator to update the repository secret with an active Pages deploy token, then rerun the failed job.

2026-12-02 — PR #84 merged as `5a0275840c2a9173bbf9a4ae290e8e2201bf1922`; exact head `ec78b9f885adf20a0fc1a512e51362c45a41e0fd` passed CI/Aegis/E2E `46817072451`, CodeQL analysis `46817072205` / required check `143241723570`, and separate Standards/Spec reviews. Post-merge main CI/Aegis/E2E `46817652260` and CodeQL `46817652175` passed. Photos acceptance and current GitHub/production state are recorded in the plan. Wiki Home and Sidebar each returned HTTP 200 and retained links to the canonical MVP and system plans; no page edit was needed.


2026-12-02 — PR #86 remediation checkpoint. GitHub PR #86 is open at initial head `ee2815f`; its CI run `46825446752` failed in Aegis before E2E, while CodeQL run `46825446869` and required CodeQL check `143269657836` passed. Pinned Aegis v0.6.6 archive checksum verification succeeded. The semantic candidate comparison reported 1,397 findings before / 1,398 after, with 61 line-sensitive fingerprint moves and one genuine new low `try-catch-bulk` finding in Files import. Replaced the try/catch with a promise rejection handler while preserving the accessible failure message and existing quota test. Re-generated (never hand-edited) `webos/.aegis-baseline.json`; comparison now reports 1,397 before / 1,397 after and the same 61 fingerprint moves only. `packaging/aegis-baseline.sh --check` and `packaging/aegis-scan.sh` pass. E2E was hardened to poll the browser cross-origin denial and to include download setup in fixture cleanup. Corrected tree full `TMPDIR=/tmp npm run ci` passes: lint, 103 files / 1,594 tests, coverage 98.82% statements / 94.87% branches / 98.97% functions / 99.90% lines, and Vite build. Exact-head CI/E2E and screenshots remain pending until the correction is pushed; no merge, issue closure, deployment or branch deletion occurred.


2026-12-02 — PR #86 exact-head acceptance. Corrected head `14301d447a10a703b1147b685c70a468b2df1344` passed required CI/Aegis/E2E run `46826533519` and CodeQL `46826533611` / required CodeQL check `143273438911`. All CI phases passed, including the Browser download-to-Files byte round-trip; screenshot artifact `webos-browser-files-shots/03-browser-download-files-imported.png` was visually reviewed and shows Files open with `browser-import.txt` (60 B). Dependency review has no manifest changes to assess. Standards and Spec reviews found no blocking defects; Spec acceptance is fulfilled by the exact-head browser evidence. Safeguards `26216868` is active with required CI, CodeQL and code-scanning policy; required approving-review count is zero. The tested code head `14301d4` is review-ready; docs-only PR head `28212f9` requires its own current exact-head checks before protected merge.


2026-12-02 — PR #86 merge and post-merge verification. PR #86 final head `82e72ec45c6ede459ca90b2d61f21e5856d891f4` merged by squash as main `44e60e01f3944ab920ce82ee5afe49643e1be899`. Exact-head CI/Aegis/E2E `46827398618`, CodeQL `46827398513` / check `143276204241`; post-merge main CI/Aegis/E2E `46828033559`, CodeQL `46828033558` / check `143277886145`. Browser-download-to-Files round-trip passed and screenshot was reviewed. GitHub automatically deleted the remote feature branch after merge; the local topic tree exactly matched main (`bae8ce00b1150abd22342f55ca429c08e9d90e4b`) before deleting the local branch. Refreshed authenticated state at 06:52 UTC: open issues #13, #16, #18, #19, #21, #37; no open PRs; zero open CodeQL, Dependabot and secret-scanning alerts; Safeguards active; five original backlog branches preserved. Production remains at the last verified v3.25.0 state from 05:19 UTC; no deployment occurred. #37 remains open for FireCraft handoff, manual screen-reader acceptance and release/deployment evidence.
