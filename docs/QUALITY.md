# Quality index

Status: active index<br>
Last reviewed: 2026-12-14

## Required engineering quality

- [OS feature/theme quality targets](planning/OS-FEATURES-AND-THEMES.md) — 99% measured source coverage goal, theme contrast, browser matrix, accessibility and preview gates.

- [Working quality gates](development/quality.md) — current commands, tests and merge gates.
- [Quality program history](planning/QUALITY-PROGRAM.md) — older baselines, scanner triage and decisions; check the actual workflow and pinned scanner version.
- [Security and Quality runbook](planning/SECURITY-QUALITY-RUNBOOK.md) — CodeQL, Aegis, Dependabot, secret scanning, dependency review, branch protection and alert triage.
- [Release procedure](development/release.md) — versioning, deployment and release verification.
- [Upstream app update pipeline](tasks/active/UPSTREAM-APP-UPDATE-PIPELINE.md) — integrity checks, protected update PRs, app boundaries and hosting migration gates.
- [Repository agent contract](../AGENTS.md) — no weakened quality gates or baseline manipulation.
- [Expanded quality and system improvement phases](planning/SYSTEM-IMPROVEMENT-PLAN.md#expanded-executable-phases) — evidence-based 99% goal, WCAG scope, CI controls, release recovery and GitForge validation.

## Evidence standard

A quality claim must cite a current commit SHA, workflow run, test output or scanned artifact. Historical green checks do not qualify for a changed PR head. “No alerts” may only be stated after the corresponding GitHub security alert surfaces have been queried with sufficient permission.
