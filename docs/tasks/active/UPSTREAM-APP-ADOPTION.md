# Upstream app adoption and Web/WASM support

**Status:** FireCraft v0.4.0 alignment merged in PR #107; the upstream Pages deployment has since moved to v0.4.5 without a published matching release archive, so WebOS exact-head E2E is blocked on two FireCraft release/bridge phases. Broader app adoption and issue #37 handoff acceptance remain active.<br>
**Owner:** WebOS maintainers<br>
**Source:** user request to audit OpenPlayground and `artcraft-candidates`, use upstream repositories, add Paint.RS, and track apps without Web/WASM releases.<br>
**Canonical list and policy:** [Upstream app candidates](../../reference/upstream-app-candidates.md)

## Objective

Keep a curated, evidence-backed queue of upstream apps that may fit WebOS. Avoid ongoing fork maintenance. Ask maintainers to publish browser builds; submit focused upstream PRs when a request is insufficient, then delete temporary contribution forks after the change is accepted or closed.

## Scope

- Audit canonical upstream ownership, branch, license, release and release asset evidence from OpenPlayground and the `artcraft-candidates` organization.
- Keep a reusable read-only audit command and date-stamped curation notes.
- Track Web/WASM support requests and their upstream issue/PR URLs as they are filed.
- Add validated candidates to the optional Store first; evaluate default installation independently.
- Add OBS Studio Rust as a future candidate, pending upstream Web/WASM support.

## Non-goals

- Maintaining forks or publishing custom builds for unrelated upstream apps.
- Automatically installing an app because it appears in a catalog or has a Web ZIP.
- Downloading app binaries into this repository or serving remote HTML under the WebOS origin.
- Filing maintainer issues or PRs without an explicit request to send them.

## Acceptance

- [x] Record upstream-first policy and fork cleanup lifecycle.
- [x] Add Paint.RS as an optional Store app with its canonical repository/release documented.
- [x] Audit source and release evidence from both discovery sources; resolve forks to parent repositories.
- [x] Add OBS Studio Rust to the support-request queue with its native-only latest release evidence.
- [x] Add a repeatable audit script that emits JSON and does not mutate repositories or app registrations.
- [ ] Verify Paint.RS through the WebOS Store and iframe in browser E2E.
- [ ] Pass post-merge WebOS CI/E2E; PR #93 was merged by the maintainer at `5e6dbcc`, but main CI `48230895190` still fails only the two FireCraft bridge phases (35/37); CodeQL `48230895188` passed.
- [ ] File maintainer requests for selected no-Web/WASM candidates and record issue links.
- [ ] Re-audit release assets and hosted URLs before any additional app enters the Store.
- [ ] Revisit default-app eligibility only after separate product review and browser evidence.

## Evidence and next actions

### Refresh — 2026-12-08

#### FireCraft bridge contract fix — 2026-12-08

The pinned upstream v0.3.18 source and `docs/WEBOS.md` document `ready`,
`opened`, `applied`, `png` and `document` replies without `requestId`. The
shell had required that field for every `postToApp` response, so document
restore/export could time out despite a valid reply. The shell now accepts a
missing request ID only when the reply type matches the request's documented
response type; replies with a conflicting ID remain rejected. Same-type requests
to one iframe are serialized. If an uncorrelated request times out, further
requests of that type wait for an iframe reload to avoid accepting a late reply.
Exact iframe window, origin and app source checks remain required. FireCraft ping readiness
uses the same validated ready notification and a bounded retry loop.

