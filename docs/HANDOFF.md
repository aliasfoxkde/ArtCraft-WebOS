# Handoff index

Status: active<br>
Last reviewed: 2026-12-28

## Start or resume work

Current WebOS acceptance work is recorded in the latest entry of
[planning/SESSIONS.md](planning/SESSIONS.md) and
[planning/PROGRESS.md](planning/PROGRESS.md). Main is
`74f0542f2d3bf6ab991a8fbf7a8c09abec2abd39`; PR #128 and post-merge main
CI/E2E and CodeQL checks passed. WebOS v0.1.5 is deployed and its tagged
release workflow passed on attempt 2. The GitHub release remains a draft
pending issue #37's wider acceptance and opt-in pilot. Continue from
[the MVP plan](planning/MVP-EXECUTION-PLAN.md); the physical-device file
picker, selected Craft-app file handoffs, migration/conflict behavior,
screen-reader/zoom/reduced-motion and cross-browser matrix remain unverified.

The current feature/theme task is [OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md),
with its [phased plan](planning/OS-FEATURES-AND-THEMES.md) and dated
[research receipt](research/OS-FEATURES-AND-THEMES-2026-12-14.md).

The live GitHub inventory refreshed 2026-12-28 has open PR #115 (optional
Tarahi adoption) and draft PRs #114 (ratings cleanup) and #96 (long-range
platform plan). PRs #116 and #119 are merged. Do not make optional app
adoption a WebOS release blocker. Issue #37 acceptance and release receipts
carry the next work.

Safeguards protects main with required CI and CodeQL, linear history and
deletion/non-fast-forward protection. Production serves WebOS v0.1.5. Follow
the [release procedure](development/release.md) for future releases; do not
claim broad availability before issue #37's acceptance and pilot evidence.

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
