# Pull request and branch reconciliation

Status: audit snapshot, not live state<br>
Last reviewed: 2026-12-17<br>
Repository: aliasfoxkde/ArtCraft-WebOS

Refresh every row from GitHub before action. PR status, mergeability and checks can change between reads.

## Latest live refresh — 2026-12-17 after PR #114

- Main remains `2a9a53864492303a312af35342ec115994705251`; main CI/E2E
  `49392346403` and CodeQL `49393907158` pass on that SHA. Open PRs are #96
  (draft long-range platform plan) and #114 (draft catalog honesty/security
  fix). Issues #13/#16/#18/#19/#21/#37 remain open. Authenticated alert APIs
  return zero open CodeQL, Dependabot and secret-scanning alerts.
- Safeguards `26216868` is active with strict required status checks
  `webos — lint, test, coverage gate, contrast audit, build, e2e` and
  `Analyze JavaScript and TypeScript`; no bypass actors. PR #114 head
  `80bd912e49ed03c55c7de79237ea689edd168fc5` passes dependency review
  `49993499487` and CodeQL `49993499438`; CI/E2E `49993499239` fails only two
  FireCraft phases (35/37 pass). It remains draft and blocked; no protected
  check was bypassed.
- The FireCraft site reports v0.4.5 from source `1849bcffdd2dfb89d0b1c3c4ead411c587f735c7`;
  the verified WebOS pin is v0.4.0. The v0.4.5 tag points three commits behind
  the live source and has no published release archive; upstream CI and
  coverage on the live source commit failed. Keep v0.4.0 pinned until the live
  deployment is aligned with a published, checksum-verified release and its
  JS/WASM/service-worker bytes are verified. See the
  [upstream adoption task](../tasks/active/UPSTREAM-APP-ADOPTION.md).
- The first PR #114 head `e4eeac7a32cc459c5b8dc2cd471184e05543bbc8` produced
  65 hosted screenshots in artifact `webos-e2e-screenshots`; the App Store
  view was inspected and showed the explicitly labeled Featured order without
  ratings. Local E2E remains inconclusive (11-minute run, no screenshots).
- Nine non-main branches now exist: the eight pre-existing branches listed
  in the 2026-12-14 refresh plus `plan/webos-feature-completion-2026-12`.
  Preserve all nine; the new branch has open PR #114 and is not merge-ready.
  No branch was deleted.
- Production and latest release remain v3.25.0 (`index-Dngo8Y6x.js`,
  `index-DFkpqkYJ.css`). Wiki HEAD is
  `a3ef3024ec734fc68036ac48fe3e891b242953de`. GitForge health endpoints return
  HTTP 200, but the CLI is unauthenticated; no local pipeline validation is
  claimed.

Execution outcome and current exceptions are recorded in [the 2026-12-01 closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md). The tables below are the historical starting inventory, not current state.

## Latest live refresh — 2026-12-14 after PR #110

> Superseded by the current-main refresh below. The entries following remain
> as dated audit evidence.

