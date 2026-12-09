# Planning index

Status: active index<br>
Last reviewed: 2026-12-05

- [AI-native bootable WebOS roadmap](planning/AI-NATIVE-BOOTABLE-OS-ROADMAP.md) — signed ISO installation, hardware discovery, local inference, system resource management, security and phased native OS delivery.
- [AI-native OS handoff](planning/AI-NATIVE-BOOTABLE-OS-HANDOFF.md) — bounded agent instructions, dependencies and safety gates.
- [Base distribution decision research](research/AI-NATIVE-OS-BASE-DISTRO-DECISION.md) — bootc/NixOS/openSUSE/conventional Linux/Yocto decision spike.

## Plan of record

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


## Future installed operating system

- [AI-native bootable WebOS roadmap](planning/AI-NATIVE-BOOTABLE-OS-ROADMAP.md) — long-range full-product target: signed ISO, live environment, installer, direct boot on supported hardware, local inference and OS-level resource management. Browser/PWA remains the parallel zero-install mode.
- [AI-native bootable OS task ledger](tasks/active/AI-NATIVE-BOOTABLE-OS.md) — feasibility, base OS choice, service contracts, ISO, install/update/recovery and hardware evidence.

The active browser/PWA productivity MVP remains the near-term plan of record; this installed-OS program does not displace issue #37 acceptance.
