# Agent handoff — repository hygiene and remediation

Status: continuation handoff; completed work and remaining follow-ups are in the dated audit<br>
Audit snapshot: 2026-12-01<br>
Target: aliasfoxkde/ArtCraft-WebOS<br>
Primary plan: REMEDIATION-HILLCLIMB.md

## Mission

Systematically resolve the current open PR backlog, open issues and GitHub Security/Quality work; recover useful unique branch changes; merge safe changes; close superseded work; delete only branches proven redundant; and leave a compact, navigable documentation system.

The audited PR/security remediation and issue #17 acceptance are complete. Before taking further action, read the [2026-12-01 closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md). Remaining work is limited to safe branch reconciliation, publishing the prepared Wiki landing/navigation, FireCraft/runtime branch remediation, and production deployment verification. Product issues remain owned by their GitHub issues.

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

## Execution order

1. Phase 0 snapshot/access validation.
2. Phase 1 upgrade Aegis to v0.6.6 with checksum verification and semantic baseline review.
3. Phase 2 merge low-risk green PRs #32, #35 and #38 one at a time after refreshing checks.
4. Phase 3 replace split #42/#43 with one paired CodeQL action update and Dependabot group.
5. Phase 4 rebase/review #36, finish backup/restore TDD and disposable-profile acceptance; close #17 only after evidence.
6. Phase 5 rebase unique #20 Page Agent work; drop obsolete proxy work; re-run full checks.
7. Phase 6 resolve #10/#11 as coherent major upgrades or close them as superseded/deferred with explicit follow-up.
8. Phase 7 recover branch-only work, especially the Nov 27 FireCraft/runtime branch; do not delete it.
9. Phase 8 inventory/fix all GitHub Security/Quality alerts and verify main protection.
10. Phase 9 reconcile issues #12, #13, #16–#19, #21 and #37 against evidence.
11. Phase 10 clean branches, update docs/Wiki, run final main checks and publish a final report.

Full task dependencies and exit gates are in REMEDIATION-HILLCLIMB.md.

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

Start from the branch plan/repository-hygiene-context-graph in aliasfoxkde/ArtCraft-WebOS. Read AGENTS.md, docs/HANDOFF.md, docs/PLANNING.md, docs/TASKS.md, docs/planning/AGENT-HANDOFF.md and docs/planning/REMEDIATION-HILLCLIMB.md. Treat GitHub as live source of truth; refresh all issues, PRs, branches, checks, rulesets and Security alert families before acting. Execute the hill climb in order: verify Aegis v0.6.6 and its checksum, repair scanner findings without weakening the baseline, merge green low-risk dependency PRs, fix CodeQL init/analyze version skew as one update, complete #36 backup/restore with disposable-profile recovery, rebase only unique Page Agent scope from #20, repair or close #10/#11 as coherent major upgrades, preserve and review the Nov 27 FireCraft/runtime branch, then triage all Security/Quality alerts and clean redundant branches. Use TDD at agreed public seams. Run full CI, Aegis, CodeQL and E2E on every final PR head. Review each diff on Standards and Spec axes. Never bypass protection, suppress real findings, delete unique branches or claim zero alerts without authenticated evidence. Update focused docs and indexes as each slice finishes. Commit and push coherent work; merge one PR at a time; verify main after each merge. Produce the final completion package described above.