- Main is `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed`. PR #110 merged through protection after exact-head CI/E2E `49370546278` and CodeQL `49370546065` passed. Post-merge CI/E2E `49371770560` and CodeQL `49371770437` both passed. PR #109's focus-race fix passed exact-head CI/E2E `49365990134`, CodeQL `49365990090`, and post-merge CI/E2E/CodeQL `49366996208` / `49366996173`.
- Open PRs are #96 (draft long-range AI-native/ISO plan) and #108 (documentation reconciliation). PR #102 is closed as superseded; its branch remains preserved. Open product issues are #13, #16, #18, #19, #21, and #37; all are unassigned and have no milestone.
- Authenticated GitHub Security API queries returned zero open CodeQL, Dependabot, and secret-scanning alerts. Active ruleset `26216868` requires the exact WebOS CI and CodeQL contexts on protected main.
- Nine non-main refs remain. Fresh ahead/behind counts against `dfc0dd12` are: `codex/ai-first-page-agent` 10/122; `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19/107; `feat/mvp-01-backup-restore` 65/109; `feat/os-themes-polish-2026-12-14` 7/7; `plan/repository-hygiene-context-graph` 31/107; `plan/webos-mobile-unkernel-page-agent` 18/107; `planning/ai-native-bootable-webos-iso-platform-2026-12` 3/13; `planning/native-ai-os-local-inference-platform-2026-12` 1/13; and `docs/theme-merge-reconciliation-2026-12-14` 5/0. These are commit-graph comparisons only; do not infer semantic uniqueness. PR #110's merged branch is absent from the remote refs, which confirms it was deleted after merge.
- Production still serves release v3.25.0; current-main deployment is not verified. Cloudflare Pages/R2 write scope remains unproven and GitForge CLI authentication remains unavailable.
- Aegis v0.6.7 baseline is 1,475 findings after the new focus-visible treatment removed two existing Notepad findings. The candidate came from the exact PR-head workflow, had no added findings, and the pinned-scanner check passed.

## Latest live refresh — 2026-12-14 after PR #112

- Main is `815083e611a1d9ecce7aa76eba398424498b627b`. PR #112 merged after
  exact-head CI/E2E `49387633096` and CodeQL `49387633123` passed. Post-merge
  CodeQL `49388618115` and CI/E2E `49388618187` both passed. The previous main
  `aac0f86` CI rerun passed all
  37/37 phases after a first attempt exposed the timing-sensitive offline-note
  focus assertion; #112 waits for the new note row before checking focus.
- Only open PR is #96 (draft). Open issues remain #13, #16, #18, #19, #21 and
  #37. Authenticated GitHub alert APIs report zero open CodeQL, Dependabot and
  secret-scanning alerts; Safeguards `26216868` remains active with strict CI
  and CodeQL checks and no bypass actors.
- Eight non-main branches remain. Fresh ahead/behind counts versus `815083e`
  are: `codex/ai-first-page-agent` 10/125;
  `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19/110;
  `feat/mvp-01-backup-restore` 65/112;
  `feat/os-themes-polish-2026-12-14` 7/10;
  `plan/repository-hygiene-context-graph` 31/110;
  `plan/webos-mobile-unkernel-page-agent` 18/110;
  `planning/ai-native-bootable-webos-iso-platform-2026-12` 3/16; and
  `planning/native-ai-os-local-inference-platform-2026-12` 1/16. All remain
  preserved. These graph counts do not replace file-level semantic review.
- Production responds HTTP 200 but `/sw.js` declares `webos-v3.25.0`; current
  main is not deployed. The current available Cloudflare token's Pages/R2 write
  scope remains unverified. Wiki Home publication was verified previously;
  the Wiki API endpoint was unavailable in this refresh. GitForge auth and
  pipeline API access remain unavailable.

## Earlier live refresh — 2026-12-14 after PR #111 (superseded)

- Main is `aac0f86dc9a74c75ad95e8561a853ac0fade5213`. PR #111 merged through
  Safeguards after exact-head CI/E2E `49383205698` and CodeQL `49383205720`
  passed; separate CodeQL check `151987779146` passed. Post-merge CodeQL
  `49384611706` passed. Main CI `49384611554` initially failed only at the
  offline Notepad editor focus assertion after 36/37 phases; its hosted rerun
  passed all 37/37 phases. See the
  [session record](SESSIONS.md#2026-12-14--remediation-follow-through-prs-109111).
- Open PRs are #96 (draft long-range planning) and #112 (offline note E2E
  readiness hardening). PR #112 CodeQL passed; its full CI/E2E is in progress.
  Open issues are #13, #16, #18, #19, #21 and #37.
  Authenticated GitHub APIs returned zero open CodeQL, Dependabot and
  secret-scanning alerts. Safeguards ruleset `26216868` is active, has no bypass
  actors, and requires strict CI and CodeQL contexts.
