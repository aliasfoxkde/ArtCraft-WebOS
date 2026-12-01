# Task index

Status: active index<br>
Last reviewed: 2026-12-01

Use this page to route to actionable work. Detailed acceptance criteria live with each task; GitHub issues remain authoritative for issue state and discussion.

## Active repository remediation

- [REPOSITORY-REMEDIATION.md](tasks/active/REPOSITORY-REMEDIATION.md) — remediation receipts and remaining deployment/branch follow-ups.
- [Remediation hill climb](planning/REMEDIATION-HILLCLIMB.md) — dependency order, gates, stop conditions and completion criteria.
- [Agent handoff](planning/AGENT-HANDOFF.md) — exact first actions and copy/paste instructions.
- [Closeout audit](research/GITHUB-STATE-AUDIT-2026-12-01.md) — dated PR, issue, alert, ruleset, workflow, branch, Wiki and deployment evidence.

## Existing product work

| Workstream | GitHub source | Plan/reference |
|---|---|---|
| Local-first productivity MVP | Issue #37 | issue #37 and the proposed execution plan in PR #36 |
| Browser-local backup/restore | Issue #17 closed; PRs #36 and #57 merged | Closeout audit records populated-profile recovery and failure-path acceptance |
| User-owned OS roadmap | Issue #13 | issue #13 |
| AI model router | Issue #21 | issues #18 and #21; issue #21 |
| Capability-scoped AI copilot | Issue #18 | planning/AI-FIRST-ARCHITECTURE.md where present; issue #18 |
| WASM Workbench | Issue #19 | Issue #19; distinguish wasm32 web apps from WASI and native |
| Onboarding/persona flow | Issue #16 | Issue #16 and existing Welcome/persona modules |

## Task record rules

Every substantial task record includes objective, source issue/PR, scope/non-goals, owner, dependencies, public behavior seam, TDD cases, acceptance criteria, evidence and completion record. Split work into small vertical slices. Mark task status from evidence; do not mark complete because code exists or a PR is mergeable.

Completed tasks graduate to history or a focused reference. Superseded tasks link to the replacement; do not silently delete useful rationale.
