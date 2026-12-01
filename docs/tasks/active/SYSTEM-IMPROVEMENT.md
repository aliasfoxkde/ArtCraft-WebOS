# System improvement task

Status: active<br>
Owner: repository maintainers<br>
Started: 2026-12-01<br>
Source: user's request to complete the 2026-12-01 system improvement recommendations; product acceptance source is [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37).<br>
Plan: [SYSTEM-IMPROVEMENT-PLAN.md](../../planning/SYSTEM-IMPROVEMENT-PLAN.md)

## Objective

Bring the current product acceptance, quality evidence, architecture boundaries, frontend assurance, documentation/Wiki and deployment in line with the verified state of `main`, completing the browser-first productivity MVP only when its user workflows pass on the exact release build.

## Scope

- Reconcile the #37 scenario matrix against the implementation and record the unverified paths.
- Fix the highest-value missing user-facing MVP slice, with focused regression coverage.
- Refresh quality/alert/production receipts and verify ruleset behavior on the candidate PR.
- Clarify embedded-app protocol and Page Agent lifecycle ownership through separate reviewable slices.
- Reduce E2E sweep and CSS ownership friction incrementally while retaining full-run behavior and screenshots.
- Keep docs indexes, session history and Wiki navigation aligned; publish only after review and link checks.
- Run full candidate CI/Aegis/CodeQL/dependency review/E2E and verify the deployed asset hashes.

## Latest verified state (2026-12-01)

Phase D merged as PR #63 at `5bf0eb2356997257335913a856de6cf15032025f`; exact-head CI/E2E `46731295376`, CodeQL `46731295296`, post-merge CI/E2E `46732222512` and post-merge CodeQL `46732222526` all passed. Independent Standards and Spec reviews passed after the Files deletion test used the public list reply and RPC docs were consolidated. Aegis v0.6.6 produced 1,397 findings before and after the bridge changes; 13 line-sensitive fingerprints moved, with no semantic changes, and the generated baseline refresh passed.

Phase E merged as PR #64 at `a4ebd21dd41cd495058bab3c7e434a0bdb897acb`. Its final head `de0f9d8d89a1e70119080ac098564db65087050b` passed exact-head CI/E2E `46745367498` and CodeQL `46745367473`; post-merge CI/E2E `46746149866` and CodeQL `46746150084` passed on main. Lifecycle, panel and docs tests pass; full local CI passed with 101 files and 1,574 tests. Independent reviews found no remaining blockers. Dependency Review did not trigger because neither package manifest nor lockfile changed.

Phase F's CDP-client extraction is on branch `codex/e2e-cdp-client-20261201`. It retains the existing sweep entry point and phase reporting while unit tests cover command correlation, protocol errors/timeouts, event delivery/timeouts, cleanup and runtime error attribution. Focused tests pass (6/6); local `npm run ci` passed with 102 files and 1,580 tests; 98.82% statements / 94.86% branches / 98.96% functions / 99.90% lines; ESLint and Vite build passed. The current candidate awaits final independent review and exact-head GitHub CI/E2E, CodeQL and screenshot inspection.

## Non-goals

Issue #37 does not authorize claiming native OS parity, a complete browser engine, complete Craft-app feature parity, universal browser storage durability, cloud identity/sync, AI provider availability, arbitrary WASM execution or a particular workflow-completion percentage. Do not fold issues #13, #16, #18, #19 or #21 into the MVP unless they are necessary for a tested #37 scenario.

## Dependencies and gates

1. Baseline and task ledger in the plan.
2. Use the public behavior seams selected under the user's explicit remediation handoff to apply TDD, focused tests, and exact-head E2E. Record the seam and limits before each slice.
3. Exact candidate PR checks and independent Standards/Spec review before merge.
4. Deployment only after merge and release acceptance; record rollback build first.

## Proposed behavior seams

| Seam | Catches | Does not prove |
|---|---|---|
| User-facing browser flow for first run, Files, Notes/Editor and PWA/offline behavior | User-visible status, persistence, navigation, keyboard/focus and reload outcomes | Every browser/OS implementation or every external Craft app's upstream behavior |
| Public bridge handlers plus iframe origin/source/request events | Message authorization, correlation, malformed data handling and iframe teardown | Security of remote app servers outside the host boundary |
| Page Agent coordinator methods plus panel user flows | Start/stop races, consent renewal, token lifetime, disconnect and stale callback behavior | Correctness of a user's third-party provider or browser extension |

## Acceptance

