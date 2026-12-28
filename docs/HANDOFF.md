# Handoff index

Status: active<br>
Last reviewed: 2026-12-28

## Start or resume work

Current WebOS release work is recorded in the latest entry of
[planning/SESSIONS.md](planning/SESSIONS.md) and
[planning/PROGRESS.md](planning/PROGRESS.md). Main is
`833f1a34e43dda6c71b86aeb54d28b34e9fd6642`, merged through PR #123.
Protected PR and post-merge checks passed; main CI's first E2E attempt failed
the offline Notepad edit phase and its hosted rerun passed on the same SHA.
Tag v0.1.3 release run `52222049864` passed tag CI/E2E and CodeQL, deployed
Blender Web and WebOS to production, verified deployed asset bytes and service
worker, and passed the production Editor and backup/restore smokes. A draft
release includes the checksum manifest and SBOM. Production serves WebOS
`webos-v0.1.3`. A v0.1.4 candidate repairs backup/restore for relative Screen
Capture paths; its regression and full local CI pass. Issue #37 remains open
for workflow, recovery, accessibility and pilot evidence before broad
availability.

The current feature/theme task is [OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md),
with its [phased plan](planning/OS-FEATURES-AND-THEMES.md) and dated
[research receipt](research/OS-FEATURES-AND-THEMES-2026-12-14.md).

The live GitHub inventory refreshed 2026-12-28 has open PRs #119 (dev
dependencies), #116 (CodeQL actions), #115 (Tarahi app adoption), and draft
PRs #114 and #96 (planning). Open issues are #13, #16, #18, #19, #21 and #37.
Authenticated alert APIs reported zero open CodeQL, Dependabot and
secret-scanning alerts. PR #123 is merged. Review and sequence the remaining
PRs from live checks and unique-work evidence; do not infer completion from
their titles. The [system improvement plan](planning/SYSTEM-IMPROVEMENT-PLAN.md),
[remediation handoff](planning/AGENT-HANDOFF.md), and
[session log](planning/SESSIONS.md) carry the next work.

Safeguards protects main with required CI and CodeQL, linear history and
deletion/non-fast-forward protection. Production is reachable and the current
tag v0.1.3 is deployed, but issue #37's supported-workflow, recovery,
accessibility and pilot acceptance still gate broad availability. The
deployment credential and Pages production branch were verified before the
release; follow the [release procedure](development/release.md) for the next
tag.

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
