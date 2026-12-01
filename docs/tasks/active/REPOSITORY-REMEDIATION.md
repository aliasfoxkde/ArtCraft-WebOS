# Active task — repository remediation

Status: implementation and alert remediation complete; deployment and branch follow-ups remain<br>
Created: 2026-11-30<br>
Updated: 2026-12-01<br>
Owner: repository maintainer<br>
Primary plan: [remediation hill climb](../../planning/REMEDIATION-HILLCLIMB.md)<br>
Evidence: [2026-12-01 closeout audit](../../research/GITHUB-STATE-AUDIT-2026-12-01.md)

## Objective

Resolve the audited PR, issue, Security/Quality and documentation work without weakening safeguards or deleting unique work. GitHub is authoritative for live state; this record preserves the dated evidence and remaining follow-ups.

## Completed

- Refreshed the PR, issue, branch, workflow, alert and ruleset state on 2026-12-01.
- Verified the Aegis v0.6.6 checksum, regenerated the baseline through the repository script, and compared findings semantically. The current scan has 1,399 findings, zero fingerprint movement, and passes `--check`.
- Merged #32, #35, #36, #38, #44, #45, #46, #47 and #51–#57 in separate PRs. PR #36 established backup/restore; successor PR #57 fixed the large-payload failure.
- Closed #42/#43 as superseded by paired CodeQL update #44; closed #10 as superseded by paired React/ReactDOM #51; closed #11 after the coordinated ESLint 10 toolchain proved incompatible with current plugins; closed #20 as superseded by Page Agent recovery #54 and proxy removal #26.
- Completed populated headed-Chrome restore acceptance on PR #57 code: tamper rejection before mutation, unknown-key preservation, exact SQLite/file bytes and SHA-256, directory preservation, destination-only file removal, reload persistence, injected quota error rollback, and interrupted settings-write rollback.
- Fixed the current CodeQL alerts through #53–#56. Live authenticated API reads returned 0 open CodeQL, Dependabot and secret-scanning alerts. Main `npm audit` returned 0 vulnerabilities.
- Verified the active `Safeguards` ruleset, its required CI status, CodeQL alert gate, linear history and deletion/non-fast-forward restrictions.
- Reviewed and preserved `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27`; its clean-checkout build currently fails because fetched app bundles are gitignored and not provisioned in CI. Its older lockfile reports two high and one critical npm audit vulnerabilities. Review also found two stale documentation items. Do not merge or delete it until those are addressed and revalidated.

## Current receipts

- Final application main SHA: `a24c2bd45de5eb824f710da359b0c2515f339d50`.
- PR #57 exact-head CI: run `46634984735` (CI and E2E passed); CodeQL `46634984665` passed.
- Main post-merge CI/E2E run `46635685658` and CodeQL run `46635685743` passed on the final application SHA.
- PR #55/#56 main receipts and all issue, PR, alert, rule and branch details: [dated audit](../../research/GITHUB-STATE-AUDIT-2026-12-01.md).
- Wiki repository is enabled and contains 16 content pages plus `_Footer.md` and `_Sidebar.md`; current Wiki HEAD is `8688f03c485fe83eee225c53f5ee9582ba503ae1`.

## Remaining work

- Publish the prepared Wiki Home and Sidebar after this documentation update merges.
- Refresh and reconcile remaining remote branch refs. Preserve the FireCraft/runtime branch, Page Agent architecture work, and plan branches until their unique content is merged, migrated, or explicitly deferred.
- The current production site serves service-worker cache `webos-v3.25.0` and bundle `index-Dngo8Y6x.js`; a clean build of main SHA `99feb5eb` produced `index-CWBnyEYC.js`. Production therefore predates the final remediation commits. Deployment was not performed in this remediation session; record deployment as pending.
- FireCraft/runtime branch follow-up: fix CI provisioning for ignored app bundles, update its stale lockfile against main, correct its app-count and H8.1/H8.2 checklist docs, then rerun full checks before proposing a PR.
- Open product issues #13, #16, #18, #19, #21 and #37 remain intentionally open as roadmap/product work. Issue #37 remains open until user workflow and deployed-build acceptance is complete.

## Acceptance boundary

The code and GitHub alert remediation is complete when the post-merge main checks pass. Repository-wide closeout remains active until branch dispositions and production deployment status are recorded. No branch containing unique unreconciled work may be deleted.
