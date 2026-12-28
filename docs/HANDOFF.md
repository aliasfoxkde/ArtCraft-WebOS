# Handoff index

Status: active<br>
Last reviewed: 2026-12-28

## Start or resume work

Current WebOS release work is recorded in the latest entry of
[planning/SESSIONS.md](planning/SESSIONS.md) and
[planning/PROGRESS.md](planning/PROGRESS.md). Main is
`ca1eceb3fac43717615a9fc8b70bd5158e58362f`; PRs #116 and #119 and the
post-merge main CI/E2E and CodeQL checks passed. WebOS v0.1.4 is deployed,
but the current-main JavaScript bundle differs from production after PR #119's
Vite update. The v0.1.5 release candidate updates package, lockfile, shell and
service-worker stamps. Its exact tagged workflow must pass before v0.1.5
deployment is claimed. Issue #37 remains open for workflow, recovery,
accessibility and pilot acceptance.

The current feature/theme task is [OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md),
with its [phased plan](planning/OS-FEATURES-AND-THEMES.md) and dated
[research receipt](research/OS-FEATURES-AND-THEMES-2026-12-14.md).

The live GitHub inventory refreshed 2026-12-28 has open PR #115 (optional
Tarahi adoption) and draft PRs #114 (ratings cleanup) and #96 (long-range
platform plan). PRs #116 and #119 are merged. Do not make optional app
adoption a WebOS release blocker. Issue #37 acceptance and release receipts
carry the next work.

Safeguards protects main with required CI and CodeQL, linear history and
deletion/non-fast-forward protection. Production serves WebOS v0.1.4. Follow
the [release procedure](development/release.md) for v0.1.5; do not claim broad
availability before issue #37's acceptance and pilot evidence exists.

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
