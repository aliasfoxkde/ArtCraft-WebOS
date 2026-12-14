# Agent handoff — repository hygiene and remediation

Status: continuation handoff; see the current PR, branch, and release gates below<br>
Audit snapshot: 2026-12-14<br>
Target: aliasfoxkde/ArtCraft-WebOS<br>
Primary plan: REMEDIATION-HILLCLIMB.md

## Mission

Systematically resolve the current open PR backlog, open issues and GitHub Security/Quality work; recover useful unique branch changes; merge safe changes; close superseded work; delete only branches proven redundant; and leave a compact, navigable documentation system.

The Aegis, backup/restore, PR/security remediation, issue #17 acceptance and Wiki publication phases are complete. PRs #95, #97, #98, #99, #100, #101, #103, #104 and #106 have merged and passed their required gates. Current main is `2272a1415f60b3037b2f12f12abbc9f5c8eed126`; its current CI/CodeQL receipts are in the latest [session record](SESSIONS.md). Aegis v0.6.7 release run `49336580374` passed; assets were checksum-verified, ArtCraft adopted the checksum-pinned scanner, and the generated baseline passes semantic review and scan. The unique PR #102 theme work is rebased in isolated branch `feat/os-themes-polish-v0-6-7-2026-12-14`; full CI on the final scanner pin, exact-head browser E2E/screenshots, push and replacement PR remain. Remaining work: review preserved unique branches; complete product acceptance under the six open issues; and restore verified production deployment access. See the live [PR/branch inventory](PR-AND-BRANCH-RECONCILIATION.md).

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

1. PRs #95, #97, #98, #99, #100, #101, #103, #104 and #106 merged individually; exact-head and post-merge receipts are in [SESSIONS.md](SESSIONS.md). #98's dependency-review job passed on the `pull_request` trigger. Draft PRs #96/#102 remain open. Aegis v0.6.7 release and ArtCraft scanner adoption are complete; finish the migrated theme candidate's final CI/E2E gate before opening its replacement PR.
2. Authenticated alert APIs on 2026-12-14 returned 0 open CodeQL, Dependabot and secret-scanning alerts. Main `npm audit` returned 0 vulnerabilities. Safeguards requires PRs, linear history, deletion/non-fast-forward protection, CI and CodeQL; PR #103 verified both exact contexts and the protected merge. Legacy branch protection returns 404.
3. Eight legacy non-main branches remain preserved with unique commits. Compare counts and disposition are in [PR-AND-BRANCH-RECONCILIATION.md](PR-AND-BRANCH-RECONCILIATION.md). Branches with unique commits must not be deleted. PR #20's Page Agent integration is already recovered in #54; do not reintroduce the proxy removed in #26.
4. Production currently responds HTTP 200, but serves `index-Dngo8Y6x.js`, `index-DFkpqkYJ.css`, and service-worker version v3.25.0. This does not verify current-main deployment. Cloudflare token verification returned HTTP 401 (error 1000), although the GitHub secret name exists. Obtain a valid production credential, deploy through the documented release procedure after MVP acceptance, and compare deployed asset bytes with a clean build.
5. Keep issues #13, #16, #18, #19, #21 and #37 open until their product acceptance. PR #96 remains a separate long-range plan. Physical-device certification is still outstanding.

Wiki Home and Sidebar were published at Wiki commit `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c` after PR #58 merged. PR #58 exact-head CI/E2E and CodeQL passed (runs `46639946614` and `46639946759`).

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

Start from current main and refresh GitHub. Current main at handoff: `2272a1415f60b3037b2f12f12abbc9f5c8eed126`; PRs #96 and #102 and issues #13/#16/#18/#19/#21/#37 remain open. PR #106's exact-head and post-merge CI/E2E and CodeQL checks passed. Aegis v0.6.7 release and semantic baseline migration are verified. The migrated theme branch still needs final pinned CI, hosted E2E/screenshots, push and a replacement PR; the old #102 shared branch is preserved. Continue branch-by-branch review without deleting unique work. Verify actual current-main deployment after product acceptance and credential recovery; production still serves v3.25.0. Use TDD for behavior changes, review code changes on Standards and Spec axes, preserve all safeguards, and record exact evidence. Do not repeat completed work absent new evidence.
