# Active task — OS features and theme modernization

Status: in progress<br>
Created: 2026-12-14<br>
Owner: WebOS maintainers<br>
Plan: [OS features and theme modernization](../../planning/OS-FEATURES-AND-THEMES.md)<br>
Research: [2026-12-14 OS features/theme audit](../../research/OS-FEATURES-AND-THEMES-2026-12-14.md)<br>
Product sources: [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37), [onboarding issue #16](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/16), [platform issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13)

## Objective

Audit and improve real desktop/PWA workflows; make OS-inspired personas accurate, complete, accessible and visually distinct; maintain a phased capability/task ledger; and publish each reviewed milestone to a Cloudflare Pages preview for product-owner review.

## Scope and non-goals

Scope is the browser/PWA shell, its first-party utilities and permissioned integrations, tested local persistence, theme/persona design, documentation, CI and non-production Pages previews. Keep data local-first and label cross-origin, browser API, offline and storage limits in the actual workflow. Each change must use the real browser or device API; no simulated status or placeholder feature is accepted.

Non-goals for this plan are native OS/bootable ISO, Linux guest, arbitrary WASM/WASI runtime, mandatory accounts/SSO/cloud sync, broad AI agent execution, and upstream app forks. Those tracks need separate issue scope, threat model, architecture and gates. Physical-device or screen-reader checks are not inferred from desktop automation.

## Execution contracts

Each ledger item below has a dependency, behavior seam and evidence target. Use the named existing tests as discovery points; add a test before behavior changes and demonstrate the failing case before fixing it. Add E2E only when a real user workflow or viewport behavior changes.

| Task | Depends on | Public behavior seam | Test-first and exit evidence |
|---|---|---|---|
| OS-001 | none | docs baseline/research index | Recheck main SHA, GitHub issue/PR/check state; link dated receipts. |
| OS-002 | OS-001 | GitForge supported auth/profile | Authenticated read-only inventory first; record a denied state as blocked, never start an unmanaged runner. |
| OS-003 | OS-001 | user workflows in shell and apps | Build a status matrix with source/test/error-recovery evidence per workflow; do not count app launch as completion. |
| OS-007 | OS-003 | every visible control, setting, menu, and app option | Inventory the option, observable effect, persistence, permission and failure path, plus its public test seam. Remove dead or misleading controls; implement evidenced gaps one red/green vertical slice at a time. |
| TH-101 | OS-001 | `personaOf`, `setPersona`, Welcome, Appearance and Terminal | Red/green legacy `bsd` load, canonical KDE persistence, fallback, labels and command list. |
| TH-102 | TH-101 | `setPersona('chromeos')`, shelf, launcher and tray | Verify saved persona, screen reader labels, shelf clipping and launcher placement at narrow/wide viewports. |
| TH-103 | TH-101 | `THEME_PRESETS`, `resolveTheme`, theme picker | Test complete role fields, light/dark pairs, AAA paper/chrome contrast and accent/danger/focus behavior. |
| TH-104 | TH-103 | persona CSS and shared shell surfaces | Assert persistent/transient material boundaries and reduced-transparency fallback; inspect Windows/Mac/GNOME/KDE/Android/ChromeOS/Omarchy screenshots. |
| TH-105 | TH-103 | Appearance preference, reducer state and CSS media query | Test system/light/dark, OS preference change, explicit override, reset and legacy storage. |
| TH-106 | TH-103, TH-104 | focus/selection/forced-color/reduced-motion tokens | Automated contrast and forced-colors checks; record manual keyboard and assistive-technology evidence separately. |
| TH-107 | TH-101–106 | documented visual-review matrix | Capture actual shell states at phone/tablet/desktop dimensions; score by the rubric and fix every score below 8. |
| OS-201 | OS-003 | window reducer, drag, snap and taskbar actions | Red/green focus/order/resize/snap/restore tests plus pointer/keyboard E2E. |
| OS-202 | OS-003 | screen/workspace actions and persistence | Test create/switch/remove/reload and window membership; E2E the user-visible switch path. |
| OS-203 | OS-003 | launcher/search and safe Terminal commands | Test app/file/category discovery, keyboard traversal, empty/error and destructive confirmation. |
| OS-204 | OS-003 | notification model and tray actions | Test grouping/dismiss/action/persistence/live region/focus, then E2E one real notification. |
| OS-205 | OS-201, OS-202 | startup restoration and local persistence | Test safe reload recovery, corrupt/old state fallback and preservation of Files data. |
| OS-301 | OS-003 | Files disk/browser APIs | Test find/filter/sort/move/copy/delete/preview/import/export/quota and recovery; E2E representative byte flow. |
| OS-302 | OS-301 | typed open-with/save-back protocol | Test valid and invalid type/size/origin, cancellation, timeout, offline and byte-for-byte round trip per supported app. |
| OS-303 | OS-301 | backup export/import and restore transaction | Test clean-profile round trip, conflicts, corruption, interruption, quota rollback and excluded secrets. |
| OS-304 | OS-003 | app registry, release metadata and store | Verify upstream source, release assets, permissions and actual integration; test each catalog claim. |
| OS-401 | OS-003 | each built-in app's visible user task | Add a focused behavior test per app; verify real data and permission-denial/error recovery before declaring usable. |
| OS-402 | OS-401 | candidate workflow and capability API | Require evidence of a gap and privacy boundary before adding a utility; prove its core task end-to-end. |
| OS-403 | OS-003 | capability/permission broker | Test denial, revocation, cancellation and context disclosure; never grant from untrusted page content. |
| OS-404 | TH-107, OS-201 | responsive layout and pointer/keyboard handlers | Test reflow at width/height boundaries, orientation, touch, keyboard, mouse and available stylus events. |
| OS-405 | OS-301, OS-303 | service worker, install and offline storage | Test install metadata, update, stale cache, reload, offline/reconnect and quota with preserved user data. |
| OS-501 | OS-001 | Vitest coverage report and ratchets | Record four exact metrics; raise each toward 99% with risk-based tests; leave every floor untouched. |
| OS-502 | OS-001 | Actions workflows and scanners | Test permissions, pins, caches, artifact provenance, Aegis, CodeQL and dependency review at exact head. |
| AEG-001 | OS-502 | pinned Aegis `magic-number` rule | Reproduce a genuine numeric literal as positive and CSS `#rrggbb` literals as negative; consume only an upstream released fix and prove the full repository scan remains clean. |
| OS-503 | all changed modules | docs indexes, links and capability records | Pass docs-reference/module-index gates and verify all task/session receipts point to real evidence. |
| OS-504 | implementation task(s) | exact commit on PR head | Require current CI, CodeQL, Aegis, docs, browser E2E and screenshot review; record each run URL and SHA. |
| OS-505 | OS-504 | Wrangler Pages non-production branch | Deploy exact checked SHA, then test preview access, console/network, JS/CSS/SW hashes and review link. |
| OS-506 | OS-504, OS-505, owner approval | documented tag/release workflow | Release only a reviewed main SHA; check checksums, production hashes, smoke and rollback receipts. |

## Baseline receipt

- Source: `origin/main` `35c6625f09f98220351b4bceecc98b53b83f4940`, refreshed 2026-12-14.
- GitHub CI `49152549508` and CodeQL `49152549462` passed on that SHA.
- GitHub inventory: draft PR #96; open issues #13, #16, #18, #19, #21 and #37; code-scanning alerts queried at zero open. Refresh all live state before merge/release.
- GitForge health endpoints `42780/health`, `42781/health`, `42782/health` returned 200. CLI auth status is unauthenticated (no token); pipeline and runner inventory therefore could not be queried. Never start/stop a runner or bypass admission to force a local check.
- Start checkout has pre-existing untracked `.playwright-cli/`; preserve it. Active work is isolated from the stale planning branch.

## Acceptance criteria

- [x] Audit current persona/theme source and compile first-party platform references into the linked research record.
- [ ] Every platform persona has a correctly named, original, recognizable and separately tested shell treatment; old persisted ids migrate without losing preferences.
- [ ] Theme families support complete light/dark palettes, semantic surface roles, valid contrast, reduced-transparency and forced-color behavior.
- [ ] Every existing shell feature is classified as verified, limited, planned or unsupported against user workflows; launch-only proof is not accepted.
- [ ] Every visible option has an observable effect or is removed; persisted values validate and recover safely; permission, limitation and failure states are discoverable and tested.
- [ ] Prioritized feature plan is decomposed into tasks with owner, dependency, behavior seam, test/E2E and measurable exit criteria.
- [ ] Current exact-head local CI, GitHub CI, Aegis, CodeQL, docs gates and browser E2E pass; lint has zero warnings.
- [ ] Code coverage is measured and raised toward 99% statements, branches, functions and lines without weakening ratchets or adding low-value tests.
- [ ] Documentation references/architecture index are 100% complete and active capability records cite current evidence.
- [ ] Theme screenshots are reviewed at desktop, tablet and phone sizes; applicable WCAG 2.1 AAA goals are checked, with manual accessibility results stated separately.
- [ ] A Cloudflare preview is deployed from the exact reviewed commit, opens for product-owner review and has its served asset hashes/console status recorded.

## Atomic work ledger

### Phase 0 — Baseline and review surface

- [x] **OS-001 — Refresh source, checks and product scope.** Capture current main SHA, passing workflow runs, open issue/PR inventory and current persona/app source. Evidence is in the research record.
- [ ] **OS-002 — Validate GitForge-local CI state.** Obtain supported authenticated read access, inspect configured pipelines/runners/active leases, and run the same commit only when a runner is available under admission policy. If credentials are unavailable, keep the task blocked and use GitHub Actions as the authoritative check.
- [x] **OS-003 — Build a workflow/capability matrix.** Initial source/test audit covers desktop, launcher/search, windows, workspaces, notifications/tray, Store, Files/backup, camera/recorder, calculator, browser, PWA/offline and permissions. Each row records actual seams, current evidence, limitations and next acceptance in the [OS workflow and capability matrix](../../planning/OS-WORKFLOW-CAPABILITY-MATRIX.md). This is not a claim that all workflows have passed final acceptance.
  - [x] **OS-003.1 — Correct notification count wording.** The mobile status button said “unread” despite no read state. A public UI regression test reproduced the mismatch; label now reports the accurate pending count. Focused `app-shell2.test.jsx` passes 42/42.
- [ ] **OS-007 — Audit every feature and option.** Walk the real shell and built-in apps; map every visible action and setting to an observable effect, persistence rule, permission, error/recovery state, test and documentation. Mark limitations plainly; remove controls that do nothing or imply unsupported capability. Turn each verified gap into a separately reviewable slice with a user workflow and measurable exit condition. Do not add speculative options or placeholder data.
  - [x] **OS-007.1 — Filter the App Store to installed apps.** Added an accessible Installed toggle, empty state, live install/uninstall filtering, unit coverage and a dedicated browser-sweep assertion/screenshot. Unit tests pass; exact-head hosted `store-install` passed in CI run `50324867559`. Reviewed screenshot `48-store-installed-filter.png` from artifact `17238797606`; the installed listing and independent Installed/All filter state are visible. The unrelated FireCraft phases remain the only failures in the full sweep.

### Phase 1 — Personas, themes and visual system

- [~] **TH-101 — Correct persona taxonomy.** Replace the “BSD / Tiling WM” mismatch with a KDE Plasma persona; migrate old persisted `bsd` to `kde` and test existing profiles, terminal commands, Welcome and Settings. Code and focused tests are complete; exact-head CI/E2E `49355996375` passed. Remaining visual review is tracked in TH-107.
- [~] **TH-102 — Add ChromeOS persona.** Implement its own shelf/launcher/status-tray layout, palette and responsive behavior. Keep it a browser/PWA interpretation. Persona, palette, centered shelf, launcher surface, and welcome-card treatment are implemented; responsive visual review remains.
- [~] **TH-103 — Curate semantic OS palettes.** Define Windows 11, macOS, GNOME Adwaita, KDE Breeze, Material 3, ChromeOS and Omarchy palettes; provide light/dark pairs and tested inactive/selected/focus/danger colors. Do not copy brand assets. All seven platform families have light/dark pairs and the contrast suite covers every preset; exact-head CI passed. Review persona-specific visual/material differences under TH-107.
- [~] **TH-104 — Correct surface materials.** Separate persistent tinted/opaque surfaces from transient acrylic/frosted menus; give each persona window controls, panel, launcher, menu and settings behavior based on its design brief. Windows persistent chrome is now solid/tinted with transient Acrylic-like flyouts; macOS retains Liquid Glass. Other platform-specific surfaces and visual verification remain.
- [~] **TH-105 — Add appearance mode behavior.** Specify and test explicit Light/Dark/System preference, `prefers-color-scheme`, OS-mode changes, saved overrides and reset behavior. Preserve current custom theme and wallpaper data. Implemented with focused state/UI tests for system changes, explicit overrides, persona changes, legacy stored palettes and reset. Exact-head CI/E2E `49355996375` passed; visible controls and all three modes were confirmed in screenshots.
- [~] **TH-106 — Accessibility audit for all themes.** Existing automated coverage enforces AAA text contrast across theme tokens and reduced motion/transparency behavior. Added system-color shell surfaces, explicit focus outlines and wallpaper suppression under `forced-colors: active`; exact-head CI/E2E `49355996375` passed with computed surface, keyboard focus and wallpaper assertions. Manual non-text contrast, increased contrast, zoom, full keyboard-only flow and assistive-technology/platform review remain open.
- [ ] **TH-107 — Add visual review matrix.** Browser screenshots for every persona at desktop/tablet/phone; review actual launcher, window, taskbar, tray, settings and app store states against reference criteria; record score and fixes.

### Phase 2 — Workspace and system-surface workflows

- [ ] **OS-201 — Verify window/taskbar behavior.** Cover focus/z-order, move/resize, minimize/maximize, snap, close/reopen and keyboard shortcuts across pointer/touch/keyboard.
- [ ] **OS-202 — Complete workspace switching.** Verify create/switch/rename/remove, window membership, indicators and reload restoration; only implement missing behavior.
- [ ] **OS-203 — Audit system search.** Verify app/file/category/command discovery, keyboard navigation, empty/error states and safe command confirmation.
- [ ] **OS-204 — Complete notifications and tray.** Test grouping, dismissal, actions, persistence, live announcements and focus; remove any status that does not reflect real capability.
  - [x] **OS-204.1 — Cover the core notification flow in E2E.** Added `notification-center` notify/open/dismiss/count-clear assertions. The selected local phase passed; the prerequisite `boot-welcome` phase still fails on local screenshot capture. Exact-head hosted CI is required before marking the browser flow fully verified.
- [ ] **OS-205 — Add session recovery.** Restore safe window/workspace state after reload/crash without losing local files or silently reviving stale external sessions.

### Phase 3 — Files and connected apps

- [ ] **OS-301 — Finish Files workflows.** Search/filter/sort, media organization, rename/move/copy/delete, previews, import/export, quotas and recovery.
- [ ] **OS-302 — Validate app open-with/save-back.** Per-app capability matrix, byte round trips, type/size validation, cancel, timeout, offline and bridge-error behavior.
- [ ] **OS-303 — Complete backup/restore.** Clean-profile round trip, conflicts, migration, oversized/corrupt data, quota/interruption rollback and exclusions.
- [ ] **OS-304 — Audit catalogue integrity.** Upstream origin/release/version/permissions and true integration status; do not claim support from registration or iframe launch.

### Phase 4 — Utilities, input, privacy and resilience

- [ ] **OS-401 — Audit built-in utilities.** Camera, Recorder, Calculator, Calendar, Weather, Photos, Notepad, Editor and Terminal get user-flow and error-state acceptance before more apps are added.
- [ ] **OS-402 — Add only workflow-backed utilities.** Evaluate timers, reminders/tasks, clipboard, screenshots, archive handling and media organizer; prioritize by measured user need and browser capability.
- [ ] **OS-403 — Audit device permissions and AI.** Camera/mic/file permission disclosure, denial recovery, local data location, optional AI destination/context disclosure, typed capability approval and cancellation.
- [ ] **OS-404 — Responsive input matrix.** Phone/tablet/desktop resizing, portrait/landscape, touch, keyboard, mouse/trackpad and stylus where the browser exposes it.
- [ ] **OS-405 — PWA and offline audit.** Install/launch, service-worker update, cache/version mismatch, reload, offline/reconnect and quota behavior.

### Phase 5 — Quality and release

- [ ] **OS-501 — Measure coverage and increase safely.** Record exact four coverage metrics; add risk-weighted tests toward 99% without changing floors or suppressing genuine findings.
- [ ] **OS-502 — Audit lint/security/Actions.** Strict lint, Aegis, CodeQL, dependency review, workflow permissions, action pins, artifact provenance, cache/concurrency and branch policy.
- [x] **AEG-001 — Adopt and verify the Aegis palette-literal fix.** Aegis v0.6.7 release run `49336580374` passed. Verified all release archives/WASM/source/attestation checksums; Linux SHA-256 is `3e271786bdabadf909655c33ecf1b56baa8c6c4ab4cf965d955f1c1a3e238deb`, and the extracted binary reports 0.6.7. The checksum-covered custom release manifest identifies tag `v0.6.7`, source commit `2eee98d8ca72c7bf6e8a4622414ef0615d2222aa`, builder image and asset hashes; it is not a cryptographically signed provenance. Semantic comparison found zero additions and 31 removals: 29 `magic-number` false positives on valid CSS hex colors fixed and positively/negatively tested in Aegis PR #308, plus an ellipsis heuristic removed by the Appearance copy edit and one stale Trivy heuristic match in CSS. Installed only the scanner-generated normalized candidate; the committed baseline was not hand-edited. Aegis scan and `--check` both pass at 1,477 findings with zero moved fingerprints.
- [ ] **OS-503 — Complete documentation coverage.** Architecture index, local references, workflow capability records, current indexes, task receipts and contributor/release docs.
- [ ] **OS-504 — Exact-head CI, browser E2E and manual review.** All required checks pass on the commit intended for preview; inspect screenshots and browser errors.
- [ ] **OS-505 — Deploy review preview.** Publish exact commit to a non-production Cloudflare Pages branch; confirm URL access and served JS/CSS/SW hashes; record product-owner feedback.
- [ ] **OS-506 — Release only after approval and gates.** Follow `docs/development/release.md`, verify bundle/checksum, production hashes, smoke and rollback. Keep issue #37 open until its own workflow acceptance is complete.

## Blockers and deferrals

- GitForge is unauthenticated. Its local `check --full` on Aegis passes fmt but rejects workspace Clippy/tests with exit 75 because they require the managed host queue. Do not bypass queue admission; use GitHub Actions meanwhile.
- Original PR [#102](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/102) remains a draft on its preserved shared branch. Its unique work is migrated onto isolated branch `feat/os-themes-polish-v0-6-7-2026-12-14`, rebased onto ArtCraft main `2272a1415f60b3037b2f12f12abbc9f5c8eed126`. Replacement PR [#107](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/107) is open; its exact hosted checks are pending (see the live PR for the current head). Local clean install and final-pin `npm run ci` pass: 106 files, 1,719 tests, 98.78% statements, 94.85% branches, 99.03% functions, 99.86% lines. Aegis v0.6.7 scan and baseline `--check` pass. The local E2E/CDP and screenshot blocker remains; exact hosted-head E2E and screenshot review are required before merge.
- Cloudflare `CLOUDFLARE_BUILD_TOKEN` is active and can read the `artcraft-webos` Pages project, but preview upload and review URL access have not been proven. Do not call the preview complete until upload and access are verified.
- Cross-device sync, SSO, native OS, Linux guest/ISO, arbitrary WASM/WASI and general AI agent behavior remain separate tracks from this browser-first plan.
- Physical-device certification and manual screen-reader acceptance require actual target devices/assistive technology and must not be reported as simulated or complete from desktop automation.

## Progress receipt

2026-12-14 — Refreshed main at `35c6625`; main CI/CodeQL pass. Audited persona/theme source and official platform HIGs. Created the phased plan and task ledger with scope, dependencies, behavior seams and test/E2E exits. First theme slice adds the KDE Plasma migration alias and persona, ChromeOS palette/shelf, seven OS-inspired light palettes plus six dark pairs, AAA contrast coverage, and separates Windows Mica-like persistent chrome/Acrylic-like flyouts from macOS Liquid Glass. Focused tests: 87 passed; changed-file ESLint and `git diff --check` passed using the shared old dependency tree. The terminal test could not transform the linked `sql.js` WASM asset because Vite resolves it outside the isolated worktree. Pushed `3b38179`; draft PR [#102](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/102) exact-head CI `49244387374` stopped at Aegis: 10 semantic `magic-number` findings on the new palette literals and 2 removed findings; the candidate baseline was not installed. CodeQL `49244387640` passed. The CI job stopped before coverage/build/E2E. Full browser visual review and Cloudflare preview remain open. Next: resolve the pinned-scanner finding semantics without weakening or hand-editing the baseline; then run exact-head CI/E2E, review screenshots, and deploy/verify an exact-commit preview.

Latest closeout: exact-head CI `49248865310` failed at Aegis on `f41e78db585d979ceec9a8b5b5fea50069312416`; CodeQL `49248865460` passed. No later gates ran. Aegis issue [#304](https://github.com/aliasfoxkde/aegis/issues/304) is open and unanswered. Fedora clean install/browser validation was deferred after capacity check showed load 46 on 20 CPUs, 6.8 GiB available RAM, and an unrelated workload consuming about 69% memory and 648% CPU. Cloudflare Pages project read access is verified, but preview write access is not; no preview URL was created. No production deployment/release occurred. Branch is clean and pushed; draft PR #102 requires Aegis resolution, clean `npm ci`, full `npm run ci`, browser sweep/screenshots, and a verified review preview.

### Current migration receipt — 2026-12-14

After PR #106 merged, rebased the unique PR #102 theme work onto current main `2272a1415f60b3037b2f12f12abbc9f5c8eed126` without rewriting or deleting the original shared branch. Updated CLI help for the Windows 11 preset and made theme/contrast tests derive expected behavior from the selected preset rather than the old Midnight-only default. Review found and fixed Windows incorrectly engaging Liquid Glass refraction: regression coverage now proves that only macOS enables refraction. Corrected the stale persona-architecture claim. Focused tests passed (101/101 across five files); final-pin `npm run ci` passed (106 files, 1,719 tests), with coverage at 98.78% statements, 94.85% branches, 99.03% functions and 99.86% lines. The user’s 99% statements/branches goals remain unmet. Local browser sweep was stopped after 13 minutes without a screenshot: Chromium page-target CDP stopped responding on both this branch and a clean main build; the single `boot-welcome` retry timed out at 60 seconds. Aegis v0.6.7 release run `49336580374` passed, all release checksums verified, and semantic comparison found zero additions. The scanner-generated baseline removed 29 verified CSS hex `magic-number` findings, one ellipsis heuristic fixed in copy, and one stale CSS Trivy heuristic. Aegis scan and fresh baseline `--check` pass at 1,477 findings with zero moved fingerprints. Pushed the migrated branch and opened replacement PR #107 at `bfeabf308adddc66be0c721da6e455ee6e0e7e2e`; exact-head hosted checks and visual E2E are pending. Original draft #102 remains preserved.