- Eight non-main branches remain. Fresh ahead/behind counts versus `aac0f86`
  are: `codex/ai-first-page-agent` 10/122;
  `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19/107;
  `feat/mvp-01-backup-restore` 65/109;
  `feat/os-themes-polish-2026-12-14` 7/7;
  `plan/repository-hygiene-context-graph` 31/107;
  `plan/webos-mobile-unkernel-page-agent` 18/107;
  `planning/ai-native-bootable-webos-iso-platform-2026-12` 3/13; and
  `planning/native-ai-os-local-inference-platform-2026-12` 1/15. All have
  unique commits in graph comparisons; none was deleted. Graph counts do not
  establish whether the changes are semantically unique or already migrated.
- Production returns HTTP 200 but serves service-worker cache `webos-v3.25.0`;
  no current-main deployment or release is verified. The GitHub Wiki API
  endpoint returned an error in this refresh; prior rendered Home publication
  evidence remains in the session log. GitForge authentication/pipeline API
  access remains unavailable.

## Live refresh — 2026-12-14 after PR #107

- Main is `c4be148d7e558ceb130ec32f7d322e6c21bd560d`. PR #107 merged through protection; exact-head CI/E2E `49355996375`, CodeQL `49355996521`, and post-merge CI/E2E/CodeQL `49357057694` / `49357056261` passed.
- Open PRs: #96 (draft long-range AI-native/ISO plan) and #108 (active documentation reconciliation). PR #102 is closed as superseded after a tree comparison found no files unique to its branch; the branch `feat/os-themes-polish-2026-12-14` remains preserved. Open product issues: #13, #16, #18, #19, #21, and #37.
- Authenticated Security APIs returned zero open CodeQL, Dependabot, and secret-scanning alerts. The active `Safeguards` ruleset `26216868` still requires strict up-to-date WebOS CI and CodeQL contexts. `npm audit --audit-level=low` found zero vulnerabilities.
- Aegis v0.6.7 is the latest release and is pinned in main; issue #304 remains open upstream. The ArtCraft baseline has 1,477 triaged findings with zero semantic changes.
- Eight non-main branches remain (ahead/behind `main`): `codex/ai-first-page-agent` 10/120; `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19/105; `feat/mvp-01-backup-restore` 65/107; `feat/os-themes-polish-2026-12-14` 7/5; `plan/repository-hygiene-context-graph` 31/105; `plan/webos-mobile-unkernel-page-agent` 18/105; `planning/ai-native-bootable-webos-iso-platform-2026-12` 3/11; `planning/native-ai-os-local-inference-platform-2026-12` 1/11. Counts are commit graph comparisons, not proof of unique behavior. Keep these refs until semantic migration/disposition is recorded. The merged #107 branch was automatically removed by repository settings.
- Production `https://artcraft-webos.pages.dev/` returns HTTP 200 and `/sw.js` still declares `webos-v3.25.0`. No release/deployment was made. `CLOUDFLARE_BUILD_TOKEN` verifies active, but Pages/R2 write scope remains unproven; `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` return HTTP 401. GitForge CLI authentication remains unavailable.
- The enabled GitHub Wiki Home now links to the canonical theme plan. Wiki commit `a3ef3024ec734fc68036ac48fe3e891b242953de` was verified via the rendered Home page and HTTP 200 response from the linked plan; Sidebar and other pages were preserved.

### Open issue ownership and next actions

GitHub currently lists no assignees or milestones for these issues. Keep that
fact visible; assign a maintainer and milestone when each workstream is
scheduled rather than inventing an owner here.

