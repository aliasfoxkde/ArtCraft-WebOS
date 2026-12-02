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
| E2E sweep | `packaging/e2e/webos-sweep.mjs` | the full sweep runs in CI; targeted `editor-byte-roundtrip`, `keyboard-files`, and `offline-reconnect` phases run with desktop setup, and skipped phases are reported as `SKIP` |
| Shellcheck + Aegis | CI | shell scripts linted; scanner pinned to `aliasfoxkde/aegis` (baseline-gated) |
| CodeQL | `.github/workflows/codeql.yml` | pinned JavaScript/TypeScript security-extended scan on pull requests, main pushes, and weekly |

Application and repository gates run in `.github/workflows/ci.yml` and
`.gitforce.yml`. CodeQL runs separately. The active GitHub Safeguards ruleset
requires the full WebOS CI status and configures CodeQL code-scanning and code
quality rules. The effective merge gate was verified on PRs #70, #71 and #73:
all passed full CI and CodeQL analysis/checks; dependency review passed when
applicable. Do not infer a check's behavior only from ruleset settings.

Latest verified main receipts (`4eb4e6d9781ed04cec96730db9ca62f67c30e8d2`; checked 2026-12-01 local / 2026-12-02 01:52 UTC):

- Full CI, including Aegis, lint, tests/coverage, contrast/documentation gates,
  build and full browser E2E: [run 46789832210](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46789832210)
  — passed 35/35 phases with 0 page errors; includes backup restore failure UI.
- CodeQL: [run 46789832248](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46789832248)
  — passed.
- PR #73 exact head `64a9365aa2bbaf4c2ccedcee6744a170ee008eef`: full CI/E2E
  [run 46789207069](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46789207069)
  passed 35/35 phases with 0 page errors; CodeQL [run
  46789207082](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46789207082)
  and the JavaScript analysis check passed.
- PR #70 exact-head CI/E2E [run 46780060374](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46780060374),
  CodeQL analysis [run 46780060422](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46780060422),
  and CodeQL check `143116094485` passed. Its keyboard Files targeted phase
  passed and its screenshots were visually reviewed.
- PR #71 exact-head CI/E2E [run 46781427042](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46781427042),
  CodeQL analysis [run 46781427340](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46781427340),
  CodeQL check `143120878600`, and dependency review `46781423620` passed.
- Authenticated open-alert inventory at 2026-12-02 01:52 UTC: CodeQL 0,
  Dependabot 0, secret scanning 0. A clean `npm ci` and `npm audit` after PR
  #71 report zero vulnerabilities. Refresh before each release; alert counts
  are time-sensitive.
- Production was still serving cache `webos-v3.25.0` and assets
  `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css` at 01:46 UTC. Main contains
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
