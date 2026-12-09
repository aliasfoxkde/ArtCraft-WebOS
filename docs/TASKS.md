# Task index

Status: active index<br>
Last reviewed: 2026-12-07

Use this page to route to actionable work. Detailed acceptance criteria live with each task; GitHub issues remain authoritative for issue state and discussion.

## Active repository remediation

- [REPOSITORY-REMEDIATION.md](tasks/active/REPOSITORY-REMEDIATION.md) — remediation receipts and remaining deployment/branch follow-ups.
- [Remediation hill climb](planning/REMEDIATION-HILLCLIMB.md) — dependency order, gates, stop conditions and completion criteria.
- [Agent handoff](planning/AGENT-HANDOFF.md) — exact first actions and copy/paste instructions.
- [Closeout audit](research/GITHUB-STATE-AUDIT-2026-12-01.md) — dated PR, issue, alert, ruleset, workflow, branch, Wiki and deployment evidence.
- [System improvement plan](planning/SYSTEM-IMPROVEMENT-PLAN.md) — current baseline and phased execution ledger for product, quality, architecture, frontend, docs and release work.
- [System improvement task](tasks/active/SYSTEM-IMPROVEMENT.md) — acceptance criteria, proposed behavior seams and current evidence.
- [Upstream app adoption](tasks/active/UPSTREAM-APP-ADOPTION.md) — maintain an upstream-only candidate queue, request Web/WASM support and add validated apps to the optional Store.

## Current integration candidate

- Mobile adaptive workspace and Blender WASM app integration is in progress on `integration/mobile-blender-release`, based on current `origin/main`. Coverage floors and browser E2E remain blocking; see [session evidence](planning/SESSIONS.md#2026-12-04--mobile-workspace-and-blender-integration). No release or deployment has been made.

## Existing product work

- [WebOS app experience](tasks/active/WEBOS-APP-EXPERIENCE.md) — app grouping, local capture, Files filtering, desktop typeahead, browser/mobile validation, and release hosting audit.

| Workstream | GitHub source | Plan/reference |
|---|---|---|
| Local-first productivity MVP | Issue #37 | [MVP execution plan](planning/MVP-EXECUTION-PLAN.md); exact release/deployment acceptance remains open |
| Browser-local backup/restore | Issue #17 closed; PRs #36 and #57 merged | Closeout audit and MVP execution plan record recovery scope; recheck release-bundle/profile acceptance before claiming #37 complete |
| User-owned OS roadmap | Issue #13 | issue #13 |
| AI model router | Issue #21 | issues #18 and #21; issue #21 |
| Capability-scoped AI copilot | Issue #18 | planning/AI-FIRST-ARCHITECTURE.md where present; issue #18 |
| WASM Workbench | Issue #19 | Issue #19; distinguish wasm32 web apps from WASI and native |
| Onboarding/persona flow | Issue #16 | Issue #16 and existing Welcome/persona modules |

## Task record rules

Every substantial task record includes objective, source issue/PR, scope/non-goals, owner, dependencies, public behavior seam, TDD cases, acceptance criteria, evidence and completion record. Split work into small vertical slices. Mark task status from evidence; do not mark complete because code exists or a PR is mergeable.

Completed tasks graduate to history or a focused reference. Superseded tasks link to the replacement; do not silently delete useful rationale.


## Long-range native OS programme

The installed OS is future scope and does not block the current browser/PWA MVP or issue #37.

- [Native AI OS task register](tasks/NATIVE-AI-OS-PLATFORM.md) — AIOS-A requirements, AIOS-B image/boot, AIOS-C hardware inventory, AIOS-D providers/local AI, AIOS-E resource management, AIOS-F shell/apps, AIOS-G installer/update/recovery, AIOS-H browser continuity, AIOS-I pilot/release.
- [Native AI OS architecture plan](planning/LOCAL-AI-OS-PLATFORM.md)
- [Native AI OS handoff](planning/NATIVE-AI-OS-HANDOFF.md)
