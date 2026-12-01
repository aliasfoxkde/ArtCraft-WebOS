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

Phase D merged as PR #63 at `5bf0eb2356997257335913a856de6cf15032025f`; exact-head CI/E2E `46731295376`, CodeQL `46731295296`, post-merge CI/E2E `46732222512` and post-merge CodeQL `46732222526` all passed. Independent Standards and Spec reviews passed after the Files deletion test used the public list reply and RPC docs were consolidated. Aegis v0.6.6 produced 1,397 findings before and after the bridge changes; 13 line-sensitive fingerprints moved, with no semantic changes, and the generated baseline refresh passed. Authenticated alert counts remain zero; six GitHub issues remain open. Phase E is underway on `codex/page-agent-lifecycle-20261201`: the initial coordinator import test failed before implementation; the first Spec review then found disconnect/admission gaps, now covered by test-first fixes. Latest focused lifecycle and panel tests pass (27 tests). Full local CI passed (101 files, 1,573 tests; 98.83% statements, 94.86% branches, 99.01% functions and 99.90% lines); Aegis check/scan passed with 1,397 findings and zero moved fingerprints in the latest generation. Exact-head E2E, CodeQL and final two-axis review remain pending.

## Non-goals

Issue #37 does not authorize claiming native OS parity, a complete browser engine, complete Craft-app feature parity, universal browser storage durability, cloud identity/sync, AI provider availability, arbitrary WASM execution or a particular workflow-completion percentage. Do not fold issues #13, #16, #18, #19 or #21 into the MVP unless they are necessary for a tested #37 scenario.

## Dependencies and gates

1. Baseline and task ledger in the plan.
2. Use the proposed behavior seams under the user's overall instruction to complete the roadmap recommendations. Keep tests at public flows and record this as an interpretation of broad authorization, not a separate seam selection.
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

- `origin/main`: `e335e5357515b8f7c5363f65e24496173e8bf9a3`.
- CI run `46647348403` and CodeQL run `46647348358` passed on that SHA.
- Authenticated alert inventory: 0 open CodeQL, Dependabot and secret-scanning alerts at baseline time.
- Current main CI artifact uses `index-qu_aG5tX.js` / `index-BkezM_LH.css`; production serves `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css`. Deployment is therefore outstanding.
- The #37 scenario map identifies first-run disclosures, full browser Notes/Files/Editor workflows, offline/reconnect, complete keyboard/screen-reader acceptance and exact-release deployment as gaps; see the plan's evidence table.
- Welcome disclosures, keyboard focus and Enter activation passed the exact PR #62 browser sweep. Notepad and Files flows passed end-to-end, including Files UI downloads compared byte-for-byte, close/reopen and reload persistence. E2E screenshot artifact was reviewed; see CI run `46722868835` and the plan completion record.
- Phase D has a focused bridge slice in progress. A failing frame-message test exposed that `EmbedFrame` omitted Files `list`/`del` methods; bridge tests also reproduced acceptance of missing/blank request IDs and opaque `"null"` origins. The adapter and validation fixes pass 23/23 bridge tests and the frame-message integration test. Full local `npm run ci` then passed before commit: lint, 100 test files/1,563 tests, 98.83% statements / 94.88% branches / 99.01% functions / 99.90% lines, and Vite build. Exact PR checks remain pending.
- The user directed completion of all recommendations after the roadmap listed these seams. I interpret that broad authorization to cover the user-facing browser, public bridge and Page Agent coordinator seams, without claiming a separate explicit selection. The latest Standards review found the direct IndexedDB assertions implementation-coupled; those were replaced with Files UI download and byte comparisons.
- Focused documentation validation: docs coverage and references, 4 tests passed on this branch after the index and quality updates.

## Completion record

2026-12-01 — PR #62 head `a1741ccd786496c215d3defdcdf42ddb9376bf51`: CI/E2E run `46722868835` passed (32/32 phases; 51 screenshots); CodeQL run `46722868831` passed. Independent Standards and Spec reviews completed. The first review exposed a false-green keyboard fallback; the current head now asserts Enter activation without a programmatic click and resets file-picker interception in `finally`. PR merge/release/deployment have not happened. Remaining #37 acceptance gaps are in the plan table; do not close #37 until those and exact deployed-bundle acceptance are resolved.

Append dated implementation, review, test, merge, deployment and issue receipts here. Do not close this task or issue #37 while any P0 workflow or release criterion remains unverified.
