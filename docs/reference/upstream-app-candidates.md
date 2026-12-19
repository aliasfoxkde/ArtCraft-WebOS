# Upstream app candidates

**Status:** living adoption queue and audit procedure<br>
**Last audited:** 2026-12-19<br>
**Scope:** upstream browser apps surfaced by [OpenPlayground](https://playground.daijro.dev/) and the [artcraft-candidates GitHub organization](https://github.com/artcraft-candidates).

This list helps us find apps and request browser builds. It does not authorize automatic inclusion in WebOS. The current source of truth for installed apps remains [the registry](../../webos/src/os/registry.js). Keep new third-party apps optional in the Store until a separate product decision promotes one to the base experience.

## Adoption policy

1. **Use the canonical upstream repository and its default branch.** Never build or maintain a standing fork to control another project's release pipeline. If a discovery catalog points at a fork, resolve and record its GitHub parent; do not consume the fork's branch, releases or hosted build.
2. **Ask upstream first.** When a useful app has no prebuilt Web/WASM release, request a maintainer-owned release asset (or official hosted web build), with its static files, license notices and checksums. Link the request here when filed.
3. **Contribute narrowly if needed.** If maintainers want implementation help, submit a focused PR against the upstream repository. A temporary fork/branch is only a contribution vehicle while that PR is being reviewed. Delete the fork after the change lands or the contribution is closed, after confirming no useful unique work remains.
4. **Adopt released artifacts, not custom builds.** Pin a tagged upstream artifact. A GitHub ZIP is not itself a browser app URL: verify its contents, license, hosting/origin, frame policy, storage behavior and release provenance before registering it. Do not commit downloaded builds or host remote HTML under the WebOS shell origin.
5. **Curate for WebOS.** Default apps must be stable, useful to most users, local-first where practical, accessible, and verified in the shell. New candidates go to the Store after browser and privacy review; discovery alone is not an installation decision.

## Current adoption queue

| App | Canonical upstream | Latest release evidence (2026-12-07) | WebOS status / next step |
|---|---|---|---|
| Paint.RS | [daijro/paint.rs](https://github.com/daijro/paint.rs) | [`v0.8.0`](https://github.com/daijro/paint.rs/releases/tag/v0.8.0), `paintrs-web-0.8.0.zip` (122,619,030 bytes). The upstream README links the maintainer-hosted [Paint.RS browser build](https://playground.daijro.dev/paint-rs/), which reports `v0.8.0`. | Added to the optional Store with external handoff until the shell iframe flow is verified. Playwright confirmed the app canvas and release label load; the response has no CSP or X-Frame-Options header. Keep it out of defaults and recheck the upstream tag and hosted route on future audit. |
| Tarahi | [baradhili/Tarahi](https://github.com/baradhili/Tarahi) | [`v0.2.24`](https://github.com/baradhili/Tarahi/releases/tag/v0.2.24), official `tarahi-web-0.2.24.zip` (95,162,301 bytes; GitHub API SHA-256 `458ac8be049ffaf5b0cb30cdd1fd82cc2447d8eefca1cda4c3b2a972501854ba`). | Added to the optional Store using the upstream [GitHub Pages demo](https://baradhili.github.io/Tarahi/), which upstream documents as iframe-compatible. New WebOS launches bypass the cached entry document; hashed assets remain cacheable. Browser build has no persistent preferences/recent files or AutoRecover and saves by download. Keep third-party bridge disabled. |
| FigCraft | [storytold/figcraft](https://github.com/storytold/figcraft) | [`v0.20.0`](https://github.com/storytold/figcraft/releases/tag/v0.20.0), `figcraft-web-0.20.0.zip` | Candidate only. Check whether the upstream offers an official stable hosted app; otherwise request one before integration. |
| FilmCraft | [storytold/filmcraft](https://github.com/storytold/filmcraft) | [`v0.21.1`](https://github.com/storytold/filmcraft/releases/tag/v0.21.1), `filmcraft-web-0.21.1.zip` | Candidate only. Verify official launch URL, browser support and privacy before Store review. |
| MaterialCraft | [storytold/materialcraft](https://github.com/storytold/materialcraft) | [`v0.5.0`](https://github.com/storytold/materialcraft/releases/tag/v0.5.0), `materialcraft-web-0.5.0.zip` | Candidate only. Verify official launch URL and distinguish it from the similarly named candidate-organized fork. |
| Honeydew | [daijro/honeydew](https://github.com/daijro/honeydew) | [`v0.5.6`](https://github.com/daijro/honeydew/releases/tag/v0.5.6), `honeydew-web-0.5.6.zip` | Candidate only. Verify official app URL and frame policy. |
| NoteCraft | [AlienTechSoftware/notecraft](https://github.com/AlienTechSoftware/notecraft) | [`v0.0.30`](https://github.com/AlienTechSoftware/notecraft/releases/tag/v0.0.30), `notecraft-web-0.0.30.zip` | Candidate only. Verify official app URL and local-first behavior. |
| MailCraft | [UCS-Care-Group/mailcraft](https://github.com/UCS-Care-Group/mailcraft) | [`v0.16.0`](https://github.com/UCS-Care-Group/mailcraft/releases/tag/v0.16.0), `mailcraft-web-0.16.0.zip` | Candidate only. Compare with current WebOS Mail behavior and verify any account/network requirements. |
| LightCraft Classic | [emmertex/lightcraft-classic](https://github.com/emmertex/lightcraft-classic) | [`v26.49.3`](https://github.com/emmertex/lightcraft-classic/releases/tag/v26.49.3), `chromaforge-web-26.49.3.zip` | Candidate only. Verify project identity, app URL and relationship to existing LightCraft before considering Store entry. |
| SolidCraft | [bherbruck/solvecraft](https://github.com/bherbruck/solvecraft) | [`v0.57.0`](https://github.com/bherbruck/solvecraft/releases/tag/v0.57.0), `solidcraft-web-0.57.0.zip` | Already a WebOS default app; compare current pinned/deployed version with upstream before any upgrade. |
| Storytold Craft apps | [storytold](https://github.com/storytold) | Latest release assets include named Web ZIPs for CADCraft, DeckCraft, DesignCraft, EffectCraft, GridCraft, LightCraft, PdfCraft, PhotoCraft, SoundCraft, TextureCraft, VectorCraft and WordCraft. Several tags are newer than WebOS's pins. | Already represented in WebOS. Review upgrades through the established fetch, verification and deployment gates; do not add parallel app copies. |

These are **release assets**, not proof of an official app URL or a ready WebOS integration. GitHub release downloads cannot be used as iframe URLs. The Paint.RS entry is currently usable because its canonical project links to a maintainer-provided browser route; other candidates remain queued until their upstream hosting and WebOS boundaries are verified.

## Upstream support requests: no Web/WASM release asset found

At the audit date, the following canonical app repositories had no asset with an explicit Web/WASM/browser/static/HTML marker in their latest release. “No release” means the API returned no published latest release. Verify asset contents manually if a future release uses a generic filename.

| App | Canonical upstream | Latest release | Suggested request |
|---|---|---|---|
| SubCraft | [Aalzard/subcraft](https://github.com/Aalzard/subcraft) | `v0.8.1` | Publish a static browser build and Web/WASM release archive. |
| Align | [FedyaLight/align](https://github.com/FedyaLight/align) | `v0.4.0` | Document browser support and publish a Web/WASM artifact if supported. |
| MatCraft | [NibrasAz7/matcraft](https://github.com/NibrasAz7/matcraft) | `v0.1.0` | Publish a static Web/WASM release artifact. |
| HumanMotionCraft | [YalKouassi/HumanMotionCraft](https://github.com/YalKouassi/HumanMotionCraft) | `v0.3.0` | Publish a static Web/WASM release artifact. |
| ProCraft | [bearcraft-studios/procraft](https://github.com/bearcraft-studios/procraft) | `v0.0.8-beta` (native platform packages) | Ask whether a browser target is supported and, if so, publish a Web/WASM release. |
| PixelCraft | [asad-albadi/PixelCraft](https://github.com/asad-albadi/PixelCraft) | `v0.12.0` | Publish a static Web/WASM release artifact. |
| NoteCraft (TextCraft listing) | [cmspeedau/NoteCraft](https://github.com/cmspeedau/NoteCraft) | No release | Confirm project identity and publish tagged Web/WASM assets if supported. |
| OxyBrush | [crisprintsstuff/OxyBrush](https://github.com/crisprintsstuff/OxyBrush) | `v5.0.1` | Publish a static browser build and document its runtime needs. |
| Lemon Studio | [ItsAlphaNeon/Lemon-Studio](https://github.com/ItsAlphaNeon/Lemon-Studio) | No release | Publish from the canonical upstream, not the OpenPlayground fork, if a browser build is supported. |
| ClothCraft | [erythrofr/ClothCraft](https://github.com/erythrofr/ClothCraft) | No release | Publish a tagged Web/WASM build if supported. |
| Picasso Suite | [fabox-os/Picasso-Suite](https://github.com/fabox-os/Picasso-Suite) | `v0.9.1` | Publish a static Web/WASM artifact. |
| Pro Wave | [fabox-os/Pro-Wave](https://github.com/fabox-os/Pro-Wave) | `v0.3.3` | Publish a static Web/WASM artifact. |
| Altered Audio Editor | [geekcastradio/altered-audio-editor](https://github.com/geekcastradio/altered-audio-editor) | `v0.74.6` | Document browser support and publish a Web/WASM release if supported. |
| OxiGuitar | [mateusrdp/oxiguitar](https://github.com/mateusrdp/oxiguitar) | No release | Publish tagged browser artifacts if a Web target is supported. |
| PaintCraft | [replicraft/PaintCraft](https://github.com/replicraft/PaintCraft) | `v0.2.0` | Publish a static Web/WASM release artifact. |
| MixStudio | [soulspin/MixStudio](https://github.com/soulspin/MixStudio) | No release | Publish a tagged browser artifact if a Web target is supported. |
| AniCraft | [storytold/AniCraft](https://github.com/storytold/AniCraft) | `v0.3.0` | Publish a static Web/WASM release archive. |
| Suhina DAW | [suhina-daw/suhina-daw](https://github.com/suhina-daw/suhina-daw) | `nightly` | Publish a stable tagged Web/WASM artifact when ready. |
| EarthCraft | [therichronicles/EarthCraft](https://github.com/therichronicles/EarthCraft) | `v0.2.0` | Publish a static Web/WASM release artifact. |
| TraceDraw | [tracedraw/tracedraw](https://github.com/tracedraw/tracedraw) | `v0.59.0` | Publish a tagged Web/WASM release asset; the catalog's head build is not a substitute. |
| Transit | [transit-audio/transit](https://github.com/transit-audio/transit) | `v0.7.6` | Publish a static Web/WASM release artifact. |
| OBS Studio Rust | [obs-rust/obs-studio](https://github.com/obs-rust/obs-studio) | `obs-studio-rust-v1.0.0` (AppImage, Flatpak, deb, dmg and Windows packages; no Web/WASM asset) | Ask whether a browser target is feasible and request a maintainer-owned Web/WASM release only if the project supports it. This is an independent Rust rewrite, not the OBS Project repository. |

The `artcraft-candidates` organization currently contains forks. These are discovery pointers only; do not fetch from or build their branches. Their upstream parent mappings are listed below. The mapping is included to prevent accidental fork adoption; it does not mean every parent is a user-facing app.

| Discovery fork | Canonical upstream | Latest upstream release evidence |
|---|---|---|
| `artcraft-candidates/BeamCraft` | [Apibim-com/BeamCraft](https://github.com/Apibim-com/BeamCraft) | No release |
| `artcraft-candidates/FireCraft` | [aliasfoxkde/FireCraft](https://github.com/aliasfoxkde/FireCraft) | `v0.3.16`, `firecraft-web-0.3.16.zip` |
| `artcraft-candidates/ScreenCraft` | [MarshallNickolauson/ScreenCraft](https://github.com/MarshallNickolauson/ScreenCraft) | No release |
| `artcraft-candidates/ClubCraft` | [beneaze/ClubCraft](https://github.com/beneaze/ClubCraft) | `v0.3.5`, no Web/WASM asset found |
| `artcraft-candidates/MaterialCraft` | [PiJellyPin/MaterialCraft](https://github.com/PiJellyPin/MaterialCraft) | `0.5.0`, no Web/WASM asset found |
| `artcraft-candidates/AztecCraft` | [cristim/AztecCraft](https://github.com/cristim/AztecCraft) | No release |
| `artcraft-candidates/artcraft-toolbox` | [smyrgeorge/artcraft-toolbox](https://github.com/smyrgeorge/artcraft-toolbox) | `v0.2.0`; tooling, not a desktop app |
| `artcraft-candidates/craft-vba` | [sirmmo/craft-vba](https://github.com/sirmmo/craft-vba) | `v0.1.5`; plugin/tooling, not a standalone app |
| `artcraft-candidates/mailcraft` | [ZIDAN44/mailcraft](https://github.com/ZIDAN44/mailcraft) | `v0.45.0`, `mailcraft-web-0.45.0.zip` |
| `artcraft-candidates/DiagramCraft` | [MisterDiagram/MisterDiagram](https://github.com/MisterDiagram/MisterDiagram) | `v0.1.0-beta.9`, no Web/WASM asset found |
| `artcraft-candidates/craft-icons` | [vbasky/craft-icons](https://github.com/vbasky/craft-icons) | No release; icon assets, not a desktop app |

`artcraft-candidates/craftcrew` is not a fork, but is a Rust driver/tool rather than a user-facing app; it is not in the app queue. The OpenPlayground listing for Lemon Studio points to `daijro/Lemon-Studio-web`, a fork of `ItsAlphaNeon/Lemon-Studio`; only the canonical parent appears in the support-request list.

## Repeatable audit

Run from the repository root after `gh auth login`:

```sh
python3 packaging/audit-upstream-apps.py > /tmp/artcraft-upstream-audit.json
```

The script reads OpenPlayground's live card source links, enumerates the candidate organization, resolves GitHub forks to canonical parents, and records the latest release tag, every release asset name/size, default branch and license. It also checks the explicitly requested OBS Rust repository. It prints JSON only and never changes the registry, opens issues, downloads builds or creates forks. Keep the generated report outside the repository; use it to review and update this curated page.

The `web_wasm_named_assets` field is a search aid, not a verdict: it flags names containing `web`, `wasm`, `browser`, `static` or `html`. Check the full `release_assets` list, license and release contents before classifying an app. Catalog head/nightly builds do not count as released upstream artifacts. Record the exact upstream issue/PR URL when a Web/WASM request is made, then update its status on each audit.

## Review before adding an app

- Confirm repository ownership, default branch, fork status, release tag, license and exact artifact against GitHub.
- Confirm the maintainers provide or approve the browser launch URL. Check framing in a real browser; do not infer it from a catalog card.
- Confirm the app operates on its own origin, does not depend on an unsupported account/API, and clearly discloses network or data-transfer behavior.
- Add it to `STORE_APPS` first with an honest version, no invented ratings, canonical source information in this page, a house-style icon, and `embed` set from a real browser check.
- Use the upstream release workflow for bundled releases. Never commit ZIPs/WASM binaries. Re-evaluate base-default status separately after users have tried the Store app.

## Rolling upstream apps and pinned releases

Tarahi is a rolling upstream-hosted app: WebOS does not mirror its release
bundle or promise a version-pinned runtime. A new app window fetches the current
upstream entry document; immutable hashed assets can still use normal browser
caching. This depends on the upstream Pages deployment and network being
available, and the installed Store entry cannot provide offline version
rollback. Tarahi remains optional, third-party-origin code in an isolated
iframe with no WebOS file bridge.

The Craft suite and locally packaged browser apps follow a different policy:
the WebOS release uses reviewed, pinned artifacts. The current pipeline
duplicates version values in the app registry, `packaging/fetch-apps.sh`, and
`packaging/pwa-inject.sh`; release changes are manual and there is no scheduled
upstream update PR workflow. Do not switch these apps to arbitrary `latest`
downloads at runtime. Their maintainers' tags may change compatibility, bridge
contracts, persistence behavior, or required assets. The safe target is a
single machine-readable upstream manifest and a scheduled checker that opens
reviewable update PRs after validating tags, release assets and checksums. See
[the upstream update architecture audit](../research/UPSTREAM-APP-UPDATE-ARCHITECTURE-2026-12-19.md)
and [the active pipeline task](../tasks/active/UPSTREAM-APP-UPDATE-PIPELINE.md).
- Update this page, [the active task](../tasks/active/UPSTREAM-APP-ADOPTION.md), the task/research indexes and the session history. Link the evidence and next action.
