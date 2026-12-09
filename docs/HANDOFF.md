# Handoff index

Status: active<br>
Last reviewed: 2026-12-08

## Start or resume work

Current release gate: PR [#93](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/93)
is open on `feature/playground-app-catalog`. A local fix aligns FireCraft's
documented reply types with the shell bridge and preserves exact iframe source
and origin validation. It has passed local CI, build and packaging tests; the
full local Chromium/CDP sweep stalled and is not considered verified. Push the
fix, inspect exact-head CI/E2E and CodeQL, then follow the [release
procedure](development/release.md) only after all required gates pass. See the
[upstream adoption task](tasks/active/UPSTREAM-APP-ADOPTION.md) and [current
handoff](planning/AGENT-HANDOFF.md). No merge, tag or production deployment has
been performed for this fix. Latest exact-head run `48230829961` on
`7da84b5` passed 35/37 E2E phases; both failures are from upstream FireCraft
emitting no bridge replies. CodeQL `48230829867` passed. Keep PR #93 open until
the upstream response is fixed and the full browser gate passes.

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
