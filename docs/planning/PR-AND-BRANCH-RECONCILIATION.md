# Pull request and branch reconciliation

Status: audit snapshot, not live state<br>
Last reviewed: 2026-12-14<br>
Repository: aliasfoxkde/ArtCraft-WebOS

Refresh every row from GitHub before action. PR status, mergeability and checks can change between reads.

Execution outcome and current exceptions are recorded in [the 2026-12-01 closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md). The tables below are the historical starting inventory, not current state.

## Live refresh — 2026-12-14

- Main: `35c6625f09f98220351b4bceecc98b53b83f4940`. Latest main CI/E2E `49152549508` and CodeQL `49152549462` passed.
- Open PRs: #96 (draft long-range AI-native/ISO plan) and #103 (quality audit, workflow checkout hardening and verified FireCraft v0.3.22 pin alignment). Open issues: #13, #16, #18, #19, #21 and #37.
- PRs #95, #97, #98, #99, #100 and #101 merged individually. #100 merged at `05daf93062e6f224a9cc07194c8c5fbbd0cd55ff`; #101 merged at current main `35c6625f09f98220351b4bceecc98b53b83f4940`. Exact and post-merge receipts are in [SESSIONS.md](SESSIONS.md).
- Authenticated Security APIs returned 0 open CodeQL, Dependabot and secret-scanning alerts. `npm audit` on main reported 0 vulnerabilities.
- Active ruleset `26216868` (`Safeguards`) enforces deletion protection, no non-fast-forward, PRs, linear history, and required CI/CodeQL checks with strict up-to-date policy; it has no bypass actors. A test PR must verify the new status requirements. The legacy `branches/main/protection` API returns 404.
- Nine non-main branches are currently preserved (ahead / behind main): `codex/ai-first-page-agent` 10/115; `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19/100; `feat/mvp-01-backup-restore` 65/102; `feat/os-themes-polish-2026-12-14` 2/0; `plan/quality-improvement-program-2026-12` 6/0; `plan/repository-hygiene-context-graph` 31/100; `plan/webos-mobile-unkernel-page-agent` 18/100; `planning/ai-native-bootable-webos-iso-platform-2026-12` 3/6; `planning/native-ai-os-local-inference-platform-2026-12` 1/6. Counts were refreshed against main on 2026-12-14. Each contains unique commits; none is eligible for deletion until reviewed and dispositioned. PR #20's unique Page Agent integration was recovered in #54, and its removed same-origin proxy must not return.
- Follow-up content check: `codex/ai-first-page-agent` is the closed PR #20 head. Its PageAgentPanel version predates #54's coordinator-backed integration and would remove that coordinator wiring; do not cherry-pick the old panel or worker/proxy history. Keep the branch until its other unique commits are reviewed. `plan/webos-mobile-unkernel-page-agent` is an ancestor of `plan/repository-hygiene-context-graph`; treat it as related history, not an independent workstream. Keep both refs pending full content disposition.
- Production root and service worker return HTTP 200, but the HTML references `index-Dngo8Y6x.js`, the previously recorded v3.25.0 bundle. Current-main asset deployment is unverified. The last known Cloudflare production token check returned HTTP 401; no release or production deployment was made.
- The merged #95/#97/#98/#99/#100/#101 branches are absent from the remote branch list. They were auto-deleted on merge; the nine unique branches above remain intact.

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
