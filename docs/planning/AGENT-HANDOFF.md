# Agent handoff — repository hygiene and remediation

Status: continuation handoff; see the current PR, branch, and release gates below<br>
Audit snapshot: 2026-12-08<br>
Target: aliasfoxkde/ArtCraft-WebOS<br>
Primary plan: REMEDIATION-HILLCLIMB.md

## Mission

Systematically resolve the current open PR backlog, open issues and GitHub Security/Quality work; recover useful unique branch changes; merge safe changes; close superseded work; delete only branches proven redundant; and leave a compact, navigable documentation system.

The audited PR/security remediation, issue #17 acceptance and Wiki publication are complete. Before taking further action, read the [2026-12-01 closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md). Remaining work is limited to safe branch reconciliation, FireCraft/runtime branch remediation, and production deployment verification. Product issues remain owned by their GitHub issues.

The audit branch itself is documentation/planning only. It does not change application runtime, packaging, dependencies, alerts, issues, PR states or branch refs.

## First 30 minutes

1. Check git status and current branch. Verify that the repository is clean before creating worktrees.
2. Fetch main and record its exact SHA. Fetch this handoff branch and compare it to main.
3. Refresh all open issues, PRs, branches and PR checks. The Nov 30 inventory is a starting snapshot only.
4. Read root AGENTS.md, docs/HANDOFF.md, docs/PLANNING.md, docs/TASKS.md and the remediation hill climb.
5. Query authenticated Security/Quality surfaces using the runbook. Record alert counts and exact URLs. If permissions fail, report the blocker.
6. Verify that the Aegis v0.6.6 asset checksum still matches the published release. Do not edit the baseline yet.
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

1. PR #95 merged FireCraft v0.3.19 registry/fetch/cache alignment at `32651402e62b3bfebe5c59a2078a4244ac62e0eb`; post-merge CI/E2E `49143660530` and CodeQL `49143660357` passed. PR #97 merged matching CodeQL v4.39.6 action pins at current main `06aa30edbec3c1228c822091efa1c47166f3ff35`; post-merge CI/E2E `49144967343` and CodeQL `49144967353` passed. PR #98 is current at head `a2274f6`, but dependency-review `49145495911` ended in zero-job `startup_failure`. PR #99 switches dependency review from `pull_request_target` to read-only `pull_request`; it passed exact-head CI/E2E `49145951583` and CodeQL `49145951577` before this handoff refresh, so rerun the final head. After #99 merges, update #98 to current main and require a real dependency-review pass before merging. PR #96 remains a separate long-range AI-native/ISO plan. Production release remains blocked pending verified deployment access.
2. Remote branch compare against main: `codex/ai-first-page-agent` has 10 branch-only commits (108 main-only); `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` 19 (93 main-only); `feat/mvp-01-backup-restore` 65 (95 main-only); `plan/repository-hygiene-context-graph` 31 (93 main-only); and `plan/webos-mobile-unkernel-page-agent` 18 (93 main-only). Preserve these unique branches; no remote feature branch qualifies for deletion.
3. On 2026-12-12 the environment `CLOUDFLARE_API_TOKEN` failed token verification (HTTP 401). `CLOUDFLARE_BUILD_TOKEN` verified active and could read the Pages project and R2 bucket. A non-production preview upload succeeded, but both preview hostnames returned HTTP 403; production write access and browser verification are unproven. No release tag or production deploy should be attempted until FireCraft E2E is green and release credentials are verified.
4. After the FireCraft version pin and exact PR gates pass, follow the v0.1.0 release workflow, production hash checks and opt-in pilot acceptance. Physical-device certification remains outstanding.
5. Keep issues #13, #16, #18, #19, #21 and #37 open for their own product acceptance.

Wiki Home and Sidebar were published at Wiki commit `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c` after PR #58 merged. PR #58 exact-head CI/E2E and CodeQL passed (runs `46639946614` and `46639946759`).

The preceding remediation phases are complete; their checks and receipts are in the [dated closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md). The detailed hill climb is retained as the original execution plan, not as a request to rerun completed phases.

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

Start from current main in aliasfoxkde/ArtCraft-WebOS. Read AGENTS.md and [the closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md) before acting; refresh live GitHub state because it can change. Remaining follow-ups are: compare and disposition the preserved sweep-hardening, MVP, Page Agent architecture and plan branches without deleting unique work; fix and revalidate the FireCraft/runtime branch before proposing a PR; and verify a production deployment after it is authorized. Keep issues #13/#16/#18/#19/#21/#37 open for their product acceptance. Use TDD for behavior changes, review code changes on Standards and Spec axes, preserve required checks, and record exact evidence in the task/audit docs. Do not rerun completed phases unless new evidence requires it.