- Every #37 P0 workflow has a status and evidence row; no unsupported capability is presented as verified.
- The exact candidate build passes clean-profile import/export/recovery and core supported workflows with byte-level checks where data is persisted.
- Keyboard and screen-reader paths have automated and manual evidence for the selected workflows; contrast tests are described as scoped contrast checks, not full WCAG conformance.
- Quality receipts identify exact SHAs and current alert counts; ruleset-required contexts are verified on a candidate PR.
- Architecture and E2E changes preserve existing contracts and complete-run checks.
- Responsive screenshots are reviewed at agreed desktop and mobile sizes for UI changes.
- Wiki publication, deployment hashes, rollback and issue status are recorded after verified promotion.

## Current evidence

- `origin/main`: `a4ebd21dd41cd495058bab3c7e434a0bdb897acb`; refreshed after PR #64 merged.
- Main CI/E2E run `46746149866` and CodeQL run `46746150084` passed on that SHA. The Phase F candidate is local on `codex/e2e-cdp-client-20261201`; no PR has been opened yet, and its exact-head CI/E2E and CodeQL remain pending.
- Authenticated alert inventory: 0 open CodeQL, Dependabot and secret-scanning alerts; six open issues (#13, #16, #18, #19, #21, #37), no open PRs at refresh.
- Current main CI artifact uses `index-qu_aG5tX.js` / `index-BkezM_LH.css`; production serves `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css`. Deployment is therefore outstanding.
- The #37 scenario map identifies first-run disclosures, full browser Notes/Files/Editor workflows, offline/reconnect, complete keyboard/screen-reader acceptance and exact-release deployment as gaps; see the plan's evidence table.
- Welcome disclosures, keyboard focus and Enter activation passed the exact PR #62 browser sweep. Notepad and Files flows passed end-to-end, including Files UI downloads compared byte-for-byte, close/reopen and reload persistence. E2E screenshot artifact was reviewed; see CI run `46722868835` and the plan completion record.
- Phase D bridge work is complete in PR #63: it fixed the omitted Files `list`/`del` adapter methods, rejected missing/blank request IDs and opaque `"null"` origins, and corrected the `postToApp` listener target. Exact-head CI/E2E `46731295376`, CodeQL `46731295296`, post-merge CI/E2E `46732222512`, and post-merge CodeQL `46732222526` passed; independent Standards and Spec reviews passed.
- Phase E source and lifecycle fixes are committed on `codex/page-agent-lifecycle-20261201`; subsequent commits keep planning and session evidence aligned. Focused lifecycle/panel/docs tests pass 32/32. Latest full `npm run ci`: 101 files/1,574 tests; 98.83% statements / 94.86% branches / 99.01% functions / 99.90% lines; ESLint and Vite build passed. Aegis v0.6.6 check and scan pass at 1,397 findings; baseline metadata was generated with the official script for the current source byte count. Final Standards review has no blocking implementation finding and Spec review has zero findings. Exact PR-head CI/E2E and CodeQL passed on `00fbbee`; they are running again on the current head after documentation corrections.
- Phase F candidate `codex/e2e-cdp-client-20261201` extracts only the CDP transport and error attribution. Focused tests and local `npm run ci` pass; exact PR-head E2E, CodeQL and screenshots are pending.
- User handoff explicitly required test-first slices, focused tests, and exact-head E2E. The selected seams are user-facing browser flows, public bridge messages, and the coordinator public API plus panel flow; the rationale and limits are recorded here and in the system plan. The bridge review replaced direct IndexedDB assertions with Files UI downloads and byte comparisons.
- Production still serves `webos-v3.25.0` assets `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css`, behind main. Deployment remains unverified for current main and the Phase F candidate.

## Completion record

2026-12-01 — PR #62 head `a1741ccd786496c215d3defdcdf42ddb9376bf51`: CI/E2E run `46722868835` passed (32/32 phases; 51 screenshots); CodeQL run `46722868831` passed. Independent Standards and Spec reviews completed. The first review exposed a false-green keyboard fallback; the current head now asserts Enter activation without a programmatic click and resets file-picker interception in `finally`. At the time this entry was written, PR merge/release/deployment had not happened; the current-evidence section below records the later merge and post-merge receipts. Remaining #37 acceptance gaps are in the plan table; do not close #37 until those and exact deployed-bundle acceptance are resolved.

Append dated implementation, review, test, merge, deployment and issue receipts here. Do not close this task or issue #37 while any P0 workflow or release criterion remains unverified.
