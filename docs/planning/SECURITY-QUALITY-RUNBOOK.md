# GitHub Security and Quality runbook

Status: active runbook<br>
Last reviewed: 2026-12-14<br>
Owner: repository maintainer / security triage

## Purpose

Make the GitHub Security and Quality surfaces accurate and actionable without weakening security controls. This runbook defines the alert inventory, triage and merge gates required before claiming the repository is clean.

## Scope and audit limitation

The Nov 30 audit's visibility limitation was resolved on 2026-12-01 using authenticated GitHub CLI/API access. On 2026-12-14, authenticated API queries returned 0 open CodeQL, 0 Dependabot and 0 secret-scanning alerts. Refresh these surfaces before any later zero-alert claim. Do not paste secret values, token fragments or private payloads into audit docs. The dated run receipts and branch/ruleset state are recorded in [the current remediation task](../tasks/active/REPOSITORY-REMEDIATION.md) and [session log](SESSIONS.md).

## Required inventory

Inspect the Security tab and authenticated API/CLI for:
1. Code scanning alerts (CodeQL and any other configured scanner).
2. Dependabot alerts and vulnerable dependency manifests.
3. Secret scanning alerts, including validity and exposure state.
4. Security advisories and private vulnerability reporting configuration.
5. Dependency review results for every open dependency PR.
6. Workflow permissions, pinned action SHAs, CodeQL configuration and Actions policy.
7. Branch rulesets/protection for main: required checks, reviews, stale review dismissal, force-push/delete restrictions and bypass actors.
8. Recent CI, CodeQL and Aegis runs on main and every open PR head.

Useful authenticated CLI checks (run from a trusted checkout):
- gh api repos/aliasfoxkde/ArtCraft-WebOS/code-scanning/alerts --paginate
- gh api repos/aliasfoxkde/ArtCraft-WebOS/dependabot/alerts --paginate
- gh api repos/aliasfoxkde/ArtCraft-WebOS/secret-scanning/alerts --paginate
- gh api repos/aliasfoxkde/ArtCraft-WebOS/code-scanning/analyses --paginate
- gh api repos/aliasfoxkde/ArtCraft-WebOS/rulesets --paginate
- gh api repos/aliasfoxkde/ArtCraft-WebOS/branches/main/protection
- gh run list --repo aliasfoxkde/ArtCraft-WebOS --branch main --limit 30
- gh pr checks <number> --repo aliasfoxkde/ArtCraft-WebOS

If an endpoint returns 403/404, distinguish permission/feature-disabled from no alerts. Do not interpret missing results as an empty alert collection.

## Alert disposition schema

For each alert, record:
- alert number and URL (never secret value);
- scanner and rule;
- severity and state;
- affected path, line or dependency;
- current branch/commit exposure;
- whether the finding is exploitable in this browser/PWA threat model;
- reproduction or evidence;
- fix/mitigation and regression test;
- owner and due point;
- exception reason, expiry/review date and approving maintainer if accepted.

Statuses: confirmed, false-positive-with-evidence, fixed-awaiting-rescan, accepted-risk-with-expiry, blocked-on-upstream, or needs-triage. No alert is silently dismissed.

## CodeQL workflow consistency

Historical: the workflow used v3 action pins and PRs #42/#43 split their v4.39.5 updates, leaving init/analyze on mismatched versions. Resolved by PR #97, merged at `06aa30edbec3c1228c822091efa1c47166f3ff35`: both steps now use v4.39.6 at the same immutable SHA. Exact PR-head CI/E2E and CodeQL passed (`49144361664`, `49144361662`), and post-merge main CI/E2E and CodeQL passed (`49144967343`, `49144967353`). The Dependabot group remains configured.

Maintenance invariant:
- update every github/codeql-action use in the workflow to one version and immutable SHA in a single change;
- configure Dependabot to group github/codeql-action updates together;
- ensure both init and analyze pins/version comments agree;
- run CodeQL on the PR and after merge to main;
- preserve security-extended queries and required security-events permissions unless a documented review proves change is needed.

## Aegis scanner correctness

The repository now pins Aegis v0.6.6 in packaging/aegis-scan.sh and verifies the asset checksum. The upgrade was merged in PR #45. Aegis v0.6.6 includes the upstream PII output-marker token-boundary fix associated with issue #186 / PR #189.

