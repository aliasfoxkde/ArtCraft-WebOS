# Active task — repository remediation

Status: ready  
Created: 2026-11-30  
Owner: repository maintainer / assigned AI agent  
Primary plan: docs/planning/REMEDIATION-HILLCLIMB.md  
Handoff: docs/planning/AGENT-HANDOFF.md

## Objective

Resolve the audited 9 open PRs and 7 open issues with a deliberate outcome, restore current green CI/Security signals, clean branches safely, and establish a context-efficient docs/Wiki structure.

## Dependencies

- Authenticated GitHub CLI or UI access to Security, branch rulesets and alert collections.
- Clean local checkout and independent worktrees.
- Main branch protection and required workflow status checks.
- Verified Aegis release asset checksum.
- Access to a disposable browser profile for restore acceptance.

## Work packages

### A. Snapshot and access
- [ ] Refresh main SHA, issues, PRs, branches, reviews, unresolved threads and checks.
- [ ] Query code scanning, Dependabot and secret scanning with authenticated access.
- [ ] Capture branch protection/rulesets and required checks.
- [ ] Record any permission/API blockers.

### B. Aegis and CodeQL
- [ ] Verify Aegis v0.6.6 asset and SHA-256.
- [ ] Update scanner pin and run baseline semantic comparison.
- [ ] Fix genuine findings and add positive/negative fixtures.
- [ ] Pair CodeQL init/analyze action versions.
- [ ] Add Dependabot grouping for github/codeql-action.
- [ ] Run Aegis/CodeQL on PR heads and main.

### C. Safe dependency PRs
- [ ] Refresh and resolve #32.
- [ ] Refresh and resolve #35.
- [ ] Refresh and resolve #38.
- [ ] Verify dependency review, CI and CodeQL before each merge.

### D. Product PRs
- [ ] Rebase and complete #36 backup/restore tests.
- [ ] Verify restore from a disposable profile after clearing browser storage.
- [ ] Verify malformed/tampered/oversized/duplicate/unsupported backups fail before mutation.
- [ ] Verify quota/interruption/rollback behavior and unknown key preservation.
- [ ] Inspect the backup.js expensive-computation-loop finding.
- [ ] Rebase only unique Page Agent scope from #20; omit proxy work already on main.
- [ ] Add tests for Page Agent token, fresh consent, destination disclosure, PWA behavior and cancellation.

### E. Major dependency PRs
- [ ] Resolve React + ReactDOM as a compatible pair.
- [ ] Verify Vite plugin and test-library compatibility.
- [ ] Resolve ESLint + @eslint/js as one toolchain update or close/defer coherently.
- [ ] Run all quality/E2E checks.

### F. Branch recovery and cleanup
- [ ] Inspect codex/sweep-assertpoll-hardening and salvage unique valid work.
- [ ] Migrate codex/webos-production-roadmap content if useful.
- [ ] Preserve and review docs/firecraft-wasm-package-runtime-roadmap-2026-11-27.
- [ ] Delete feat/mvp-01-backup-restore only after PR #36 merge and ancestry recheck.
- [ ] Delete behind-only closed Dependabot branches only after PR link/unique commit check.
- [ ] Delete obsolete branches only after their work is represented on main or explicitly rejected.

### G. GitHub Security and Quality
- [ ] Inventory each alert family.
- [ ] Fix/triage every alert with owner and evidence.
- [ ] Rotate/revoke any real exposed credentials.
- [ ] Preserve main protection and required status checks.
- [ ] Re-run npm audit on current lockfile; resolve supported high/critical advisories.
- [ ] Verify dependency review and action pin policy.

### H. Documentation and Wiki
- [ ] Maintain root indexes and folder README pages.
- [ ] Update stale security/browser proxy wording.
- [ ] Publish docs/wiki content if the GitHub Wiki feature is enabled.
- [ ] Verify local Markdown navigation and existing docs-reference/docs-coverage gates.
- [ ] Update task, progress, history/session and stable memories.

## Acceptance criteria

- Every open PR from the refreshed inventory has a merged or documented closed/superseded outcome.
- Every open issue has a current owner, milestone or deliberate long-term status.
- Security alert families were successfully queried; all high/critical alerts are fixed or explicitly approved with expiry.
- Current main passes CI, Aegis, CodeQL and dependency review.
- Backup/restore passes exact release-bundle disposable-profile recovery.
- Main protection was not weakened.
- No branch with unique unreconciled commits was deleted.
- Docs root indexes and folder indexes resolve; Wiki status is accurately recorded.
- Completion report includes main SHA, merge receipts, issue outcomes, alert counts, run IDs, branch actions and remaining risks.
