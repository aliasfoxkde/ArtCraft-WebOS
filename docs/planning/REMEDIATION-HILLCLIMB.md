# Repository remediation hill climb

Status: sequence completed for the audited PR/security work; deployment and branch follow-ups remain. See [2026-12-01 closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md).<br>
Audit date: 2026-11-30<br>
Target repository: aliasfoxkde/ArtCraft-WebOS<br>
Execution principle: make main coherent and green before broad cleanup

## Objective

Resolve the open issue/PR backlog, restore a reliable Security and Quality signal, merge safe work in a dependency-aware sequence, preserve useful unmerged work, close stale/superseded items with evidence, and leave the repository with a small, understandable branch set and a documentation graph that resists context rot.

This is a sequence of gates, not a bulk-merge script. “Merge all PRs” means every open PR receives a deliberate final outcome: merged after current validation, or closed as superseded/declined with its unique work migrated. No PR is merged merely to reduce the count.

## Starting facts at the audit snapshot

- Default branch: main, head d08d2d11f6c546cf94f786f8f409b846a0549c60.
- Latest observed main scheduled CodeQL run: Nov 30, 2026, success.
- Latest observed main push CI and CodeQL runs: Nov 23, 2026, both success.
- Open issues: 7. Open PRs: 9. Branches listed by the repository API: 18.
- The main branch is protected. Keep required checks and approvals intact.
- The repository's Wiki repository was not accessible (404) at audit time. Publish-ready Wiki content is prepared under docs/wiki; actual Wiki activation/publication remains an operator step.
- GitHub Security/Quality alert collections were inaccessible through the connected GitHub API. The alert counts and verdicts are unknown, not zero. The next agent must query them with authenticated GitHub CLI/UI access.
- The most recent default-branch commit is dated Nov 23. Scheduled CodeQL on Nov 30 succeeded; do not infer a Nov 30 application CI push run where none was observed.

See ../research/GITHUB-STATE-AUDIT-2026-11-30.md for exact evidence and PR-AND-BRANCH-RECONCILIATION.md for the full table.

## Current execution checkpoint — 2026-12-14

Main is `c4be148d7e558ceb130ec32f7d322e6c21bd560d`. PR #107 merged through
protection; exact-head CI/E2E `49355996375`, CodeQL `49355996521`, and post-merge
CI/E2E/CodeQL `49357057694` / `49357056261` passed. Draft #102 is closed as
superseded with its branch preserved; draft #96 and issues #13/#16/#18/#19/#21/#37
remain open. Authenticated Security APIs returned zero CodeQL, Dependabot and
secret-scanning alerts. Aegis v0.6.7 is pinned with a generated baseline at
1,477 triaged findings and zero semantic changes. GitHub Wiki is enabled and
its Home link to the theme plan was published and verified at Wiki commit
`a3ef3024ec734fc68036ac48fe3e891b242953de`.

Remaining blockers are explicit: 98.79% statements / 94.90% branches remain
below the user's 99% target; manual accessibility and all-persona responsive
review remain; production serves `webos-v3.25.0`; Cloudflare Pages/R2 write
scope and GitForge authentication are unverified; the eight non-main branches
need semantic disposition. Follow the newer [system improvement execution
ledger](SYSTEM-IMPROVEMENT-PLAN.md) and [PR/branch reconciliation](PR-AND-BRANCH-RECONCILIATION.md)
for the next actionable slice. The November snapshot below remains historical.

## Hill-climb rules