The v0.6.6 linux-x86_64 artifact digest observed from the upstream GitHub release is:
407baf725069f7075f3ed6e05538a8b17f6033286d6bce90302136669929d65d

The v0.6.6 asset checksum was independently verified, the version and checksum were updated together, and the baseline comparison passed on the current main. The final scan reported 1,399 findings before and after with zero fingerprint movement. See the closeout audit for receipts. Scanner-version changes can alter fingerprints and line numbers; always review them semantically.

PR #36's v0.6.4 output contained a MEDIUM expensive-computation-loop finding in backup.js and multiple LOW findings. The large-payload failure was reproduced in a headed profile and fixed in PR #57 with linear-time Base64 validation; full 4 MiB integrity and rollback acceptance passed. Never use a baseline update to conceal performance or error-handling problems.

## Dependabot and npm audit

The current Dependabot config groups in-range npm patch/minor changes and the paired CodeQL action updates. PR #44 updated both CodeQL steps together and added the group; the exact main workflow passed after merge.

`dependency-review.yml` uses `pull_request` with read-only `contents`
permission after PR #99. Earlier Dependabot/package runs on
`pull_request_target` repeatedly ended in zero-job `startup_failure`, with no
root cause exposed by GitHub. PR #98 then received and passed a real
dependency-review job (`49148042566`) on the corrected trigger. Do not restore
`pull_request_target` unless the repository's Actions event policy is
explicitly configured to allow it. See [the session log](SESSIONS.md) for
exact-head and post-merge receipts.

For npm updates:
- run npm ci against the lockfile;
- run npm audit on the current main lockfile and current PR lockfile;
- classify direct vs transitive findings and verify exploitability/reachability;
- prefer compatible targeted upgrades;
- do not use npm audit fix --force as a generic repair;
- keep React/ReactDOM version pairs aligned;
- upgrade major toolchain packages as coherent groups with their plugins/config and regression matrix.

A Nov 3 PR #11 log reported 10 npm vulnerabilities (8 moderate, 2 high). This is historical only. Obtain a fresh audit before reporting current counts.

## Secret scanning

For any confirmed exposed credential:
1. Treat it as compromised and rotate/revoke at the provider.
2. Identify scope, first/last exposure and workflows/users that may have accessed it.
3. Remove future uses and move to the approved secret store.
4. Add a regression guard to prevent reintroduction.
5. Decide whether history rewrite is necessary. Coordinate and back up first; do not force-push shared history without explicit authorization.
6. Close the alert only after the credential is no longer valid and remediation evidence is recorded.

Never copy the credential into an issue, PR comment, test fixture, memory or log.

## Branch protection and required checks

Keep main protected. The active Safeguards ruleset `26216868` now requires the exact contexts `webos — lint, test, coverage gate, contrast audit, build, e2e` and `Analyze JavaScript and TypeScript`, both from GitHub Actions integration `15368`, with strict up-to-date checks. This policy was added 2026-12-14; verify enforcement on the current candidate PR before relying on it. Dependency review is conditional on package manifest changes and is not a universal required context. A PR cannot merge on a historical success or when a required job was skipped because an earlier job failed.

Do not:
- disable Aegis/CodeQL to clear a red check;
- change the Aegis baseline by hand;
- lower coverage floors;
- grant broad workflow write permissions without a clear need;
- use an admin bypass to make a PR merge;
- mark an alert fixed without verifying the current default branch.

## “Security and Quality resolved” acceptance

The maintainer may claim this status only when:
- all enabled alert families have been queried successfully;
- every critical/high alert is fixed or has an explicitly approved, time-bounded exception;
- medium/low alerts have a recorded disposition and owner;
- secret alerts are closed only after rotation/revocation and rescan;
- current main CI, CodeQL, Aegis and dependency review pass;
- branch protection and workflow permissions remain correct;
- dependency audit findings have documented outcomes;
- documentation describes the current security boundary, especially removal of the same-origin Browser proxy.

Attach counts, alert URLs and run IDs to the dated audit. If any alert family could not be queried, report “not verified,” not “clean.”
