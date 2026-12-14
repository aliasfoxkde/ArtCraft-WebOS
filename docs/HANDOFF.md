# Handoff index

Status: active<br>
Last reviewed: 2026-12-14

## Start or resume work

Main is `35c6625f09f98220351b4bceecc98b53b83f4940` (refreshed 2026-12-14).
PRs #100 and #101 are merged; main CI/E2E `49152549508` and CodeQL
`49152549462` passed. PR #96 remains open; PR #103 carries the current
quality audit and FireCraft version alignment. Exact prior merge receipts
are in the [session log](planning/SESSIONS.md).

Authenticated GitHub APIs on 2026-12-14 report 0 open CodeQL, Dependabot and
secret-scanning alerts. `npm audit` on main reports 0 vulnerabilities. Open
PR #96 is a draft long-range AI/ISO plan. Open issues #13, #16, #18, #19, #21
and #37 remain product/roadmap work. Nine non-main remote branches have
unique commits and remain preserved. Safeguards requires CI and CodeQL, in
addition to PRs, linear history and deletion/non-fast-forward protection. The
current candidate PR will verify the newly added required contexts.

Production is reachable (HTTP 200) but still serves the older
`index-Dngo8Y6x.js` bundle; current-main deployment and byte verification are
not established. The last known `CLOUDFLARE_API_TOKEN` check returned HTTP 401,
and production write access remains unverified. No release or production
deployment has been made. See the [upstream adoption task](tasks/active/UPSTREAM-APP-ADOPTION.md)
and [current handoff](planning/AGENT-HANDOFF.md).

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
