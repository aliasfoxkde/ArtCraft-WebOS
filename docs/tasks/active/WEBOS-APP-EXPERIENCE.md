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

`git diff --check`, Shellcheck and actionlint pass. Browser evidence remains unavailable: the E2E sweep and Playwright CLI stalled before interaction/screenshots, and direct Chromium launch stalled before page navigation; the local preview itself responded HTTP 200. Physical-device certification has not been performed. PR #90 head `37372d95f31561b66a80f6f512ee9a2ac8849d0c`: CodeQL passed; CI failed in the browser sweep after 30/37 phases. The failures were Start menu search (`Illegal invocation` in the automation setter), YouTube launch under the new Store-only default, live FireCraft bridge readiness/open-with against the deployed external origin, two-window state assertion, mobile drawer setup, and offline network panel reporting. The sweep now uses real text entry, explicitly installs Store-only YouTube, waits for each state transition, and follows Quick Apps → All apps in mobile mode. FireCraft remains an external deployment mismatch that needs the current upstream Web build published to the existing `firecraft-web` origin and rechecked. Local full CI passes; exact-head CI must rerun after these E2E changes. No merge, release or deployment is claimed. Cloudflare production writes remain blocked until the GitHub Actions token is verified and corrected by an administrator.
