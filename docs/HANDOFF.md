# Handoff index

Status: active<br>
Last reviewed: 2026-12-28

## Start or resume work

Current WebOS release work is recorded in the latest entry of
[planning/SESSIONS.md](planning/SESSIONS.md) and
[planning/PROGRESS.md](planning/PROGRESS.md). Main is
`f0244a66ecf2c8cc053c8b3dcbe6e76b6b418dac`; tags v0.1.0, v0.1.1 and v0.1.2
are immutable failed attempts. v0.1.2 deployed Blender Web to production and
manual byte/range checks passed, but release run `52217902373` stopped because
the checker did not follow `/index.html`'s 308 canonical redirect. Continue
v0.1.3 through the tested redirect-aware verifier, protected PR checks and tag
workflow. Production WebOS remains v3.25.0. Issue #37 acceptance remains open
for workflow-matrix, recovery, accessibility and pilot evidence.

The current feature/theme task is [OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md),
with its [phased plan](planning/OS-FEATURES-AND-THEMES.md) and dated
[research receipt](research/OS-FEATURES-AND-THEMES-2026-12-14.md).

Main is `815083e611a1d9ecce7aa76eba398424498b627b` (refreshed 2026-12-14).
PRs #108–#112 have merged through protection after exact-head CI/E2E and CodeQL.
On previous main `aac0f86`, CodeQL passed and CI/E2E passed on hosted rerun
(37/37 phases) after an initial timing-sensitive offline Notepad focus failure
(36/37). PR #112 hardened that readiness assertion and its exact-head full
CI/E2E passed. Post-merge CodeQL and CI/E2E on `815083e` both passed. CI also
passed Aegis and baseline verification, Shellcheck,
docs coverage, WCAG contrast, unit tests and build. PR #111 fixed nested Files
action buttons, blank Recent Apps image sources and narrow-window toolbar
overlap. Screenshot review showed no overlaps; its Aegis semantic finding set
was unchanged (1,475 findings).

Only draft PR #96 remains open. Open issues are #13, #16, #18, #19, #21 and #37.
Authenticated GitHub APIs report zero open CodeQL, Dependabot and
secret-scanning alerts. Eight non-main remote branches remain; all have unique
commits relative to current main and are preserved for review. See the
[current system improvement plan](planning/SYSTEM-IMPROVEMENT-PLAN.md),
[remediation handoff](planning/AGENT-HANDOFF.md), and [session log](planning/SESSIONS.md).

Authenticated GitHub APIs on 2026-12-14 report 0 open CodeQL, Dependabot and
secret-scanning alerts. The open draft PR and issue list above is current as of
`aac0f86`. Safeguards requires CI and CodeQL, in addition to PRs, linear history
and deletion/non-fast-forward protection.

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