| Issue | Current disposition | GitHub owner / milestone | Next action |
|---|---|---|---|
| #37 Local-first productivity beta | Active P0 acceptance; do not close until workflow and release evidence is complete. | Unassigned / none | Finish workflow/capability matrix, handoff and recovery evidence, manual accessibility acceptance, then deploy and verify the tagged build. |
| #16 Onboarding/persona polish | Active UX follow-up; persona foundation merged with #107. | Unassigned / none | Review first-run, persona selection and responsive screens against TH-107; fix remaining verified workflow defects. |
| #13 User-owned desktop OS roadmap | Long-range umbrella; deliberately open. | Unassigned / none | Keep as roadmap authority; schedule scoped milestones only when product priority is set. |
| #21 Provider-neutral AI model router | Future AI track; distinct from local-first MVP. | Unassigned / none | Define provider isolation, streaming/cancel, key storage and context disclosure before implementation. |
| #18 Capability-scoped AI copilot | Future AI track; dependent on permission broker and #21 contract. | Unassigned / none | Refine typed capabilities and user approval boundaries after the model-router seam is accepted. |
| #19 WASM Workbench | Separate runtime track; distinguish browser WASM modules from WASI and native binaries. | Unassigned / none | Define supported module format, sandbox, permissions and resource limits before implementation. |

### Active PRs

| PR | Scope | State at 2026-12-14 | Next action |
|---|---|---|---|
| #96 | Long-range AI-native/ISO planning | Draft; deliberately open | Keep separate from the local-first beta; review only if roadmap scope changes. |
| #108 | Remediation state, indexes and phased plan reconciliation | Open documentation PR | Complete focused docs gates and independent Standards/Spec review, then merge only after exact-head required checks pass. |

## Historical live refresh — 2026-12-14 after PR #104 (superseded below)

- Main is merge commit `ca104014f42fd4c1493ca1db542a20544dc13146`; post-merge CI/E2E `49261688220` and CodeQL `49261688171` passed.
- Open PRs: #96 (draft long-range AI-native/ISO plan) and #102 (draft persona/theme modernization). #102 remains blocked on Aegis v0.6.6 `magic-number` false positives on CSS hex colors; Aegis issue #304's scanner fix merged in PR #308, and a separate v0.6.7 version-bump/release is pending. Open ArtCraft issues remain #13, #16, #18, #19, #21 and #37.
- PR #103 merged via squash as `4aa749bb766f49e7b1bc8db929abfb6dca0a6195` from exact head `d2afd5fae9f6231c78cc9842eea154423bdd1c29`. CI/E2E `49252780243`, CodeQL `49252780286`, required CI check `151526780496`, required CodeQL check `151526780670`, and separate CodeQL check `151527314391` passed. CodeRabbit was skipped. See [SESSIONS.md](SESSIONS.md).
- Authenticated Security APIs returned 0 open CodeQL, Dependabot and secret-scanning alerts. Clean-main `npm audit` reported 0 vulnerabilities.
- Active ruleset `26216868` (`Safeguards`) enforces deletion protection, no non-fast-forward, PRs, linear history, and strict up-to-date CI/CodeQL checks with no bypass actors. PR #103 published both exact required contexts and became `CLEAN` before protected merge; post-merge main checks also passed. The legacy `branches/main/protection` API returns 404.
- Eight legacy non-main ArtCraft branches remain preserved (ahead / behind main): `codex/ai-first-page-agent` 10/117; `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19/102; `feat/mvp-01-backup-restore` 65/104; `feat/os-themes-polish-2026-12-14` 7/2; `plan/repository-hygiene-context-graph` 31/102; `plan/webos-mobile-unkernel-page-agent` 18/102; `planning/ai-native-bootable-webos-iso-platform-2026-12` 3/8; `planning/native-ai-os-local-inference-platform-2026-12` 1/8. Counts were refreshed against main on 2026-12-14. Each contains unique commits; do not delete before semantic disposition. PR #103 and #104 branches were automatically deleted after merge. PR #20's unique Page Agent integration was recovered in #54; its removed same-origin proxy must not return.
- Follow-up content check: `codex/ai-first-page-agent` is the closed PR #20 head. Its PageAgentPanel version predates #54's coordinator-backed integration and would remove that coordinator wiring; do not cherry-pick the old panel or worker/proxy history. Keep the branch until its other unique commits are reviewed. `plan/webos-mobile-unkernel-page-agent` is an ancestor of `plan/repository-hygiene-context-graph`; treat it as related history, not an independent workstream. Keep both refs pending full content disposition.
- Production `https://artcraft-webos.pages.dev/` and `/sw.js` return HTTP 200; the served assets are `index-Dngo8Y6x.js`, `index-DFkpqkYJ.css`, and service-worker version `webos-v3.25.0`. Current main is not deployed. The local Cloudflare token verification returned HTTP 401 (error 1000); the GitHub secret name exists, but no valid production deployment credential is proven. No release or deployment was made.
- Merged PR branches #95, #97, #98, #99, #100, #101, #103 and #104 are absent from the remote branch list; GitHub deleted them after merge. The eight legacy unique branches above remain intact.

