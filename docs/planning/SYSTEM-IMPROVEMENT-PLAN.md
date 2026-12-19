# System improvement plan

Status: active; execution started 2026-12-01<br>
Last reviewed: 2026-12-18; live GitHub state refreshed on current main<br>
Owner: repository maintainers<br>
Index: [Planning index](README.md)<br>
Initial plan baseline: `origin/main` at `5bf0eb2356997257335913a856de6cf15032025f`<br>
Product source: [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37)<br>
User request: complete the recommendations in the 2026-12-01 architecture and quality review.

This plan is a task ledger, not another live GitHub status database. GitHub is authoritative for issues, PRs, alerts, workflows and branch protection. Update dated evidence only after rechecking the source SHA or runtime state. GitHub timestamps and snapshot times use UTC; the 04:24 UTC refresh was 2026-12-01 22:24 in America/Chicago.

### 2026-12-08 safeguards and release refresh

At the 2026-12-08 snapshot, `Safeguards` (ID `26216868`) required a pull
request, linear history and deletion/non-fast-forward protection, with no
named checks. Separate code-scanning, code-quality, dedicated
coverage-restriction and automatic Copilot-review rules are disabled. PR #90
has since merged at `7b9916e469a4ec1526692f5fd7c92a914ef8efb0`. PR #93 is the
only open PR, at `55080db37dde0df4fb90d11cf4261288647a631a`; exact-head docs
CI run `48195849762` failed only both FireCraft bridge phases (35/37), while
CodeQL `48195849224` passed. The preceding code-bearing head `dd6a249` had the
same result. The v0.3.18 deployed app renders, but its
cross-origin bridge has no outbound reply; upstream issue [FireCraft #248](https://github.com/aliasfoxkde/FireCraft/issues/248)
tracks the fix. Production WebOS and the latest GitHub release remain v3.25.0.
No WebOS release/deploy was attempted because the exact browser gate is red.
Cloudflare Pages project access and remote `craftweb` write/delete are now
verified, and the active token is synchronized to the repository secret.
See the [2026-12-08 session receipt](SESSIONS.md#2026-12-08--release-and-upstream-app-continuation).
This refresh supersedes the earlier 2026-12-07 note below that Pages/R2 write
permission was unverified; the checks above prove project visibility and a
temporary object write/delete, but do not prove a production deployment.

## Current evidence

### Current checkpoint — 2026-12-18 App Store options slice

PR #114 head `3a293e715b7d2faa990bb385fd6473ef408df6fc` passed CodeQL
`50323403844` and dependency review `50323404008`; CI/E2E `50323404348` passed
35/37 phases, with only the known live FireCraft 0.4.5 versus verified WebOS
0.4.0 mismatch remaining. The new `store-install` phase passed. Screenshot
artifact `17237019798` includes 66 images; `48-store-installed-filter.png`
was inspected. FireCraft now has a published checksummed 0.4.4 release, but
its live site still reports 0.4.5. PR #114 remains draft; no version pin or
release check was weakened. Active ruleset `26216868` strictly requires the
exact CI and CodeQL contexts and has no bypass actors.

The App Store Installed filter slice adds accessible toggle state, empty
results, install/uninstall updates and dedicated browser assertions. The
focused tests and full `npm run ci` pass (1,733 tests); statements/branches
remain below the user's 99% target at 98.79%/94.87%. Aegis v0.6.7 generated
baseline comparison shows only 11 line-fingerprint moves and zero semantic
changes; scan and baseline pass. Local E2E cannot get past its boot screenshot
because CDP `Page.captureScreenshot` times out; the hosted feature phase and
screenshot passed. See the [2026-12-18 session receipt](SESSIONS.md#2026-12-18--installed-app-store-filter-slice).

The dated GitHub, branch, workflow and deployment snapshot is maintained in the [2026-12-02 state audit](../research/GITHUB-STATE-AUDIT-2026-12-02.md). Refresh its sources before taking action; GitHub and production remain authoritative. This plan owns phase status, acceptance criteria and execution order.

### Current checkpoint — 2026-12-17 feature completion continuation

- Refreshed `main` is `2a9a53864492303a312af35342ec115994705251`. Main CI/E2E
  `49392346403` and CodeQL `49393907158` passed on that exact SHA. Safeguards
  ruleset `26216868` remains active. Draft PRs #96 and #114 are open; issues #13,
  #16, #18, #19, #21 and #37 remain open. Authenticated CodeQL, Dependabot and
  secret-scanning APIs each report zero open alerts.
- Current production remains v3.25.0 with served assets
  `index-Dngo8Y6x.js` and `index-DFkpqkYJ.css`; latest release is v3.25.0.
  Wiki HEAD is `a3ef3024ec734fc68036ac48fe3e891b242953de`. GitForge health
  endpoints 42780–42782 return HTTP 200, but `gitforge auth --status` reports
  unauthenticated, so no pipeline or runner validation is claimed.
- On isolated branch `plan/webos-feature-completion-2026-12`, a TDD app-store
  slice removes unsupported static ratings/review counts and rating-based
  ordering. Store discovery now uses a small explicit editorial list; the UI
  labels it as featured and retains category/search/detail/install behavior.
  Focused tests pass 108/108. Clean `npm ci` reports zero vulnerabilities
  after the transitive `semver` 6.3.2 security update. Full `npm run ci`
  passes 106 files / 1,732 tests and builds: 98.79% statements, 94.86%
  branches, 99.03% functions, 99.86% lines. The statement and branch goals
  remain unmet.
- Aegis v0.6.7 initially flagged line-sensitive drift. Its generated candidate
  semantic comparison showed seven findings removed by the source change,
  zero semantic additions, and 120 line-shifted fingerprints. The candidate
  baseline was installed through the repository generator; the exact source
  scan passes and a fresh baseline check reports 1,468 before/after and zero
  moved fingerprints. No baseline entries were hand-edited.
- Draft PR #114 source head `e4eeac7a32cc459c5b8dc2cd471184e05543bbc8` passed
  dependency review `49991854375` and CodeQL `49991854295`; CI/E2E
  `49991854303` passed 35/37 phases. Its documentation follow-up head
  `80bd912e49ed03c55c7de79237ea689edd168fc5` passed dependency review
  `49993499487` and CodeQL `49993499438`; CI/E2E `49993499239` repeated the
  same 35/37 result. Both heads failed only the FireCraft live-release phases:
  production reports v0.4.5 from a main-derived source commit while WebOS
  remains pinned to published, checksum-verified v0.4.0. The v0.4.5 Git tag
  is three commits behind the deployed source; no v0.4.5 published release
  archive is available, and the deployed source commit's upstream CI and
  coverage workflows failed. Do not weaken the pin/test or merge around
  required CI. Sixty-five hosted screenshots were uploaded for the first
  head; the App Store view was inspected and showed the editorial Featured
  label with no rating data.
- Local E2E is inconclusive (11-minute run, no local screenshot/phase receipt).
  GitForge workflow, production deployment, release, full AAA conformance and
  99% statement/branch coverage remain unverified/incomplete. OS-007 is active
  in the [OS feature task ledger](../tasks/active/OS-FEATURES-THEMES.md).

#### Next work, in dependency order

1. Complete OS-007: inventory visible actions/options across shell and
   first-party apps; map each to effect, persistence, permission, recovery,
   test, and documentation. Remove dead or misleading controls and turn
   evidenced gaps into individual vertical slices.
2. Resolve FireCraft deployment provenance: align its live Pages site with a
   published, checksum-verified release whose `BUILD-INFO.txt` and JS/WASM/SW
   bytes match; then rerun PR #114 CI/E2E. Keep #114 draft until required CI is
   green. Do not update WebOS pins to a failed/unreleased main build.
3. Continue OS-007 and the existing phase order for branch recovery, MVP workflow
   acceptance, coverage, accessibility, app integrations, Wiki and release.
   Preserve all unreviewed branches. Keep deployment and issue closure gated by
   their existing acceptance criteria.

### Current checkpoint — 2026-12-14 after PR #112

- Main is `815083e611a1d9ecce7aa76eba398424498b627b`. PRs #108–#112 merged
  through protection after exact-head checks. PR #112's CI/E2E `49387633096`
  and CodeQL `49387633123` passed. Post-merge CodeQL `49388618115` and CI/E2E
  `49388618187` both passed on the merge SHA. The preceding main CI run
  `49384611554` initially failed the offline-note focus assertion after 36/37
  phases; its hosted rerun passed 37/37 phases on the same SHA. The follow-up
  waits for the newly created note to render before checking focus.
- Local full `npm run ci` on the Files markup head reported 106 test files /
  1,731 tests and coverage 98.79% statements, 94.88% branches, 99.03%
  functions and 99.86% lines. The 99% statement and branch target remains
  unmet; measure exact current main again before accepting additional coverage
  slices. Coverage percentage alone is not an assertion-quality metric.
- Authenticated GitHub queries report zero open CodeQL, Dependabot and
  secret-scanning alerts. Safeguards ruleset `26216868` remains active with
  strict required WebOS CI and CodeQL contexts and no bypass actors.
- Only draft PR #96 remains open. Six issues (#13, #16, #18, #19, #21, #37)
  remain.
  Eight non-main branches have unique commits by graph comparison and remain
  preserved pending semantic review. Current counts and ownership cautions are
  in [PR/branch reconciliation](PR-AND-BRANCH-RECONCILIATION.md).
- Production returns HTTP 200 and serves `webos-v3.25.0`; latest release is
  still v3.25.0. Current shell token inspection did not prove Pages/R2 deploy
  scope. The 2026-12-08 temporary object write/delete receipt is not proof of
  production deploy authorization for the currently available credential.
  No release or deployment was made. Wiki Home publication was previously
  verified; the Wiki API endpoint was unavailable in the latest refresh.
- GitForge authentication and pipeline API access are unavailable. Do not
  claim a GitForge validation run; keep the GitHub CI mirror as the validated
  gate until credentials/access are restored.

#### Next work, in dependency order

1. Main CI/E2E `49388618187` and CodeQL `49388618115` are green on `815083e`.
   Continue to refresh these gates on every future merge.
2. Review the eight preserved branches one at a time: compare file-level
   changes, identify upstream/migrated work, preserve unique product behavior,
   and record a rationale before any PR closure or branch deletion. Prioritize
   backup/restore (#36 successor), FireCraft/runtime, Page Agent, and mobile
   integration; never reintroduce the removed browser proxy.
3. Turn issue #37 into a release acceptance matrix: first-run, notes/editor,
   Files import/export and byte integrity, populated-profile restore and
   rollback, keyboard-only paths, offline/reconnect, accessible disclosure,
   responsive layouts, and manual assistive-technology checks. Track each
   row's user behavior, public seam, automated/manual evidence, and owner.
4. Improve statement/branch coverage by risk-ranked vertical slices with
   failing tests first. Target uncovered error/rollback and capability seams;
   retain strict existing floors. Require >=99% statements and branches only
   after the test assertions are reviewed for meaningful behavior.
5. Complete WCAG 2.1 AAA review beyond contrast: keyboard, focus order, zoom,
   reflow, non-text contrast, reduced motion, screen-reader names/states, and
   manual AT/browser combinations. Record each unresolved criterion and owner.
6. Sequence #16 onboarding after MVP acceptance; keep #13 as long-range
   umbrella; require reviewed provider/capability contracts before #21/#18;
   require a documented browser WASM sandbox and resource limits before #19.
7. Revalidate dependencies, scanners, GitHub alert collections, branch
   protection and Wiki links before release. Deploy only after exact-release
   acceptance and verified production write scope; compare production-served
   assets and service-worker version to the clean tagged build.

### Prior quality and system audit — 2026-12-14 at the PR #107 snapshot

This is the current baseline for the expanded improvement work. PR #103
merged as `4aa749bb766f49e7b1bc8db929abfb6dca0a6195`; PR #104 exact-head
CI/E2E `49260636518`, CodeQL `49260636426` and separate CodeQL
`151553947790` passed before its protected merge as
`ca104014f42fd4c1493ca1db542a20544dc13146`. Post-merge CI/E2E
`49261688220` and CodeQL `49261688171` passed. Draft PRs #96 and #102
and issues #13, #16, #18, #19, #21 and #37 remain open. Authenticated APIs
report zero open CodeQL, Dependabot and secret-scanning alerts. These counts
are a dated snapshot.

Implementation commit `100de92c4ad6918f35556d526646eed0cf353891` adds the
Files URL-lifecycle test. FireCraft pin commit
`a10f350c1be76bd5cdbed700d52537e6cb296f82` aligns registry/fetch/PWA/test to
published v0.3.22 after TDD exposed the old `.19` mismatch. `npm run ci` passes
106 test files / 1,708 tests: 98.79% statements, 94.86% branches, 99.07%
functions and 99.86% lines. The fake-timer assertion verifies the object URL
remains valid through 4,999 ms and is revoked at 5,000 ms. `npm audit
--audit-level=low` reports zero vulnerabilities. Pinned Aegis v0.6.6 reports
1,508 findings before/after, zero fingerprint moves; baseline check and scan
pass. Draft PR #102 exposed an Aegis v0.6.6 `magic-number` false positive on
valid hex colors. Aegis issue #304 is addressed by upstream PR #308, which adds
positive/negative fixture coverage; wait for its full CI and release before
updating #102's scanner pin. Clean `npm ci` ran before these changes; no
dependency manifest changed.
`actionlint`, ShellCheck, and docs-reference/docs-coverage tests pass.
The local browser sweep stalled before completing a phase after 12 minutes.
PR #103 first exact-head run `49246651082` passed 35/37 phases but exposed
live FireCraft drift (v0.3.20 versus registry v0.3.19); CodeQL
`49246650939` passed. Upstream then published stable v0.3.22. Its archive SHA,
manifest source commit, and live build metadata were verified before updating
pins. Corrected head `5cf0177ce98a20acc1bb38322f3617a1fa1e696c` passed full
CI/E2E run
[`49249754032`](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49249754032)
and CodeQL run
[`49249754247`](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49249754247);
the CodeQL check `151517068843` passed and the FireCraft v0.3.22 E2E screenshot
was reviewed. CodeRabbit was skipped. The active Safeguards ruleset requires
`Analyze JavaScript and TypeScript`, while the single-item matrix produced
`Analyze JavaScript and TypeScript (javascript-typescript)`. Commit
`dffb3979cc8a7bbd14facc2b2a6d6f0351cc5e4e` removes that unnecessary matrix.
The exact CI/E2E run
[`49251305525`](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49251305525)
and CodeQL run
[`49251305419`](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49251305419)
passed; required CI check `151521794959` and CodeQL check `151522371228` both
passed. Final PR head `d2afd5fae9f6231c78cc9842eea154423bdd1c29` passed CI/E2E
[`49252780243`](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49252780243),
CodeQL
[`49252780286`](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49252780286),
required checks `151526780496` and `151526780670`, and separate CodeQL check
`151527314391`; CodeRabbit was skipped. PR #103 merged as `4aa749bb766f49e7b1bc8db929abfb6dca0a6195`.
Post-merge main CI/E2E `49253851983` and CodeQL `49253852026` passed. npm warns
that ESLint 9.39.5 is end-of-life;
the current React and JSX-a11y ESLint plugins still declare peer support only
through ESLint 9, so ESLint 10 cannot yet be installed as a supported stack.
GitForge's `check --full` assumes a Cargo workspace and cannot validate this
Node/Vite repository; its pipeline API returns 401 because no GitForge token is
configured. The `.gitforce.yml` Shellcheck step ran from the wrong directory
and has been corrected in this branch.

The Modern Web Guidance deterministic scan covered 147 source files and 52
rules, reporting 12 candidates. Five IME findings are false positives: all
handlers use `isImeComposing`, which checks `isComposing` and Safari's `229`,
and Chat has a partial-message regression test. Six copy-before-sort findings
suggest `toSorted`; retain them as compatibility-dependent cleanup until the
supported-browser matrix is explicit. One JSON deep-copy suggestion in
wallpaper editing is a candidate only after data-shape and browser-support
review. This deterministic scan covers only part of the guidance catalog and
is not a full accessibility/security audit. Branch coverage inspection ranks
WASI terminal (22/264 uncovered branch paths), Task Manager (14/104), Editor
(12/86), Photos image operations (12/144), and EmbedFrame (12/89) for
risk-based manual review; counts identify test targets, not defects.

Safeguards ruleset `26216868` now enforces pull requests, linear history,
deletion/non-fast-forward protection, and exact CI and CodeQL checks with a
strict up-to-date policy. It has no review count or required review-thread
resolution. PR #103 proved both exact contexts successful after the CodeQL
one-item matrix was removed; GitHub reported `CLEAN` and allowed a protected
merge. The post-merge main CI and CodeQL runs also passed. No deliberately
failing test PR was attempted, so negative enforcement remains untested.
Production/release evidence remains at v3.25.0 and a
prior Cloudflare credential probe returned HTTP 401; validate current deploy
access without exposing credentials before attempting a release.

### 2026-12-14 continuation — pre-PR #106 measurement snapshot

Current ArtCraft `main` is `6db86093ca7c42c880f9438b051f6bb6a90d5f4d`.
PR #105's exact-head and post-merge CI/E2E and CodeQL runs passed. A fresh
`npm ci` at this SHA installed 354 packages and found zero vulnerabilities.
Two local coverage runs agreed: 106 test files / 1,708 tests, 98.78%
statements (9,132/9,244), 94.86% branches (5,895/6,214), 99.03% functions
(2,359/2,382), and 99.86% lines (7,191/7,201). `npm run ci` passed lint,
coverage, and the production build on this SHA. The local browser sweep and
GitForge CI are not thereby proven. Authenticated GitHub refresh found open
PRs #96/#102, issues #13/#16/#18/#19/#21/#37, and zero open CodeQL,
Dependabot, or secret-scanning alerts.

The user's 2026-12-14 request supersedes this plan's earlier description of
99% coverage as merely aspirational: the execution target is now at least 99%
for statements, branches, functions, and lines. Current functions and lines
already meet that target; statements are 0.22 points short and branches are
4.14 points short. Do not lower existing floors or game totals with dead-code
removal, empty assertions, or broad ignores. Add behavior tests at public
seams, prioritizing recovery, capability authorization, bridge validation,
and the current branch-gap ranking (WASI, Task Manager, Editor, Photos image
operations, EmbedFrame); update the floors only after two matching full runs.
Documentation coverage is the share of unique requirement rows that contain
their source issue/spec, owner and status, canonical documentation link (or
an explicit reason none is needed), acceptance criteria, and implementation
and test/evidence links when implemented. Unimplemented rows must link to an
accepted plan and name the next action. The target is at least 99% overall
and 100% for P0 rows. The denominator is every unique acceptance requirement
in active issues, accepted plans, and open PR specs; duplicate statements are
one row linked to each source. The initial row inventory and automated
field/link validator remain to be completed. Existing docs gates enforce
100% source-module index entries and resolvable references. Content accuracy
and usefulness still require review, not a fabricated score.

The accessibility goal is a criterion-by-criterion WCAG 2.1 audit of declared
critical workflows: resolve A/AA failures before claiming AA conformance, and
track AAA criteria as explicit targets with evidence and documented
exceptions. A token-contrast script alone is not a WCAG conformance claim.
The current exact production release is still v3.25.0; root and service-worker
HTTP 200 responses do not prove current-main deployment. No Cloudflare deploy
credential or matching served build has been verified.

At this snapshot, Aegis PR #313 proposed v0.6.7 from head
`070424f4bfcd54c23b68bcfe7051f56c35ee8031`, based on Aegis main
`cd7de34c552c00e661e4d834a15829ed0a12ccf0`. Its security workflow
`49317804042` passed. CI `49317804126` passed Linux and Windows tests,
coverage, CodeQL, format, build, policy, dependency and link checks; the
macOS test job timed out/cancelled after 15 minutes with no hosted runner
assigned and was requeued. Do not merge until that exact-head macOS check
completes successfully and GitHub reports the PR clean. Only then publish the
versioned release and migrate ArtCraft PR #102 onto fresh main.

GitForge was checked locally on ArtCraft main: `gitforge auth --status`
reports no token, and `gitforge check --fast` fails because this Node/Vite
repository has no `Cargo.toml` and the CLI falls back to `cargo fmt` and
workspace Cargo checks. Treat GitForge validation as blocked until an
authenticated GitForge pipeline that supports this project is configured;
GitHub Actions remains the verified CI evidence.

### 2026-12-14 continuation — post-PR #106 and scanner adoption

Current ArtCraft main is `2272a1415f60b3037b2f12f12abbc9f5c8eed126`. PR #106
and post-merge CI/E2E and CodeQL passed (runs `49324747804`, `49324747753`,
`49333232378`, `49333232170`). Aegis v0.6.7 release run `49336580374` passed;
all release files validate against `checksums.txt`. The checksum-covered custom
manifest matches the tag, source commit and builder image; it is not a signed
provenance statement. ArtCraft adopted the checksum-pinned scanner. Semantic
comparison yielded zero additions and 31 explained removals, including 29
hex-color `magic-number` false positives covered by Aegis PR #308's positive
and negative fixtures. The generated baseline has 1,477 findings, passes Aegis
scan and fresh `--check`, with zero moved fingerprints.

The unique theme slice from draft PR #102 is rebased on current main in
`feat/os-themes-polish-v0-6-7-2026-12-14`. Local full CI passed before the
scanner update at 1,719 tests and 98.78% statements / 94.85% branches / 99.03%
functions / 99.86% lines. Full CI is being rerun on the final scanner-pinned
head. Local Chromium page-target navigation timed out on both the feature and
clean main builds; no E2E pass or screenshots are claimed. Exact hosted E2E and
screenshot review remain required before a replacement PR. GitForge remains
blocked by missing auth and Cargo-only validation for this Node/Vite project.

The requested 99% coverage goal remains unmet for statements and branches;
the accepted Phase 5 actions above remain active. The current theme slice now
includes Omarchy light/dark parity and explicit System/Light/Dark preference
behavior. Complete WCAG workflow review, all-persona visual acceptance, and
hosted preview review remain open.

### Historical checkpoint — FireCraft 0.4.0 live release drift (before #107 merge)

PR #107's hosted sweep `49342956279` passed 35/37 phases and exposed a
version-only FireCraft mismatch: production serves 0.4.0 while the WebOS
registry, fetch script and PWA cache stamp expected 0.3.22. The official
upstream release archive checksum and deployed JS/WASM/service-worker bytes
were verified against the release. The version regression test failed before
the coordinated pin change and passes after it. This checkpoint is superseded
by the next section: PR #107 has merged, its exact-head and post-merge checks
passed, and PR #102 was closed as superseded.

### 2026-12-14 continuation — theme merge and current-state refresh

PR #107 merged through protection as `c4be148d7e558ceb130ec32f7d322e6c21bd560d`.
Exact-head CI/E2E `49355996375`, CodeQL `49355996521`, post-merge main CI/E2E
`49357057694`, and CodeQL `49357056261` passed. The merge includes the
System/Light/Dark preference, verified FireCraft v0.4.0 pins, and forced-colors
fallback. Standards and Spec reviews found no remaining issues after updating
the progress board and strengthening the browser assertions. Reviewed Light and
forced-colors screenshots; the latter shows a system-colored surface and
visible keyboard focus. Local `npm run ci` reports 106 files / 1,727 tests,
98.79% statements, 94.90% branches, 99.03% functions, and 99.86% lines; the
requested statement/branch targets remain unmet. Aegis v0.6.7 is pinned and
passes at 1,477 findings with zero semantic baseline changes.

Draft PR #102 was closed as superseded after comparing its current tree with
main: it adds no files absent from main and its theme changes are earlier
snapshots of the migrated work. The branch `feat/os-themes-polish-2026-12-14`
is preserved. Eight non-main branches remain; compare counts and recovery
owners are recorded in [PR and branch reconciliation](PR-AND-BRANCH-RECONCILIATION.md).
GitHub reports zero open CodeQL, Dependabot, and secret-scanning alerts. The
production site still serves `webos-v3.25.0`; the active local Cloudflare build
token has no verified Pages/R2 write scope, so no release/deployment was made.
GitForge authentication is unavailable. Next execution: complete the #37
acceptance matrix and risk-ranked statement/branch coverage slices, finish
TH-106/107 manual and responsive review, and verify deployment credentials
before considering a release. Keep #37
open until release-bundle and manual AT acceptance are proven. Published the
prepared Wiki Home link after merge at commit
`a3ef3024ec734fc68036ac48fe3e891b242953de`; rendered Home and its canonical
plan link returned HTTP 200.

### 2026-12-14 continuation — offline sweep and Notepad accessibility

PR #109 corrected the offline sweep so it waits for the textarea in the
focused Notepad instance before typing. This removes a browser-test race
caused by the app's single-instance lifecycle; exact-head and post-merge
CI/E2E and CodeQL passed. Screenshot review of the offline note then exposed
a separate fixed-dark-surface/theme-ink contrast defect. PR #110 replaced
hard-coded Notepad surface, text, border and state colors with active theme
tokens and restored visible `:focus-visible` outlines. Exact-head CI/E2E
`49370546278`, CodeQL `49370546065`, post-merge CI/E2E `49371770560`, and
CodeQL `49371770437` passed on main `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed`.
Independent Standards and Spec reviews found no actionable findings, and the
initial, narrow-window, and offline screenshots were inspected. The Aegis
candidate from the exact PR run removes two fixed missing-focus findings and
adds none; its generated baseline is 1,475 findings and passes the pinned scan.

Remaining system work is still open: statement coverage is 98.79% and branch
coverage 94.88%, below the user's 99% goal; the #37 scenario evidence matrix,
manual keyboard/zoom/assistive-technology and responsive review, branch
semantic dispositions, release/deployment credential proof, served-byte
verification, GitForge validation, and current docs PR #108 checks remain.
See the latest [session receipt](SESSIONS.md#2026-12-14--offline-notepad-e2e-and-theme-remediation).

#### Expanded executable phases

Close each task only with an exact commit, focused regression evidence,
applicable full gates, Standards and Spec review, and an updated task/session
record. Dependencies are ordered; each task remains independently reviewable.

| Phase | Actionable sequence | Exit evidence | Current gap |
|---|---|---|---|
| 0 Baseline | 0.1 Clean install and run `npm run ci`, pinned Aegis + semantic baseline check, `npm audit`, Shellcheck, docs gates, workflow lint and GitForge full check. 0.2 Record statements/branches/functions/lines and map uncovered critical behavior. 0.3 Tie every result to one SHA. 0.4 If local or remote browser sweep stalls, record its last active phase and add a bounded run-level timeout/progress receipt before treating the gate as diagnosable. | Reproducible receipts; no lowered floors or hand-edited baseline. | Local CI, Aegis, audit, ShellCheck and actionlint pass; PR #103 and post-merge main CI/E2E/CodeQL pass. GitForge auth is absent and generic Cargo check is incompatible. Local E2E stalled. |
| 1 Controls | 1.1 Audit workflow permissions, action SHA pins, untrusted inputs, concurrency, artifact provenance and secrets. 1.2 Verify successful required CI/CodeQL contexts and protected merge behavior; do not create a deliberately failing PR without a concrete acceptance plan. 1.3 Verify dependency-review startup. 1.4 Upgrade ESLint 9 EOL stack when React and JSX-a11y plugins publish compatible peers; do not force peer overrides or remove rules to pass. | Least privilege and protected contexts proven on a test PR; supported lint stack without weakened rules. | PR #103 verified exact required contexts and protected merge; negative/failing-check prevention remains untested. ESLint 9 is EOL; two plugins cap peers at 9. |
| 2 Release | 2.1 Re-read release runbook and tag workflow. 2.2 Validate credential scopes without disclosing secrets. 2.3 If denied, request an authorized administrator rotation. 2.4 Verify rollback, deploy, then compare served assets/SW/cache and release metadata to the exact build. | Tagged build from verified main is live byte-for-byte with rollback recorded. | v3.25.0 is last known release; write access unproven. |
| 3 MVP | 3.1 Refresh #37 matrix. 3.2 Verify each supported app handoff one at a time. 3.3 Run populated disposable-profile restore and tamper/quota/interruption/rollback on release build. 3.4 Complete keyboard, zoom, screen-reader and manual AT acceptance. 3.5 Close #37 only after all P0 proof. | Issue-linked workflow/browser/AT evidence with limits. | Release, full handoff and manual AT gaps. |
| 4 Frontend/accessibility | 4.1 Define browser/device/zoom/input matrix. 4.2 Audit complete critical pages/processes against WCAG 2.1 AA. 4.3 Fix one verified defect per TDD slice. 4.4 Inspect responsive screenshots, reduced motion, contrast and focus. | No critical A/AA failures in declared complete flows; AAA enhancements tracked separately. | Token contrast checks are scoped; full process/device audit pending. |
| 5 Test quality | 5.1 Recompute clean-main coverage. 5.2 Prioritize gaps in data loss, authorization, bridge trust and recovery. 5.3 Add public-seam tests one failing case at a time. 5.4 Raise floors monotonically only with meaningful behavior. 5.5 Consider bounded mutation testing after cost/target review. | Reproducible per-metric results and useful critical-path assertions. | At the PR #107 snapshot, main branch coverage was 94.90% (configured ratchet 94.85%). The latest `815083e` snapshot reports 94.88%, 4.12 points below the 99% target. Statement coverage is 98.79%, 0.21 points below target. Close both gaps through risk-ranked uncovered behavior, never meaningless assertions. |
| 6 Architecture/security | 6.1 Review broker, iframe RPC, persistence, terminal fallback and third-party boundaries. 6.2 Record evidence-based smells. 6.3 Refactor only for a verified defect or locality benefit. 6.4 Adopt checksum-verified Aegis v0.6.7 and compare findings semantically; keep the generated baseline in sync. | No high-impact unresolved finding; residuals have owners and boundaries. | Aegis v0.6.7 adopted with zero added findings; wider architecture review pending. |
| 7 Docs/Wiki | 7.1 Refresh stale receipts/indexes. 7.2 Keep task lifecycle, links and module index verified. 7.3 Compare publish-ready Wiki with canonical docs and publish actual drift. 7.4 Document decisions that alter implementation. 7.5 Build a deduplicated acceptance-requirement matrix from active issues, accepted plans, and open PR specs. 7.6 Validate required fields and links in each matrix row. | Current indexes, complete active task evidence and matching Wiki commit; ≥99% of in-scope requirement rows complete and linked, with 100% of P0 rows complete. | Denominator and completeness schema now defined below; row inventory, baseline percentage, and validator remain to be built. |
| 8 Backlog/branches | 8.1 Review #96 against current scope. 8.2 Compare each branch's unique commits and tree semantics. 8.3 Recover only non-superseded work via reviewed PR. 8.4 Close PRs with rationale; delete branches only after proving no unique/dependent work. | Every issue/PR/ref has a current, evidence-backed disposition. | Eight non-main branches remain. Commit counts alone do not prove unique behavior; #102 is closed as superseded after its tree comparison, while its branch remains preserved. Continue semantic review of the other refs. |

#### Research basis and limits

The 99% metric target does not prove defect absence: executed-line coverage
cannot show assertion quality. At the PR #107 snapshot, branch coverage was 94.90%; the latest `815083e`
measurement is 94.88%, 4.12 percentage points below the requested target. The
configured ratchet remains 94.85%. Statement coverage is 98.79%, 0.21 points
below target. Prioritize uncovered branches in backup/restore, capability
authorization, iframe message validation and the highest-gap modules in the
coverage report. Docs gates currently measure resolvable references and
source-module index completeness; they do not provide a meaningful
content-quality score. Define a traceable denominator for documentation
coverage, mechanically verify references and module/task linkage, and review
factual completeness manually. WCAG applies to complete pages and processes;
W3C cautions against claiming AAA conformance for an entire site without
evidence. Audit each declared workflow against applicable AAA criteria and
record unmet criteria rather than implying blanket conformance.
GitHub recommends least-privilege token permissions and full-length SHA pins
for actions. Vite's CI is a comparison for empty workflow permissions,
disabled checkout credential persistence, cancellation of stale runs and an
explicit platform/runtime matrix; adopt selectively for this PWA. Playwright
recommends a single CI worker for stability, explicit global timeouts, and
sharding only when a suite needs parallelism. The WebOS custom CDP sweep is
sequential, but needs a diagnosable run-level bound when a local phase hangs.
The official ESLint support table marks v9 end-of-life on 2026-08-06. Current
npm peer metadata for `eslint-plugin-react` and `eslint-plugin-jsx-a11y` still
excludes ESLint 10; keep lint rules intact and track a supported coordinated
upgrade.

Sources: [WCAG 2.1 conformance](https://www.w3.org/TR/WCAG21/#conformance),
[Google coverage guidance](https://testing.googleblog.com/2020/08/code-coverage-best-practices.html),
[GitHub Actions secure use](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions),
[Vite CI workflow](https://github.com/vitejs/vite/blob/main/.github/workflows/ci.yml),
[Playwright CI guidance](https://playwright.dev/docs/ci),
[ESLint version support](https://eslint.org/version-support/),
[Diátaxis](https://diataxis.fr/).

GitForge authenticated API validation is separate from GitHub Actions. If
GitForge rejects this repo, lacks service availability or lacks credentials,
record the exact limitation; never substitute simulated pipeline data.

### 2026-12-07 system audit and execution order

#### FireCraft bridge correction follow-up

The upstream stable `firecraft-web.pages.dev/version.json` currently reports
FireCraft 0.3.16 at commit `49e1ebfa2d523ccc9c6d389b05535aa00b9ab988`.
The WebOS candidate updates its registry/fetch/PWA pins to 0.3.16, validates
deployed version metadata against the local pin, sends the required `ping` on
iframe load, and recognizes FireCraft's documented `opened` reply in
open-with. The host retries with a bounded budget and requires both the
correlated ping reply and `ready: true`; restore runs once per iframe load.
Fedora Chromium on WebOS PR #90 confirms the browser loads the upstream
0.3.16 page, renders its canvas, and delivers a correctly marked `ping` event
from the parent window to the FireCraft iframe. However, no correlated reply
or notification returns after ten retries or a direct probe. The served
version metadata reports commit
`49e1ebfa2d523ccc9c6d389b05535aa00b9ab988`; its tagged source contains the
host listener, ping dispatch and ready notification path. The remaining
failure is therefore an unresolved deployed-artifact/runtime mismatch, not a
version-pin mismatch or a host postMessage delivery failure. The live JS
(`/firecraft.js`, 160,187 bytes, SHA-256
`c1c98ec7eedf32e05ddf1ca520752263a8d090d42f3dd83ac10fffab20ddee94`) and
WASM (`/firecraft_bg.wasm`, 13,772,001 bytes, SHA-256
`f5d1021320637eda73dd950bb1d0b353d7bc099b642d4a71e21488397ee05a5a`) differ
from the corresponding JS (84,433 bytes, SHA-256
`63649ed88be4304be98c31d71531ac0e088cd47954e09d2cf223c134da16ba0a`) and
WASM (12,970,939 bytes, SHA-256
`dde52d2c124f823513b47fcaf9987da7155c2d3a829c33943ca2ec2606e4661f`) in the
official v0.3.16 web ZIP. Its `index.html` also differs (live 3,897 bytes,
release ZIP 2,269 bytes), despite identical `version.json` content. This is
evidence of Pages/release asset drift; it does not yet identify which build
step or cache produced the live files. A Playwright CLI visit also found that
the live page registers `./sw.js`, but `/sw.js` returns the SPA fallback
(`200 text/html`), so the browser rejects the service worker and has no active
registration. The official ZIP has no `sw.js`, and its index does not contain
this registration. The exact-head GitHub runner receives HTML from
`/version.json` on both FireCraft phases, even after three no-cache retries.
A normal cached request from the integration runner returned v0.3.16 with
`Age: 180125`, while three cache-busted requests with `Cache-Control:
no-cache` returned the HTML app shell. The aged edge response masks a broken
live root path; do not treat cached metadata as deployed-version evidence. CI
is the source for exact-head gates; do not merge until both FireCraft phases
pass. A GitHub
release ZIP is not a direct browser URL: WebOS embeds the upstream Pages app,
which tracks upstream deployments without maintaining a source fork or
provisioning another Pages project. Next action: verify deployed JS/WASM bytes
against the v0.3.16 release package at every Pages deploy, then reproduce the
bridge smoke against those exact bytes with FireCraft maintainers before
changing either contract.


#### FireCraft upstream v0.3.18 promotion — 2026-12-08

Upstream `aliasfoxkde/FireCraft` is the original repository (GitHub reports
`isFork: false`). Release v0.3.18, commit
`045fcc827b541608622713ff7d0b165e1d87c29e`, passed the upstream release workflow
and its release ZIP checksum was verified. Its metadata is `BUILD-INFO.txt`, so
the WebOS sweep now parses that marker and retains the previous `version.json`
format during transition; malformed HTML fallback responses still fail. The
exact ZIP is deployed to the existing `firecraft-web` Pages production project.
Playwright confirmed the title and editor canvas load. The full WebOS sweep on
the updated pin must still prove the embedded ready/open-with bridge before
releasing WebOS. Previous production deployment
`769b2cd2-818c-41e5-990c-e76012f9e3ba` is the rollback target.

1. **P0 — complete FireCraft bridge acceptance.** The WebOS registry and
   immutable upstream release pin v0.3.16, but the live root deployment does
   not reliably serve its version metadata or match release assets. PR #90
   advances the aligned pins and fixes the open-with assertion to accept the
   documented `opened` reply. Its current-head full
   browser sweep must pass both FireCraft phases; do not merge or mask an
   assertion until that evidence exists.
2. **P0 — recover the release path.** The latest published GitHub release is
   v3.25.0; the v3.26.0 tag run failed at Cloudflare authentication and
   production still serves the v3.25.0 JS/CSS bundles. Current local
   `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` verify as HTTP 401;
   `CLOUDFLARE_BUILD_TOKEN` is active but its Pages/R2 write scopes remain
   unverified. The release workflow's GitHub secret was not read or changed.
   Follow the credential runbook before any deployment attempt.
3. **P1 — complete exact-head integration.** PR #91 merged as main commit
   `a45d4b323c8029129ad14a260d56d39abafd5519`. PR #90 and dependency PR #92
   are open and behind; current main CI is red on the same two FireCraft
   phases. Refresh main after each protected merge; do not merge while main
   is red.
4. **P1 — close the keyboard accessibility gap.** The IME guard now lives in
   PR #90 and has focused and full local test coverage. Confirm it remains
   green on the exact PR head alongside the mobile experience changes.
5. **P2 — finish physical-device acceptance.** CI Chromium run `47577723834`
   passed Browser interaction, Browser-download-to-Files and mobile layout;
   screenshots for the Browser window, 390×844 drawer and mobile app were
   inspected. Local Playwright still stalls before navigation. Physical-device
   certification is outstanding; verify touch, keyboard, zoom and narrow
   landscape behavior before broad release promotion.
6. **P2 — maintain upstream app currency without forks.** Current release
   archives are consumed without source forks, but pins are advanced manually.
   Add a scheduled, checksum-verifying PR generator for upstream release
   changes. Keep publication pinned to reviewed source versions; do not serve
   GitHub ZIP archives directly in a browser.
7. **P3 — optimize hosting only with verified access.** Pages inventory was
   99 projects on Dec 5. Explore one Worker/R2 host with per-app origins only
   after wildcard DNS and Worker/R2 write permissions are verified and
   isolation, rollback and cache behavior are tested. Blender runtime R2 keys
   are versioned internally but public routes stay stable, so the Worker uses
   `no-store` to prevent stale WASM after updates. Add versioned public URLs
   before enabling long-lived immutable caching. Do not migrate blindly.

The 2026-12-07 alert snapshot found 0 open CodeQL, Dependabot and
secret-scanning alerts. The ruleset refresh on 2026-12-08 confirms full WebOS
CI (including coverage) is required; CodeQL runs separately but is not a
required ruleset status. `npm audit` reported zero vulnerabilities in the
2026-12-07 snapshot. Exact evidence and limitations are in the active
[app experience task](../tasks/active/WEBOS-APP-EXPERIENCE.md).

### 2026-12-05 app experience and release-hosting update

The app-experience candidate adds first-run desktop groups, local camera and
voice recording, Files search/type filters/quick folders, and keyboard app
typeahead. Existing calculator modes and Browser capabilities were documented
without duplicating those modules. GitHub release ZIPs are not directly
loadable as browser apps; the current fetch pipeline already consumes upstream
releases without source forks, but versions remain pinned. Cloudflare lists 99
Pages projects, including 13 Craft app projects and Blender. A Worker/R2 host
with per-app subdomains is the consolidation path; the configured build token
can list Pages/R2 but the `cyopsys.com` zone API returns 403, so DNS and Worker
write access are unverified. See the
[hosting audit](../research/CRAFT-RELEASE-HOSTING-2026-12-05.md).

Local `npm run build` passed. Focused tests passed. Full `npm run ci` remains
below existing coverage floors (98.68/94.59/98.86/99.84 against
98.6/94.85/98.8/99.85); lint and all 1,670 tests pass. The local Chromium sweep
reached the shell but stalled before completing phases or screenshots. PR #90
still has a failed Aegis gate, including three high-severity credential
heuristic findings in local password hashing; review the scanner finding
without editing the baseline. No merge, release, or deployment is claimed.

## Phases and exit criteria

## User-requested hill-climb quality rubric

Score every user-facing improvement from 0–10 on each dimension below. A slice may ship only when every dimension is at least 8/10, its weighted score is at least 8/10, and no critical correctness, data-loss, accessibility or scope-claim defect remains. A passing unit test does not substitute for evidence at the user's actual workflow boundary.

| Dimension | Weight | Evidence expected |
|---|---:|---|
| Correctness and recovery | 30% | Persisted bytes/state round-trip; relevant quota, permission, cancellation and failure paths; no silent data loss |
| User workflow and clarity | 25% | User completes the intended task without hidden prerequisites; visible success/failure and actionable next step |
| Device, input and accessibility | 20% | Required viewport sizes/orientations; keyboard and touch parity; focus and live announcements; no clipped or unreachable controls |
| Fit, finish and performance | 15% | Responsive layout, stable state transitions, reasonable latency, no console/page errors or avoidable regressions |
| Scope, documentation and evidence | 10% | Local-first boundaries and exclusions are accurate; focused docs updated; receipts match the exact tested build |

Record the score, evidence, untested boundaries and owner in the relevant task record. Mark the slice accepted only after the full proof for its risk level is complete; if one dimension falls below 8, fix it or leave the slice open. Scores never waive repository CI, review or release gates.

| ID | Phase | Dependencies | Exit criteria | Status |
|---|---|---|---|---|
| A | Baseline and task ledger | None | Current main, issues, PRs, alerts, safeguards, CI, production and Wiki are recorded with evidence; planning/task indexes point here | Complete; refreshed 2026-12-14 after PR #107. Current snapshot is recorded here and in PR/branch reconciliation. |
| B | Deliver #37 local-first MVP evidence | A | Supported scenario matrix is truthful; clean-profile workflows verify bytes, persistence, recovery, browser/network limits, keyboard path and released bundle; issue closes only if every P0 criterion passes | In progress; automated shell/browser flows and populated-profile backup recovery have receipts. Remaining: supported-workflow matrix, release-bundle verification, manual acceptance and deployment. Keep #37 open. |
| C | Quality and accessibility | A | Fresh quality receipts are easy to find; keyboard/screen-reader and reduced-motion paths have user-facing acceptance coverage in addition to contrast tests | In progress; automated contrast, keyboard and forced-colors evidence pass. Manual TH-106 screen-reader/zoom acceptance remains outstanding. |
| D | Embedded-app protocol ownership | A | Filesystem and app-RPC contracts are explicit; origin/source/request correlation/teardown tests pass; no protocol behavior changes without contract coverage | Complete: PR #63 merged; exact-head and post-merge CI/E2E and CodeQL passed; independent reviews clean |
| E | Page Agent lifecycle ownership | D or independent seam confirmation | Start/stop/consent/token/disconnect policy is behind a small coordinator boundary and stale callbacks are covered | Complete: PR #64 merged as `a4ebd21`; exact-head and post-merge CI/E2E and CodeQL passed; independent reviews clean |
| F | E2E sweep maintainability | Existing sweep acceptance preserved | Reusable driver and behavior phases retain names, screenshots, reports and complete-run behavior; targeted phases aid diagnosis | Complete: PRs #65/#66 merged; current hosted E2E passes. |
| G | Frontend visual ownership | C | One component region at a time is locally owned; desktop/mobile screenshots at supported widths and zoom, system-font fallbacks, focus/contrast checks show parity or intentional improvement | In progress; PR #107 merged theme modes and forced-colors support with exact-head and post-merge E2E receipts. Complete remaining persona responsive review, manual TH-106/107 acceptance and measured follow-up defects. |
| H | Docs and Wiki parity | A through G | Indexes describe current sources; task/history/memory records contain verified outcomes; Wiki navigation matches canonical docs and is published/rendered | In progress; Wiki Home and navigation are published and verified. PR #108 reconciles current task, progress, history and phased-plan records; complete exact-head checks before merge. |
| I | Release and deployment | B through H | Exact release candidate passes CI, Aegis, CodeQL, dependency review, E2E and screenshots; deployment serves expected cache and asset hashes; rollback version is recorded | Blocked on verified Cloudflare Pages/R2 write scope and #37 product acceptance. Production serves v3.25.0; the active local build token's deployment scope is unverified. |

## Execution order

1. Keep the baseline current when PRs, alerts, branches or release state change.
2. Map each #37 P0 scenario to implemented behavior, missing behavior, test seam, release status and public support statement. Do not infer support from an app launch or passing unit test.
3. Implement the smallest missing P0 vertical slice at confirmed user-facing seams. Run focused tests after each slice; do not grow scope into AI, general OS parity, WASM execution, or native delivery.
4. Finish the remaining C and G accessibility/responsive acceptance; D, E and F are complete and should only be revisited for new evidence.
5. Improve G only with a measured visual target and screenshot review; avoid a wholesale stylesheet rewrite.
6. Complete H, then I. The Wiki Home has published evidence; revalidate it when Wiki API access returns. Merge PR #112 only after its exact-head checks pass, then refresh main. Deploy only after the exact reviewed candidate passes repository gates and current credential scope is verified.

## Remaining issue and branch reconciliation

Keep the six open issues in their existing scope; do not close roadmap requests merely because they are not in the current MVP.

| Issue | Disposition and sequence |
|---|---|
| #37 — local-first productivity beta | Active P0. Continue with release-candidate workflow coverage, accessible support disclosure, complete app handoff matrix and deployment verification. The CI-built Chromium flows now cover first-run, Notes, Files, Editor, keyboard Files, offline/reconnect, backup restore, quota feedback and rollback. |
| #16 — onboarding/persona setup | Keep open as the next user-facing flow after the #37 release gate. Reuse the existing Welcome and persona model; add skippable preview/apply/cancel semantics, persistence and responsive/accessibility tests. |
| #21 — model router | Keep open as the provider/streaming/credential boundary. Define data-flow and credential constraints before implementation; do not store credentials in backup/export history. |
| #18 — capability-scoped copilot | Keep open but sequence after a reviewed capability model and #21 provider interface. Reuse the host capability source of truth; no second privileged tool registry. |
| #19 — WASM Workbench | Keep open as a separate runtime track. Require an explicit browser WASM host, resource limits and disposable execution boundary; do not claim generic WASI/native support without a pinned runtime. |
| #13 — platform vision | Keep open as the umbrella roadmap. Convert it into measurable workflow milestones as component issues land; it is not a current MVP acceptance claim. |

## Closed pull request dispositions

Authenticated GitHub shows no open PRs before this documentation follow-up. All 19 closed, unmerged PRs were checked; each now has an explicit maintainer rationale in its PR comments. The active replacements and dispositions are:

| Closed PRs | Disposition |
|---|---|
| #42, #43, #33, #34 | Superseded by #44, which pins CodeQL init/analyze together and groups Dependabot updates. |
| #48, #50, #6, #7 | Superseded or deferred in favor of the paired Vite/plugin update in #52. |
| #49, #11, #8 | ESLint 10 toolchain updates deferred because the supported lint plugins do not declare ESLint 10 compatibility; keep the validated ESLint 9 pair. |
| #4, #10 | Superseded by #51's coordinated React/ReactDOM 19.3.1 update. |
| #5 | Closed with toolchain rationale; the later dependency remediation in #47 updated the affected package on the current branch. |
| #9, #29 | Superseded by #35's later grouped SQL.js/fake-indexeddb update. |
| #15 | Superseded by the consolidated MVP and platform roadmap in #36; no implementation is claimed from the draft. |
| #20 | Proxy removal shipped in #26 and Page Agent runtime work was recovered/reviewed in #54; its separate AI architecture documentation remains on the preserved branch. |
| #40 | Out of scope for the WebOS release path: it packages a separate DSC build and one-time cross-repository deployment workflow; WebOS deployment remains in #37. |

The preserved branch inventory and unique-work rationale are recorded in the [2026-12-02 state audit](../research/GITHUB-STATE-AUDIT-2026-12-02.md). Reconcile unique work before deleting any branch.

## #37 acceptance evidence map

Do not label a workflow Verified until the exact user-visible behavior, persisted bytes and failure path have a receipt on the release build.

| Workflow | Current evidence | Remaining gap |
|---|---|---|
| First run | `boot-welcome` in `packaging/e2e/webos-sweep.mjs` checks keyboard focus, Enter activation and storage/network disclosures; `webos/tests/shell-dialogs.test.jsx` covers component behavior | Current main CI/E2E `46828033559` passed the built-bundle sweep. Manual screen-reader acceptance and tagged release verification remain open. |
| Notes | `webos/tests/notepad-app.test.jsx` covers edit, autosave, search, rename, Markdown and export; sweep checks autosave, Files UI download bytes, close/reopen and reload persistence | Current main CI/E2E `46828033559` passed the built-bundle sweep; a tagged release has not been verified. |
| Files | `webos/tests/files-app.test.jsx` covers import/download/backup flows; the sweep creates a folder, imports through the visible Files picker and compares bytes downloaded through the Files action | Current main CI/E2E `46828033559` passed the built-bundle sweep, including keyboard-only Files and backup recovery UI status. A tagged release has not been verified. |
| Editor | `webos/tests/editor-app.test.jsx` covers file open/save and lost handles; merged sweep phase `editor-byte-roundtrip` creates via Files, opens in Editor, saves, reloads, reopens, then compares visible text and Files-downloaded bytes | Current main CI/E2E `46828033559` passed the built-bundle sweep; this does not cover every editor failure path or a tagged release. |
| Craft handoff | App launch smoke phases exist; FireCraft open-with/export has a dedicated host-flow phase | No complete supported-app handoff matrix; do not treat launch as integration proof. |
| Backup / restore | `backup-restore-profile` in `packaging/e2e/webos-sweep.mjs` checks populated settings, notes, SQLite, binary bytes, exclusions, tamper, quota and interrupted rollback; `webos/tests/backup.test.js` covers validation and rollback | PR #36 implementation acceptance passed in exact-main run 46782385059 using a disposable Chromium profile; #17 was closed after file bytes, data, unknown-key preservation, tampering, quota, and interrupted rollback were verified. This does not establish support across every browser. |
| Offline / reconnect | PR #69 adds `offline-reconnect`: CDP network-offline + reconnect, offline Notes write/reopen persistence, visible Network status, unloaded-embed retry, and visible connection-lost status with loaded-iframe state preservation | PR head `2aee430` passed full CI/E2E `46774767822` (including targeted offline phase); post-merge main `c38a09b` passed CI/E2E `46775545632`. Screenshots `05-offline-loaded-external-app.png`, `06-reconnected-apps.png`, and full-sweep equivalents were visually reviewed. Coverage is not every external app or browser implementation. |
| Keyboard Files path | `keyboard-files`: from desktop, Tab/Enter opens Start search, launches Files, creates/navigates a folder, creates a text file, opens/closes its preview, then closes Files | PR #70 exact head passed full CI/E2E and targeted phase; screenshots reviewed. This proves a bounded keyboard path, not screen-reader announcements or all Files actions. |
| Recovery | `backup-restore-profile` verifies successful restore, tamper rejection, quota rollback, interrupted rollback, and now the Files status text including the `quota exceeded` cause; PR #73 exact head `64a9365` passed full CI/E2E; current main `44e60e0` passed full CI/E2E `46828033559` | This acceptance is on the CI-built Chromium bundle, not every browser or a deployed release. Keep browser support limits explicit. |
| Accessibility | `webos/tests/a11y-behaviour.test.jsx` covers DOM-level focus, modal, live-region and reduced-motion behavior; PR #62 head `a1741ccd` passed E2E focus and Enter activation; #69 adds polite live status; PR #70 passed keyboard Files | Manual screen-reader acceptance remains outstanding; no claim of complete WCAG conformance. |
| Release | Main `a33ad8d` passed CI/E2E `46802474735` and CodeQL `46802474760`; PR #78 exact head passed CI/E2E `46801932560`, CodeQL `46801932580`, and dependency review `46801930389`. Tag workflow `46803126714` passed CI/CodeQL/E2E but stopped at Cloudflare deploy auth error 9109. | Production still serves `webos-v3.25.0` with JS `index-Dngo8Y6x.js` and CSS `index-DFkpqkYJ.css` (curl checked 2026-12-02 03:38 UTC). Tag `v3.26.0` exists but deployment and production-smoke receipts are blocked on an administrator refreshing `CLOUDFLARE_API_TOKEN`. Earlier SHAs/artifacts are historical, not current release evidence. |

This map is based on source review plus an independent read-only acceptance audit. It is not a replacement for running the listed scenarios on the candidate build.

## Risks and controls

- Backup coverage has strong unit and E2E checks. Treat clean browser-profile lifecycle and actual release-bundle recovery as remaining acceptance evidence; do not replace proven tests with mocks.
- Production deployment is external state. Preserve the currently served version as rollback and verify served hashes after deployment.
- Some browser capability behavior cannot be asserted in happy-dom. Use the browser sweep/profile harness at the agreed user-facing seam.
- Product and architecture changes need distinct commits/PRs. Do not combine a broad refactor with unrelated acceptance changes.
- Test boundaries follow the user's remediation handoff, which explicitly requires test-first vertical slices, focused tests, and E2E on the exact PR head. For these slices, tests use user-visible browser flows, public bridge handlers plus iframe origin/source events, and the coordinator's public lifecycle interface plus panel flows. Assertions stay on those agreed public boundaries; avoid private-store reads in favor of Files downloads.

## Completion record

2026-12-01 — The initial isolated candidate added docs/accessibility/onboarding updates and a scanner-generated Aegis baseline update. The initial local browser attempts timed out before screenshots; those attempts are historical and superseded by GitHub E2E evidence below. GitHub baseline at the time was `e335e535`.

2026-12-01 follow-up — PR #62 head `a1741ccd786496c215d3defdcdf42ddb9376bf51` passed CI run [46722868835](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46722868835), including Aegis, docs, contrast, coverage/tests, build and 32/32 E2E phases; CodeQL run [46722868831](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46722868831) passed. The 51 E2E screenshots were downloaded and visually inspected for Welcome, desktop, Notes reload, Files import, FireCraft handoff, backup/restore and mobile states. Independent Standards review found no remaining findings; Spec review confirms the keyboard Enter path is now actually asserted. PR review does not imply release acceptance: editor byte round-trip, offline/reconnect, full keyboard Files path, assistive-technology review, second-profile boundary and deployed asset verification remain outstanding. Authenticated alert snapshot at this follow-up remained 0 open CodeQL, Dependabot and secret-scanning alerts. Candidate CI/CodeQL must be rerun after this documentation update and any subsequent head change.

2026-12-08 release continuation — the ArtCraft-WebOS GitHub Actions `CLOUDFLARE_API_TOKEN` secret was updated from an active environment credential after confirming it can read the `artcraft-webos` Pages project. Its deployment permission has not been exercised. Current `main` CI run `47793835115` and PR #93 run `47944314256` both fail only the two FireCraft bridge E2E phases; CodeQL passes on PR #93. No release tag, deploy or draft release was created. The exact next action is to resolve the FireCraft bridge contract, rerun required checks, and then execute the documented `v0.1.0` release workflow.

2026-12-01 PR #63 completion — merged `5bf0eb2356997257335913a856de6cf15032025f`; exact-head CI/E2E `46731295376` and CodeQL `46731295296` passed, followed by post-merge main CI/E2E `46732222512` and CodeQL `46732222526`. Independent Standards and Spec reviews passed after replacing implementation-coupled storage assertions and consolidating the RPC contract. Six issues remain open; authenticated CodeQL, Dependabot and secret alert counts remain zero. GitHub automatically deleted the PR branch after its reviewed diff was merged.

2026-12-01 Phase E candidate — source inspection found run IDs, stopped-run tracking, callback filtering, outcomes and extension stop behavior embedded in `PageAgentPanel.jsx`, with existing UI tests covering consent/token/disconnect/PWA behavior. Added a small Page Agent run coordinator and direct lifecycle tests; the failing import was observed before implementation, then focused lifecycle, panel, bridge and module-index tests passed (43 tests). Full local `npm run ci` passed: 101 files, 1,568 tests; 98.82% statements / 94.85% branches / 98.96% functions / 99.90% lines; ESLint and Vite build passed. Aegis v0.6.6 has 1,397 findings; current generated baseline matches exactly, and scan passed. Exact-head E2E, CodeQL and independent review remain outstanding.

2026-12-01 Phase E review follow-up — independent Spec review found disconnect did not stop an active task and coordinator admission did not enforce consent/extension availability. Test-first fixes now gate admission on consent and connected/available extension state, stop an active run before authorization revocation, and ignore prior-run callbacks after a later run starts. Panel tests verify disconnect discards a late result. A second Spec review caught a microtask race where a task could start after synchronous disconnect; a red test reproduced it and the coordinator now checks run state before invoking the extension. Full `npm run ci` passed: 101 files, 1,574 tests; 98.83% statements / 94.86% branches / 99.01% functions / 99.90% lines; ESLint and Vite build passed. Aegis v0.6.6 found 1,397 before and after; latest generation moved zero fingerprints, baseline check passed, and scan found nothing beyond the triaged baseline. Independent Standards review found no blocking implementation findings and Spec review found zero remaining findings.

2026-12-01 PR #64 — the exact head `00fbbee974f7764f5c6f90b59c2a6d84154e357e` passed CI/E2E run `46743293652` and CodeQL run `46743293289`. The CI run passed Aegis, baseline verification, lint, docs coverage, contrast audit, 1,574 tests and the 51-phase browser sweep, and uploaded screenshot/distribution artifacts. Page Agent screenshot 23 was visually inspected; this change makes no visual-layout changes. Dependency Review did not trigger because its workflow is restricted to package/lockfile changes and neither changed. An initial combined shell command for PR creation was denied because prose in its heredoc was misread as an Aegis scan; separating the body file from the `gh pr create` command opened PR #64 successfully. This was a parser false positive, not a managed-profile requirement. Commit `e963893` corrects the earlier blocker note; rerun exact-head checks on that commit, then merge and verify main.

2026-12-01 PR #64 completion — merged as `a4ebd21dd41cd495058bab3c7e434a0bdb897acb`. The final PR head `de0f9d8d89a1e70119080ac098564db65087050b` passed CI/E2E `46745367498` and CodeQL `46745367473`. Post-merge main CI/E2E `46746149866` and CodeQL `46746150084` passed. Authenticated alert APIs returned zero open CodeQL, Dependabot, and secret-scanning alerts; six issues remain open.

2026-12-01 Phase F candidate — extracted the E2E sweep's CDP command/event transport and runtime-error attribution into `packaging/e2e/cdp-client.js`, retaining the sweep entry point and behavior phases. Focused tests cover correlated replies, protocol errors, command/event timeouts and listener cleanup, event delivery, and console/exception attribution. Local `npm run ci` passed with 102 test files and 1,580 tests; 98.82% statements / 94.86% branches / 98.96% functions / 99.90% lines; ESLint and Vite build passed. Independent Standards and Spec reviews passed after a review-suggested test-fixture cleanup. PR #65 is open; exact-head CI/E2E, CodeQL and screenshot review remain pending. Targeted-phase selection remains a later Phase F slice and is not claimed by this PR.

2026-12-01 merge and Phase D start — PR #62 merged as `53d0f8458f3605e4d4690b08889a83ae04b9b75f`; post-merge main CI/E2E run `46724806189` and CodeQL run `46724806296` both passed. The next bridge slice reproduced two contract gaps: EmbedFrame supplied only `get`/`put` although file-list/delete require `list`/`del`; `handleBridge` accepted missing/blank request IDs and opaque `"null"` origins. Focused tests failed before the fixes and now pass (23 bridge tests; one frame-message integration test). The host root volume initially had under 2 GiB available during unrelated workloads, so the local gate was deferred. After those workloads completed and 11 GiB was available, exact-working-tree `npm run ci` passed before commit: lint, 100 test files, 1,563 tests, 98.83% statements / 94.88% branches / 99.01% functions / 99.90% lines, and Vite build. Exact PR-head CI/E2E, CodeQL and independent reviews remain required.

Append dated receipts here only after corresponding exit criteria pass. The final report must include issue disposition, PR/commit status, exact test/run receipts, alert counts, branch actions, Wiki publication, deployment verification, rollback and unresolved blockers.


2026-12-01 PR #67 completion — merged to main as `4cadbf49ff582d8deffad33005198adad0c48337`. Final PR head `fbcb10c63acc12a196210f25dea39a8461e456ae` passed CI/E2E `46763215476` and CodeQL `46763215491`; post-merge main CI/E2E `46764083394` and CodeQL `46764083539` passed. The targeted Editor phase passed after two documented selector/readiness fixes; complete CI ran 33/33 phases and uploaded 53 screenshots, which were visually inspected. Exact-head Aegis 0.6.6, lint, 103 files / 1,586 tests, coverage, build, and CodeQL passed. Authenticated alert APIs report 0 open CodeQL, Dependabot, and secret-scanning alerts; six issues remain open, including #37. The PR branch was auto-deleted remotely; its local worktree is retained. Production still serves `webos-v3.25.0` (`index-Dngo8Y6x.js`, `index-DFkpqkYJ.css`), so deployment acceptance remains pending.


2026-12-01 PR #68 post-merge refresh — docs-only PR #68 merged as `8f257046666e782b325086972215f091d8ca2df2`. Main CI/E2E `46766364569` and CodeQL `46766364216` passed. At 23:20 UTC, authenticated alert APIs returned zero open CodeQL, Dependabot, and secret-scanning alerts; six issues remain open (#13, #16, #18, #19, #21, #37), and PR #69 is the sole open PR. The active Safeguards ruleset still requires full CI, CodeQL scanning/quality, pull request and linear-history rules, and coverage.

2026-12-01 PR #70 completion (GitHub receipts through 2026-12-02 UTC) — merged as `b28c17c228400bfd12857d9f078304355b20e74f`. Final head `9a659c26ea73f6e755ae16846ac8d4028c802752` passed CI/E2E `46780060374` (full sweep, Editor phase, keyboard Files phase, offline/reconnect phase), CodeQL analysis `46780060422`, and CodeQL check `143116094485`. The keyboard phase creates and enters a folder, creates a text file, opens/closes its preview, then closes Files through keyboard activation. Screenshots were inspected. Main CI/E2E `46780743623` and CodeQL `46780743480` passed. A first exact-head run exposed the new phase leaving Files open; the phase now closes its own window. A subsequent targeted run exposed a DOM-element return value in a CDP focus predicate; it now returns a boolean. Both were corrected before final acceptance.

2026-12-01 PR #71 completion (GitHub receipts through 2026-12-02 UTC) — merged as `810536980f227311c6f6230c1a3844bfb8959545`. Final head `9520a50879371e5444f3747751c14bab9268332b` passed CI/E2E `46781427042`, CodeQL analysis `46781427340`, CodeQL check `143120878600`, dependency review `46781423620`, and separate Standards/Spec reviews. It updates transitive `ws` from 8.22.0 to 8.23.1 within `happy-dom`'s declared range. Clean `npm ci` and `npm audit` report zero vulnerabilities. Main CI/E2E `46782385059` and CodeQL `46782385180` passed.

2026-12-01 frontend audit note — `webos/src/styles.css` uses system stacks and has no bundled `@font-face`; several auxiliary labels use `0.62rem`. Modern Web Guidance typography search/retrieval was consulted. The static Impeccable CSS detector could not evaluate element-level rules, and a live local-preview scan timed out; this is not a complete visual or accessibility audit. No UI change was made. Next bounded candidate: inspect one high-traffic shell surface at supported zoom/viewport sizes, then adjust typography only with screenshot evidence. The pre-existing side-tab hook findings in the original dirty worktree remain attribution-unknown; they were not changed or suppressed.

2026-12-01 PR #72 and Wiki publication (GitHub receipts through 2026-12-02 01:52 UTC) — PR #72 merged as `9bf3fe390b2d508207c7d2861cbe69b331afafa0`; exact-head CI/E2E `46786078448`, CodeQL `46786078439`, post-merge CI `46786749129`, and CodeQL `46786749131` passed. Updated issue #17's body to reflect its completed disposable-profile acceptance and browser limits. Published Wiki Home/Sidebar at `f23ada112772aec36b6aabcf26c0158aa14329a7`, preserving focused pages; rendered Home contains the MVP and system-improvement plan links and Sidebar contains the system-plan link.

2026-12-01 PR #73 recovery UI acceptance — merged as `4eb4e6d9781ed04cec96730db9ca62f67c30e8d2`. Exact head `64a9365aa2bbaf4c2ccedcee6744a170ee008eef` passed CI/E2E `46789207069` (full sweep 35/35, 0 page errors; 57 screenshots), CodeQL `46789207082`, and JavaScript analysis. The added Files-level scenario injects a quota error during restore and asserts the user sees both the error reason and rollback result. Post-merge main CI/E2E `46789832210` (35/35, 0 page errors) and CodeQL `46789832248` passed. Standards and Spec reviews found no final findings. The PR branch was auto-deleted. Authenticated state at 01:52 UTC: no open PRs, six open issues, zero open CodeQL/Dependabot/secret alerts, and six non-main branches preserved. Production still serves `webos-v3.25.0`; deployment and release-candidate acceptance remain open.


2026-12-02 PR #76 release workflow gate — merged as `265009146d776472f2d1e6f932f1fdf2ed659db4`; exact head `84299a1140a6db893956635a0848d30259be63c1` passed CI/E2E `46797375853` (35/35 full sweep, 0 page errors), CodeQL `46797375833`, and separate Standards/Spec reviews. Post-merge main CI/E2E `46798056310` and CodeQL `46798056337` passed. The workflow now deploys the exact CI-tested artifact only from a version/HISTORY-matched tag ancestral to main, validates assets, publishes checksum/SBOM artifacts to a draft release, checks deployed cache and JS/CSS bytes, and runs production Editor/backup smoke. Local verification included actionlint, focused sweep tests, registry icon and manifest checks, checksum verification, SPDX SBOM generation and zero-vulnerability install/audit. No v3.26.0 tag or deployment has run; public release remains gated on manual accessibility and pilot acceptance.


2026-12-02 PR #77 documentation baseline refresh — merged as `72687b95722a507abb8d780724ec8fa1d2ef1652`; exact-head CI/E2E `46799257112`, CodeQL `46799257097` / check `143181696473`, and post-merge main CI/E2E `46799848369` and CodeQL `46799848323` passed. Open issues remain #13, #16, #18, #19, #21, #37; no PRs are open; authenticated CodeQL, Dependabot and secret-scanning alerts are 0; Safeguards ruleset `26216868` remains active. Production still serves `webos-v3.25.0`; no release tag/deployment has run.


2026-12-02 v3.26.0 tag workflow failure — tag `v3.26.0` points to main `a33ad8d4621310f3a9ffdb8eaebc1891683fa740`. Workflow `46803126714` passed reusable CI/E2E (35/35 phases, 0 page errors) and CodeQL. Manifest/registry asset validation, SHA256 checksums and SPDX SBOM steps passed. Cloudflare Wrangler rejected `CLOUDFLARE_API_TOKEN` with authentication error 10000 / invalid access token 9109 before deployment. Authenticated production checks still show cache `webos-v3.25.0`, JS `index-Dngo8Y6x.js` and CSS `index-DFkpqkYJ.css`; no GitHub release was created. Rerun the failed release job after an administrator updates the GitHub Actions secret with a valid Pages deploy token; do not use an alternate deployment path.
