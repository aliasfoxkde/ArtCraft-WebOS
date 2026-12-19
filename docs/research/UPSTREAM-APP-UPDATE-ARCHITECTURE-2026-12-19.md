# Upstream app update architecture audit — 2026-12-19

**Status:** decision-ready research; implementation tracked in [UPSTREAM-APP-UPDATE-PIPELINE](../tasks/active/UPSTREAM-APP-UPDATE-PIPELINE.md)<br>
**Scope:** Tarahi onboarding, the existing external-app catalog, release packaging and hosting lifecycle.<br>
**Sources:** current `origin/main` at `2a9a53864492303a312af35342ec115994705251`; live upstream GitHub release/API and hosted page checks on 2026-12-19; Tarahi browser and hosting documentation.

## Question

How should WebOS keep external apps current while reducing repeated per-app hosting and version maintenance without loading unreviewed code or weakening origin isolation?

## Observed state

- The shell separates bundled plugins, default external apps and optional Store apps in `webos/src/os/registry.js`. External iframe targets stay on their own origin. `EmbedFrame` has a message/file bridge which must remain disabled for apps that do not implement the validated WebOS protocol.
- Thirteen Craft app releases are fetched from GitHub by `packaging/fetch-apps.sh`. Their versions are separately repeated in the registry and PWA injection script; `webos/tests/registry-versions.test.js` detects drift but does not discover new upstream releases. The production deploy workflow still consumes reviewed pins; no scheduled upstream app-update workflow currently opens PRs.
- The release procedure explicitly requires changing the registry, fetch script and service-worker cache name together. Large app assets are hosted through per-app Pages/R2 arrangements. This creates maintenance and deployment coupling.
- Most hosted services in `STORE_APPS` are external websites whose `version: '1.0'` is WebOS catalog metadata, not an upstream software version. Those entries cannot honestly be updated or versioned by a GitHub-release synchronizer.
- The registry contained 51 rating/review pairs without source evidence or provenance fields. Those are removed from the app listing and no rating is displayed unless a verifiable source and count exist. Thirty-eight hosted service entries also used `1.0`/`1.1` labels without evidence that these were the upstream software versions; they now say “Version not verified.”
- Iframe feature policy previously delegated fullscreen, clipboard, camera, microphone and autoplay broadly to every embedded app. It now defaults to fullscreen; the explicit broad permissions remain only on Blender Web, while SoundCraft receives microphone and autoplay for its audio workflow.

## Tarahi evidence

