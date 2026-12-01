# Progress — ArtCraft WebOS

> **Snapshot reviewed:** 2026-11-30. This is the live status board, not a second roadmap.
> **Active near-term plan:** [MVP-EXECUTION-PLAN.md](MVP-EXECUTION-PLAN.md).
> **MVP tracking:** [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37).
> **Long-term vision:** [product-vision.md](product-vision.md) and [PLATFORM-ARCHITECTURE-ROADMAP.md](PLATFORM-ARCHITECTURE-ROADMAP.md).

## Verified repository and release baseline

| Dimension | Verified state |
|---|---|
| Canonical main | `28cfbe719ad8342faa9ca33a36b1268ce6c96438`, committed 2026-11-30 10:47 p.m. Central (2026-12-01 04:47:33 UTC) |
| Latest published release | [v3.25.0](https://github.com/aliasfoxkde/ArtCraft-WebOS/releases/tag/v3.25.0), published 2026-11-02 7:30 p.m. Central (2026-11-03 01:30:30 UTC) |
| Latest full main CI | [Run 46578287963](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46578287963), passed 2026-12-01 UTC on canonical main |
| Latest CodeQL | [Run 46578287946](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/46578287946), passed 2026-12-01 UTC on canonical main |
| GitHub alert inventory | Authenticated API on 2026-11-30: 12 open CodeQL alerts, 0 open Dependabot alerts, 0 open secret-scanning alerts; triage and disposition remain in progress |
| Main safeguards | Active repository ruleset `Safeguards`: strict required WebOS CI context, CodeQL scanning, code quality and coverage rules; deletion and non-fast-forward blocked |
| Latest recorded test/coverage baseline | 1,475 specs / 95 files; 98.88% statements, 94.86% branches, 98.95% functions, 99.91% lines (last recorded 2026-11-02; verify again before release) |
| First-party bundled plugins | 13: Browser, Calculator, Chat, Editor, Files, Notepad, Photos, Task Manager, Terminal, Video, Weather, Snippet and Cast |
| External Craft app registry | 13: CADCraft, DeckCraft, DesignCraft, EffectCraft, FireCraft, GridCraft, LightCraft, PdfCraft, PhotoCraft, SolidCraft, SoundCraft, VectorCraft and WordCraft |
| Local persistence | IndexedDB Files disk; browser-profile localStorage for settings and selected app state |
| Backup/restore | Initial schema-v1 JSON implementation on PR #36 branch: DB snapshot/replace, SHA-256 validation, Files toolbar, replace/rollback path; not yet passed CI or disposable-profile E2E |
| AI Chat | No production model adapter configured in the published main build; current adapter is the explicit no-model/echo seam |
| Browser security | Same-origin HTML proxy removed; [issue #12](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/12) is closed. Frame-hostile pages require normal browser-tab handoff |
| Identity/sync | Not shipped as a complete user-facing service |
| Native host / ISO / Btrfs / ROM | Long-term separate workstreams; not part of the browser MVP |

**Integration drift discovered during this refresh:** WebOS's registry and reference table currently pin FireCraft at **0.2.3**, while the canonical FireCraft repository has published **v0.2.5**. Do not change the WebOS registry by version-string substitution alone: verify the fetched web ZIP, deployed JavaScript/Wasm hashes, and host-bridge compatibility, then update the registry and deployment receipt together. Track this as MVP-00 app-registry reconciliation.

**PR-branch validation:** checkpoint `2ab390be6d538b64263775d3f8c84278ebaa688f` passed full CI [43072646913](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43072646913) and CodeQL [43072647074](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43072647074) on 2026-11-11. The follow-up backup-contract documentation commit is under fresh CI [43073937714](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43073937714) and CodeQL [43073937497](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43073937497), pending/queued at the last check. These checks validate the documentation/MVP PR branch only; they do not represent new application code, a new base-main run, or a production deployment.

The CI receipts above prove the state of the recorded commits only. The coverage figures are a dated baseline, not a new 2026-11-10 measurement. No full CI run newer than 2026-11-03 was found for `main` during this audit.

## Active milestone: local-first productivity MVP

The product objective is to make the existing browser desktop useful and safe for real users before expanding the platform architecture.

| Priority | Work | State |
|---|---|---|
| P0 | Establish current baseline, unify plans and correct stale references | PR #36 now carries the MVP/platform plan plus the first backup/restore runtime slice; latest head and checks must be refreshed before merge |
| P0 | User-visible backup/export and validated restore/import | Implementation candidate on PR #36 branch; issue #17; current CI and disposable-profile E2E still required |
| P0 | Coherent Files + Notepad + Editor workflow and supported Craft app hand-off | Needs implementation-level audit and end-to-end acceptance |
| P0 | Recovery/error handling for quota, corrupt state, interrupted import and migration | Needs scoped test plan and implementation |
| P0 | Release candidate, browser E2E, deployed hash verification and pilot instructions | Not started for the MVP |
| P1 | Real provider-neutral model adapter with secure BYOK and cancellation | Open; issue #21; must not be represented as shipped |
| P1 | Onboarding/persona/starter-layout polish | Open; issue #16 |
| Later | Arbitrary WASM Workbench | Open; issue #19; explicitly outside the first MVP |
| Later | Capability-scoped agent contribution and app-authoring workflow | Open; issue #18 |
| Later | Shared SDK, app/game package ecosystem, native host, ISO/Btrfs and ROM | Architecture roadmap; not MVP blockers |

## Work in flight (audited 2026-11-11)

| PR | Scope | Current disposition |
|---|---|---|
| [#36](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/36) | MVP execution plan, product vision, shared platform and native architecture roadmap | Current plan of record. Branch checkpoint `2ab390be` passed full CI [43072646913](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43072646913) and CodeQL [43072647074](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43072647074) on 2026-11-11. This included lint, Aegis, shellcheck, docs coverage, WCAG contrast, tests/coverage, build, headless-Chrome E2E and artifact upload. A subsequent documentation update specifies the verified storage inventory, archive schema candidate, validation/conflict/rollback contract, and issue #17 implementation slices. That newer PR head has fresh CI [43073937714](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43073937714) pending and CodeQL [43073937497](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/43073937497) queued at the last check. PR remains unmerged; main and production release are unchanged |
| [#20](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/20) | Page Agent browser tools and AI-first architecture | Draft future work, not part of the productivity MVP. Rebase and re-audit its proxy/security assumptions against main before resuming |
| [#15](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/15) | Older production enhancement roadmap | Closed unmerged on 2026-11-11 as superseded by #36 and issue #37; useful concerns were reconciled into the MVP plan |
| [#35](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/35), [#34](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/34), [#33](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/33), [#32](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/32) | Dependency and Actions updates | Refresh their live state independently; keep maintenance PRs separate from MVP feature work |

Related open issues: #13 (long-term OS vision), #16 (onboarding), #17 (backup/restore), #18 (AI copilot/contribution), #19 (WASM Workbench), #21 (model router), #37 (MVP). The issue order does not imply all are equal priority.

## Current blockers and product truths

### 2026-12-01 validation update

- Canonical main is `7518434b7db987b5f97c25b755916ab3aa6d79d8`. The active `Safeguards` ruleset protects the default branch, requires strict status checks, enforces CodeQL/code-quality/coverage rules, and disallows bypass. Its required CI context is `webos — lint, test, coverage gate, contrast audit, build, e2e`.
- PR #36's remote head `d70d78b` passed Aegis and CodeQL but failed the backup browser phase with a JavaScript syntax error. The screenshot artifact was uploaded and inspected. A clean linear rebase is in progress; local `npm run ci` passes all 1,515 tests and build, while Aegis 0.6.6 and its baseline check pass at 1,391 findings with zero drift.
- Backup excludes the browser-session key and preserves unknown destination keys. The updated E2E now selects the archive through Files and checks file/database bytes and unknown keys after reload; it still needs an exact-head passing GitHub E2E receipt. The plan's preview still needs total size and explicit conflict summary.
- Issue #17 remains open. Do not merge #36 or close #17 until the rebased exact-head CI, CodeQL, dependency review and disposable-profile recovery acceptance pass, screenshots are inspected, and the required linear-history/status checks are satisfied.

1. **Data portability is the primary blocker.** IndexedDB and localStorage persist inside one browser profile, but clearing site data/profile loss can remove local work. Backup/restore must be implemented and tested before promoting the product for normal user data.
2. **The core work loop needs proof.** Existing apps and bridges are useful foundations, but each supported create/edit/open/save/export/restore path needs an executable E2E receipt on the deployed build.
3. **AI is not an available default feature.** No model is configured in the published adapter. A later provider integration must be explicit, opt-in, cancellable and protect credentials/context.
4. **Browser limits must remain clear.** WebOS is not a full Chromium engine or native OS. External sites may refuse framing; external app storage not owned by the WebOS bridge is outside the host backup boundary.
5. **The plan set was fragmented.** Older phase/quality/OSS documents contained stale snapshots and open checklists. They are now marked historical; the MVP execution plan is the active sequence.
6. **Wiki state is unverified.** The repository reports Wiki support enabled, but the GitHub Wiki page/repository could not be resolved by the available GitHub interface during the 2026-11-10 audit. Do not claim a 13-page Wiki is current. In-repository `docs/` is the canonical documentation source until the Wiki can be inspected and synchronized.

## Definition of done

The MVP is ready for a limited real-user beta only when a clean-profile user can complete the workflow matrix in [MVP-EXECUTION-PLAN.md](MVP-EXECUTION-PLAN.md), export/restore supported data with integrity checks, complete core workflows with no AI/account configuration, use the published build within documented browser limits, and report issues against a release SHA with current support/backup guidance.

A green quality gate, a high coverage percentage, or a broad app catalogue alone is not MVP acceptance.

## 2026-11-12 implementation update

PR #36 is no longer a documentation-only proposal. Its head branch now includes an MVP-01 backup/restore implementation candidate:

- IndexedDB `dbSnapshot` reads the existing `files` and `kv` stores in one read transaction; `dbReplace` validates input and replaces both stores in one read/write transaction.
- `webos/src/os/backup.js` writes schema-v1 uncompressed JSON with Base64 binary values, a SHA-256 integrity digest, 20,000-item, 128 MiB decoded-payload and 180 MiB serialized-file limits.
- Backup includes the host-managed Files disk (including app bridge namespaces) plus explicit allowlists for `sqlite.db` and reviewed first-party `webos.*` state keys. Unknown/plugin/auth keys are listed by key name only, never exported, and preserved during selective restore. Cookies, browser credentials, foreign-origin iframe storage and session-only device file handles remain outside scope.
- Files exposes Backup and Restore actions. Restore validates before writing, shows the replacement scope to the user, replaces the IndexedDB stores atomically, and attempts to roll back the database and localStorage if the settings phase fails.
- Tests were added for database snapshots/replacement, binary/JSON/Blob round trips, checksum tampering, unsupported schemas, unsafe paths, size limits, rollback, UI confirmation and error paths.

**State: implementation in progress, not accepted.** The transport is deliberately JSON rather than ZIP for this first bounded slice; it is less space-efficient and can use substantial browser memory. Restore is replace-only (no merge or per-item conflict workflow). The code has not yet passed the current PR's full CI/build/E2E gate or a disposable-browser-profile clear-and-restore test. Do not claim backup reliability or a beta-ready data recovery guarantee until those receipts exist.

### Current product boundary

The current WebOS remains an experimental browser desktop and Craft-app demonstrator—not a daily driver. IndexedDB does provide same-origin/profile persistence across ordinary reloads, and Files has basic virtual-disk CRUD/import/export. Those capabilities do not yet constitute a durable user filesystem, mature file-management experience or cross-device data continuity. Production SSO, account/device management, sync, deeper file operations, integrated full-featured applications, real browser-engine capability, game-library lifecycle and extensive customization remain unimplemented or incomplete.

The roadmap now defines the intended 90% common-use-case target and a daily-driver acceptance gate across SSO/device identity, durable local storage and file management, full customization, a real browser-engine path, productivity/communication/creative/developer apps, games and common utilities. Treat that as a long-term, scenario-measured capability target—not as app-count parity or a current feature claim.

### Required CI and screenshot behavior

WebOS CI and CodeQL run for every push and pull request, including documentation-only changes, so the required full CI and security checks always execute before merge. The E2E sweep uploads its rendered screenshots for review.
