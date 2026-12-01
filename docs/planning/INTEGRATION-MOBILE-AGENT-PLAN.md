# WebOS integration, mobile UX, and architecture plan

**Status:** Proposed implementation plan. This commit does not change runtime code.<br>
**Audit snapshot:** 2026-11-30<br>
**Repository:** aliasfoxkde/ArtCraft-WebOS<br>
**Working branch:** plan/webos-mobile-unkernel-page-agent

## 1. Executive decisions

ArtCraft WebOS should evolve as a local-first, adaptive workspace with optional runtime extensions. Do not turn the browser shell into a Linux emulator host, an unrestricted browser automation surface, or a desktop-only UI compressed into a phone viewport.

Keep four concerns separate:

1. **WebOS shell and app platform:** React/Vite shell, app registry, local state, IndexedDB-backed Files disk, app lifecycle, and the existing scoped iframe bridge.
2. **AI orchestration and authorization:** one provider-neutral model router plus a WebOS-owned capability and approval broker. Model output is an untrusted request, not permission.
3. **Page Agent adapters:** optional DOM/browser automation. The in-page library and browser extension are separate modes with different capabilities and support constraints.
4. **Unkernel guest runtime:** optional Linux guest running in a Web Worker, with its own disk, lifecycle, network policy, and resource budget. It is not a replacement for the WebOS shell or its state reducer.

