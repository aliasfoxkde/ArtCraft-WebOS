# GitHub state audit — 2026-11-30

Status: dated research snapshot; refresh before any action<br>
Repository: aliasfoxkde/ArtCraft-WebOS<br>
Main SHA observed: d08d2d11f6c546cf94f786f8f409b846a0549c60

## Method and limitations

The audit used GitHub repository, issue, PR, branch, commit, workflow-run and job-log endpoints. Direct Security dashboard and alert-collection APIs were rejected by the connected GitHub integration. The repository Wiki endpoint and ArtCraft-WebOS.wiki repository returned 404.

This is not a complete Security tab audit. Code-scanning, Dependabot and secret-scanning alert counts are unknown. No absence-of-alerts claim is supported. The audit did not run a local checkout, npm tests, build, E2E, Aegis or browser-profile restore.

## Repository and main health

- Default branch main is protected.
- Latest observed main scheduled CodeQL run 46453915708 at 2026-11-30 15:45Z completed successfully.
- Latest observed main push CI 45096495247 and CodeQL 45096495261 at 2026-11-23 completed successfully.
- Latest main commit d08d2d11f6 is dated 2026-11-23.
- Repo permission metadata showed admin, maintain, push and pull access for the connected owner identity.
- Wiki not initialized/accessible at audit time; docs/wiki is prepared as a publication source.

## Open issues

Seven open issues were returned:
- #37 local-first productivity beta.
- #17 browser-local backup/restore.
- #13 user-owned desktop OS roadmap.
- #21 provider-neutral model router.
- #19 WASM Workbench.
- #18 capability-scoped AI copilot.
- #16 onboarding/persona flow.

Issue #12 browser same-origin proxy security was closed Nov 2 after PR #26 removed the proxy. Its issue body and SECURITY.md still have stale text about the proxy being open. Update documentation; do not reopen without new evidence.

## Open PRs and workflow evidence

| PR | Current audit observation |
|---|---|
| #10 React 19.3.1 | CI failed at npm ci: React 19.3.1 paired with react-dom 18.3.1; ERESOLVE peer mismatch. CodeQL passed. |
| #11 @eslint/js 10.0.1 | npm install passed; lint failed on no-useless-assignment at webos/src/apps/browser/urls.js:55 and webos/src/apps/editor/Editor.jsx:119. CodeQL passed. |
| #20 Page Agent | WebOS job succeeded through lint/docs/a11y/tests/build/E2E on old head; separate Aegis job failed; CodeQL passed. Draft and non-mergeable at last metadata fetch. |
| #32 Wrangler action | CI and CodeQL passed on observed head. |
| #35 npm in-range group | CI and CodeQL passed on observed head. |
| #36 backup/restore | Aegis failed and the remaining WebOS job steps were skipped; CodeQL passed. |
| #38 dependency-review-action | CI and CodeQL passed; mergeability metadata was inconsistent between reads, refresh. |
| #42 CodeQL analyze | CI passed; CodeQL failed because init remained on v3.39.1 while analyze moved to v4.39.5. |
| #43 CodeQL init | CI passed; CodeQL failed because analyze remained on v3.39.1 while init moved to v4.39.5. |

Do not reuse these historical statuses after changing a PR head. The required checks must run on the exact current head SHA.

## Aegis evidence

- packaging/aegis-scan.sh pins Aegis v0.6.4.
- Aegis issue #186 (closed) documented a PII rule false positive: the unbounded, case-insensitive ssn substring matched the ssN in React className/classNames.
- Aegis PR #189 fixed the marker with token boundaries and regression fixtures.
- Aegis v0.6.6 was published 2026-11-24.
- Upstream release asset aegis-linux-x86_64.tar.gz advertises digest 407baf725069f7075f3ed6e05538a8b17f6033286d6bce90302136669929d65d.
- PR #20 Aegis v0.6.4 reported 74 findings, including PII false positives but also link-label, missing-label, React key, forced-reflow and localhost URL findings.
- PR #36 Aegis v0.6.4 reported 12 findings. A MEDIUM expensive-computation-loop at backup.js:89 deserves actual performance review. Several LOW findings are broad catch blocks, a ZIP-code/magic-number on a CSS z-index, and other scanner heuristics.

Verify the digest and inspect v0.6.6 results before updating the baseline. Do not assume the new release makes all other findings disappear.

## Branch inventory highlights

The API listed 18 branches. Relevant compare results:
- codex/sweep-assertpoll-hardening: 11 ahead / 15 behind main; divergent and contains CI, E2E, lint, version and docs work. Inspect unique commits.
- codex/webos-production-roadmap: 1 ahead / 17 behind, adding only PRODUCTION-ROADMAP.md. Migrate any unique content, then retire.
- docs/firecraft-wasm-package-runtime-roadmap-2026-11-27: 19 ahead / 0 behind. It contains significant new docs, packaging, bridge, registry, shell, tests and icons. Preserve and review as a separate PR.
- feat/mvp-01-backup-restore: 0 ahead / 21 behind the newer PR #36 branch; no unique commits at compare time. Delete only after #36 merge and a fresh compare.
- dependabot checkout, setup-node and upload-artifact branches: 0 ahead / 36 behind main; associated PRs #1–#3 are closed. Verify before deletion.
- plan/webos-mobile-unkernel-page-agent is the parent of the documentation branch created from it. Retire only after the new branch is merged and verified.

The full initial PR/branch action table is in planning/PR-AND-BRANCH-RECONCILIATION.md.

## Product and documentation implications

The near-term work remains issue #37, with #17 backup/restore as its first data-safety milestone. AI issues #18/#21, WASM #19 and platform roadmap #13 are later tracks. The current integration/mobile plan is in planning/INTEGRATION-MOBILE-AGENT-PLAN.md.

The root CLAUDE.md and planning/HANDOFF.md contain dated or stale facts. Refresh them against current main; do not copy old paths, app counts, versions, test counts or scanner pins forward.
