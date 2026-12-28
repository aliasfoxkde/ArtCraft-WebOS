# Planning index

Status: active index<br>
Last reviewed: 2026-12-28

## Plan of record

The latest deployment is WebOS v0.1.4, whose GitHub release remains a draft.
Current main CI and CodeQL passed after PR #119, but its JavaScript bundle
differs from production. A v0.1.5 version candidate is being validated for
deployment through the exact tagged release workflow. Issue #37 remains open
for workflow, recovery, accessibility and pilot acceptance. v0.1.0 failed Node
PWA validation, v0.1.1 targeted Blender's preview branch, and v0.1.2's verifier
did not follow a canonical redirect after Blender production deployment.
See the current [progress receipt](planning/PROGRESS.md),
[release procedure](development/release.md), and
[WebOS app experience task](tasks/active/WEBOS-APP-EXPERIENCE.md).

- [OS features and theme modernization](planning/OS-FEATURES-AND-THEMES.md) — current phased shell feature and persona/theme plan, supported by a linked research report and task ledger.

- [Upstream app candidates](reference/upstream-app-candidates.md) and [adoption task](tasks/active/UPSTREAM-APP-ADOPTION.md) — upstream-only discovery, Web/WASM support requests, optional Store review and fork cleanup policy.
- [Repository remediation hill climb](planning/REMEDIATION-HILLCLIMB.md) — canonical sequence for issues, PRs, GitHub Security and Quality, branches and documentation.
- [2026-12-01 remediation closeout audit](research/GITHUB-STATE-AUDIT-2026-12-01.md) — exact GitHub, check, alert, branch, Wiki and production receipts.
- [System improvement plan](planning/SYSTEM-IMPROVEMENT-PLAN.md) — current evidence baseline and ordered implementation ledger for product, quality, architecture, frontend, docs and release work.
- [Agent handoff](planning/AGENT-HANDOFF.md) — execution contract for the next coding agent.
- [Integration/mobile/AI/runtime plan](planning/INTEGRATION-MOBILE-AGENT-PLAN.md) — Unkernel, Page Agent and adaptive mobile UX.
- [Existing project handoff](planning/HANDOFF.md) — historical continuation instructions; verify environment and status before relying on dated facts.
- [Progress board](planning/PROGRESS.md) — status summary; refresh from GitHub before acting.
- [Phases](planning/PHASES.md) — prior delivery plan.
- [Product vision](planning/product-vision.md) — scope and product principles.
- [Platform roadmap issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13) — longer-range platform direction, not the current P0.
- [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37) and [MVP execution plan](planning/MVP-EXECUTION-PLAN.md) — local-first productivity requirements; backup/restore implementation is in merged PRs #36 and #57. Issue #37 remains open for broader product acceptance.
- [Quality program](planning/QUALITY-PROGRAM.md) — scanner/coverage history and accepted residuals; reconcile stale tool versions against current workflows.
- [Security and Quality runbook](planning/SECURITY-QUALITY-RUNBOOK.md) — GitHub alerts and required checks.
- [Pull request and branch reconciliation](planning/PR-AND-BRANCH-RECONCILIATION.md) — dated PR/branch inventory and safe cleanup rules.
- [Documentation and handoff review](planning/DOCUMENTATION-REVIEW-2026-11-30.md) — navigation contract and Standards/Spec review.

## Planning lifecycle

Research records propose options with evidence. Plans select a direction and define dependencies. Tasks decompose plans into atomic work. Accepted decisions are durable and should not be relitigated without new evidence. History records what actually happened.

Do not duplicate entire GitHub issue bodies or live PR state in plans. Link to the source and refresh it before acting.