## Open PRs at audit time

| PR | Scope | Observed head | Observed checks | Required disposition |
|---|---|---|---|---|
| #10 | React 19 dependency | 46bfe97495ad | CI failed at npm install; CodeQL passed | Replace with paired React + ReactDOM update; never merge one side |
| #11 | @eslint/js 10 | 9db79bc76644 | Install passed; lint failed at urls.js:55 and Editor.jsx:119; CodeQL passed | Upgrade eslint + @eslint/js together or explicitly defer; fix lint errors |
| #20 | Page Agent and historical browser proxy removal | d55d485fa681 | WebOS lint/tests/build/E2E passed on old head; Aegis failed; CodeQL passed | Rebase unique Page Agent work only; proxy removal is already on main |
| #32 | Wrangler action pin | fc927dd5b9e1 | CI and CodeQL passed | Fresh-check and merge as low-risk action update |
| #35 | npm in-range group | 5598df7c6e44 | CI and CodeQL passed | Fresh-check and merge as low-risk dependency update |
| #36 | Backup/restore + MVP roadmap | 5aafd358839b | Aegis failed before later CI steps; CodeQL passed | Rebase, fix/triage findings, run full CI and disposable-profile recovery |
| #38 | Dependency review action pin | b1998c2581e9 | CI and CodeQL passed; two metadata reads disagreed on mergeability | Refresh, review and merge if clean |
| #42 | CodeQL analyze v4.39.5 | 79e766fa371d | CI passed; CodeQL configuration error | Merge only with matching init version in same change |
| #43 | CodeQL init v4.39.5 | 35a899569f40 | CI passed; CodeQL configuration error | Merge only with matching analyze version in same change |

Observed latest main health:
- Main scheduled CodeQL run 46453915708, Nov 30, success.
- Main push CI 45096495247 and CodeQL 45096495261, Nov 23, success.
- Main commit d08d2d11f6c5, Nov 23.

Important: PR #10 and #11 historical CI results were from Nov 3. PR #20 and #36 failures predate the scanner upgrade to Aegis v0.6.6. Rerun after refreshing each PR head.

## Open issues at audit time

| Issue | Title | Disposition |
|---|---|---|
| #37 | Local-first productivity beta | P0 product acceptance; keep open until user workflows and recovery are verified |
| #17 | Backup/restore | Close only after #36/current successor passes disposable-profile and failure-path tests |
| #13 | User-owned desktop OS roadmap | Long-term umbrella; keep authoritative or replace explicitly |
| #21 | Provider-neutral AI model router | Future AI work; streaming, abort, credential isolation and context disclosure |
| #19 | WASM Workbench | Separate WASM web app/WASI/native runtime contracts |
| #18 | Capability-scoped AI copilot | Future capability broker and approval workflow |
| #16 | Onboarding/persona polish | User-facing UX follow-up |

