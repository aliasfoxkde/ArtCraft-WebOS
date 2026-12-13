# Handoff index

Status: active<br>
Last reviewed: 2026-12-13

## Start or resume work

Main is `06aa30edbec3c1228c822091efa1c47166f3ff35`. PR #95 merged the FireCraft
v0.3.19 registry, fetch and PWA cache pins at `32651402`; post-merge CI/E2E
`49143660530` and CodeQL `49143660357` passed. PR #97 merged the paired CodeQL
v4.39.6 actions at current main; post-merge CI/E2E `49144967343` and CodeQL
`49144967353` passed. Local `npm run ci` also passed all 1,707 tests, lint and
build. PR #98's prior dependency-review run `49145495911` ended in
`startup_failure` with zero jobs while the workflow used `pull_request_target`;
GitHub exposed no root cause. PR #99 changes it to the action's documented
read-only `pull_request` trigger.
PR #99 exact head `856275b` passed CI/E2E `49145951583` and CodeQL
`49145951577`; its handoff refresh is awaiting new exact-head checks. Do not
merge #98 until a real dependency-review job passes after #99 lands.
Release and production deployment remain blocked on verified deploy access.
See the [upstream adoption task](tasks/active/UPSTREAM-APP-ADOPTION.md)
and [current handoff](planning/AGENT-HANDOFF.md). No release or production
deployment has been made. A Cloudflare Pages preview upload succeeded on
2026-12-12; its URLs return HTTP 403, so browser smoke and deployed-byte
verification are blocked. The configured `CLOUDFLARE_API_TOKEN` returns HTTP
401; the separate build token verifies active, but production write access is
not established. Authenticated Security API counts are 0 open CodeQL, 0
Dependabot and 0 secret-scanning alerts as of 2026-12-13. The active Safeguards
ruleset requires PRs and linear history but defines no required status checks;
the legacy branch-protection endpoint is 404. See the latest
[session receipt](planning/SESSIONS.md).

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
