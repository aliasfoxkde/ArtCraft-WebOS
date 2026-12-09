# Quality Gates

The full program record lives in
[planning/QUALITY-PROGRAM.md](../planning/QUALITY-PROGRAM.md); this page is
the executable summary. Historical audit details remain in the linked
program record; current product acceptance is in
[the MVP execution plan](../planning/MVP-EXECUTION-PLAN.md).

## The gates

| Gate | Where | Rule |
|---|---|---|
| Lint | `webos/eslint.config.js` | strictest ruleset, `--max-warnings 0` |
| Coverage | `webos/vitest.config.js` ratchet floors | statements/branches/functions/lines floors **only go up** — never lower one to pass; fix the change |
| Theme contrast checks | `webos/tests/contrast-audit.test.js`, `webos/tests/personas-theme.test.js` | selected theme-token pairs meet their stated AA/AAA thresholds, including wallpaper-extreme flattening; this is not a full WCAG conformance audit |
| Docs coverage | `webos/tests/docs-coverage.test.js` | ARCHITECTURE.md Module index must name every file under `src/` |
| Docs references | `webos/tests/docs-references.test.js` | every backticked repo path in root docs must exist |
| Registry versions | `webos/tests/registry-versions.test.js` | 13/13 external Craft-app rows match the deployed bundle |
| E2E sweep | `packaging/e2e/webos-sweep.mjs` | the full sweep runs in CI; targeted `editor-byte-roundtrip`, `files-photos-roundtrip`, `browser-download-to-files`, `keyboard-files`, and `offline-reconnect` phases run with desktop setup, and skipped phases are reported as `SKIP` |
| Shellcheck + Aegis | CI | shell scripts linted; scanner pinned to `aliasfoxkde/aegis` (baseline-gated) |
| CodeQL | `.github/workflows/codeql.yml` | pinned JavaScript/TypeScript security-extended scan on pull requests, main pushes, and weekly |

Application and repository gates run in `.github/workflows/ci.yml` and
`.gitforce.yml`. CodeQL runs separately. The active GitHub Safeguards ruleset
requires the full WebOS CI status; CodeQL runs on PRs but is not currently a
required ruleset status. The ruleset does not currently enable separate
code-scanning, code-quality, dedicated coverage-restriction, or automatic
Copilot-review rules. The coverage ratchet remains part of required WebOS CI.
The effective merge gate was verified on PR #78 and its post-merge main checks:
full CI/Aegis/E2E and CodeQL passed on the exact PR head and main; dependency
review also passed because the candidate changed package version metadata. Do not
infer a check's behavior only from ruleset settings.

Latest verified main receipts (`a33ad8d4621310f3a9ffdb8eaebc1891683fa740`; checked 2026-12-02 03:38 UTC):

- Full CI, including Aegis, lint, tests/coverage, contrast/documentation gates,
  build and full browser E2E: [run 46802474735](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46802474735)
  — passed 35/35 phases with 0 page errors.
- CodeQL: [run 46802474760](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46802474760)
  — passed.
- PR #78 exact head `cc3c0a3fae0d0e19c3614903c41bcee810a69a24`: full CI/E2E
  [run 46801932560](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46801932560),
  CodeQL [run 46801932580](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46801932580),
  and dependency review [run 46801930389](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46801930389)
  passed. Separate Standards and Spec reviews found no final findings.
- Tag `v3.26.0` workflow [run 46803126714](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46803126714)
  passed CI/Aegis/E2E, CodeQL, PWA/registry asset validation, checksums and SBOM,
  then failed before deploy because Cloudflare rejected the configured
  `CLOUDFLARE_API_TOKEN` (9109). Production remains v3.25.0; no GitHub release
  was created. Rerun only after an administrator updates the token secret.
  Follow-up on 2026-12-08: the repository secret was updated from an active
  environment token that can read the `artcraft-webos` project. Deployment
  permission remains unproven until a tag workflow successfully deploys.

- PR #70 exact-head CI/E2E [run 46780060374](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46780060374),
  CodeQL analysis [run 46780060422](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46780060422),
  and CodeQL check `143116094485` passed. Its keyboard Files targeted phase
  passed and its screenshots were visually reviewed.
- PR #71 exact-head CI/E2E [run 46781427042](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46781427042),
  CodeQL analysis [run 46781427340](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46781427340),
  CodeQL check `143120878600`, and dependency review `46781423620` passed.
- Authenticated open-alert inventory at 2026-12-02 03:38 UTC: CodeQL 0,
  Dependabot 0, secret scanning 0. A clean `npm ci` and `npm audit` after PR
  #71 report zero vulnerabilities. Refresh before each release; alert counts
  are time-sensitive.
- Production still serves cache `webos-v3.25.0` and assets
  `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css` at 03:38 UTC. Main contains
  later runtime changes, so these CI receipts do not establish that those
  changes are deployed. See [the active system improvement ledger](../planning/SYSTEM-IMPROVEMENT-PLAN.md).

Receipts validate only the exact SHA and tested environment recorded in each
run. Recheck GitHub for the exact candidate commit before merge or release.

## Principles

- **Ratchets only go up.** Lowering a floor or deleting a test to go green
  is a stop-the-line violation.
- **A measured metric must be reproducible.** Anything timing- or
  order-dependent is a broken gate.
- **Every fix ships with a regression test** naming the failure it prevents.
