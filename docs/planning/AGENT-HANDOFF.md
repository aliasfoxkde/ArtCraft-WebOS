# Agent handoff — repository hygiene and remediation

Status: continuation handoff; see the current PR, branch, and release gates below<br>
Audit snapshot: 2026-12-14<br>
Target: aliasfoxkde/ArtCraft-WebOS<br>
Primary plan: REMEDIATION-HILLCLIMB.md

## Mission

Systematically resolve the current open PR backlog, open issues and GitHub Security/Quality work; recover useful unique branch changes; merge safe changes; close superseded work; delete only branches proven redundant; and leave a compact, navigable documentation system.

The Aegis, backup/restore, PR/security remediation, issue #17 acceptance, theme migration and Wiki publication phases are complete. PR #110 merged through protection as `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed`; exact-head CI/E2E `49370546278` and CodeQL `49370546065` passed. The merge removes two verified Aegis missing-focus findings from Notepad; the generated baseline is 1,475 findings, with zero new findings. Post-merge CodeQL `49371770437` and main CI/E2E `49371770560` passed. PR #109 fixed an offline E2E focus race and passed exact-head and post-merge checks. Draft PR #102 was closed as superseded; its branch is preserved. Draft PR #96 and docs PR #108 remain open. Issues #13/#16/#18/#19/#21/#37 remain open. Nine non-main refs are preserved pending semantic branch review. Production still serves v3.25.0; Cloudflare Pages/R2 write scope is unverified, and GitForge CLI authentication is unavailable. See the live [PR/branch inventory](PR-AND-BRANCH-RECONCILIATION.md).

PR #103 is not documentation-only: it includes checkout-credential hardening, a GitForge Shellcheck working-directory correction, a Files download-lifecycle regression test, and FireCraft v0.3.22 registry/fetch/PWA pin alignment. No production release/deployment or issue closure has been made from this branch.

## First 30 minutes

1. Check git status and current branch. Verify that the repository is clean before creating worktrees.
2. Fetch main and record its exact SHA. Fetch this handoff branch and compare it to main.
3. Refresh all open issues, PRs, branches and PR checks. The Nov 30 inventory is a starting snapshot only.
4. Read root AGENTS.md, docs/HANDOFF.md, docs/PLANNING.md, docs/TASKS.md and the remediation hill climb.
5. Query authenticated Security/Quality surfaces using the runbook. Record alert counts and exact URLs. If permissions fail, report the blocker.
6. Verify the v0.6.7 binary checksum and version before relying on its candidate scan. Check the scanner-generated baseline semantically; do not hand-edit it or suppress real findings.
7. Inspect current main CI and CodeQL. A dated success from Nov 23 or the scheduled Nov 30 CodeQL run is not proof for a newly changed PR head.

## Worktree and branch discipline

Use a clean main worktree for baseline validation. Use a separate worktree for the Aegis update, each product PR and the FireCraft/runtime branch. Never rebase or edit the only copy of work that has no backup. Keep a branch-to-PR-to-issue matrix updated.

Merge only one PR at a time and refresh main after every merge. Use the allowed merge method and protected-branch rules. Never merge a dependency update whose paired package/action version is not updated. Do not delete branches until their work is merged, migrated or explicitly rejected.

## Mandatory TDD workflow

For each code behavior slice:
1. State the user-visible behavior and public seam.
2. Write the smallest failing test at that seam.
3. Implement the minimum behavior to pass.
4. Repeat for the next failure mode.
5. Refactor only after the behavior is green.
6. Run the full quality gate and record the exact commit/check receipts.

Required seams by workstream:
- Aegis pin: scanner executable/version and semantic baseline comparison.
- CodeQL: one workflow version across init and analyze; one grouped dependency update.
- Backup/restore: export, validation-before-mutation, selective restore, error/rollback, real-profile recovery.
- Page Agent: extension unavailable/authorized, disclosure, provider destination, PWA limitation, stop/disconnect, secrets absent.
- React/ESLint majors: package resolution, render/lifecycle behavior, lint config and app interaction regression.
- Docs graph: root indexes, local navigation targets and folder index requirements.

Read .agents/skills/tdd/SKILL.md and the supporting tests/mocking guide. Do not write a bulk test suite before choosing seams.

## Required code-review workflow

Before merge, read .agents/skills/code-review/SKILL.md. Review the diff since its merge-base on two independent axes:
- Standards: project rules, security/privacy, accessibility, dependencies, complexity, tests, docs and workflow policy.
- Spec: originating issue's requested behavior, omissions, scope creep and unsupported claims.

