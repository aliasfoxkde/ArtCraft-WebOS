# WebOS app experience

Status: in progress; local implementation underway, release-hosting redesign audited but blocked on Cloudflare domain/credentials<br>
Owner: repository maintainers<br>
Started: 2026-12-05<br>
Source: user request to improve ArtCraft WebOS apps, desktop organization, Files, browser, mobile UX and documentation<br>
Hosting research: [Craft release hosting audit](../../research/CRAFT-RELEASE-HOSTING-2026-12-05.md)<br>
Integration PR: [#90](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/90)

## Objective

Improve the everyday app experience while preserving local-first behavior, cross-origin app isolation, repository quality gates, and honest browser capability claims.

## Acceptance

- [x] Fresh profiles receive Office, Productivity, Design and System desktop groups; listed cross-origin services are Store-only defaults.
- [x] Camera still capture and Voice Recorder are user-initiated, explain permission use, save locally, and stop capture tracks when closed.
- [x] Calculator's existing scientific, graphing, programmer and converter capabilities are documented rather than duplicated.
- [x] Files offers current-folder search, media/document type filters and quick folder navigation.
- [x] Typing a character on the desktop focuses the next matching visible app or group; editable controls and open overlays are not intercepted.
- [ ] Browser and mobile UI receive a real-browser interaction and visual pass; improve only gaps proven by that pass.
- [x] README, user guide, source module index, Wiki source and session ledger describe verified behavior; publish the Wiki after merge.
- [ ] Required CI/Aegis/CodeQL/E2E gates pass on the exact PR head; merge only after required checks.
- [ ] Release and Cloudflare deployment are verified from the exact merged release artifact.

## Open product scope

The requested Design group names Craft Anything, FilmCraft, TextureCraft, FigCraft and MaterialCraft, but the current WebOS registry has no deployable app builds for those entries. `artcraft-candidates/MaterialCraft` is a native Rust/egui application, not a browser/WASM release. Do not add dead Store entries or pretend a desktop binary is web-compatible. Add them after a browser build and verified origin exist.

## Hosting decision gate

Direct browser loading of GitHub release ZIP assets is blocked by archive format and CORS. No source forks are maintained: the current fetch process already consumes upstream release archives, but versions are pinned manually in both the registry and fetch list. A scheduled updater should open a PR that advances both pins and verifies the upstream asset/checksum; it should not publish automatically. Current upstream releases are consumed without source forks, then published separately; versions remain pinned until the registry and fetch list are advanced. Cloudflare inventory on 2026-12-05 shows 99 Pages projects, including 13 Craft app projects and the existing Blender project. Blender previously pointed to a nonexistent Pages project while the existing `blender-wasm` project served an older PWA wrapper. The candidate now reuses `blender-wasm` and the tagged release workflow replaces it with the actual pinned app and verifies range/MIME behavior. `CLOUDFLARE_BUILD_TOKEN` works when explicitly mapped to Wrangler and can list Pages/R2 inventory; the default token is invalid. The `cyopsys.com` zone API returned 403, so wildcard DNS/Worker write access is unverified. A single Worker/R2 host with per-app subdomains could avoid the 100-project cap while keeping app origins separate. Do not deploy or migrate until release checks and the required scoped permissions pass.

## Current evidence

`npm run ci` passes locally: lint, 106 test files / 1,679 tests, coverage 98.78% statements, 94.89% branches, 98.98% functions and 99.85% lines, plus production build. Aegis v0.6.6 candidate matches the source at 1,508 findings; its generated normalized baseline passes both `aegis-scan.sh` and `aegis-baseline.sh --check`. The 115 semantic additions were reviewed; none are high/critical. Medium items were checked against source: the camera preview is muted with no audio track; photo canvases are transient and never mounted; the listeners flagged are removed by their effect cleanup. Other accepted additions are scanner heuristics (including keyed React maps, currency matching on weather formatting and chart matching on a paged container) or informational style/size observations.

`git diff --check`, Shellcheck and actionlint pass. PR #90 head `7cf63aad2e49eca68d89e910538055a5f3f053d3` passed local CI and CodeQL but failed its GitHub browser sweep at 35/37 phases: only live FireCraft bridge readiness and open-with failed. All newly corrected UI/E2E paths passed, including Store-only YouTube install, the mobile quick-apps to All Apps flow, offline network state and two-window state. The screenshot artifacts for the mobile drawer, Browser, and offline state were visually inspected. The candidate now uses a real 390×844 viewport and checks horizontal overflow. That visual pass exposed the All Apps sheet footer being covered by mobile navigation; the sheet now reserves status/navigation bar space and the sweep asserts it does not overlap them. The CSS/geometry fix plus a scanner-generated Aegis baseline refresh are now pushed candidates; the baseline remains 1,508 findings with zero semantic additions and 36 line fingerprints moved. Exact-head CI must validate both. That updated exact-head CI is still required. FireCraft's public origin serves the app but does not complete the documented `ready`/open-with messages; the pinned upstream release is v0.2.3, but the public Pages build is not bridge-compatible. A valid write-scoped credential is needed to update the existing `firecraft-web` project and verify it. Direct local Playwright/Chromium automation also stalled before navigation; the GitHub sweep is the available real-browser evidence. Physical-device certification remains outstanding. No merge, release or deployment is claimed.
