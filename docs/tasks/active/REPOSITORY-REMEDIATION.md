# Active task — repository remediation

Status: PR/security closeout and Wiki publication complete; unique branch review, product acceptance and current-main deployment remain<br>
Created: 2026-11-30<br>
Updated: 2026-12-14<br>
Owner: repository maintainer<br>
Primary plan: [remediation hill climb](../../planning/REMEDIATION-HILLCLIMB.md)<br>
Evidence: [2026-12-01 closeout audit](../../research/GITHUB-STATE-AUDIT-2026-12-01.md)

## Objective

Resolve the audited PR, issue, Security/Quality and documentation work without weakening safeguards or deleting unique work. GitHub is authoritative for live state; this record preserves the dated evidence and remaining follow-ups.

The 2026-11-30 starting snapshot had 9 open PRs and 7 open issues. Current
state after PRs #108–#112 merged and #102 was superseded: draft PR #96 and six
open product issues (#13, #16, #18, #19, #21, #37). Main is
`815083e611a1d9ecce7aa76eba398424498b627b`. Exact-head and post-merge receipts
are indexed in the [quality page](../../development/quality.md). The current
owner/milestone fields and deliberate next action for each issue are listed in
the [live reconciliation record](../../planning/PR-AND-BRANCH-RECONCILIATION.md).

PR #112 hardened the offline Notepad readiness assertion and merged after
exact-head CI/E2E `49387633096` and CodeQL `49387633123` passed. Main CI/E2E
`49384611554` initially failed one offline Notepad focus assertion after
36/37 phases, then passed 37/37 on its hosted rerun at the same SHA. New main
CI/E2E `49388618187` and CodeQL `49388618115` both passed on the merge SHA.
Authenticated alert APIs report zero open CodeQL,
Dependabot and secret-scanning alerts. Eight non-main branches all have unique
commits against current main and remain preserved. Production still serves
v3.25.0. GitForge auth/API access remains unavailable; no GitForge run is
claimed. See the 2026-12-14 [session record](../../planning/SESSIONS.md).

## Completed

- Refreshed the PR, issue, branch, workflow, alert and ruleset state on 2026-12-01. In the post-#58 snapshot captured before `docs/remediation-final` was pushed, GitHub showed no open PRs, six open product issues (#13, #16, #18, #19, #21, #37), and seven remote branches (main plus the six preserved work branches). PR #59 is a follow-up docs receipt and index correction.
- Historical Aegis v0.6.6 baseline verification was superseded by the 2026-12-14 v0.6.7 adoption recorded below; the current generated baseline is checked with the pinned scanner and never hand-edited.
- Fixed the offline-reconnect E2E focus race in PR #109; exact-head and post-merge CI/E2E and CodeQL passed. The assertion now types only into the textarea in the focused Notepad window.
- Fixed Notepad's unreadable fixed dark surface in PR #110 using active theme tokens and visible keyboard focus. Two existing Aegis focus findings were verified resolved; the scanner-generated baseline decreased from 1,477 to 1,475 with no new finding. Exact-head and post-merge CI/E2E and CodeQL passed; screenshots were reviewed.
- Merged #32, #35, #36, #38, #44, #45, #46, #47 and #51–#57 in separate PRs. PR #36 established backup/restore; successor PR #57 fixed the large-payload failure.
- Closed #42/#43 as superseded by paired CodeQL update #44; closed #10 as superseded by paired React/ReactDOM #51; closed #11 after the coordinated ESLint 10 toolchain proved incompatible with current plugins; closed #20 as superseded by Page Agent recovery #54 and proxy removal #26.
- Completed populated headed-Chrome restore acceptance on PR #57 code: tamper rejection before mutation, unknown-key preservation, exact SQLite/file bytes and SHA-256, directory preservation, destination-only file removal, reload persistence, injected quota error rollback, and interrupted settings-write rollback.
- Fixed the current CodeQL alerts through #53–#56. Live authenticated API reads returned 0 open CodeQL, Dependabot and secret-scanning alerts. Main `npm audit` returned 0 vulnerabilities.
- Verified the active `Safeguards` ruleset, its PR and linear-history rules, and deletion/non-fast-forward restrictions. On 2026-12-14, added current CI and CodeQL contexts as strict required checks; PR #107 then passed both exact required contexts and the protected merge. Post-merge main CI/E2E and CodeQL passed.
- Reviewed and preserved `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27`; its clean-checkout build currently fails because fetched app bundles are gitignored and not provisioned in CI. Its older lockfile reports two high and one critical npm audit vulnerabilities. Review also found two stale documentation items. Do not merge or delete it until those are addressed and revalidated.
- Merged PR #95 FireCraft v0.3.19 pin alignment, #97 matching CodeQL v4.39.6 pins, #99 dependency-review trigger correction, and #98 grouped fake-indexeddb/Vite updates. Each merged separately after exact-head checks; #98's dependency-review job passed on the corrected trigger.
- Refreshed live GitHub state after PR #104 merged: main is `ca104014f42fd4c1493ca1db542a20544dc13146`; draft PRs #96/#102 and issues #13, #16, #18, #19, #21 and #37 remain open. Authenticated alert APIs returned zero open CodeQL, Dependabot and secret-scanning alerts. Current-main `npm audit` returned zero vulnerabilities. `Safeguards` exact CI and CodeQL contexts were verified on PRs #103 and #104 and their protected merges.
- Eight legacy non-main ArtCraft branches remain preserved after fresh compare with main; commit counts alone do not establish unique behavior. GitHub auto-deleted PR #103 and #104 branches after merge; no unreconciled branch was deleted. PR #20's unique Page Agent work is already in #54; do not restore the same-origin proxy removed in #26.
- PR #103 merged as `4aa749bb766f49e7b1bc8db929abfb6dca0a6195`; exact-head CI/E2E `49252780243`, CodeQL `49252780286`, required checks `151526780496`/`151526780670`, separate CodeQL `151527314391`, and post-merge CI/E2E `49253851983` and CodeQL `49253852026` passed. The refreshed Wiki Home was published at `bda0f051ae21fdcb43fd96d4cc6ec308d66278a7` with all repository links resolved. Production still serves v3.25.0; Cloudflare token verification returned 401/error 1000.

## Current receipts

- Main `815083e611a1d9ecce7aa76eba398424498b627b` is PR #112's protected
  merge. Exact-head CI/E2E `49387633096` and CodeQL `49387633123` passed.
  Post-merge CodeQL `49388618115` and main CI/E2E `49388618187` passed on the
  exact merge SHA. Previous main `aac0f86` E2E passed 37/37 phases on hosted rerun
  after an initial offline-note focus assertion failure; see the linked
  2026-12-14 session entry for the limitation and resolution.
- Refreshed authenticated GitHub state: only draft PR #96 and issues
  #13/#16/#18/#19/#21/#37 remain open; open CodeQL, Dependabot and secret-
  scanning alerts are zero. Eight non-main branches remain preserved with
  unique graph commits. Production still serves `webos-v3.25.0`; current-main
  deployment is unverified.
- At the post-#107 snapshot, main was `c4be148d7e558ceb130ec32f7d322e6c21bd560d`; PR #107 merged through protection; exact-head CI/E2E `49355996375`, CodeQL `49355996521`, post-merge main CI/E2E `49357057694` and CodeQL `49357056261` passed. PR #102 was closed as superseded after tree comparison and its branch remains preserved. Draft PR #96 and docs PR #108 are open; issues #13/#16/#18/#19/#21/#37 remain open. Authenticated alert APIs returned zero open CodeQL, Dependabot and secret-scanning alerts.
- Aegis v0.6.7 is latest and pinned in main; the scanner-generated baseline passes at 1,477 triaged findings with zero semantic change. `npm audit --audit-level=low` found zero vulnerabilities. Local `npm run ci` passed 106 files / 1,727 tests at 98.79% statements, 94.90% branches, 99.03% functions and 99.86% lines; statements/branches remain below the user's 99% target.
- Eight non-main refs remain after GitHub auto-deleted the merged #107 branch. The closed #102 branch and other seven refs are preserved pending semantic review; see current ahead/behind counts in [PR reconciliation](../../planning/PR-AND-BRANCH-RECONCILIATION.md).
- Production responds HTTP 200 and serves `webos-v3.25.0`. `CLOUDFLARE_BUILD_TOKEN` verifies active, but Pages/R2 write scope is not verified; `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` return HTTP 401. GitForge auth remains unavailable.
- Wiki Home was updated at `a3ef3024ec734fc68036ac48fe3e891b242953de`; the rendered page and linked canonical plan both returned HTTP 200. Sidebar and focused pages were preserved.

- Application code SHA after the last runtime PR: `a24c2bd45de5eb824f710da359b0c2515f339d50`. Docs-only PRs #58–#60 updated the audit and handoff; query GitHub's `main` ref for the latest docs commit SHA.
- PR #57 exact-head CI: run `46634984735` (CI and E2E passed); CodeQL `46634984665` passed.
- Main post-merge CI/E2E run `46635685658` and CodeQL run `46635685743` passed on the final application SHA.
- PR #58 merged at `22d98a89dfa248e85543f5bdf53f99f67652f42b`; exact-head CI/E2E `46639946614` and CodeQL `46639946759` passed. Local docs coverage/reference tests passed (4 tests).
- Post-merge checks on current main also passed: CI/E2E `46640593038` and CodeQL `46640593047`.
- PR #59 merged at the current main SHA; exact-head CI/E2E `46642619956` and CodeQL `46642619921` passed, followed by main CI/E2E `46643254281` and CodeQL `46643254301`.
- PR #60 exact-head CI/E2E `46644753126` and CodeQL `46644753180` passed; post-merge main CI/E2E `46645437331` and CodeQL `46645437336` passed.
- PR #55/#56 main receipts and all issue, PR, alert, rule and branch details: [dated audit](../../research/GITHUB-STATE-AUDIT-2026-12-01.md).
- Wiki repository is enabled and contains 16 content pages plus `_Footer.md` and `_Sidebar.md`. The earlier refreshed Home/Sidebar commit is `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c`; the current Home was refreshed again at `bda0f051ae21fdcb43fd96d4cc6ec308d66278a7`, all 16 repo links resolved, Sidebar matched, and rendered Home links were verified.
- PR #95 exact-head `7e203a8078a94902fe45d67935dc61ba12d0b1ec`: CI/E2E `49143145249`, CodeQL `49143145209`; post-merge main CI/E2E `49143660530`, CodeQL `49143660357`.
- PR #97 exact-head `8646023a5c7684e6a7c67561dc880db025c32e5d`: CI/E2E `49144361664`, CodeQL `49144361662` (CodeQL check `151176770163`); post-merge main CI/E2E `49144967343`, CodeQL `49144967353`.
- PR #99 exact-head `41da3b172ed1676dfb857536ed1abee4ef5218a6`: CI/E2E `49146911839`, CodeQL `49146911806` (CodeQL check `151184931693`); post-merge main CI/E2E `49147474486`, CodeQL `49147474457`.
- PR #98 exact-head `e1132b68231838877d1f4f8afd5dccccfa1a8767`: CI/E2E `49148042519`, CodeQL `49148042567` (CodeQL check `151188531425`), dependency review `49148042566`; post-merge main CI/E2E `49148616838`, CodeQL `49148616821`.
- `npm audit` against the current main manifest/lockfile returned 0 vulnerabilities. The production root and `/sw.js` respond HTTP 200, but production HTML references old bundle `index-Dngo8Y6x.js`; current-main deployment and deployed-byte verification remain incomplete. Latest GitHub release is `v3.25.0` (2026-11-03). Last known production API token verification returned HTTP 401; no release/deployment was attempted.
- The active `Safeguards` ruleset `26216868` enforces PRs, linear history and deletion/non-fast-forward restrictions, has no bypass actors, and requires CI plus CodeQL with strict up-to-date checks. PR #103 verified the exact contexts and protected merge. Legacy branch protection API returns 404.

## Remaining work

- Reconcile remaining branches by tree content. Preserve FireCraft/runtime, Page Agent architecture, sweep-hardening, MVP, and plan work until their unique content is merged, migrated, or explicitly deferred.
- Semantically review the eight preserved non-main branches using the refreshed compare counts in [PR-AND-BRANCH-RECONCILIATION.md](../../planning/PR-AND-BRANCH-RECONCILIATION.md). Commit counts do not establish unique behavior; do not delete branches with unreconciled work.
- Production currently responds HTTP 200 but still serves bundle `index-Dngo8Y6x.js`, CSS `index-DFkpqkYJ.css`, and service-worker version v3.25.0; current-main deployment is not verified. `CLOUDFLARE_BUILD_TOKEN` verifies as active, but its Pages/R2 write scope is unverified; the other tested token candidates returned HTTP 401/error 1000. Obtain an authorized credential with verified deployment scope, deploy only via the release procedure after product acceptance, then compare deployed bytes with a clean current-main build.
- FireCraft/runtime branch follow-up: fix CI provisioning for ignored app bundles, update its stale lockfile against main, correct its app-count and H8.1/H8.2 checklist docs, then rerun full checks before proposing a PR.
- At the 2026-12-14 pre-#108 refresh, draft PR #96 and docs PR #108 were open. Issues #13, #16, #18, #19, #21 and #37 remain open. PR #102 is closed as superseded; its branch remains preserved. Upstream Aegis issue #304 remains open, while v0.6.7 is released and adopted. Issue #37 remains open until user workflow and deployed-build acceptance is complete. Physical-device certification is outstanding.

## Acceptance boundary

The code and GitHub alert remediation is complete when the post-merge main checks pass. Repository-wide closeout remains active until branch dispositions and production deployment status are recorded. No branch containing unique unreconciled work may be deleted.
