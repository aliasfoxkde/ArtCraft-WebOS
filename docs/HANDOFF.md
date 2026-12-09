# Handoff index

Status: active<br>
Last reviewed: 2026-12-08

## Start or resume work

PR [#93](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/93) was merged by
the maintainer at `5e6dbcc`. The merged code passed local CI, build and
packaging tests; exact-head and post-merge CI both fail only the two FireCraft
bridge phases (35/37 E2E phases, zero page errors). CodeQL passed on both
heads. Chromium confirms upstream FireCraft v0.3.18 renders and receives the
host ping, but emits no `ready` or `opened` response. Release and production
deployment are blocked until that upstream behavior is corrected and the
browser gate passes. See the [upstream adoption task](tasks/active/UPSTREAM-APP-ADOPTION.md)
and [current handoff](planning/AGENT-HANDOFF.md). No release or production
deployment has been made.

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
