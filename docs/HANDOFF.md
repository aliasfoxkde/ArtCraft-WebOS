# Handoff index

Status: active<br>
Last reviewed: 2026-12-14

## Start or resume work

The current feature/theme task is [OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md),
with its [phased plan](planning/OS-FEATURES-AND-THEMES.md) and dated
[research receipt](research/OS-FEATURES-AND-THEMES-2026-12-14.md).

Main is `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed` (refreshed 2026-12-14).
PR #110 merged through protection; exact-head and post-merge CI/E2E and CodeQL
passed. Its Notepad theme/focus changes resolved two Aegis findings, leaving
1,475 findings with no added findings. PR #109's offline test focus race fix
also passed exact-head and post-merge checks. The active documentation PR is
[#108](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/108); its refreshed
checks are pending. See the [current system improvement plan](planning/SYSTEM-IMPROVEMENT-PLAN.md),
[remediation handoff](planning/AGENT-HANDOFF.md), and [session log](planning/SESSIONS.md).

Authenticated GitHub APIs on 2026-12-14 report 0 open CodeQL, Dependabot and
secret-scanning alerts. `npm audit` on main reports 0 vulnerabilities. Draft
Open PRs #96 and #108 and issues #13, #16, #18, #19, #21 and #37 remain
product, roadmap and documentation work. Nine non-main remote branches remain
preserved pending compare and ownership review. Safeguards requires CI and
CodeQL, in addition to PRs, linear history and deletion/non-fast-forward
protection.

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
