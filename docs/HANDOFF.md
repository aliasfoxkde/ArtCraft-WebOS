# Handoff index

Status: active<br>
Last reviewed: 2026-12-14

## Start or resume work

Main is `4aa749bb766f49e7b1bc8db929abfb6dca0a6195` (refreshed 2026-12-14).
PR #103 merged; post-merge CI/E2E `49253851983` and CodeQL `49253852026`
passed. Draft PRs #96 and #102 remain open; PR #102 awaits an Aegis scanner
false-positive fix. Exact merge receipts are in the
[session log](planning/SESSIONS.md).

Authenticated GitHub APIs on 2026-12-14 report 0 open CodeQL, Dependabot and
secret-scanning alerts. `npm audit` on main reports 0 vulnerabilities. Open
Draft PRs #96 and #102, active docs closeout PR #104, and issues #13, #16,
#18, #19, #21 and #37 remain product/roadmap work. Eight legacy non-main
branches have unique commits; PR #104 adds one docs branch. Safeguards requires
CI and CodeQL, in addition to PRs,
linear history and deletion/non-fast-forward protection; PR #103 verified the
exact required contexts before its protected merge.

Production is reachable (HTTP 200) but still serves `index-Dngo8Y6x.js`,
`index-DFkpqkYJ.css`, and service-worker version `webos-v3.25.0`; current-main
deployment is not established. Cloudflare token verification returned HTTP
401 (error 1000), and production write access remains unverified. No release
or production deployment has been made. See the [upstream adoption task](tasks/active/UPSTREAM-APP-ADOPTION.md)
and [current handoff](planning/AGENT-HANDOFF.md).

1. Read repository root AGENTS.md.
2. Read [the agent handoff](planning/AGENT-HANDOFF.md) for the current remediation branch/task.
3. Follow [the remediation hill climb](planning/REMEDIATION-HILLCLIMB.md).
4. Refresh GitHub state using [the security runbook](planning/SECURITY-QUALITY-RUNBOOK.md) and [PR/branch inventory](planning/PR-AND-BRANCH-RECONCILIATION.md).
5. Load focused task details from [TASKS.md](TASKS.md).

The legacy [planning/HANDOFF.md](planning/HANDOFF.md) contains historical environment facts and detailed release pitfalls. Validate each dated fact before relying on it; do not treat its old first-30-minutes section as current.

## Copy/paste instructions

The exact concise instructions to hand to the next agent are at the end of planning/AGENT-HANDOFF.md. The file itself is the full brief with ordering, stop conditions and acceptance evidence.