Issue #12 is already closed (Nov 2) after the same-origin proxy removal in PR #26. The issue body and SECURITY.md contain stale references to old status; update documentation, not the issue state.

## Branch inventory at 2026-11-30 audit time (historical)

| Branch | Compare observation | Recommended action |
|---|---|---|
| main | protected | Preserve |
| plan/repository-hygiene-context-graph | created from previous plan branch | Current handoff branch; preserve until merged or explicitly closed |
| plan/webos-mobile-unkernel-page-agent | parent of this branch | Delete only after current branch is merged and verified on main |
| plan/shared-platform-daily-driver-architecture | PR #36 head | Keep until #36 resolved |
| feat/mvp-01-backup-restore | 0 ahead / 21 behind PR #36 branch | No unique commits vs PR #36; delete after #36 merge and fresh compare |
| codex/ai-first-page-agent | PR #20 head | Keep until PR #20 recovered or closed |
| codex/sweep-assertpoll-hardening | 11 ahead / 15 behind main; divergent | Inspect and cherry-pick still-useful unique commits; do not merge wholesale |
| codex/webos-production-roadmap | 1 ahead / 17 behind; adds PRODUCTION-ROADMAP.md | Migrate unique content into canonical platform roadmap, then close/delete |
| docs/firecraft-wasm-package-runtime-roadmap-2026-11-27 | 19 ahead / 0 behind | Preserve; substantial unique code/docs. Review and open a separate PR |
| dependabot github-actions checkout-7.0.1 | 0 ahead / 36 behind | Associated PR #1 closed; verify no open PR/unique commits, then delete |
| dependabot github-actions setup-node-7.1.0 | 0 ahead / 36 behind | Associated PR #3 closed; verify no open PR/unique commits, then delete |
| dependabot github-actions upload-artifact-7.0.2 | 0 ahead / 36 behind | Associated PR #2 closed; verify no open PR/unique commits, then delete |
| dependabot dependency-review-action-5.0.1 | PR #38 head | Keep until merged/closed |
| dependabot Wrangler action | PR #32 head | Keep until merged/closed |
| dependabot npm in-range | PR #35 head | Keep until merged/closed |
| dependabot CodeQL init | PR #43 head | Replace with paired grouped update |
| dependabot CodeQL analyze | PR #42 head | Replace with paired grouped update |
| dependabot @eslint/js 10 | PR #11 head | Resolve paired major upgrade |
| dependabot React 19 | PR #10 head | Resolve paired runtime upgrade |

The branch list is the exact 18-branch inventory returned on Nov 30. It is not a promise that no branches have been created since.

## Closed PRs: do not reopen by default

Recent closed PRs include #1–#3 and #4–#9, #14–#15, #22–#34 and #39–#41. Their closed state is not evidence that a desired feature was merged; inspect the replacement PR/commit if a later task depends on them. In particular:
- #4 ReactDOM 19 is closed and does not pair with current open #10.
- #33/#34 are older one-sided CodeQL action updates; use the current paired/grouped update instead.
- #39–#41 were temporary DSC deployment experiments and cleanup. Do not reintroduce temporary deploy jobs.

## Merge mechanics

For every PR: refresh head SHA, mergeability, base, reviews, review threads, required checks and dependency review. If main moved, update/rebase the PR and rerun checks. Merge only one coherent PR at a time. After merge, verify main contains the intended changes and CI/CodeQL run on the new main SHA.

## Safe branch deletion protocol

Before deleting any branch:
1. Confirm no open PR references it.
2. Fetch its exact head SHA.
3. Compare it to the intended destination/main and inspect every unique commit.
4. Confirm unique work is merged, cherry-picked or deliberately rejected with a record.
5. Confirm there are no active worktrees/local uncommitted changes in the operator checkout.
6. Delete the remote ref only after the PR/task outcome is recorded.

Never delete the FireCraft/runtime branch or the divergent sweep-hardening branch simply because they have no open PR.
