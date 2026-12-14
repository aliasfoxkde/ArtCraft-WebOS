# Active task — OS features and theme modernization

Status: in progress<br>
Created: 2026-12-14<br>
Owner: WebOS maintainers<br>
Plan: [OS features and theme modernization](../../planning/OS-FEATURES-AND-THEMES.md)<br>
Research: [2026-12-14 OS features/theme audit](../../research/OS-FEATURES-AND-THEMES-2026-12-14.md)<br>
Product sources: [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37), [onboarding issue #16](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/16), [platform issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13)

## Objective

Audit and improve real desktop/PWA workflows; make OS-inspired personas accurate, complete, accessible and visually distinct; maintain a phased capability/task ledger; and publish each reviewed milestone to a Cloudflare Pages preview for product-owner review.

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
- [ ] **OS-003 — Build a workflow/capability matrix.** For desktop, launcher/search, windows, workspaces, notifications/tray, Files, camera/recorder, calculator, browser, PWA/offline, permissions and backup: record public seam, verified behavior, failure path, test and boundary.

### Phase 1 — Personas, themes and visual system

- [~] **TH-101 — Correct persona taxonomy.** Replace the “BSD / Tiling WM” mismatch with a KDE Plasma persona; migrate old persisted `bsd` to `kde` and test existing profiles, terminal commands, Welcome and Settings. Code and focused state/theme tests are updated; terminal behavior awaits the exact-head CI run because the temporary local dependency link blocks its WASM import.
- [~] **TH-102 — Add ChromeOS persona.** Implement its own shelf/launcher/status-tray layout, palette and responsive behavior. Keep it a browser/PWA interpretation. Persona, palette, centered shelf, launcher surface, and welcome-card treatment are implemented; responsive visual review remains.
- [~] **TH-103 — Curate semantic OS palettes.** Define Windows 11, macOS, GNOME Adwaita, KDE Breeze, Material 3, ChromeOS and Omarchy palettes; provide light/dark pairs and tested inactive/selected/focus/danger colors. Do not copy brand assets. Six platform families have light/dark pairs and the existing contrast suite covers every preset; persona-level semantic-state and theme-mode behavior remain.
- [~] **TH-104 — Correct surface materials.** Separate persistent tinted/opaque surfaces from transient acrylic/frosted menus; give each persona window controls, panel, launcher, menu and settings behavior based on its design brief. Windows persistent chrome is now solid/tinted with transient Acrylic-like flyouts; macOS retains Liquid Glass. Other platform-specific surfaces and visual verification remain.
- [ ] **TH-105 — Add appearance mode behavior.** Specify and test explicit Light/Dark/System preference, `prefers-color-scheme`, OS-mode changes, saved overrides and reset behavior. Preserve current custom theme and wallpaper data.
- [ ] **TH-106 — Accessibility audit for all themes.** Test AAA text contrast target, non-text contrast, wallpaper compositing, focus indicators, forced colors, increased contrast, reduced transparency/motion, zoom and keyboard flows.
- [ ] **TH-107 — Add visual review matrix.** Browser screenshots for every persona at desktop/tablet/phone; review actual launcher, window, taskbar, tray, settings and app store states against reference criteria; record score and fixes.

### Phase 2 — Workspace and system-surface workflows

- [ ] **OS-201 — Verify window/taskbar behavior.** Cover focus/z-order, move/resize, minimize/maximize, snap, close/reopen and keyboard shortcuts across pointer/touch/keyboard.
- [ ] **OS-202 — Complete workspace switching.** Verify create/switch/rename/remove, window membership, indicators and reload restoration; only implement missing behavior.
- [ ] **OS-203 — Audit system search.** Verify app/file/category/command discovery, keyboard navigation, empty/error states and safe command confirmation.
- [ ] **OS-204 — Complete notifications and tray.** Test grouping, dismissal, actions, persistence, live announcements and focus; remove any status that does not reflect real capability.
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
- [ ] **OS-503 — Complete documentation coverage.** Architecture index, local references, workflow capability records, current indexes, task receipts and contributor/release docs.
- [ ] **OS-504 — Exact-head CI, browser E2E and manual review.** All required checks pass on the commit intended for preview; inspect screenshots and browser errors.
- [ ] **OS-505 — Deploy review preview.** Publish exact commit to a non-production Cloudflare Pages branch; confirm URL access and served JS/CSS/SW hashes; record product-owner feedback.
- [ ] **OS-506 — Release only after approval and gates.** Follow `docs/development/release.md`, verify bundle/checksum, production hashes, smoke and rollback. Keep issue #37 open until its own workflow acceptance is complete.

## Blockers and deferrals

- GitForge pipelines/runners are not inspectable until GitForge CLI/API authentication is available. GitHub Actions checks are passing on the baseline; this is not a claim that GitForge CI passed.
- Cross-device sync, SSO, native OS, Linux guest/ISO, arbitrary WASM/WASI and general AI agent behavior remain separate tracks from this browser-first plan.
- Physical-device certification and manual screen-reader acceptance require actual target devices/assistive technology and must not be reported as simulated or complete from desktop automation.

## Progress receipt

2026-12-14 — Refreshed main at `35c6625`; main CI/CodeQL pass. Audited persona/theme source and official platform HIGs. Created the phased plan and task ledger. First theme slice adds the KDE Plasma migration alias and persona, ChromeOS palette/shelf, seven OS-inspired light palettes plus six dark pairs, AAA contrast coverage, and separates Windows Mica-like persistent chrome/Acrylic-like flyouts from macOS Liquid Glass. Focused tests: 87 passed; changed-file ESLint and `git diff --check` passed using the shared old dependency tree. The terminal test could not load `sql.js` WASM through the temporary dependency symlink; run exact-head GitHub CI for authoritative validation. Full CI/browser visual inspection and Cloudflare preview remain open. Implementation SHA, screenshot review and preview URL will be appended after those gates.
