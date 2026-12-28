# WebOS app experience

Status: PR #123 and tag v0.1.3 are complete. Release run 52222049864 deployed Blender Web and WebOS, verified deployed assets, and passed production Editor and backup/restore smokes. A follow-up audit found Screen Capture writes relative file paths that backup export rejected. The v0.1.4 candidate canonicalizes safe relative paths and rejects normalized collisions; the release remains a draft until issue #37 workflow, recovery, accessibility and pilot acceptance is complete. Production serves webos-v0.1.3.<br>
Owner: repository maintainers<br>
Started: 2026-12-05<br>
Source: user request to improve ArtCraft WebOS apps, desktop organization, Files, browser, mobile UX and documentation<br>
Hosting research: [Craft release hosting audit](../../research/CRAFT-RELEASE-HOSTING-2026-12-05.md)<br>
Integration PR: [#93](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/93)

## Objective

Improve the everyday app experience while preserving local-first behavior, cross-origin app isolation, repository quality gates, and honest browser capability claims.

## Acceptance

- [x] Fresh profiles receive Office, Productivity, Design and System desktop groups; listed cross-origin services are Store-only defaults.
- [x] Camera still capture and Voice Recorder are user-initiated, explain permission use, save locally, and stop capture tracks when closed.
- [x] Calculator's existing scientific, graphing, programmer and converter capabilities are documented rather than duplicated.
- [x] Files offers current-folder search, media/document type filters and quick folder navigation.
- [x] Typing a character on the desktop focuses the next matching visible app or group; editable controls and open overlays are not intercepted.
- [x] Current Browser/mobile UI receives a real-browser interaction and visual pass; improve only gaps proven by that pass.
- [x] README, user guide, source module index, Wiki source and session ledger describe verified behavior; publish the Wiki after merge.
- [ ] Required CI/Aegis/CodeQL/E2E gates pass on the exact PR head; merge only after required checks.
- [ ] Release and Cloudflare deployment are verified from the exact merged release artifact.
- [x] IME confirmation Enter does not trigger chat send, save, calculator, annotation, rename or app-search actions.

## Issue #37 slice — Notepad autosave and close recovery

Status: implemented and browser-accepted at 8+/10; full PR acceptance remains blocked on exact release verification and broader issue #37 acceptance. No cloud persistence is implied; notes remain browser-profile data until exported or backed up.

### Public behavior and acceptance

- A successful debounced write reports `Saved in this browser` through a polite status region.
- A browser-storage rejection and the 1.5-million-character Notepad cap each report a distinct, actionable error; an unsuccessful write never reports success.
- Closing with a pending write flushes synchronously. If it still fails, the close is blocked and the user can cancel or explicitly confirm discarding the unsaved edits.
- Browser navigation retries a pending write and requests the browser's unload confirmation if storage still rejects it.
- At widths of 600 px and below, Notepad shows either the note list or editor at a time; the editor has a visible notes control to switch views, and selecting a note returns to editing.
- The floating Quick Apps button is hidden while an app window is active so it cannot cover app controls; it remains available from the home workspace.
- Failure text wraps in the footer without horizontal overflow at 320 px phone and 1440 px desktop widths; the status remains visible and announced.
- The older persisted copy remains intact when a write is refused; closing other windows is not blocked by Notepad's guard.

### Acceptance rubric score

| Dimension | Score | Evidence / remaining proof |
|---|---:|---|
| Correctness and recovery | 9/10 | Focused tests cover success, the cap, storage rejection, synchronous close-save, cancel/discard confirmation, and window-scoped veto. Exact-head Chrome confirms the flows; full PR CI has an unrelated external FireCraft blocker. |
| User workflow and clarity | 9/10 | Success and distinct failure messages provide clear next steps; failure is not described as saved. |
| Device, input and accessibility | 8/10 | Exact-head Chromium checked the 320 px phone flow, 480 px narrow window, control reachability, mobile list/editor switching, focus return, and Save to Files hit target. Physical-device certification remains open. |
| Fit, finish and performance | 8/10 | Reviewed exact-head desktop, narrow-window and 320 px screenshots: the editor remains usable, error text wraps, and the export control is visible and unobscured. Storage size is checked before serialization. |
| Scope, documentation and evidence | 8/10 | Copy says browser storage and export-to-Files; current task and quality rubric document the boundary. CodeQL passed, but the full suite is still blocked by the external FireCraft version endpoint. |

The responsive Notepad slice meets the 8/10 threshold based on exact-head browser coverage and reviewed screenshots. The broader PR remains unaccepted until every required CI phase passes; physical-device certification is a separate remaining item. Any dimension falling below 8 after further review must be fixed before merge.

## Open product scope

The requested Design group names Craft Anything, FilmCraft, TextureCraft, FigCraft and MaterialCraft, but the current WebOS registry has no deployable app builds for those entries. `artcraft-candidates/MaterialCraft` is a native Rust/egui application, not a browser/WASM release. Do not add dead Store entries or pretend a desktop binary is web-compatible. Add them after a browser build and verified origin exist.

## Hosting decision gate

Direct browser loading of GitHub release ZIP assets is blocked by archive format and CORS. No source forks are maintained: the current fetch process already consumes upstream release archives, but versions are pinned manually in both the registry and fetch list. A scheduled updater should open a PR that advances both pins and verifies the upstream asset/checksum; it should not publish automatically. Current upstream releases are consumed without source forks, then published separately; versions remain pinned until the registry and fetch list are advanced. Cloudflare inventory on 2026-12-05 shows 99 Pages projects, including 13 Craft app projects and the existing Blender project. Blender previously pointed to a nonexistent Pages project while the existing `blender-wasm` project served an older PWA wrapper. The candidate now reuses `blender-wasm` and the tagged release workflow replaces it with the actual pinned app and verifies range/MIME behavior. `CLOUDFLARE_BUILD_TOKEN` works when explicitly mapped to Wrangler and can list Pages/R2 inventory; the default token is invalid. The `cyopsys.com` zone API returned 403, so wildcard DNS/Worker write access is unverified. A single Worker/R2 host with per-app subdomains could avoid the 100-project cap while keeping app origins separate. Do not deploy or migrate until release checks and the required scoped permissions pass.

## Current evidence

### Release bridge blocker — 2026-12-08

The exact PR #93 head `dd6a249ccc3240bc9bdab3606f05d588217f60a1` passed
CodeQL (`48193267621`) and the CI lint, Aegis, Shellcheck, docs coverage,
contrast, unit/coverage, and build steps. CI run `48193267636` failed at the
full Chromium sweep: 35/37 phases passed, including mobile layout, offline and
reconnect, backup/restore, and Files/Browser byte round-trips. The only failed
phases were `firecraft-launch-ready` and `firecraft-open-with`.

The v0.3.18 editor UI and canvas render. CDP observed the host `ping` arrive in
the iframe, but no FireCraft message reached the parent during the 30-second
retry window. Live SHA-256 hashes of `firecraft.js`, `firecraft_bg.wasm`, and
`sw.js` match the official upstream ZIP, ruling out a stale/partial deployment.
Playwright's production page showed the expected editor canvas. The evidence
was filed with upstream in [FireCraft issue #248](https://github.com/aliasfoxkde/FireCraft/issues/248),
requesting an exact-release cross-origin bridge smoke and alignment between
`web/src/main.rs`, `app/src/host_client.rs`, and `docs/WEBOS.md`.

The documentation-only follow-up head `55080db37dde0df4fb90d11cf4261288647a631a`
repeated the same bridge-only E2E failures in CI `48195849762` (35/37 phases);
CodeQL `48195849224` passed.

The closeout head `acd2c5a5dfe59837191b383ff414ce19fe7f0f6c` also passed lint,
security scan, docs/contrast gates, tests with coverage, and build. Exact-head CI
`48198598101` again failed only the two FireCraft bridge E2E phases (35/37);
CodeQL `48198598477` passed. The upstream issue remains open.

PR #93 remains open with auto-merge disabled. Do not weaken the E2E assertion,
merge the red gate, or create the WebOS release tag until the upstream bridge
works and exact-head CI is green. Cloudflare preflight is now verified: the
active build token sees the `artcraft-webos` Pages project; a temporary
zero-byte object write/delete succeeded remotely in `craftweb`; and the token
was synchronized to the `CLOUDFLARE_API_TOKEN` repository secret at
2026-12-09 00:32 UTC. No WebOS production deployment or release was attempted.

### Audit refresh — 2026-12-07 (historical)

FireCraft published immutable v0.3.16 at upstream commit
`49e1ebfa2d523ccc9c6d389b05535aa00b9ab988`; its production `version.json`
now reports that release. The registry, fetch list and injected PWA cache
version are advanced to 0.3.16. The browser sweep checks the live metadata
against the registry pin, and the open-with assertion recognizes the
documented `opened` notification. Fedora Chromium confirmed that FireCraft
sends `ready` only in response to `ping`; WebOS previously waited without
sending the request. EmbedFrame now retries the ping until it sees both the
correlated reply and `ready: true`, with a focused regression test. The
browser sweep requires both signals, and duplicate ready notifications cannot
restore twice. The previous local
Chrome attempt did not
produce a valid run (welcome setup failed and a CDP evaluation timed out); it
is not acceptance evidence. Candidate PR #90 must pass current exact-head CI,
including both deployed FireCraft bridge phases, before merge.

The GitHub release ZIP remains unsuitable as a direct iframe URL: the WebOS
embeds the upstream static Pages app, which can track upstream deployment
without a WebOS source fork or additional Pages project. This keeps runtime
updates upstream-owned, while the CI version check exposes drift between the
declared pin and deployed stable origin.

The Aegis 0.6.6 scan still reports 1,508 accepted findings. A normalized
candidate changed only `bytes_scanned` by one byte after the version pin grew;
the generated candidate was installed and both scan and baseline checks pass.
Credential verification on 2026-12-07 returned HTTP 401 for the local
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN`; the local
`CLOUDFLARE_BUILD_TOKEN` is active, but Pages/R2 write access is not verified.
The Actions secret was not read or changed, and no deployment was attempted.

`npm run ci` passes locally: lint, 106 test files / 1,679 tests, coverage 98.78% statements, 94.89% branches, 98.98% functions and 99.85% lines, plus production build. Aegis v0.6.6 candidate matches the source at 1,508 findings; its generated normalized baseline passes both `aegis-scan.sh` and `aegis-baseline.sh --check`. The 115 semantic additions were reviewed; none are high/critical. Medium items were checked against source: the camera preview is muted with no audio track; photo canvases are transient and never mounted; the listeners flagged are removed by their effect cleanup. Other accepted additions are scanner heuristics (including keyed React maps, currency matching on weather formatting and chart matching on a paged container) or informational style/size observations.

Prior PR #90 runs are historical only. The latest verified exact-head run at
`5f1132ca0a881cb93d4e7c5abe75edcb9a3e9645` passed lint, Aegis, docs coverage,
contrast, tests/coverage and build, then failed E2E at 35/37 phases in the two
FireCraft bridge checks; CodeQL passed. The app loaded and rendered its
canvas, but the correlated reply/ready and open-with signals did not arrive.
The mobile drawer, offline state, two-window state and the remaining E2E phases
passed in that run. No release or deployment was attempted. The ruleset
requires full WebOS CI (including coverage); CodeQL is not a required ruleset
status. See the 2026-12-08 session receipt for the verified safeguard settings.
Physical-device certification remains open.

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
