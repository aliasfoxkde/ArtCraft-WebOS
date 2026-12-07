# WebOS app experience

Status: in progress; app work implemented, PR/release/deploy acceptance blocked on current external bridge and Cloudflare release workflow<br>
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
- [x] Browser and mobile UI receive a real-browser interaction and visual pass; improve only gaps proven by that pass.
- [x] README, user guide, source module index, Wiki source and session ledger describe verified behavior; publish the Wiki after merge.
- [ ] Required CI/Aegis/CodeQL/E2E gates pass on the exact PR head; merge only after required checks.
- [ ] Release and Cloudflare deployment are verified from the exact merged release artifact.
- [x] IME confirmation Enter does not trigger chat send, save, calculator, annotation, rename or app-search actions.

## Open product scope

The requested Design group names Craft Anything, FilmCraft, TextureCraft, FigCraft and MaterialCraft, but the current WebOS registry has no deployable app builds for those entries. `artcraft-candidates/MaterialCraft` is a native Rust/egui application, not a browser/WASM release. Do not add dead Store entries or pretend a desktop binary is web-compatible. Add them after a browser build and verified origin exist.

## Hosting decision gate

Direct browser loading of GitHub release ZIP assets is blocked by archive format and CORS. No source forks are maintained: the current fetch process already consumes upstream release archives, but versions are pinned manually in both the registry and fetch list. A scheduled updater should open a PR that advances both pins and verifies the upstream asset/checksum; it should not publish automatically. Current upstream releases are consumed without source forks, then published separately; versions remain pinned until the registry and fetch list are advanced. Cloudflare inventory on 2026-12-05 shows 99 Pages projects, including 13 Craft app projects and the existing Blender project. Blender previously pointed to a nonexistent Pages project while the existing `blender-wasm` project served an older PWA wrapper. The candidate now reuses `blender-wasm` and the tagged release workflow replaces it with the actual pinned app and verifies range/MIME behavior. `CLOUDFLARE_BUILD_TOKEN` works when explicitly mapped to Wrangler and can list Pages/R2 inventory; the default token is invalid. The `cyopsys.com` zone API returned 403, so wildcard DNS/Worker write access is unverified. A single Worker/R2 host with per-app subdomains could avoid the 100-project cap while keeping app origins separate. Do not deploy or migrate until release checks and the required scoped permissions pass.

## Current evidence

`npm run ci` passes locally: lint, 106 test files / 1,679 tests, coverage 98.78% statements, 94.89% branches, 98.98% functions and 99.85% lines, plus production build. Aegis v0.6.6 candidate matches the source at 1,508 findings; its generated normalized baseline passes both `aegis-scan.sh` and `aegis-baseline.sh --check`. The 115 semantic additions were reviewed; none are high/critical. Medium items were checked against source: the camera preview is muted with no audio track; photo canvases are transient and never mounted; the listeners flagged are removed by their effect cleanup. Other accepted additions are scanner heuristics (including keyed React maps, currency matching on weather formatting and chart matching on a paged container) or informational style/size observations.

`git diff --check`, Shellcheck and actionlint pass. PR #90 head `7bbfa04c70573540ef2109b95ade617a5429f636` passed CodeQL and all CI gates through build, then failed the GitHub browser sweep at 35/37 phases only on live FireCraft bridge readiness and open-with. The public FireCraft origin serves the app but does not complete the documented messages; the pinned upstream release is v0.2.3. Store-only YouTube install, the mobile drawer flow, offline state, two-window state, and all other sweep phases pass. The 390×844 screenshots were reviewed: the All Apps footer is now above the bottom navigation, and the sweep asserts the drawer bounds and horizontal overflow. Aegis remains at 1,508 findings with zero semantic additions; the generated baseline and both local gates pass. Direct local Playwright/Chromium automation stalls before navigation, so GitHub CI is the real-browser evidence. `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` return HTTP 401; `CLOUDFLARE_BUILD_TOKEN` is active but write scope is unverified. The active credential cannot safely update the existing `firecraft-web` project or deploy the shell. Physical-device certification remains open. PR #90 is unmerged; no release or deployment is claimed.

### 2026-12-07 audit refresh

The refreshed default branch is `ad2d9b962f72ee4e9e9889db5488db7d7283059a`.
PR #90 is still open at `7776142267e502e9497b9d5855ff1b3ba7d25808`; its
current CI sweep is 35/37 with only FireCraft bridge `ready` and `open-with`
failures, while both CodeQL checks pass. PRs #91 and #92 have green CI and
CodeQL. Security APIs were queried successfully: 0 open CodeQL alerts, 0 open
Dependabot alerts, and 0 open secret-scanning alerts. The active Safeguards
ruleset still requires full CI, CodeQL and coverage; the legacy branch
protection endpoint returns 404 because rulesets govern `main`.

GitHub's latest published release remains v3.25.0. The v3.26.0 tag's release
workflow failed at Cloudflare authentication (run `46803126714`), and the
production shell still serves `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css`.
The local Playwright launcher again stalled before its first browser snapshot;
the CI Chromium sweep run `47577723834` is the current browser evidence. Its
`app-browser`, `browser-download-to-files` and `mobile-layout` flows passed;
the screenshots for the Browser window, mobile drawer and mobile app were
visually inspected. A broad modern-web
legacy scan found six IME-sensitive Enter handlers; these are now guarded with
`isComposing` and Safari's `keyCode === 229` fallback, with regression coverage
for chat and Save As. Aegis v0.6.6 baseline was regenerated from its normalized
candidate: 1,508 findings before/after, 123 line-shift fingerprints, and only
one informational file-size description changed; scan and baseline checks now
pass. The remaining deterministic scan findings are array
copy/sort suggestions and one JSON deep-copy suggestion; they need browser
support and data-shape review before any replacement. Full CI and exact-head
checks are still required after this change. Physical-device certification
remains outstanding. Ordered closure criteria and remaining risks are tracked
in [the system improvement plan](../../planning/SYSTEM-IMPROVEMENT-PLAN.md).
