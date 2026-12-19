# Upstream app update pipeline

**Status:** audit complete; execution active<br>
**Owner:** WebOS maintainers<br>
**Source:** request to add Tarahi and keep apps current while reducing manual builds, forks and hosting projects.<br>
**Research:** [Upstream app update architecture audit](../../research/UPSTREAM-APP-UPDATE-ARCHITECTURE-2026-12-19.md)<br>
**Related policy:** [Upstream app candidates](../../reference/upstream-app-candidates.md)

## Objective

Make application update behavior explicit and low-maintenance without running unreviewed upstream code in the shell origin, breaking app isolation, or falsely claiming apps are current. Use live upstream hosting only where the project documents and maintains it; for release-managed bundles, discover and verify updates automatically but land them as reviewed PRs.

## Current decisions and shipped slice

- [x] Add Tarahi as an optional Store app on its documented upstream GitHub Pages build.
- [x] Add a unique Tarahi entry-document URL for each new app window while preserving content-hashed static asset caching; live GitHub Pages returned HTTP 200 / `X-Proxy-Cache: MISS` for both canonical and unique-query requests.
- [x] Keep Tarahi on a separate cross-origin iframe with WebOS messaging/file bridge disabled and fullscreen as its only delegated browser feature.
- [x] Show “Refresh on launch” rather than claiming an unverified upstream version; disclose reload, download-save and persistence limits.
- [x] Remove 51 app rating/review pairs with no source evidence and remove “top rated” storefront ranking.
- [x] Replace 38 unverified `1.0`/`1.1` service version claims with “Version not verified.”
- [x] Default embedded apps to fullscreen only; retain explicit clipboard/camera/microphone/autoplay permissions on Blender Web and microphone/autoplay on SoundCraft.
- [ ] Complete current app inventory: source/maintainer, real version model, canonical URL, host/origin, license, frame policy, delegated capabilities, network/data behavior, bridge contract, asset size/hash, deployment ownership and rollback path.

## Execution phases

### Phase 1 — inventory and catalog truth

- [ ] Reconcile every `DEFAULT_APPS`, `STORE_APPS`, bundled plugin, and custom-app behavior into the three classes: upstream-hosted rolling; pinned release-managed; external service/bundled plugin.
- [ ] Verify release-managed current versions against live canonical GitHub releases and compare the exact deployed bytes where credentials allow.
- [ ] For external services, verify working launch route, frame policy, privacy/data behavior and actual version semantics. Remove or relabel catalog versions that are not software versions.
- [ ] Keep ratings absent until a real review source and collection method exist.
- [ ] Record exact unknowns and owner/action when live hosting or credentials cannot be verified; do not infer zero drift.

### Phase 2 — one app release manifest

- [ ] Define a schema for upstream repository, release channel, asset naming, owner override, checksum/signature policy, license, bundle-size class, target origin, cache strategy, PWA injection behavior, bridge protocol and smoke test.
- [ ] Prototype against one standard Craft app, Blender/R2, FireCraft, EffectCraft and one app with a non-default owner before converting all thirteen.
- [ ] Generate or consume the manifest from the release fetch script, registry version metadata and PWA cache injection.
- [ ] Replace cross-file parsing tests with schema and generated-output tests; assert every manifest row maps to exactly one installed/deployed app and no unmanifested package is fetched.
- [ ] Preserve current app versions and compare produced URLs, cache keys, licenses and deployment artifacts before changing the live release path.

### Phase 3 — scheduled update PRs

- [ ] Add scheduled and manual release discovery for stable upstream tags; ignore prereleases unless per-app policy opts in.
- [ ] Download candidate artifacts only in an isolated job; validate tag/repository identity, asset name/size, archive paths, checksums and any available publisher signature/provenance.
- [ ] Never treat a checksum file served beside the artifact as publisher authentication; document verification strength per upstream.
- [ ] Inspect license changes, release notes, generated source commit, binary size and app-specific contract changes before generating an update.
- [ ] Open/update a grouped PR with immutable pin changes, checksums, test receipts and rollback asset; grant no direct `main` write or auto-merge permission.
- [ ] Exercise timeout, rate limit, missing asset, malformed archive, bad checksum, invalid signature, checksum unavailable and network-offline paths; all must leave the current pin unchanged and report actionable failure.
- [ ] Require normal protected-branch checks and exact-head WebOS CI, Aegis, CodeQL, dependency review, browser sweep and app-specific smoke before merge.

### Phase 4 — reduce hosting sprawl safely