The current environment may not provide independent sub-agents. If unavailable, perform the two reviews sequentially with separate checklists and state that parallel review was not possible. Do not claim a two-agent review occurred when it did not.

Record findings with file/line and severity. Fix blockers; record approved deferrals with owner and due point.

## Remaining execution order

1. PR #109's offline focus race fix and PR #110's Notepad theme/accessibility fix merged through protection; exact-head and post-merge CI/E2E and CodeQL passed. PR #110 post-merge checks `49371770560` and `49371770437` passed on main `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed`. PR #108 is the active docs reconciliation PR; PR #96 remains a separate long-range draft. Refresh GitHub before any new PR decision.
2. Authenticated alert APIs on 2026-12-14 returned 0 open CodeQL, Dependabot and secret-scanning alerts. `npm audit --audit-level=low` returned 0 vulnerabilities on the prior main receipt; refresh after dependency changes. Safeguards requires PRs, linear history, deletion/non-fast-forward protection, CI and CodeQL; PR #110 passed exact CI/CodeQL contexts and the protected merge.
3. Nine non-main refs remain (eight legacy unique-work branches and the docs PR branch); their earlier compare counts and known owners are in [PR/branch reconciliation](PR-AND-BRANCH-RECONCILIATION.md). Review tree semantics before deletion. PR #20's Page Agent integration is already recovered in #54; do not reintroduce the proxy removed in #26.
4. Production responds HTTP 200 but serves `webos-v3.25.0`. `CLOUDFLARE_BUILD_TOKEN` is active, but its Pages/R2 write scope is unverified; the other local token candidates return HTTP 401. Obtain an authorized deploy credential, meet MVP acceptance, then use the documented release workflow and compare served assets with the exact tagged build.
5. Keep issues #13, #16, #18, #19, #21 and #37 open until product acceptance. Coverage remains below 99% for statements and branches; manual TH-106 accessibility, TH-107 responsive review, acceptance-matrix coverage and physical-device certification remain open.

Wiki Home was updated at Wiki commit `a3ef3024ec734fc68036ac48fe3e891b242953de` after PR #107 merged; rendered Home and the linked plan return HTTP 200. Sidebar and focused pages were preserved.

The preceding remediation phases are complete; earlier checks and receipts are in the [dated closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md) and later PR receipts in [SESSIONS.md](SESSIONS.md). The detailed hill climb is the execution plan, not a request to rerun completed phases.

## Stop conditions

Stop and report, do not bypass:
- any real secret exposure until the credential is rotated/revoked;
- a critical/high CodeQL, Dependabot or secret-scanning alert without a reviewed fix;
- incomplete backup/restore rollback behavior or possible user data loss;
- missing permission to view the Security dashboard or rulesets;
- branch protection requiring an unavailable approval/check;
- an unexplained scanner finding or baseline semantic change;
- ambiguous branch ownership or unique commits.

## Completion package

At the end, update:
- docs/TASKS.md and tasks/active/REPOSITORY-REMEDIATION.md;
- docs/PLANNING.md and the relevant current plan;
- docs/QUALITY.md and the dated security audit;
- docs/HISTORY.md index and planning/SESSIONS.md / HISTORY.md factual entries;
- docs/README.md and docs/wiki pages;
- docs/memories only for stable facts that future agents should retain.

Report final main SHA; merged/closed PRs; issues closed/remaining; alert counts and dispositions; workflow run IDs; branches deleted/preserved; docs/Wiki status; release/deploy hash verification; and unresolved blockers. Do not report complete if Security alert visibility or required checks remain unverified.

## Copy/paste instructions

Start from current main and refresh GitHub. Current main at handoff: `c4be148d7e558ceb130ec32f7d322e6c21bd560d`; draft PR #96 and docs PR #108 are open, as are issues #13/#16/#18/#19/#21/#37. PR #107 and post-merge CI/E2E/CodeQL pass. PR #102 is superseded and closed; preserve its branch until compare-based disposition is complete. Aegis v0.6.7 and Wiki Home link are verified. Continue branch-by-branch review without deleting unreconciled work. Reach 99% statements/branches through risk-ranked public-seam tests; finish TH-106/107 and product workflows; obtain verified Cloudflare write scope before a release. Production still serves v3.25.0. Use TDD, independent Standards/Spec review, preserve safeguards, and record exact evidence. Do not repeat completed work absent new evidence.
