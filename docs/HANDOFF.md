# Handoff index

Status: active<br>
Last reviewed: 2026-12-14

## Start or resume work

The current feature/theme task begins at [OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md), its [phased plan](planning/OS-FEATURES-AND-THEMES.md), and the dated [research receipt](research/OS-FEATURES-AND-THEMES-2026-12-14.md).

Main is `3bde45630a0d4401b417e38d583d06e7a3324a2b`. PRs #95, #97, #99 and
#98 merged individually. Their exact-head CI/E2E and CodeQL checks passed;
#98's dependency-review check also passed after the workflow moved to the
read-only `pull_request` trigger. Latest main CI/E2E `49148616838` and CodeQL
`49148616821` passed. PR #95 aligns the FireCraft v0.3.19 registry, fetch and
PWA cache pins; #97 pairs CodeQL v4.39.6; #99 changes the dependency-review
trigger, and #98 passes that check on the new trigger; #98 also updates
fake-indexeddb and Vite. Receipts are in the
[latest session log](planning/SESSIONS.md).

Authenticated GitHub APIs currently report 0 open CodeQL, Dependabot and
secret-scanning alerts. `npm audit` on main reports 0 vulnerabilities. Open
PR #96 is a draft long-range AI/ISO plan. Open issues #13, #16, #18, #19, #21
and #37 remain product/roadmap work. Seven non-main remote branches have
unique commits and remain preserved. The active Safeguards ruleset requires
PRs and linear history but defines no required status checks; the legacy
branch-protection endpoint returns 404.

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