Regression tests prove both acceptance of a documented uncorrelated reply and
rejection of a wrong reply type. Full local `npm run ci` passed (106 files,
1,706 tests; coverage 98.77/94.86/98.99/99.86); production build and 10
packaging tests passed. Local full Chromium/CDP sweep stalled after confirming
the FireCraft host is reachable and was stopped; this is recorded as an
unverified local E2E result, not a pass. Exact-head PR #93 run
`48230829961` on `7da84b5f3f1be1ade7fcad37bbdbca08f2c4ca92` passed every gate
except the two FireCraft bridge phases (35/37, zero page errors); CodeQL
`48230829867` passed. Chromium confirms FireCraft v0.3.18 renders and receives
the host ping, but emits no `ready` or `opened` message. The screenshot and
CDP diagnostics are in the run artifact. The source change cannot repair the
missing response in the upstream binary, so merge and release remain blocked
on upstream resolution and a green exact-head rerun. Standards and Spec
reviews found no remaining findings in the WebOS bridge implementation.
Exact-head CI first exposed ten Aegis fingerprints shifted by the edited lines;
pinned v0.6.6 rescan found 1,508 findings before and after with an empty
semantic diff, so the generated baseline was refreshed using the documented
process. The maintainer then merged PR #93 at `5e6dbcc`. Post-merge main CI
`48230895190` reproduced only the same two FireCraft failures; post-merge
CodeQL `48230895188` passed. The follow-up exact-head evidence is committed as
`7f698d6` on the former feature branch, not on `main`.

PR #90 merged at `7b9916e469a4ec1526692f5fd7c92a914ef8efb0`. PR #93 is synchronized with current `main`. At this 2026-12-08 snapshot, head `55080db37dde0df4fb90d11cf4261288647a631a` completed CI run `48195849762` with only FireCraft launch-ready/open-with failing (35/37 phases); CodeQL `48195849224` passed. The previous exact-head run `48193267636` had the same two E2E failures; CodeQL `48193267621` passed. After PR #93 eventually merges, run and verify main CI/CodeQL before creating a release tag. The canonical FireCraft upstream is `aliasfoxkde/FireCraft` (`isFork: false`), v0.3.18. Production JavaScript/WASM/service-worker hashes match the official ZIP; Chromium confirms the app renders and CDP confirms the host ping reaches the iframe without an outbound reply. This was filed as [FireCraft issue #248](https://github.com/aliasfoxkde/FireCraft/issues/248). Paint.RS remains `embed: false` pending a WebOS shell E2E interaction. The earlier local HTTP 401s applied to the local API-token environment variable before the separate active build token was tested and synced to the GitHub secret. At 00:32 UTC the Pages project and remote `craftweb` write/delete preflight passed; no WebOS production deployment has run. No maintainer requests have yet been filed for the separate no-Web/WASM candidate queue.