1. Protect the known-good main SHA. Do not start by merging or deleting.
2. Work on a single PR/issue slice at a time. Keep a rollback point and record the exact head SHA.
3. Restore scanner correctness before using scanner results as a gate.
4. Run the full required checks on the exact PR head after every rebase or code change.
5. Keep the P0 local-first product milestone (#37) ahead of optional AI/runtime initiatives.
6. Close stale or duplicate items only after their unique work is either merged, migrated or explicitly rejected.
7. Delete only branches proven to be redundant, merged or empty relative to their intended base.
8. Never weaken a scanner, baseline, branch rule, coverage floor or required status check to turn a dashboard green.
9. Distinguish GitHub workflow status from Security tab alert status. CodeQL green does not prove zero open alerts; Aegis green does not prove Dependabot or secret scanning are clear.
10. Stop on unclear ownership, destructive restore behavior, unresolved security findings or a branch-protection conflict.

## Phase 0 — Freeze, snapshot and access validation

**Goal:** capture the exact repository state and ensure the agent can inspect, test and recover.

Tasks:
- Fetch the current main SHA, open issues, open PRs, all branches, PR heads/bases, reviews, unresolved threads and workflow runs.
- Confirm repository rulesets/branch protection and required checks through authenticated GitHub CLI. Do not assume the integration's API view is complete.
- Save a dated audit snapshot and record the exact time and source.
- Create a local backup of the repo metadata/working tree and inspect git status before any cleanup.
- Use isolated worktrees for each PR when possible. Do not reuse a dirty checkout across unrelated changes.
- Inventory Security → Overview, Code scanning, Dependabot, Secret scanning and Actions. Capture counts, severities, affected refs and direct links; never copy secret values into documentation.
- Confirm the correct GitHub Wiki feature/repository state. If unavailable, keep docs/wiki as the publication source.

**Exit gate:** exact main and branch SHAs recorded, all open PR/issue records classified, alert access tested, working tree clean, no destructive cleanup started.

## Phase 1 — Restore scanner correctness (Aegis)

**Status: complete.** On 2026-12-14, checksum-verified Aegis v0.6.7 was
adopted through PR #107 and merged as `c4be148d7e558ceb130ec32f7d322e6c21bd560d`.
The generated baseline passes scan/check at 1,477 findings with zero semantic
changes. The older v0.6.4/v0.6.6 inventory below is historical context, not a
current instruction to re-verify or re-pin those versions.

Historical rationale and the original v0.6.4/v0.6.6 evidence are preserved in
the dated 2026-11-30 and 2026-12-01 audit/session records. They are not active
instructions. Current scanner policy is: pin Aegis v0.6.7 with the verified
checksum, scan early, use the repository generator for baseline metadata, and
review semantic changes. The current scan/baseline exit gate is complete; see
the [2026-12-14 theme merge session](SESSIONS.md#2026-12-14--theme-pr-107-merge-and-current-refresh).

## Phase 2 — Merge low-risk, green dependency PRs

**Status: complete.** PRs #32, #35 and #38 were merged in the earlier
remediation sequence. The remaining numbered steps below preserve the original
decision record; do not rerun them unless current evidence identifies a
regression. See the dated session records and current PR inventory.

Candidates from the audit:
- #32 Wrangler action update — CI and CodeQL both passed on its observed head.
- #35 in-range npm group — CI and CodeQL both passed on its observed head.
- #38 dependency-review-action update — CI and CodeQL passed; mergeability differed between two metadata reads, so refresh before action.

For each:
1. Fetch current PR metadata and exact head SHA.
2. Review the one-line/action or lockfile diff; verify upstream release and any workflow compatibility notes.
3. Check all required statuses on that exact head and unresolved review threads.
4. Update the branch if required; rerun CI, CodeQL, dependency review and Aegis as current policies require.
5. Merge one PR using the repository's permitted method. Do not batch merge.
6. Confirm the new main SHA and main push CI/CodeQL. Delete the merged PR branch only after confirming the merge commit contains its changes.

**Exit gate:** #32, #35 and #38 are either merged with fresh green evidence or closed with a specific reason. No stale success badge is used as evidence.

## Phase 3 — Repair CodeQL action version skew (#42/#43)

**Status: complete.** The paired CodeQL action update and Dependabot grouping
were delivered through successor PRs; #42/#43 were superseded. Current
authenticated alert and required-check state is recorded in
[PR/branch reconciliation](PR-AND-BRANCH-RECONCILIATION.md).

Observed cause:
- The Dependabot split #42 and #43 updates across the two uses of github/codeql-action.
- Each PR changes one reference to v4.39.5 while the other remains v3.39.1.
- CodeQL reports a configuration error: all github/codeql-action steps in the same workflow must use the same version.
- CI passes, but CodeQL fails on both PRs.

Tasks:
1. Treat #42 and #43 as one dependency unit. Do not merge either independently.
2. Update both init and analyze references in .github/workflows/codeql.yml to the same full immutable action SHA and matching version comment.
3. Add a Dependabot group for github/codeql-action so the two steps are updated in a single PR. Verify the group pattern matches both action names.
4. Confirm all other CodeQL action references in workflow files use the same version.
5. Run CodeQL on a branch with the exact paired update and confirm analysis succeeds. Run on main after merge.
6. Close the two one-sided PRs as superseded by the grouped update; retain links in the PR body and task record.

**Exit gate:** one version across every CodeQL action step, one grouped dependency update, current PR CodeQL success and main CodeQL success.

## Phase 4 — Complete backup/restore PR #36 and issue #17

**Status: complete.** PR #36 and its backup/restore follow-ups were merged;
issue #17 acceptance was completed using a populated disposable browser
profile, including byte preservation, unknown-key preservation, tampering,
quota failure, interrupted writes and rollback. The exact acceptance evidence
is recorded in the remediation task and dated session receipts. These original
candidate-specific steps are historical; do not rebase or merge #36 again.

At the original audit snapshot, #36 was the candidate for issue #17 and had
not yet passed all acceptance checks. That status was superseded by the
completed #36/#57 work and populated disposable-profile recovery evidence
recorded above. The following details preserve the initial risk analysis;
they are not current blockers or instructions to reopen #36.

Known scope from the PR:
- Schema-v1 data-only JSON export with Base64 binary values and SHA-256 integrity.
- Files disk snapshot and explicit allowlists for reviewed WebOS state and SQLite.
- Selective restore that does not delete unknown/plugin/auth records.
- Files toolbar backup/restore, status messages and tests.

Known incomplete acceptance from issue #17:
- No fresh disposable-profile wipe-and-restore receipt.
- Quota failure and interrupted restore/rollback remain unverified.
- Transport is large, uncompressed JSON with Base64; merge/partial conflict semantics are follow-up.
- Exact release-bundle test and real browser profile validation remain required.

TDD seams and cases:
1. Export seam: populated profile → backup file; verify manifest, schema, checksums, file bytes, directories and allowlisted records.
2. Import validation seam: tampered digest, malformed JSON/Base64, unknown schema, duplicate key/path, path traversal, oversized archive and invalid types all fail before live data mutation.
3. Restore seam: restore into a disposable browser profile after clearing WebOS-managed data; reload; compare Files bytes and metadata, selected first-party state and SQLite data.
4. Preservation seam: unapproved/plugin/auth/unknown target records remain untouched.
5. Failure seam: quota exhaustion, simulated write failure, interruption and rollback do not report success or leave a partially replaced disk.
6. UI seam: progress, scope disclosure, replacement warning, cancellation/error and success state are visible and keyboard accessible.
7. Compatibility seam: older backup schema has an explicit migration or an honest unsupported-version message.

Inspect the Aegis MEDIUM loop warning at backup.js:89. Benchmark realistic large profiles and avoid expensive repeated work. Do not “fix” it by suppressing the scanner finding without performance evidence.

Plan:
- Rebase/update #36 on current main after Phases 1–3.
- Run its full CI including scanner, docs, contrast, coverage, build and E2E.
- Review its broad docs churn for stale numbers and ensure the enforced module index is current.
- Add missing failure-path tests and disposable-profile browser evidence.
- Merge #36 only after its current full checks pass.
- Close #17 only after the acceptance checklist is completed and the issue body links the exact recovery receipt.
- Update #37's P0 status based on actual user workflow evidence, not merely merge status.

**Exit gate:** backup and restore round trip verified on the exact release bundle in a disposable browser profile; failure cases covered; no data loss; issue #17 acceptance complete.

## Phase 5 — Reconcile Page Agent PR #20

**Status: complete.** The unique Page Agent integration was recovered through
successor PR #54, and issue #20 was closed as superseded. The same-origin
browser proxy remains removed by #26. The details below explain the original
scope and security constraints; they are not an instruction to revive #20.

At the original audit snapshot, PR #20 was a draft, non-mergeable and based on
an older main. It was later closed as superseded after unique Page Agent work
was recovered through #54; the browser proxy removal shipped separately in
#26 and issue #12 is closed. The following details preserve the original
security constraints, not a direction to reopen or merge #20.

Tasks:
1. Compare PR #20 against current main and identify files/commits that are still unique. Recover the Page Agent panel/bridge and AI-first architecture documents only where still current.
2. Drop obsolete proxy-removal and browser-URL/tab changes already present on main. Do not reintroduce same-origin HTML rewriting.
3. Preserve Page Agent as an optional browser automation adapter. Its extension is supported in a normal browser window, not an installed PWA window; it cannot inspect WebOS Browser's cross-origin iframe DOM.
4. Keep extension token authorization separate from model-provider credentials. Show the provider and page-data destination before each run. Do not use the project testing endpoint for production.
5. Page content is untrusted. Model instructions do not grant host access. Do not expose writes, sends, payments, publishing or destructive actions without a WebOS capability broker and point-of-action confirmation.
6. Rebase the unique work on current main. Add tests for no token, extension unavailable, wrong API version, disconnect, standalone PWA, fresh disclosure, scope, cancellation/unmount and credentials absent from backups/logs.
7. Run all current required checks including updated Aegis, CodeQL and full E2E. Review security and accessibility findings.
8. Decide whether the optional feature belongs in the near-term release. If not, close the PR with a linked follow-up and retain a clean branch only if actively owned.

**Exit gate:** unique PR scope only, accurate support claims, no secrets or authorization bypass, fresh full checks and explicit product decision.

## Phase 6 — Resolve major package upgrade PRs (#10 and #11)

**Status: complete.** PR #10 was superseded by the paired React/ReactDOM
upgrade in #51. PR #11 was closed after review showed the ESLint 10 toolchain
was incompatible with the current plugins; it remains an explicit deferral,
not an unrecorded open upgrade. The historical compatibility analysis below
is retained for context.

### React 19 (#10)
The observed head upgraded react to 19.3.1 but left react-dom at 18.3.1. CI failed during npm install with ERESOLVE because react-dom 18.3.1 requires React 18.3.1. The old react-dom PR #4 is closed and is not a usable current dependency pair.

Actions:
- Create one paired update for react and react-dom to compatible versions.
- Review React 19 support in the installed Vite React plugin, Testing Library, xterm, app wrappers and third-party integrations.
- Update the lockfile in the same change.
- Run install, lint, full tests/coverage, build, E2E and visual regression checks.
- Review Strict Mode/lifecycle, refs, hydration assumptions (if any), error boundaries and iframe embedding.
- Merge only if the complete matrix is green. Otherwise close #10 with a precise blocker and create a versioned follow-up instead of leaving an impossible half-upgrade open.

### ESLint 10 (#11)
The observed @eslint/js 10 branch failed lint on two existing assignments:
- webos/src/apps/browser/urls.js line 55
- webos/src/apps/editor/Editor.jsx line 119
The branch did not coherently upgrade the eslint package itself.

Actions:
- Decide and document the supported ESLint major before updating dependencies.
- If upgrading, update eslint and @eslint/js together; review plugin compatibility and config semantics.
- Fix the two no-useless-assignment findings by changing behavior-preserving code, not disabling the rule.
- Run the complete lint, tests, build and E2E gates.
- Merge only with the full toolchain green. Otherwise defer the major as one coherent migration, close the one-sided PR and record the reason.

A historical PR #11 install log reported 10 npm audit vulnerabilities (8 moderate, 2 high) on Nov 3. This is stale evidence; obtain a fresh audit of the current lockfile before prioritizing fixes.

## Phase 7 — Recover untracked branches and recent platform work

**Status: refreshed inventory required.** The branch names and ahead/behind
counts below are the original audit snapshot and are historical, not current
cleanup directions. Current refs and their latest compare counts are in
[PR/branch reconciliation](PR-AND-BRANCH-RECONCILIATION.md). Eight non-main
refs remain preserved; review their tree content and disposition individually.
Do not delete any unreconciled branch.

- codex/sweep-assertpoll-hardening is 11 commits ahead and 15 behind main. It includes dependency-review workflow, E2E sweep, lint, version, service worker and coverage config work. Inspect each unique commit. Cherry-pick only changes still useful and not superseded; do not merge the branch wholesale.
- codex/webos-production-roadmap is one commit ahead and only adds a PRODUCTION-ROADMAP.md. Compare it to issue #37 and PLATFORM-ARCHITECTURE-ROADMAP.md. Migrate any unique scenarios into the current canonical roadmap, then close/archive the old branch.
- docs/firecraft-wasm-package-runtime-roadmap-2026-11-27 is 19 commits ahead and contains recent, unique docs, packaging, registry, bridge, E2E and test changes. Preserve it. Review and run full checks; create a separate PR for this work. Do not delete it as an orphan.
- feat/mvp-01-backup-restore is an ancestor of the newer PR #36 branch and has no unique commits relative to it. Delete only after #36 is merged and a fresh compare confirms this.
- Dependabot checkout-7.0.1, setup-node-7.1.0 and upload-artifact-7.0.2 branches were behind-only at the audit snapshot and associated PRs #1–#3 are closed. Recheck open PR links and compare; delete if no unique work remains.
- The previous planning branch plan/webos-mobile-unkernel-page-agent is the parent of this current documentation branch. Delete only after this new branch is merged and its contents are confirmed on main.
- Keep all open PR branches until their final outcome is recorded. Delete a merged Dependabot branch only after the corresponding merge is present on main.

## Phase 8 — GitHub Security and Quality resolution

**Status: current alert remediation complete; keep monitoring.** Authenticated
GitHub alert APIs returned zero open CodeQL, Dependabot and secret-scanning
alerts on 2026-12-14. Current Aegis, ruleset and dependency-audit evidence is
recorded in the live reconciliation record. Re-query before any future
security closeout; the original checklist below is a standing policy, not a
claim that scans should be skipped.

Follow planning/SECURITY-QUALITY-RUNBOOK.md. Required outcomes:
- Every open CodeQL alert, Dependabot alert and secret-scanning alert is inventoried, assigned a severity and owner, and either fixed or triaged with a reason and deadline.
- CodeQL workflow uses one consistent pinned version; its current default-branch scheduled run remains green.
- Aegis uses a current pinned and checksum-verified release, with no unexplained new findings.
- Dependency review is active and blocks newly introduced vulnerable dependencies according to policy.
- Secret scanning is enabled; exposed real secrets are rotated/revoked before history cleanup. Do not paste secret values into reports.
- Branch protection remains intact with required CI, CodeQL, Aegis and review checks.
- Dependabot updates are grouped where version-coupled and do not create permanent one-sided PR pairs.
- Re-run npm audit on the current lockfile and resolve supported high/critical findings without indiscriminate force updates.

Do not claim “Security and Quality resolved” while alert APIs have not been queried. If GitHub's UI/API is unavailable, report the exact permission blocker and leave the task open.

## Phase 9 — Issues and milestone closure

**Status: reconciled.** Issues #12 and #17 are closed after their acceptance
work; #13, #16, #18, #19, #21 and #37 remain open with explicit dispositions
and next actions in [PR/branch reconciliation](PR-AND-BRANCH-RECONCILIATION.md).
The criteria below describe closure rules, not current issue status.

- #12 is already closed after the proxy was removed. Update stale references in SECURITY.md/docs; do not reopen it without new evidence.
- #17 closes only after backup/restore acceptance and disposable-profile receipt.
- #37 closes only after the local-first productivity MVP scenarios, backup/recovery, supported app workflows, clean-profile test and deployed build are all verified.
- #13 remains the long-range platform roadmap; close only when superseded by a clearly accepted successor.
- #18/#21 remain future AI platform issues until the provider router and capability broker are genuinely implemented.
- #19 remains a separate WASM Workbench scope; do not conflate WebAssembly web apps, WASI and native binaries.
- #16 remains onboarding/persona work until its acceptance criteria are implemented and tested.

## Phase 10 — Branch, issue and documentation closure

**Status: partial; remaining closeout is tracked in the active task.** All
original 9 audit-snapshot PRs have dispositions, but draft #96 remains open,
docs PR #108 is being reviewed, eight non-main branches remain preserved, and
deployment plus product acceptance are incomplete. The current inventory and
next actions supersede the original snapshot wording below.

- Confirm all 9 audit-snapshot open PRs have an outcome: merged or closed as superseded/rejected with rationale and replacement links.
- Refresh issues and branches; the starting inventory is not the completion inventory.
- Delete only branches proven safe under the branch policy. Record deleted branch names and their merged/superseded destination.
- Update root indexes, docs planning/task boards, security runbook and session/history.
- Prepare or publish the GitHub Wiki from docs/wiki when the feature is available; retain docs/ as canonical.
- Verify docs-reference, docs-coverage and Wiki navigation links.
- Run final main CI, CodeQL, Aegis, dependency review and deployed-site verification.

## Completion definition

The repository is “clean” only when:
1. no intended PR is abandoned without an explicit disposition;
2. main passes every required check at its current SHA;
3. Security/Quality alert surfaces have been inspected and every alert has a disposition;
4. high/critical vulnerabilities and real exposed secrets are remediated;
5. branch protections and required checks are intact;
6. issue #17 and #37 reflect verified user outcomes;
7. all redundant branches are deleted only after provenance checks;
8. documentation indexes route correctly without duplicating live state;
9. the handoff is reproducible by a new agent with no conversational context.