**Recommended delivery order:** complete the local-first productivity milestone in [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37); modernize the phone/tablet shell; evaluate the recovered Page Agent integration in merged [PR #54](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/54) for an explicitly scoped optional pilot; then prototype Unkernel as a separate Linux Workspace app. Neither Unkernel nor Page Agent should be a P0 dependency for the browser-first productivity beta.

## 2. Repository audit: current state and findings

This is a source review of the default branch and available GitHub history. It is not a local build, runtime profiling session, real-device test, or penetration test. Findings below distinguish observed code from proposed validation.

### 2.1 Foundations to preserve

- **React/Vite client-rendered shell.** The README and browser documentation correctly describe a browser/PWA workspace, not a native OS.
- **OS state and app lifecycle.** The reducer/context in **webos/src/os/state.jsx** owns window lifecycle, settings, theme/persona and app state. **webos/src/os/registry.js** centralizes bundled, installed and user-defined apps.
- **IndexedDB-backed local files.** **webos/src/os/db.js** is the storage foundation. Local-first behavior and portability are already product requirements.
- **Scoped app bridge.** **webos/src/os/bridge.js** validates message type and origin; **EmbedFrame.jsx** also checks that the message came from the expected iframe window. Path containment rejects traversal and absolute paths, and file writes have a 64 MiB cap. Preserve these controls and expand their contract tests.
- **Per-window error isolation.** The shell contains rendering failures rather than unmounting the entire workspace.
- **Quality infrastructure.** The repo has strict ESLint, Vitest coverage ratchets, accessibility/contrast checks, docs coverage/reference checks, a browser E2E sweep, Aegis and CodeQL. Extend these gates rather than weakening them.
- **Mobile foundations.** There is an auto/desktop/mobile preference, mobile drawer, full-screen mobile windows, Home FAB, Android persona and a basic mobile-layout E2E phase.
- **Existing roadmap.** Issue #37 is the near-term local-first productivity beta; issues #18 and #21 describe the AI capability broker and provider-neutral model router; issue #13 is the broader platform roadmap.

### 2.2 High-value codebase improvements

| Priority | Area | Observed shape | Recommended direction |
|---|---|---|---|
| P1 | Shell orchestration | **webos/src/App.jsx** is about 640 lines and owns shell state, menus, desktop interaction and window composition. | Split by stable user-facing responsibility after mapping event/data flow: desktop surface, window host, shell overlays and navigation controller. Avoid one-file wrappers. |
| P1 | OS state | **webos/src/os/state.jsx** is about 630 lines and combines a large reducer, persistence, app/window operations, appearance and mobile detection. | Separate window manager, app catalog, preferences/appearance and persistence behind stable interfaces. Keep one explicit shell-facing facade; UI modules must not write directly to storage. |
| P1 | Mobile presentation | Mobile is derived from coarse pointer or width below 700 px. Windows become full-screen, but the primary navigation still resembles a desktop taskbar/FAB. | Add phone/tablet/desktop presentation modes. Treat phones as single-foreground-app workspaces; retain floating windows on desktop and optionally on larger tablets. |
| P1 | Viewport and safe areas | The viewport meta is basic; shell sizing uses fixed heights and offsets; mobile has only a few breakpoint overrides. | Add safe-area handling, dynamic viewport sizing, keyboard/visual-viewport handling and tested layout tokens. |
| P1 | App trust and permissions | **EmbedFrame.jsx** grants fullscreen, clipboard, camera, microphone and autoplay through a common allow string. There is no clearly enforced per-app capability declaration at this call site. | Add validated per-app capability declarations; derive iframe Permissions Policy from the allowlist. Evaluate sandboxing app-by-app rather than applying a blanket flag that may break trusted apps. |
| P1 | Persistence and recovery | State uses multiple localStorage keys and Files uses IndexedDB. Backup/restore is already P0 in issue #37. | Make export/import versioned and integrity-checked; add migrations, staged/atomic restore, quota recovery and explicit exclusions for third-party origin-owned data. |
| P2 | Styling structure | **webos/src/styles.css** is a single roughly 1,500-line stylesheet mixing tokens, shell, settings, app surfaces, personas and responsive rules. | Establish CSS layers and feature ownership; extract by durable responsibility. Keep design tokens centralized. |
| P2 | Embedded app lifecycle | **Window.jsx** and **EmbedFrame.jsx** mix generic iframe lifecycle, bridge behavior, FireCraft-specific messaging and save/export paths. Some error paths are silent. | Separate generic app lifecycle from app-specific adapters. Surface save/export failures and add timeout/abort semantics. |
| P2 | Chat and AI | **Chat.jsx** selects an adapter from local storage and ships with an echo/no-model adapter. The real provider router is tracked in issue #21. | Build the model router once; reuse where protocols fit, but keep Page Agent browser authorization separate from model credentials. |
| P2 | App registry | Built-in, installed and custom apps share registry/state paths. Registry version synchronization is tested. | Define a validated manifest with runtime kind, presentation support, origin, data scope, publisher/trust and capabilities. |
| P2 | Documentation drift | Some planning docs contain historical snapshots; newer issues clarify current P0/P1 scope. | Keep issue #37 as the near-term source of truth and update the plan, progress board, sessions and docs index as changes land. Reconcile stale metrics instead of copying them forward. |

### 2.3 Specific correctness/security checks

1. **Iframe Permissions Policy:** every iframe currently receives a common allow string. Verify which apps need each capability; grant the minimum per manifest and test the generated policy.
2. **Iframe sandbox compatibility:** the iframe has no sandbox attribute. Assess storage, navigation, popups, downloads and WebAssembly needs per app before tightening it.
3. **Bridge target origin:** the bridge request helper uses a wildcard target origin despite comments describing a known host origin. Require an explicit target origin and test navigation/race behavior. Do not weaken existing origin/source/path checks.
4. **Provider URL policy:** Page Agent prototype validation accepts HTTP(S). Future production policy should allow plain HTTP only for explicit loopback endpoints and require HTTPS for remote providers.
5. **Async error visibility:** autosave/export and some persistence paths suppress errors. Distinguish an expected missing file from an actual failed save; expose actionable status and recovery.
6. **Mobile viewport math:** do not assume window.innerHeight is the stable visible viewport while browser chrome or the soft keyboard is changing. Use dynamic viewport units and visualViewport where needed.
7. **Touch gesture lifecycle:** handle pointercancel, lost pointer capture, unmount and orientation changes. Do not bind desktop drag/resize to phone interactions by default.
8. **Storage boundary:** no guest process or remote agent should receive raw access to WebOS IndexedDB or all Home/Apps content. Use explicit import/export or capability-mediated access.

## 3. Unkernel integration

Reference: [pithings/unkernel](https://github.com/pithings/unkernel)

### 3.1 Correct product role

Unkernel is a genuine Linux guest runtime compiled to WebAssembly. It provides a Linux kernel, scheduler, memory management, filesystems and network stack, and runs a supported ARM64 userland. Its SDK can be embedded in a web app, run the guest in a Web Worker, and persist a separate guest disk through browser storage such as IndexedDB/OPFS. It is a Linux Workspace runtime, not a new WebOS shell kernel.

Do not replace **webos/src/os/state.jsx**, the app registry, the WebOS Files disk or the existing **wosh** terminal. The current terminal is a WebOS shell with its own command language and WASM utilities. Keep it as the fast, low-cost default. Add a separate **Linux Workspace** app first; consider a Terminal mode selector only after that app is stable.

### 3.2 Proposed architecture

WebOS shell → Linux Workspace app → LinuxWorkspaceController → Unkernel SDK adapter → Web Worker guest → terminal/PTY UI and separate guest disk. Any interaction with host files, downloads, network or devices must cross an explicit WebOS capability bridge.

The React app should see a small typed contract only: start, status, open terminal, write input, resize terminal, stop, export/restore disk and report errors. Do not expose arbitrary guest methods to unrelated apps.

### 3.3 Runtime and worker policy

- Start with one guest CPU and worker execution. Treat SMP as an optimization experiment, not a launch requirement.
- Unkernel documents that multi-CPU browser execution requires a worker and cross-origin isolation. WebOS currently serves many third-party iframe apps and does not configure global COOP/COEP. Do not add isolation headers globally without testing every embed and browser capability.
- If SMP matters later, evaluate a dedicated isolated origin or opt-in isolated route. Keep a single-CPU fallback.
- Detect WebAssembly, Web Worker, IndexedDB/OPFS, WebGL/WebGPU and cross-origin-isolation requirements at launch. Report exact unsupported reasons and offer the existing WebOS Terminal.
- Never run the guest on the main UI thread. A guest failure must not freeze the shell.
- Add explicit stop/restart lifecycle; terminate workers and release resources when the app closes.

### 3.4 Filesystem, persistence and security

- Give Linux Workspace its own named guest disk. Never mount the WebOS virtual disk wholesale.
- Start with an empty disk or known distribution image and a documented quota.
- Transfer files only through explicit user-triggered import/export, with path validation and byte limits.
- Add guest-disk backup only after WebOS backup/restore is complete. Include integrity, runtime version, migration and recovery behavior.
- Default guest networking to off for the first proof of concept. Enable only through a visible setting and explicit proxy choice. Unkernel's browser networking uses a Wisp-style proxy; disclose the proxy's trust and visibility implications.
- Request hardware APIs individually. Never pass USB, serial, Bluetooth, microphone or camera access merely because Unkernel can support it.
- Bound guest memory, CPU count, disk, startup time, log volume and concurrent instances. Add safe mode, disk reset and interrupted-boot recovery.

### 3.5 License gate

The fetched Unkernel package metadata declares **MIT AND GPL-2.0-only**, while its README describes the SDK as MIT-licensed and the repository includes separate license/third-party material. Treat this as a release-blocking clarification, not a settled interpretation. Before redistributing a bundled kernel/WASM artifact, verify the exact obligations, source availability, notices and distribution arrangement. Keep the guest artifact separable from the WebOS shell, retain upstream notices and obtain legal review for the intended distribution model.

### 3.6 Unkernel milestones

**U0 — compatibility spike**
- Evaluate the upstream minimal browser demo in an isolated branch.
- Record package version, artifact sizes, boot time, memory, browser support, worker behavior, disk persistence and shutdown.
- Test current WebOS hosting headers; do not change global headers.

**U1 — Linux Workspace shell**
- Build a minimal app using a worker, one CPU, one terminal session and a persistent isolated guest disk.
- Add start/stop/restart, boot status, crash detail and disk reset.
- Keep network and hardware passthrough disabled.
- Prove the shell remains responsive under guest load.

**U2 — controlled file exchange**
- Add explicit import/export with size limits, type handling, path containment and transfer confirmation.
- Test interrupted transfer, quota failure, corrupt guest disk and WebOS backup interaction.

**U3 — optional network and desktop**
- Add network only after proxy disclosure and DNS/routing review.
- Evaluate desktop graphics separately from terminal support.
- Add conservative mobile CPU/memory profiles; do not claim all phones can run a full guest desktop smoothly.

**Exit criteria:** off-main-thread execution, clean stop, persistent isolated disk, no direct WebOS file access, measured resource budgets, graceful browser fallback and license approval.

## 4. Page Agent integration

References: [Alibaba Page Agent](https://github.com/alibaba/page-agent), [extension API](https://github.com/alibaba/page-agent/blob/main/packages/extension/docs/extension_api.md), [limitations](https://alibaba.github.io/page-agent/docs/introduction/limitations/).

### 4.1 Keep two modes distinct

| Mode | Strength | Hard limitation | WebOS role |
|---|---|---|---|
| PageAgent.js library | Runs in the current page; useful for DOM tasks in a WebOS-controlled page. | Only the page where it is embedded; DOM-driven, no screenshots/vision; cannot inspect cross-origin iframe internals. | Optional same-page assistant for specific first-party workflows, behind WebOS-owned tools and permissions. |
| Page Agent extension | Coordinates browser tabs and performs browser-level navigation/tasks. | Requires user installation and a user-supplied token; broad browser permissions; official API is for normal browser windows, not installed PWA windows. | Opt-in desktop-browser research/automation, not a phone/PWA capability. |

Do not inject third-party scripts into arbitrary websites or restore the removed same-origin HTML proxy. That proxy was removed because untrusted remote HTML under the WebOS origin could reach shell storage and bridges. Preserve the honest embed/cross-origin iframe/external hand-off model in **docs/architecture/browser.md**.

The Page Agent extension cannot access remote content inside WebOS Browser's cross-origin iframe. Its token authorizes the extension bridge, not arbitrary iframe DOM access.

### 4.2 PR #20 disposition (completed)

[PR #20](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/20) was closed as superseded on 2026-12-01. The proxy removal shipped in #26; the unique Page Agent panel/bridge implementation and tests were recovered, reviewed, and merged in #54. The unique AI-first architecture document remains on the preserved `codex/ai-first-page-agent` branch for a separate product decision. See the [dated repository closeout audit](../research/GITHUB-STATE-AUDIT-2026-12-01.md).

Do not reopen PR #20. Revisit the preserved architecture document only as part of a new, explicitly scoped product decision; the remaining provider router and capability broker are tracked by issues #21 and #18.

### 4.3 Provider and authorization architecture

AI Workspace / Browser Agent UI → WebOS AI task coordinator → provider-neutral model router (issue #21) + Page Agent adapter (in-page or extension) + WebOS capability/approval broker (issue #18) + audit/status UI.

- Reuse one provider-neutral model/router contract where possible. Do not create a provider profile store for every AI feature.
- Keep Page Agent browser authorization separate from model credentials.
- API keys remain memory-only initially; never write them to localStorage, IndexedDB, chat history, logs, backups or sync.
- Keep the extension token only in the exact origin-local slot required by the official API. Never sync it. Disclose that scripts on the same origin can read origin storage.
- Require fresh page-content disclosure before each task. Show task, adapter mode, target scope and configured provider host/model.
- Do not use Page Agent's demo/testing API for production. Upstream terms describe it as evaluation-only and warn against sensitive/confidential page data.
- Cleaned DOM is not reliable redaction. Do not run on password, payment, financial, health or confidential business pages.
- A system prompt is not an authorization control. Restrict WebOS tools at the broker, validate schemas/capabilities and require point-of-action confirmation for externally visible or destructive operations.
- Keep extension mode opt-in and window-scoped. Keep initial tab excluded and experimental all-tabs disabled unless separately reviewed.
- Require HTTPS for remote providers. Allow HTTP only for explicit local loopback. Reject URL credentials, queries and fragments.
- Cancellation must settle correctly. Do not mark the UI idle merely because Stop was clicked while the task may still be unwinding.

### 4.4 UX and platform disclosure

- Put the feature in AI Workspace as a separate Browser Agent mode, not an always-on assistant.
- Show extension detection/version, normal-tab versus installed-PWA status, provider/model, and tab scope.
- In standalone PWA mode, disable extension execution and explain how to open WebOS in a normal browser tab.
- Do not advertise iOS/Android extension support without current upstream/browser confirmation. The in-page library is not a substitute for extension multi-tab support and cannot control cross-origin frames.
- Keep normal navigation, copy/share and manual app actions usable without the agent.

### 4.5 Page Agent milestones

**P0 — Page Agent recovery (complete):** the proxy removal shipped in #26 and the recovered Page Agent panel/bridge shipped in #54. The unique architecture document remains on a preserved branch; do not rebase the closed #20 draft.

**P1 — safe desktop pilot:** explicit opt-in for normal browser windows; provider/task disclosure; fresh consent; token disconnect; provider validation; Stop/disconnect states; research/navigation first. Do not advertise unattended purchases, payments, account changes, publishing or messaging.

**P2 — provider router and OS tools:** complete issue #21 before sharing provider configuration; implement issue #18 capability registry/approval model before exposing write-capable tools. Tool contract includes stable ID/version, schema, capability, data scope, risk tier, timeout/cancellation, idempotency and audit.

**P3 — first-party DOM workflows:** add PageAgent.js only to specific first-party pages that need it; prefer semantic app tools over broad access to the shell DOM; never assume access to cross-origin Craft apps.

**Exit criteria:** no persisted provider secret, clear task-level disclosure, token never synced, PWA path correctly blocked, cancellation settles, scope visible, write actions cannot bypass the WebOS broker and behavior has automated coverage.

## 5. Mobile-first / Android-and-iOS-like UX

### 5.1 Adaptive shell, not a shrunken desktop

Retain the current desktop experience and introduce a genuine phone presentation.

- **Phone:** one foreground app at a time; native-feeling top app bar; persistent bottom navigation/home affordance; app drawer/search; recent-app switcher; clear Back navigation; bottom sheets for contextual actions. Hide resize handles, floating-window drag affordances and dense taskbar controls.
- **Tablet/foldable:** adaptive navigation rail or bottom bar, optional split view and multi-window only when viewport/input make it useful.
- **Desktop:** keep the window manager, taskbar, snapping, desktop icons, widgets and drag workflows.

Do not use user-agent sniffing. Use responsive layout and feature detection for pointer, hover, viewport, standalone display mode and input. Preserve the explicit Auto/Desktop/Mobile preference.

### 5.2 Navigation and interaction model

Implement a small explicit navigation state machine:
- Home/workspace
- Foreground app route
- Recent apps/task switcher
- App drawer/search
- System surfaces (notifications, quick settings, widgets, settings)
- Back stack and dismissible sheet

On phones, represent running apps as cards in Recents rather than minimized desktop windows behind a taskbar. Preserve app state while switching. Back should dismiss a sheet/dialog first, navigate inside the app second, then return to workspace. Do not steal browser back navigation without a clear history contract.

Touch gestures need accessible button equivalents. Desktop drag-to-resize remains desktop-only. Gestures must handle cancellation and never trap navigation.

### 5.3 Platform-safe viewport foundation

- Update viewport declaration for edge-to-edge layouts using viewport-fit=cover.
- Use CSS env safe-area inset values on all four edges.
- Prefer dynamic viewport units (dvh, with vh fallback); do not assume 100vh equals the visible phone viewport.
- Observe visualViewport for soft-keyboard changes where editor/chat surfaces need it. Avoid globally resizing all surfaces when only one app needs it.
- Test browser chrome collapse/expand, keyboard open/close, orientation changes, notches, home-indicator and standalone mode.
- Add minimum touch target tokens (aim for 44–48 CSS px for primary controls), visible focus and reduced-motion/reduced-transparency support.
- Keep one clear scroll owner per screen and lock background scroll while a mobile sheet/drawer is open.

### 5.4 App adaptation

Audit first-party and Craft apps individually; shell responsiveness does not prove app responsiveness.

Priority:
1. Settings, Files, Browser, Chat, Notepad and Terminal.
2. Documents/PDF/spreadsheets and creative apps.
3. Store, widgets and secondary utilities.

For each app record supported phone/tablet/desktop modes, toolbar behavior, minimum usable width, one-column fallback, touch/keyboard behavior, file hand-off, keyboard/viewport behavior and offline/unsupported states. Heavy canvas/WebGL/WASM apps need an honest minimum-device profile and graceful reduced-performance/unsupported state.

### 5.5 Personas and testing

The current personas include Android but not iOS. Treat personas as visual presets, not feature gates. Add an iOS-inspired preset only if it improves the adaptive shell without forking app behavior. Share design tokens across personas; do not create a separate stylesheet per device.

Minimum matrix:
- phones: 320, 360, 390, 414–430 CSS px;
- tablets: 768 and 820 CSS px, portrait and landscape;
- desktop: 1280 px and wider;
- iOS Safari tab and installed PWA; Android Chrome tab and installed PWA;
- reduced motion, larger text/zoom, theme contrast and screen readers;
- touch-only, mouse/trackpad and keyboard;
- soft keyboard, browser address-bar collapse, orientation, notch and home indicator;
- offline, quota errors and long-running apps.

Use Playwright device projects for repeatability, then a real-device smoke pass for iOS Safari and Android Chrome. Emulator success is not proof of PWA lifecycle behavior.

**Exit criteria:** no horizontal overflow at supported sizes; primary actions work without hover; app switch/Back are predictable; safe areas and keyboard do not cover controls; core flows work in standalone mode; accessibility and E2E gates remain green.

## 6. Cross-cutting architecture improvements

### 6.1 Versioned app manifest

Before adding more app/runtime types, define a versioned manifest with app ID/version/entry, runtime kind, supported presentation modes, origin/publisher/trust tier, data scope/storage namespace, capability list, resource profile and lifecycle hooks.

Runtime kinds should distinguish first-party React app, trusted external iframe, WebAssembly web app, WASI workload, Linux guest and native host app. Capabilities include file read/write, clipboard, camera, microphone, network, downloads, notifications and device APIs. Unknown fields/capabilities fail closed. A remote manifest is not proof of publisher trust.

### 6.2 One host capability broker

WebOS owns authorization. AI agents, embedded apps and guest runtimes request capabilities through the same typed broker, while their adapters remain runtime-specific.

Every operation declares ID/version, strict schemas, requester identity, data scope, risk tier, timeout/cancellation, idempotency, approval policy, audit record and typed error. Model prompts never authorize actions. Read-only operations can run after task start; reversible writes need preview/undo; externally visible/destructive actions need point-of-action confirmation.

### 6.3 Storage and backup

Issue #37 backup/restore is the foundation for mobile reliability and guest persistence.
- Version backup schema; include checksums and manifest.
- Stage imports; validate records/paths before replacing live state.
- Never execute imported code during restore.
- Handle duplicates, migrations, interrupted restore, corruption, quota exhaustion and rollback.
- Document excluded browser credentials and third-party origin-owned data.
- Keep secrets out of backups/sync.
- Add per-app namespace quotas before supporting more runtimes.

### 6.4 Shell and CSS decomposition

Apply the architecture skill's deletion test before splitting large files. A split is justified when one responsibility gains a smaller stable interface, not merely because a file is long.

Candidates: App.jsx shell composition/navigation, desktop surface/window host/overlays; state.jsx window manager/app catalog/appearance/persistence facade; styles.css tokens/base/desktop/mobile/app/accessibility layers; EmbedFrame generic lifecycle vs. app-specific adapters; registry manifest validation vs. built-in/external/custom catalogs.

Do not start by creating dozens of hooks or providers. Deepen one module at a time, test public behavior and keep changes local.

### 6.5 Observability and recovery

Add user-visible diagnostics for app launch/crash/slow-load, storage/quota/backup failures, browser capability support, guest boot/worker/storage errors, Page Agent connection/scope/task errors, and network/provider issues. Redact tokens, API keys, page text and file contents. Require user review before sharing diagnostics.

## 7. Delivery sequence

| Phase | Priority | Work | Exit gate |
|---|---|---|---|
| A. Baseline and reconcile | P0 | Refresh current main/CI/E2E and issue map; record the #20 closure and #54 recovery. | Closed PR is not reopened; baseline and acceptance aligned. |
| B. Local-first beta | P0 | Complete issue #37 backup/restore, storage recovery, core file/document workflows and support/privacy docs. | Fresh-profile acceptance, clean restore, CI/E2E and deploy verification. |
| C. Mobile shell foundation | P1 | Adaptive mode, navigation state, safe area/viewport/keyboard, app switching and touch contracts. | Mobile matrix passes; desktop unchanged. |
| D. Mobile app quality | P1 | Adapt core apps individually and test real-device paths. | Core workflows pass on supported phones/tablets. |
| E. Page Agent pilot | P1/P2 | Review the merged #54 adapter and propose any further work through issues #18/#21; keep disclosure, provider validation, lifecycle and extension limits explicit. | Consent, secrets, PWA and cancellation tests pass for any new scope. |
| F. AI platform contract | P2 | Complete issue #21 router and #18 capability broker. | Streaming, cancellation, credentials, approval and audit tests pass. |
| G. Unkernel spike | P2/P3 | Verify SDK/license/runtime; prototype one-CPU worker Linux Workspace. | Resource, isolation, disk, host-file and license gates pass. |
| H. App/runtime ecosystem | P3 | Manifest/capability enforcement, WASM/WASI/package trust, optional guest networking/desktop. | Conformance, install/update/rollback/revocation pass. |

Keep issue #37 as P0. Link Page Agent work to #21/#18. Create a dedicated Unkernel issue only after compatibility and licensing spikes establish feasibility.

## 8. Validation plan

### Existing WebOS gates
- Run **cd webos && npm run ci** for lint, coverage ratchet and production build.
- Run the repository E2E sweep after UI changes and inspect screenshots.
- Keep WCAG contrast, docs coverage, docs references, Aegis, Shellcheck and CodeQL gates unchanged.
- Update **docs/planning/webos-apps/ARCHITECTURE.md** whenever files under webos/src are added/removed; its module index is enforced.
- Write tests one vertical slice at a time; do not add suites for hypothetical behavior.

### Page Agent cases
- extension unavailable, missing/invalid token, API version mismatch, disconnect mid-task;
- PWA standalone window blocks extension run with clear guidance;
- fresh disclosure required every task;
- provider host/model visible; remote HTTP rejected; loopback HTTP intentionally allowed;
- API key absent from localStorage/IndexedDB/history/logs/backup;
- shell tab excluded; experimental all-tabs disabled;
- stop/unmount/timeout settles and clears busy state;
- task failure/retry/partial output/network loss;
- cross-origin iframe remains inaccessible and honestly described;
- no action bypasses the WebOS write/approval broker.

### Unkernel cases
- worker boot/failure; shell responsive under guest load;
- unsupported browser feature produces useful fallback;
- stop/restart releases worker/resources;
- guest disk persists/restores; interrupted/corrupt restore recoverable;
- WebOS Files inaccessible except explicitly imported;
- disk/memory/time/concurrency limits enforced;
- network/device access denied until granted;
- mobile profile conservative;
- production build bundles only intended pinned guest artifacts and required notices.

### Mobile cases
- device/viewport matrix above;
- open/close app, Home, Recents, Back, browser Back and orientation;
- soft keyboard with Chat, Files search, Settings, Browser address and Terminal;
- safe areas, sheets, drawer scroll lock, touch targets and reduced motion;
- offline and quota failures;
- no pointer-only controls in phone presentation.

## 9. Risks and decisions

| Risk | Impact | Mitigation |
|---|---|---|
| Unkernel resource use | Guest may consume browser memory/CPU and freeze or evict mobile tabs. | Worker, one CPU first, hard quotas, measured device matrix, off by default. |
| Cross-origin isolation | SMP needs isolation; global headers may break embeds. | Single-CPU first; evaluate dedicated isolated origin before global headers. |
| Unkernel license ambiguity | Package metadata and README differ; kernel distribution may carry obligations. | Exact artifact audit and legal review before bundling. |
| Page Agent extension permissions | User-authorized extension has broad browser access. | Opt-in, token disclosure, task scope, sensitive-page warning and disconnect. |
| Prompt injection | Page content is untrusted; model prompts cannot authorize actions. | Broker-enforced capabilities and point-of-action approval. |
| PWA platform gaps | Extension API does not support PWA windows; mobile support is not implied. | Disable unsupported mode; no mobile extension parity claims. |
| Iframe regressions | Craft apps have varied permission requirements. | Per-app policy, staged rollout, registry regression tests. |
| Scope creep | Runtime, AI, mobile and app ecosystem can delay productivity. | Issue #37 first; vertical slices and phase gates. |

## 10. First tasks for the next agent

1. Read root agent instructions, **docs/planning/HANDOFF.md**, **PROGRESS.md**, **SESSIONS.md** and **docs/planning/webos-apps/ARCHITECTURE.md**.
2. Verify current main, CI and E2E baseline; this source audit did not execute them.
3. Review the merged #54 adapter and the preserved AI-first architecture document; route new work through an explicit issue. PR #20 is closed and must not be reopened as the implementation source.
4. Complete issue #37 P0 acceptance unless the product owner changes priority.
5. For mobile, agree the navigation model and public test seams, then implement TDD vertical slices.
6. For Page Agent, build provider/capability contracts and disclosure before execution.
7. For Unkernel, finish U0 compatibility and license review before adding it to the product build.
8. Run gates, review against issue/spec and repo standards, update status/session docs and commit each coherent slice.

## 11. References

- WebOS: [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37), [issue #18](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/18), [issue #21](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/21), [issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13), [merged PR #54](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/54); [PR #20](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/20) is closed as superseded.
- [Unkernel](https://github.com/pithings/unkernel) and [npm package](https://www.npmjs.com/package/unkernel).
- [Page Agent](https://github.com/alibaba/page-agent), [extension API](https://github.com/alibaba/page-agent/blob/main/packages/extension/docs/extension_api.md), [limitations](https://alibaba.github.io/page-agent/docs/introduction/limitations/), [privacy/terms](https://github.com/alibaba/page-agent/blob/main/docs/terms-and-privacy.md).
- [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance).
- [Matt Pocock engineering skills](https://github.com/mattpocock/skills).
