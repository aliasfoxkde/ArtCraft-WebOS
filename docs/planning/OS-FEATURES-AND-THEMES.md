# OS features and theme modernization plan

Status: active; initial research complete<br>
Last reviewed: 2026-12-14<br>
Owner: WebOS maintainers<br>
Research: [OS features and theme fidelity research](../research/OS-FEATURES-AND-THEMES-2026-12-14.md)<br>
Execution ledger: [active OS features and themes task](../tasks/active/OS-FEATURES-THEMES.md)<br>
Product gate: [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37); broader product direction: [platform issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13)

## Purpose and product boundary

Make ArtCraft WebOS a coherent, useful browser/PWA workspace with clearly distinguished desktop-inspired personas. Improve the real workflows a user can complete; do not claim native operating-system parity from styling, an app card, or an iframe launch. Keep the local-first browser MVP separate from the future native host, Linux guest/ISO, account/sync and general-purpose agent tracks.

The current source already contains a broad set of shell and app components. This plan therefore audits each existing workflow against user-visible behavior and failure handling before proposing another app or surface. Hardware values, network services, sync, permissions and app capabilities must come from real APIs and visible state; no decorative control may pretend to work.

## Current evidence

- Current main is `2272a1415f60b3037b2f12f12abbc9f5c8eed126`, after protected merge of PR #106. Exact-head CI/E2E `49324747804`, CodeQL `49324747753`, post-merge CI `49333232378`, and CodeQL `49333232170` passed. The current main release and quality checkpoint is in the linked [session receipt](SESSIONS.md#2026-12-14--theme-migration-and-release-workflow-checkpoint).
- Original PR #102 unique theme work is migrated and rebased on `feat/os-themes-polish-v0-6-7-2026-12-14` (15 commits ahead). Replacement PR #107 is open at `57aab3b2362e7fe719c629e3816e96c948756355`; exact-head checks are pending. Local clean install, final-pin 106-file/1,719-test CI, production build, and Aegis v0.6.7 scan passed. Aggregate coverage is 98.78% statements, 94.85% branches, 99.03% functions, and 99.86% lines. The local browser sweep did not complete: Chromium's page-target CDP stopped responding after navigation on both this branch and the clean main build; no screenshot/E2E pass is claimed. The exact new PR head still needs hosted E2E and screenshot review.
- Aegis PR #313 is merged at `2eee98d8ca72c7bf6e8a4622414ef0615d2222aa`; tag `v0.6.7` points to that commit. Protected fix PR #314 is merged at Aegis main `f13cbf83690c8b6e30799fc9468a3e33e11ec46c`; post-merge CI `49332852234` and Security `49332852250` passed. Corrected release run `49336580374` passed; all release asset checksums verified, and the custom manifest matches tag/commit and builder. ArtCraft is now pinned to v0.6.7 and its scanner-generated baseline passes scan and fresh `--check` at 1,477 findings with zero moved fingerprints.
- Reviewed `origin/main` `35c6625f09f98220351b4bceecc98b53b83f4940`. Main CI run `49152549508` and CodeQL run `49152549462` passed. GitHub currently has one draft long-range PR (#96) and open product issues #13, #16, #18, #19, #21 and #37. These are a baseline snapshot, not a substitute for refreshing state before merge/release.
- Existing modules include window management/snapping, taskbar, Start/search, task views/screens, Calendar, notifications, mobile navigation/drawers, Camera, Recorder, Calculator, Files, Browser, Settings and local IndexedDB storage. Audit acceptance and limitations for each in the feature matrix below.
- Theme/persona research found six personas mapped to seven broad presets. Windows, macOS, GNOME and Android mappings are largely generic palette choices; the `bsd` id is described as a tiling window manager; and Windows and macOS share a single glass treatment. The focused evidence and external references are in the linked research report.
- GitForge CLI reports no authentication token. On this Node/Vite app, `gitforge check --fast` cannot run its Cargo metadata checks; on Aegis's Cargo workspace, `gitforge check --full` passed formatting but rejected workspace Clippy/tests with exit 75 because they must use the managed host queue. Do not bypass queue admission. GitHub Actions remains the authoritative available gate; local GitForge validation is blocked until supported authentication/queue access is available.

## Delivery phases

### Phase 0 — Baseline, ownership and measurements

1. Refresh main, branches, PRs, issues, required checks, release and deployment. Inventory source modules, public workflows, permissions, PWA behavior and existing end-to-end assertions.
2. Create a capability matrix with `Implemented`, `Verified`, `Limited`, `Planned` or `Unsupported` for the browser/PWA runtime. For each row record a real user task, platform limitation, persisted result, error/recovery behavior and evidence.
3. Capture baseline tests, coverage, lint, Aegis, CodeQL, docs navigation, E2E screenshots and release asset hashes. Preserve unrelated worktrees and browser artifacts.

**Exit:** every product claim has a source and a test/evidence status; unverified launch-only features are labeled Limited, not complete.

### Phase 1 — Correct persona and theme foundations (current)

1. Establish supported persona taxonomy: Windows 11, macOS, GNOME, KDE Plasma, Android, ChromeOS and Omarchy. Keep the old persisted `bsd` id as a compatibility alias for KDE until a deliberate migration policy is approved; it must resolve without losing profile settings.
2. Separate platform behavior from color theme. A persona defines window controls, panel/taskbar, navigation, density, typography and transient/persistent surface behavior. A theme defines semantic color roles, light/dark appearance, wallpaper and contrast-safe surfaces. User overrides remain reversible.
3. Build accurate, original presets for each persona using official platform guidance. Do not copy vendor wallpapers, fonts, icons or other protected assets. Include coherent light/dark variants and system appearance only after mode change, media query, saved override and OS-persona switching behavior are specified and tested.
4. Define semantic tokens for canvas, window, elevated surface, transient flyout, selected state, inactive window, accent, focus, danger, divider, text and muted text. Test color compositing against wallpapers/transparency and add forced-colors/contrast-preference fallbacks. Keep a static tested fallback for browsers without newly available color APIs.
5. Rework all shell surfaces per persona: window titlebar/buttons, taskbar/shelf/dock/panel, launcher, menu/flyout, quick settings/notification tray, settings, app store, dialogs and focus states. Avoid changing only corner radii while leaving system surfaces generic.
6. Add persona/theme cards that preview the actual shell surface, mark the active look accessibly, and explain the material differences in plain language.

**Exit:** every persona has an evidence-linked design brief, complete light/dark token set, zero stored-id regressions, 7:1 normal-text contrast target for supported theme text, appropriate non-text contrast, reduced-transparency fallback, keyboard support, and visually inspected desktop/tablet/phone screenshots. Independent design/spec and code-standard reviews score at least 8/10.

### Phase 2 — Dependable workspace and window management

1. Verify create/focus/minimize/maximize/restore/close/resize, snapping, keyboard shortcuts, z-order, focus rings and touch interaction across input types and viewport classes.
2. Audit virtual desktops/screens: switching, per-desktop window membership, taskbar indicators, create/remove/rename and recovery after reload. Only implement whichever behaviors are missing from actual source.
3. Audit launcher/search across app names, categories, installed state, recent files and commands. Add a command palette only where it reduces steps and can expose safe, typed commands with user confirmation for destructive actions.
4. Audit notification center and system tray: grouping, dismissal, actionable items, keyboard/screen-reader announcements and persistence. Every system indicator must describe a real state.
5. Add clear session recovery for interrupted reloads and restored workspace state, preserving the explicit local browser-profile boundary.

**Exit:** E2E covers independent windows, keyboard and pointer input, desktop switching, reload restoration, error boundaries, notifications and a representative narrow-device flow; no simulated OS service is presented as real.

### Phase 3 — Files, documents and app handoff

1. Complete the local Files workflow: navigate, search, filter by type/date, sort, create/rename/move/copy/delete, previews, upload/download, storage quota and accessible empty/error states.
2. Verify real byte round trips for supported text, image, audio, video and document workflows; make media organization discoverable without duplicating stored data.
3. Define app open-with/save-back behavior by app capability. Test the app-to-shell bridge, size/type validation, origin and window checks, cancellation, timeout, offline and failure recovery. Distinguish embedded external apps from first-party apps.
4. Verify full backup/restore from a clean browser profile, including conflict handling, quotas, interrupted writes, unsupported data and rollback. Preserve excluded browser credentials and third-party origin data.
5. Audit installed app list, updates, versions, upstream provenance and permissions. An app is “supported” only at the integration level proven by end-to-end evidence.

**Exit:** representative user workflows persist correctly through close/reopen, reload, export/import and clean-profile restore. No app registration is treated as workflow proof.

### Phase 4 — Common utilities and safe device capabilities

1. Review Camera, Voice Recorder, Calculator, Calendar, Weather, Photos, Notepad and Terminal for incomplete workflows and genuine data sources. Improve existing tools before adding duplicate apps.
2. Add missing utilities only after a workflow is identified (examples to evaluate: clock/timers, clipboard history with privacy controls, archive extraction, screenshots, tasks/reminders and a media organizer).
3. Route camera/microphone/file access through browser permission prompts and show permission state, denial recovery and data locality. Do not invent battery, brightness, network throughput or device status when the browser does not provide it.
4. Keep AI provider setup optional; any AI command must disclose the destination/context, enforce typed capabilities and consent, support cancellation and remain off when no real adapter is configured.

**Exit:** each utility has an owner, data-flow note, working success and denied/error paths, test seam and explicit browser support boundary.

### Phase 5 — Responsive, accessible and resilient daily use

1. Test reflow and navigation changes by available window width and height, not device labels. Include phone portrait/landscape, tablet, foldable-like aspect ratios, desktop resize, 200% zoom and touch/keyboard/pointer/stylus paths where available.
2. Audit WCAG 2.1 A/AA across supported workflows and pursue applicable AAA criteria, with AAA text contrast as a theme gate. Include screen-reader/manual checks; contrast scores alone are not a conformance claim.
3. Verify reduced motion, forced colors, increased contrast, text scaling, focus visibility, accessible names, live-region behavior, target sizes and non-color state cues.
4. Audit offline PWA install/update/reload behavior, cache freshness, stale version recovery, data quota and clear-site-data warnings. Keep the browser-native fallback story honest.
5. Validate camera/mic and storage prompts with actual browser permissions; physical-device certification remains a separately recorded task.

**Exit:** all blocking accessibility findings are fixed; browser E2E and manual assistive-technology checks pass for the declared support matrix; offline/reconnect tests assert user data and service-worker version state.

### Phase 6 — Maintainable architecture and quality

1. Keep OS core, UI shell and apps separated; extract modules only when an identified ownership/testability problem warrants it. Avoid a broad rewrite or new framework as a proxy for progress.
2. Keep strict linting and Aegis/CodeQL/security/dependency checks. Fix findings; never lower coverage floors or edit scanner baselines to hide findings.
3. Raise statement, branch, function and line coverage toward 99% with behaviorally meaningful tests. Preserve coverage floors and prioritize risk-heavy persistence, permissions, state migration, error recovery and user workflows. Do not add trivial tests solely to inflate aggregate numbers.
4. Make documentation coverage measurable: every source module appears in the architecture index, all local links and path references resolve, each workflow has a current capability/status record, and every active task has acceptance evidence.
5. Review GitHub Actions permissions, pinned actions, artifact provenance, dependency review, cache keys, release conditions, concurrency and deployment environments. Compare GitHub and GitForge behavior with live evidence; do not enable runners or alter protection policies without review.

**Exit:** zero lint warnings, current security gates pass, E2E has no unexpected failures, coverage is at or above 99% on all four metrics or a reviewed risk-based exception is documented, documentation link/index checks are 100%, and no new issue lacks an owner and next action.

### Phase 7 — Preview, release and measured pilot

1. Build from the exact reviewed commit and push a preview branch. Verify preview URL access, browser behavior, console/network errors, theme matrix screenshots, PWA metadata and asset hashes.
2. Ask the product owner to review the preview and record requested changes in the task ledger before release. A preview URL alone is not production approval.
3. Pass exact-head CI, E2E, Aegis, CodeQL, accessibility and docs gates; verify branch protection, review requirements and release credentials.
4. Publish the versioned GitHub release, deploy production, compare served JS/CSS/SW hashes to the reviewed build, and run post-deploy smoke/rollback checks.
5. Report known limitations, browser matrix, data boundary, recovery instructions and unresolved upstream app integrations. Keep issue #37 open until its own acceptance is fulfilled.

**Exit:** exact release SHA, current green checks, release artifact/checksum, production asset hashes, runtime smoke, rollback path and product-owner acceptance are recorded.

## Prioritization

1. **P0:** accurate current capability matrix; theme/persona corrections; complete Files/backup/recovery workflows; browser E2E and current release/deploy verification.
2. **P1:** task/workspace management, notifications/quick settings using real state, accessible system search, responsive device input and offline reliability.
3. **P2:** additional utilities and app ecosystem only when they close a measured workflow gap.
4. **Separate roadmap:** SSO/OIDC and optional sync, native host, Linux guest/ISO, arbitrary WASM/WASI and general AI-agent platform. These require separate threat models and release gates.

## Improvement rubric

Score each shipped improvement from 0–10 on user task completion (25%), platform-pattern fidelity (20%), accessibility (20%), resilience/privacy (15%), visual fit/finish (10%) and maintainability/documentation (10%). A change is review-ready at a weighted 8/10 or higher, with no zero on security, accessibility or recovery. A theme needs visual inspection in the real shell at desktop and mobile sizes. A feature needs a behavior test and an E2E receipt when it changes a user workflow.

Coverage targets are measured from the current exact commit, never inferred. The destination is at least 99% statements, branches, functions and lines for source covered by Vitest, while preserving every existing ratchet. If generated/vendor/platform-bound code makes a metric materially misleading, propose a reviewed exclusion with separate risk coverage; do not silently lower the whole-project target.

## Risks and controls

- **False platform parity:** describe browser-hosted patterns as inspired personas; keep browser/native/iframe limits visible.
- **Theme regressions:** pair each color change with contrast tests, compositing tests, forced-colors checks and a screenshot review.
- **Profile breakage:** preserve legacy persona/theme ids and test old persisted data before changing labels or defaults.
- **Scope spread:** no new app before its workflow, upstream status, data boundary and acceptance test are identified.
- **Deployment/access failure:** preview may be access-controlled; verify authentication and served assets before claiming it is reviewable. No production deploy on a failing gate or unverified credential.
