# Quality Gates

The full program record lives in
[planning/QUALITY-PROGRAM.md](../planning/QUALITY-PROGRAM.md); this page is
the executable summary. Historical audit details remain in the linked
program record; current product acceptance is in
[the MVP execution plan](../planning/MVP-EXECUTION-PLAN.md).
The numerical workflow, security, accessibility and release thresholds are in
the [success metrics scorecard](../planning/SUCCESS-METRICS.md).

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
`.gitforce.yml`. CodeQL runs separately. GitHub Safeguards ruleset `26216868`
requires the exact CI and CodeQL contexts below, with strict up-to-date checks.
It does not require review count or review-thread resolution. Verify the policy
on the exact candidate PR before treating it as validated. Dependency review
runs for PRs that change WebOS manifests. Current exact-main receipts and
candidate enforcement status are tracked in the
[current system improvement checkpoint](../planning/SYSTEM-IMPROVEMENT-PLAN.md#current-checkpoint--2026-12-14-after-pr-112).

Latest verified main receipts (`c98e33b2a2c4286c86f7c2d306d1ce101daa15d6`; checked 2026-12-28):

- PR #125 exact-head CI/E2E run `52239903889`, CodeQL run `52239903939`, and
  dependency review `52239903909` passed. Post-merge main CI/E2E `52240697391`
  and CodeQL `52240697413` passed on the exact merge SHA.
- Tag v0.1.4 release run `52241381597` passed tag CI/E2E, CodeQL, Blender and
  WebOS production deployment, deployed-byte verification, Editor and
  backup/restore production smokes, SBOM and checksum attachment.

Earlier receipts below are retained as history; they do not describe current
main or production state.

- PR #112 offline-note readiness test exact-head CI/E2E:
  [run 49387633096](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49387633096)
  and CodeQL
  [run 49387633123](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49387633123)
  — passed.
- Post-merge main CodeQL:
  [run 49388618115](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49388618115)
  — passed.
- Post-merge main CI/E2E:
  [run 49388618187](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49388618187)
  — passed on exact main SHA `815083e611a1d9ecce7aa76eba398424498b627b`.

- PR #111 exact-head CI/E2E:
  [run 49383205698](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49383205698)
  and CodeQL
  [run 49383205720](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49383205720)
  — passed; separate CodeQL check `151987779146` passed.
- Post-merge main CodeQL:
  [run 49384611706](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49384611706)
  — passed.
- Post-merge main CI/E2E:
  [run 49384611554](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49384611554)
  — the initial attempt failed one offline Notepad focus assertion after 36/37
  phases; the hosted rerun passed all 37/37 phases on the same SHA. The rerun
  confirms the current main gate is green; the E2E assertion is being hardened
  in a follow-up test-only change.

- PR #110 Notepad theme/focus fix exact-head CI/E2E:
  [run 49370546278](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49370546278)
  — passed; Aegis candidate was reviewed, removing two resolved focus findings
  and adding none.
- PR #110 exact-head CodeQL:
  [run 49370546065](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49370546065)
  — passed.
- Post-merge main CI/E2E:
  [run 49371770560](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49371770560)
  — passed on exact main SHA `dfc0dd12ed7a1ce70ee2ee580ffe5439bd6cf8ed`.
- Post-merge main CodeQL:
  [run 49371770437](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49371770437)
  — passed.

- PR #107 exact-head CI/E2E:
  [run 49355996375](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49355996375)
  — passed; includes lint, coverage, Aegis, build and hosted browser sweep.
- PR #107 exact-head CodeQL:
  [run 49355996521](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49355996521)
  — passed.
- Post-merge main CI/E2E:
  [run 49357057694](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49357057694)
  — passed.
- Post-merge main CodeQL:
  [run 49357056261](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49357056261)
  — passed.
- PR #105 exact head `237adba1c94421b87dd702b3408c21717354b679` passed
  CI/E2E [run 49264669754](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49264669754)
  and CodeQL [run 49264669581](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49264669581).
- Clean local main `npm ci` and `npm run ci` passed. Coverage was 106 test
  files / 1,727 tests: 98.79% statements, 94.90% branches, 99.03% functions,
  and 99.86% lines. The configured floors pass; the user's
  99% statements and branches targets remain open. Current metric and doc
  coverage criteria are tracked in the
  [system improvement plan](../planning/SYSTEM-IMPROVEMENT-PLAN.md#2026-12-14-continuation--theme-merge-and-current-state-refresh).
- Authenticated GitHub alert APIs returned 0 open CodeQL, Dependabot, and
  secret-scanning alerts at this refresh. The published release and production
  still serve v3.25.0; current-main deployment is unverified.

### Earlier PR and main receipts

- Post-merge full CI/Aegis/coverage/build/E2E:
  [run 49253851983](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49253851983)
  — passed.
- Post-merge CodeQL:
  [run 49253852026](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49253852026)
  — passed.
- PR #103 final head `d2afd5fae9f6231c78cc9842eea154423bdd1c29` passed CI/E2E
  [run 49252780243](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49252780243),
  CodeQL
  [run 49252780286](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49252780286),
  both Safeguards-required contexts (checks `151526780496` and `151526780670`),
  and separate CodeQL quality check `151527314391`. The FireCraft v0.3.22
  screenshots were reviewed. CodeRabbit was skipped. Dependency review did not
  run because the PR made no manifest or lockfile changes.
- Prior main `35c6625f09f98220351b4bceecc98b53b83f4940` CI/E2E
  [run 49152549508](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49152549508)
  and CodeQL
  [run 49152549462](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49152549462)
  passed.

- Full CI, including Aegis, lint, tests/coverage, contrast/documentation gates,
  build and full browser E2E: [run 49152549508](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49152549508)
  — passed.
- CodeQL: [run 49152549462](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49152549462)
  — passed.
- PR #78 exact head `cc3c0a3fae0d0e19c3614903c41bcee810a69a24`: full CI/E2E
  [run 46801932560](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46801932560),
  CodeQL [run 46801932580](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46801932580),
  and dependency review [run 46801930389](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46801930389)
  passed. Separate Standards and Spec reviews found no final findings.
- Tag `v3.26.0` workflow [run 46803126714](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46803126714)
  passed CI/Aegis/E2E, CodeQL, PWA/registry asset validation, checksums and SBOM,
  then failed before deploy because Cloudflare rejected the configured
  `CLOUDFLARE_API_TOKEN` (9109). The latest published release remains v3.25.0;
  deployment of current main is unverified. A later credential update was
  reported; the 2026-12-14 local token verification returned HTTP 401 / error
  1000. The GitHub secret name exists, but its validity and deploy permission
  remain unverified. Deployment requires valid credentials, a successful
  release workflow, and served-byte verification.

- PR #70 exact-head CI/E2E [run 46780060374](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46780060374),
  CodeQL analysis [run 46780060422](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46780060422),
  and CodeQL check `143116094485` passed. Its keyboard Files targeted phase
  passed and its screenshots were visually reviewed.
- PR #71 exact-head CI/E2E [run 46781427042](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46781427042),
  CodeQL analysis [run 46781427340](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46781427340),
  CodeQL check `143120878600`, and dependency review `46781423620` passed.
- Authenticated open-alert inventory at 2026-12-14: CodeQL 0, Dependabot 0,
  secret scanning 0. Clean `npm ci` and `npm audit --audit-level=low` on this
  branch's base SHA reported zero vulnerabilities. Refresh before release;
  these counts are time-sensitive.
- Current-main CI and CodeQL do not prove deployment. The latest release is
  v3.25.0; recheck production bundle hashes and service-worker/cache behavior
  before claiming current-main promotion. See the
  [active system improvement ledger](../planning/SYSTEM-IMPROVEMENT-PLAN.md).

Receipts validate only the exact SHA and tested environment recorded in each
run. Recheck GitHub for the exact candidate commit before merge or release.

## Principles

- **Ratchets only go up.** Lowering a floor or deleting a test to go green
  is a stop-the-line violation.
- **A measured metric must be reproducible.** Anything timing- or
  order-dependent is a broken gate.
- **Every fix ships with a regression test** naming the failure it prevents.
