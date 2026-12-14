# Handoff index

Status: active<br>
Last reviewed: 2026-12-14

## Start or resume work

The current feature/theme task is [OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md),
with its [phased plan](planning/OS-FEATURES-AND-THEMES.md) and dated
[research receipt](research/OS-FEATURES-AND-THEMES-2026-12-14.md).

Main is `6db86093ca7c42c880f9438b051f6bb6a90d5f4d` (refreshed 2026-12-14).
PR #105 merged through protection; exact-head CI/E2E `49264669754` and CodeQL
`49264669581` passed. Post-merge main CI/E2E `49314015128` and CodeQL
`49314014759` passed. Draft PRs #96 and #102 remain open; PR #102 awaits
Aegis v0.6.7 publication before rebase and exact-head checks. See the
[current system improvement plan](planning/SYSTEM-IMPROVEMENT-PLAN.md) and
[session log](planning/SESSIONS.md).

Authenticated GitHub APIs on 2026-12-14 report 0 open CodeQL, Dependabot and
secret-scanning alerts. `npm audit` on main reports 0 vulnerabilities. Draft
PRs #96 and #102 and issues #13, #16, #18, #19, #21 and #37 remain
product/roadmap work. Eight legacy non-main branches have unique commits and
remain preserved. Safeguards requires CI and CodeQL, in addition to PRs,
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