- [ ] Inventory every Pages project, Worker, R2 bucket/key, DNS hostname, deployment trigger, credential scope, traffic/cost and rollback requirement using authenticated read-only APIs.
- [ ] Design a common immutable package layout with independent per-app origins (prefer separate hostnames); the WebOS shell origin and app origins must stay isolated.
- [ ] Prototype one non-production app through one versioned Worker/R2 delivery path. Validate MIME types, Content-Encoding, byte ranges where required, cache headers, CORS, CSP/frame-ancestors and browser data isolation.
- [ ] Verify multi-version rollback, previous-release retention and exact deployed-byte hashes before migrating any production app.
- [ ] Migrate one app at a time; keep its old host until new-host E2E and recovery checks pass. Delete forks/projects only after proving no unique source or deployment work remains.

### Phase 5 — runtime status and resilience

- [ ] Make app metadata distinguish pinned version, upstream rolling build, service catalog entry and WebOS-owned plugin.
- [ ] For pinned apps, show accepted version and last verified update status from a generated manifest; do not claim the currently running remote server matches the pin without checking deployed build metadata.
- [ ] Define network failure, upstream outage, stale/offline PWA cache and rollback behavior per app class. A failed update probe must keep the last accepted package available where WebOS hosts the artifact.
- [ ] Add an opt-in non-production canary route for tested app updates; promote only after browser and compatibility gates pass.
- [ ] Verify cleanup and privacy of app version probes: no user file or account data is sent to an upstream update endpoint.

### Phase 6 — app boundary and UX verification

- [ ] Audit all iframe capabilities and reduce each `permissionsPolicy` to only features the app actually uses.
- [ ] Exercise frame origin, message source/window checks, bridge enablement, popups, downloads, clipboard, microphone and camera for each enabled capability.
- [ ] Test install/open/uninstall, app loading/first-WASM wait, failed/upstream offline launch, keyboard/focus, resize/mobile layout, screen reader labels, and a complete user export workflow.
- [ ] Inspect screenshots and verify WebOS never reports shell file persistence for apps that store only in their own origin or download files.
- [ ] Add app details for origin, update class, network dependency, persistence and export behavior based on verified facts.

## Scope boundaries

- Do not force a generic WASM/WASI ABI on apps that are complete browser applications. Tarahi’s current package includes WASM, generated JS, DOM/browser APIs and data; use the supported isolated iframe unless upstream exposes a stable embedding/module interface.
- Do not install arbitrary GitHub `latest` code at launch for release-managed apps. Runtime freshness without source review, integrity validation, compatibility checks and rollback is not an acceptable updater.
- Do not put third-party app HTML on the shell origin or mount WebOS IndexedDB wholesale into an app/guest.
- Do not add app forks or downloaded archives/build outputs to this repository.
- Cloudflare host consolidation requires live inventory and verified deployment credentials; do not remove projects or change DNS on assumptions.

## Acceptance

- One manifest is the only maintained source for every managed release pin and its packaging/deployment policy.
- Scheduled/manual automation creates reviewable, least-privilege PRs and proves malformed/unavailable upstream data cannot modify accepted pins.
- Every managed app update is integrity-checked, compatibility-tested, exact-head gated and reversible.
- App hosting is consolidated only when separate-origin isolation, user-visible behavior, deployed hashes, performance and rollback are verified.
- Store data contains no invented ratings, review counts, current-version claims, persistence promises or source attribution.
- Full `npm run ci`, Aegis, CodeQL, dependency review, E2E and screenshots pass on the exact PR head; production deployment is verified separately.

## Current evidence and next action

Tarahi release `v0.2.24`, hosted demo HTTP 200, ZIP size/digest and upstream docs were refreshed on 2026-12-19. Both the canonical entry URL and a unique-query URL returned HTTP 200 with `X-Proxy-Cache: MISS`, `Cache-Control: max-age=600`, and the same ETag/last-modified metadata. This supports a fresh request for each unique URL but does not prove which source revision is deployed; the UI therefore says “Refresh on launch,” not “Upstream current.” Focused tests passed after review feedback. Initial local `npm run ci` passed (108 files / 1,741 tests; 98.79% statements, 94.86% branches, 99.03% functions, 99.86% lines); Aegis v0.6.7 passed at 1,464 findings with no new semantic findings; moderate npm audit is clean. The full browser sweep stalled before producing screenshots and was stopped after about seven minutes; screenshot/UI browser verification remains pending. GitForge pipeline execution is blocked by missing local authentication. Next: rerun the full sweep in a supported browser environment, inspect UI screenshots, then refresh PR/branch state and continue Phase 1 inventory. Do not claim all apps auto-update until Phases 2–5 are implemented and verified.