- The GitHub API's current latest stable release is `v0.2.24`; the web ZIP is 95,162,301 bytes and the API-published SHA-256 digest is `458ac8be049ffaf5b0cb30cdd1fd82cc2447d8eefca1cda4c3b2a972501854ba`.
- The official [browser build guide](https://github.com/baradhili/Tarahi/blob/main/docs/web.md) says each release publishes a static WASM site and that its GitHub Pages demo serves the tagged site. The [hosting guide](https://github.com/baradhili/Tarahi/blob/main/packaging/web/HOSTING.md) documents iframe support, content-hashed assets, and entry-document revalidation. It also states the payload is over 100 MB uncompressed and Cloudflare Pages cannot directly host the oversized WASM asset.
- Browser limitations in the upstream docs include no AutoRecover, no persistence for recent files/preferences/language across reloads, and saving through downloads. The project is dual-licensed Apache-2.0/MIT. The hosted entry page returned HTTP 200 during this audit, with `Cache-Control: max-age=600`.
- The WebOS integration points at the upstream page, marks the app as `upstream-launch`, bypasses the entry-document cache on each new app window, leaves hashed assets reusable, and disables the file/message bridge. This is an intentional rolling-hosted exception, not a general update policy for all apps. There is no offline rollback or guarantee while upstream is unavailable.

## Decision

Treat app update mechanisms as three explicit classes:

1. **Upstream-hosted rolling app:** Use only an upstream-maintained, documented launch URL that supports the shell embed. Refresh the entry document at app launch; keep app origin isolated, no shell bridge by default, and disclose network, persistence and export limits. Tarahi is this class.
2. **Release-managed app:** Pin an immutable upstream tag/artifact in WebOS. Discover changes automatically and prepare a reviewable PR; never fetch arbitrary `latest` binaries at runtime. Verify the canonical repository, stable tag, asset identity, checksum/signature/provenance, license and integration compatibility before proposing the change. Run the app-specific smoke/bridge tests against the exact proposed bundle and retain a rollback artifact.
3. **External service or bundled plugin:** External services have no app artifact to update; label their version as catalog metadata (or remove the version field when the interface permits) and periodically verify their launch/embed/policy state. Bundled plugins update with WebOS itself and use the normal release gates.

Do not build a generic “load any WASM” path for Tarahi. Its WASM uses generated JavaScript glue, DOM/browser APIs, fonts and large bundled catalogs as a complete browser app. A generic module host would need a stable upstream ABI, permissions/capabilities and explicit file interfaces that Tarahi does not currently expose. The supported isolated iframe is the correct existing browser boundary here; a future first-party WASM runtime must be separately designed around a typed capability broker and explicit file transfers.

## Target update system

- Create one checked-in machine-readable manifest for release-managed apps containing canonical repository, release channel/tag policy, asset pattern, expected SHA-256/checksum filename, license, deployment target/origin, immutable asset policy, bridge protocol, smoke phases, and exceptions such as app-owned PWA glue.
- Generate or consume fetch, PWA cache, registry version and tests from that manifest. Validate that every released app has exactly one record and every record has a matching registry/deployment entry.
- Run a least-privilege scheduled GitHub Actions workflow (and a reusable manual dispatch) that checks upstream releases, skips prereleases unless opted in, downloads only selected candidate assets, verifies checksums/signatures and archive structure, scans license/dependency metadata, then opens or updates one grouped PR. Do not grant the updater workflow direct main writes or auto-merge rights.
- Require exact-head `npm run ci`, Aegis, CodeQL, dependency review, E2E and per-app smoke to pass. The PR body should identify tag, source commit, asset hash/size, license, compatibility changes, test receipts and rollback path. A checksum with no upstream-authenticated provenance is tamper detection, not proof that the publisher is trustworthy.
- Consolidate only after inventory and infrastructure proof: one versioned static delivery service can serve multiple apps through **separate origins** (for example per-app subdomains) and immutable keys in R2. Keep the shell, each app, API/data origins separated. A path-only single origin would expose apps to one another through same-origin storage and is not an acceptable consolidation.
- Promote an accepted immutable version only through reviewed metadata. Preserve the prior version for rollback, use content hashes for long-lived assets and revalidate the entry document/manifest. Display whether an app is pinned or rolling, current accepted version, last check/update status and offline behavior without claiming runtime verification that did not occur.

## Phased actions

See the linked task record for owners, atomic work items and acceptance gates. In order:

1. Inventory and classify every default, Store and bundled app; remove unverifiable catalog ratings and distinguish software versions from catalog labels.
2. Define and test the release manifest using a small representative set: ordinary app, large R2 app, FireCraft bridge app, EffectCraft app-owned PWA, and a custom repository owner.
3. Refactor fetch, registry versions and PWA injection to consume generated manifest data; prove byte-for-byte and cache-name behavior for the unchanged pins.
4. Add scheduled/manual update discovery as PR-only automation; validate archive/checksum handling and simulate upstream API/network failure without changing published pins.
5. Prove app-level exact-head smoke and rollback on candidate changes; enable grouped updates only after review and branch checks.
6. Inventory current app hosts, DNS, caching and credentials; compare consolidated separate-origin R2/Worker hosting against current costs and limits; prototype one non-production app and measure. Migrate only after deployed bytes, iframe policy, range/MIME behavior and rollback are verified.
7. Audit each external service's actual version, frame headers, permissions, network/data behavior, privacy policy and maintenance status. Remove entries that are broken or misleading; do not imply automatic updates for services WebOS does not control.

## Unknowns and blockers

- No complete live inventory of every Cloudflare Pages project, R2 object, DNS origin, source commit, owner and active credential was available as repository source. Deployment API credentials are required to prove and change hosting state; this document does not infer permission or cost from repository scripts.
- Upstream signature verification must be established independently per project. Some releases publish only SHA-256 sums; checksum files hosted beside a ZIP do not by themselves authenticate publisher identity.
- Tarahi’s live rolling URL moves update approval upstream. A user who needs deterministic rollback would require WebOS to mirror a verified package on an origin separate from the shell, which is intentionally not part of this integration.
- External services may change behavior, frame policy, privacy terms or availability without a release event; the updater workflow cannot replace periodic service checks.

## Research sources

- [Tarahi browser build](https://github.com/baradhili/Tarahi/blob/main/docs/web.md)
- [Tarahi hosting requirements](https://github.com/baradhili/Tarahi/blob/main/packaging/web/HOSTING.md)
- [Tarahi v0.2.24 release](https://github.com/baradhili/Tarahi/releases/tag/v0.2.24)
- [Cloudflare Pages per-asset limits](https://developers.cloudflare.com/pages/platform/limits/)
- [GitHub Actions secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) — pin third-party actions to immutable full-length SHAs and scope token permissions narrowly.
- [GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) — bind an artifact to its repository, workflow, source revision and triggering event; still verify the expected builder identity.
- [Renovate upgrade best practices](https://docs.renovatebot.com/usage/upgrade-best-practices/) and [scheduling](https://docs.renovatebot.com/key-concepts/scheduling/) — use recurring, grouped, reviewable dependency updates to reduce manual drift and CI noise.
- Local source of truth: `docs/development/release.md`, `packaging/fetch-apps.sh`, `packaging/pwa-inject.sh`, `.github/workflows/release.yml`, and `webos/src/os/registry.js` at the source revision above.
