# Quality Gates

This page is the working summary. The historical program record is in [planning/QUALITY-PROGRAM.md](../planning/QUALITY-PROGRAM.md); current remediation and GitHub alert triage are in [planning/SECURITY-QUALITY-RUNBOOK.md](../planning/SECURITY-QUALITY-RUNBOOK.md).

## Application gates

| Gate | Where | Rule |
|---|---|---|
| Lint | webos/eslint.config.js | Strict ruleset; zero warnings |
| Coverage | webos/vitest.config.js | Statements/branches/functions/lines are ratchets; never lower a floor to pass |
| Accessibility | webos/tests/contrast-audit.test.js and personas-theme tests | WCAG contrast gates across theme/persona tokens; behavioral accessibility needs additional test/review |
| Docs coverage | webos/tests/docs-coverage.test.js | The architecture module index must enumerate files under webos/src/ |
| Docs references | webos/tests/docs-references.test.js | Backticked repository paths in docs must resolve |
| Registry versions | webos/tests/registry-versions.test.js | Registry metadata is checked against the expected fetched app versions |
| E2E | packaging/e2e/webos-sweep.mjs | Headless browser workflow; inspect screenshots and errors after UI changes |
| Shell scripts | CI / Shellcheck | Packaging scripts are shell-checked |
| Aegis | packaging/aegis-scan.sh | Pinned scanner binary and SHA-256; new findings block the gate |
| CodeQL | .github/workflows/codeql.yml | JavaScript/TypeScript security-extended analysis |

The CI workflow and CodeQL workflow run separately. The current branch-protection/ruleset configuration must be refreshed from GitHub; do not assume an old status-check list remains exact.

## Required working loop

1. Read the relevant agent skill and project docs.
2. Agree the behavior seam and acceptance criteria.
3. Write a failing test before behavior implementation.
4. Implement one vertical slice; run focused tests and type/lint checks.
5. Run the full CI, Aegis, build and E2E gates on the exact PR head.
6. Review standards and spec independently.
7. Update the architecture module index when source files change.
8. Verify the current required checks and branch protection before merge.

## Security and dependency posture

A green CodeQL workflow is not evidence that the Security tab has zero open alerts. Dependabot, code scanning, secret scanning, dependency review, workflow permissions and branch rulesets must be inspected separately. See [SECURITY-QUALITY-RUNBOOK.md](../planning/SECURITY-QUALITY-RUNBOOK.md).

At the Nov 30, 2026 audit, main scheduled CodeQL passed, but open PRs #42/#43 failed because their split updates used different CodeQL action versions. Aegis was pinned to v0.6.4 while upstream v0.6.6 was available. Those are follow-up tasks, not resolved status claims. See [the dated audit](../research/GITHUB-STATE-AUDIT-2026-11-30.md).

## Principles

- Never disable a security gate, lower a coverage floor or hand-edit a scanner baseline to turn a check green.
- A scanner false positive requires positive and negative regression evidence and a scanner fix/version update where appropriate.
- Historical workflow success does not apply to a changed PR head.
- Every behavior fix includes a regression test at a public seam.
- A code merge is not production deployment; verify the deployed bundle and release artifact.