- Browser automation opened the maintainer-linked Paint.RS page; its UI reports `v0.8.0`, shows the app canvas and has a single blocked Cloudflare telemetry beacon in console output.
- The browser route response has no CSP or X-Frame-Options header. A local WebOS E2E run started Chromium but stalled before its first phase/screenshot; iframe launch in the shell is not yet claimed as verified.
- Follow-up Playwright inspection of `https://firecraft-web.pages.dev/` confirmed the editor canvas loads but emitted no `source: "firecraft"` lifecycle messages during a 20-second embedded run and did not answer a shell `exportDocument` message. The hosted FireCraft bridge is incompatible with WebOS; its source-versus-deployment cause is not established. The same required E2E phases fail on PR #93 (`47944314256`), PR #90, and the current `main` CI run (`47793835115`). Keep the check blocking until the supported bridge works or its product behavior is explicitly redesigned.
- On 2026-12-08, Cloudflare token verification showed `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ALL_ACCESS_TOKEN` return HTTP 401, while `CLOUDFLARE_BUILD_TOKEN` verifies as active and can read the `artcraft-webos` Pages project. The ArtCraft-WebOS repository secret `CLOUDFLARE_API_TOKEN` was updated from that verified environment credential; no token value was recorded. A successful production deployment has not yet been proven.
- On 2026-12-08, local `npm run ci` passed and the branch build deployed successfully to Cloudflare Pages preview branch `pr-93` at commit `6b3157e`; the API reports deployment status `success`. Both preview URLs return HTTP 403, so browser smoke and deployed-byte comparison are pending. Production still serves `webos-v3.25.0`. Latest PR #93 head `842fb70` CI run `48008211882` again failed only the two FireCraft phases (35/37, zero page errors); CodeQL run `48008211881` passed.
- PR [#93](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/93) is open with auto-merge enabled, blocked on required checks. Corrected head `c8e3e61846edc6d7753681b35364ecc5ccaad0d2` passed Aegis, lint, tests, coverage, build and CodeQL; its browser sweep passed 35/37 phases with zero page errors. Only `firecraft-launch-ready` and `firecraft-open-with` failed because the deployed FireCraft app did not send its bridge-ready/open-with response. PR [#90](https://github.com/aliasfoxkde/ArtCraft-WebOS/pull/90) currently has the same failure. Current CI evidence: [run 47943328226](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/47943328226).
- `obs-rust/obs-studio` is not marked as a GitHub fork. Latest release `obs-studio-rust-v1.0.0` contains native platform packages and no Web/WASM-named asset.
- Candidate inventory and source links are in [the canonical list](../../reference/upstream-app-candidates.md). Generated API output was kept outside the repository.
- Next: obtain or implement upstream FireCraft bridge support, then rerun the exact-head E2E and PR #93 checks. Do not bypass the failed gate. Separately select high-value upstream apps for support requests; create tickets only when authorized, then track responses and focused PRs. Once CI passes, follow the v0.1.0 tag workflow and verify deployment receipts before publishing.


### Refresh — 2026-12-12

- Exact `origin/main` is `5e6dbcc1fdfb202b72703f1348a9a7640af97eed`. A clean isolated checkout passed `npm ci` and `npm run ci` (106 test files, 1,706 tests; 98.77% statements, 94.86% branches, 98.99% functions, 99.86% lines; production build succeeded). This does not clear the GitHub browser gate: main CI `48230895190` remains 35/37, failing only FireCraft launch-ready/open-with; CodeQL `48230895188` passed.
- Latest GitHub release is still `v3.25.0`; package/service-worker source version is `0.1.0`. No release tag was created.
- Cloudflare preview upload of the exact-main build succeeded on branch `audit-main-20261212`: `https://3ea7e440.artcraft-webos.pages.dev` and `https://audit-main-20261212.artcraft-webos.pages.dev`. Both preview access and production root returned HTTP 403 during this check, preventing browser smoke and deployed-asset hash comparison. The local built JS/CSS hashes are recorded in the session receipt.
- `CLOUDFLARE_API_TOKEN` returned HTTP 401; `CLOUDFLARE_BUILD_TOKEN` verified active and could read the Pages project and R2 bucket. Do not infer production publish permission from project visibility or preview upload.
- PR #95 is documentation-only and remains open; its checks must be refreshed on the pushed head. PR #96 is a valid long-range plan and remains open. The stale `feature/playground-app-catalog` reference was corrected in the current handoff.
- Next: resolve FireCraft’s missing upstream lifecycle/open-with responses, restore authorized preview access or public access for browser checks, verify the production deploy credential, then rerun exact-head CI and follow `docs/development/release.md`. No release or production deployment occurred in this session.

### FireCraft v0.3.19 alignment — 2026-12-13

The official upstream draft web archive and live production `BUILD-INFO.txt`
both identify FireCraft v0.3.19 from source commit
`15f64385c3655db24b537d2cac31dc1182015ae4`. The v0.3.19 deployed integration
now answers the WebOS embed smoke; the latest WebOS exact-head E2E failure
reports only a release-pin mismatch (deployed 0.3.19, registry expects
0.3.18), with 35/37 phases passing. Align the registry, fetch pin and PWA
cache stamp to v0.3.19, and pin that expected release in the version
consistency test. The upstream release is still a draft; this change does not
publish it. Rerun full exact-head CI/E2E before merge. Production release and
deployment remain blocked on CI plus credential and host-access verification.

### FireCraft v0.3.22 alignment — 2026-12-14

The exact-head sweep for PR #103 (`aa1f1df0c958865538bdf06b73503a0a70f9803c`)
found 35/37 phases passing; both FireCraft phases failed because the live
site reported v0.3.20 while WebOS still pinned v0.3.19. During investigation,
upstream published stable release [v0.3.22](https://github.com/aliasfoxkde/FireCraft/releases/tag/v0.3.22).
The release archive `firecraft-web-0.3.22.zip` SHA-256 was verified as
`8b795df93474f95635e390cefcc1bbc10b249c9693016ece89eaf7a3e6a6381d`; the
release manifest identifies source `298fd2c2397841e08363fb39b726217d7cc854d6`,
matching the live `BUILD-INFO.txt` at verification time. Registry, fetch,
PWA-cache and version-test pins now move together to v0.3.22. Exact-head
PR #103 CI/E2E `49252780243`, CodeQL `49252780286`, and required contexts
`151526780496`/`151526780670` passed. The FireCraft screenshots showed the
0.3.22 app loaded and opened from the workspace. PR #103 merged as
`4aa749bb766f49e7b1bc8db929abfb6dca0a6195`; post-merge CI/E2E `49253851983`
and CodeQL `49253852026` passed. If upstream publishes another release,
refresh metadata and archive evidence before changing the pin again. The
published WebOS release remains v3.25.0 and production has not been updated.

### FireCraft v0.4.0 alignment — 2026-12-14

PR #107's exact-head E2E run `49342956279` passed 35/37 phases and reported
that live production served FireCraft 0.4.0 while WebOS expected 0.3.22. The
upstream stable release manifest identifies source
`ab7c31344ce5e7ef4bcbad4a117167bde488bf1e`; its web archive SHA-256
`4f6080741c92e56cb507acb191252881e0cbefec9183976552fb6161c35614de` matches
the published checksum file. Current production `BUILD-INFO.txt` and JS/WASM/
service-worker bytes match that release. Registry, fetch, PWA cache and the
live-release regression test now align at 0.4.0. The focused test failed
before the pin updates and passes afterward. Fresh full CI/E2E is required
before merge; historical 0.3.22 evidence above remains unchanged.

### Upstream Pages drift — 2026-12-17

WebOS PR #114 exact head `e4eeac7a32cc459c5b8dc2cd471184e05543bbc8`
passed dependency review `49991854375` and CodeQL `49991854295`; CI/E2E
`49991854303` passed 35/37 phases and failed only `firecraft-launch-ready`
and `firecraft-open-with`. The deployed page reports FireCraft 0.4.5 from
source commit `1849bcffdd2dfb89d0b1c3c4ead411c587f735c7`; that source commit's
upstream CI and coverage workflows are failed. The v0.4.5 Git tag points to
`0273c2c2a604bfdf0695eba625c2b52d4d159560`, three commits behind the deployed
source, while the GitHub Releases API has no published v0.4.5 release/archive
(latest published stable is v0.4.2; v0.4.4 is draft). Do not relabel the
pin, accept an unverified build, or weaken the live-release test. Next action:
align the upstream deployment with a published, checksum-verified Web/WASM
release and verify its `BUILD-INFO.txt`, JS/WASM and service-worker bytes,
then rerun exact-head WebOS CI/E2E. WebOS PR #114 remains draft and blocked;
no protected check was bypassed.

The docs-only PR #114 follow-up head `80bd912e49ed03c55c7de79237ea689edd168fc5`
passed dependency review `49993499487` and CodeQL `49993499438`; CI/E2E
`49993499239` independently repeated the same 35/37 result and the same two
release-mismatch failures. This confirms the blocker persists independently
of the application diff.
