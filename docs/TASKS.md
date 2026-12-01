# Task index

Status: active index  
Last reviewed: 2026-11-30

Use this page to route to actionable work. Detailed acceptance criteria live with each task; GitHub issues remain authoritative for issue state and discussion.

## Active repository remediation

- [REPOSITORY-REMEDIATION.md](tasks/active/REPOSITORY-REMEDIATION.md) — staged work packages for the open PRs, GitHub Security and Quality, branch cleanup and documentation migration.
- [Remediation hill climb](planning/REMEDIATION-HILLCLIMB.md) — dependency order, gates, stop conditions and completion criteria.
- [Agent handoff](planning/AGENT-HANDOFF.md) — exact first actions and copy/paste instructions.

## Existing product work

| Workstream | GitHub source | Plan/reference |
|---|---|---|
| Local-first productivity MVP | Issue #37 | planning/MVP-EXECUTION-PLAN.md; issue #37 |
| Browser-local backup/restore | Issue #17; PR #36 | planning/MVP-EXECUTION-PLAN.md; PR #36 must pass disposable-profile recovery |
| User-owned OS roadmap | Issue #13 | planning/PLATFORM-ARCHITECTURE-ROADMAP.md |
| AI model router | Issue #21 | planning/AI-FIRST-ARCHITECTURE.md where present; issue #21 |
| Capability-scoped AI copilot | Issue #18 | planning/AI-FIRST-ARCHITECTURE.md where present; issue #18 |
| WASM Workbench | Issue #19 | Issue #19; distinguish wasm32 web apps from WASI and native |
| Onboarding/persona flow | Issue #16 | Issue #16 and existing Welcome/persona modules |

## Task record rules

Every substantial task record includes objective, source issue/PR, scope/non-goals, owner, dependencies, public behavior seam, TDD cases, acceptance criteria, evidence and completion record. Split work into small vertical slices. Mark task status from evidence; do not mark complete because code exists or a PR is mergeable.

Completed tasks graduate to history or a focused reference. Superseded tasks link to the replacement; do not silently delete useful rationale.
