# Craft release hosting audit

Status: audited; deployment redesign needs a controlled domain and working Cloudflare credentials<br>
Date: 2026-12-05<br>
Owner: repository maintainers<br>
Source: user request to use upstream Web/WASM releases without maintaining forks or consuming one Cloudflare Pages project per app<br>
Plan: [System improvement plan](../planning/SYSTEM-IMPROVEMENT-PLAN.md)

## Findings

- The WebOS does not currently maintain forks for the 13 Craft apps. `packaging/fetch-apps.sh` downloads upstream versioned `{app}-web-<version>.zip` GitHub release assets, verifies a published `SHA256SUMS.txt` when present, unpacks the archive into ignored `apps/`, injects the WebOS PWA files when appropriate, and deploys app builds separately. The registry version and fetch list are pinned and must be updated together.
- GitHub release assets are archives, not directly served application roots. A browser request to a current CadCraft release ZIP redirected from GitHub to `release-assets.githubusercontent.com`; its final response was `application/octet-stream` and had no `Access-Control-Allow-Origin` header. Browser fetch cannot unpack and execute the release from the WebOS page under its normal same-origin policy. A top-level download is not an app launch.
- Current deployment URLs use separate app origins such as `cadcraft-web.pages.dev`. This isolation matters: the current iframe markup does not set a sandbox. Co-hosting remote app HTML under `artcraft-webos.pages.dev` would put untrusted app scripts on the shell's origin and violate the repository's no-same-origin-remote-HTML rule.
- Blender-specific audit found the registry/publish script pointed to `blender-web-webos.pages.dev`, which does not resolve and is absent from Cloudflare's project list. The existing `blender-wasm.pages.dev` project returns the older `Blender Web Runtime` PWA wrapper; missing compressed asset paths also return the HTML shell. The candidate now targets the existing `blender-wasm` project, so its tagged release deployment will replace that wrapper with the pinned upstream Blender application while consuming no new Pages project. This replacement has not been deployed or browser-certified.
- Cloudflare documents a 100 Pages-project account limit. Live inventory now confirms 99 projects in the account: 13 Craft app projects (`cadcraft-web` through `wordcraft-web`) plus the existing `blender-wasm` project. There is only one Pages-project slot left. R2 supports unlimited objects per bucket (within storage/object limits), and a Worker custom domain can be routed through one Worker. One wildcard app host can use the request hostname to select a versioned R2 prefix while keeping each app on a distinct origin, provided ArtCraft controls a suitable DNS zone and configures the wildcard route.
- A direct GitHub-release runtime is therefore not a safe drop-in replacement. A single Worker/R2 artifact host with one subdomain per app is a viable consolidation candidate: scheduled/manual publishing fetches pinned upstream releases, verifies checksums, publishes immutable versioned objects, then atomically updates a current-version manifest. Each registry URL remains an app-specific origin. This removes one Pages project per app and allows new upstream versions to be published without maintaining forks. It still needs a controlled domain, security review of Worker path/host routing, upstream checksum policy, actual app compatibility validation, and working Cloudflare credentials.

## Evidence

### Follow-up — FireCraft stable release — 2026-12-07

The upstream [v0.3.16 release](https://github.com/aliasfoxkde/FireCraft/releases/tag/v0.3.16)
states its production Pages origin now serves the merged editor. A live request
to `https://firecraft-web.pages.dev/version.json` returned version `0.3.16`
and commit `49e1ebfa2d523ccc9c6d389b05535aa00b9ab988`. This confirms that
WebOS's existing stable iframe URL can consume the upstream deployment without
maintaining a source fork or provisioning a new Pages project. It does not
make the GitHub ZIP a directly executable browser URL; the browser still loads
the separately hosted static app. Release source inspection and Fedora
Chromium reproduction found that FireCraft sends `ready` in response to a
`ping`; WebOS had no initial ping. The candidate now checks stable-origin
metadata against the registry, retries the ping until the correlated reply
and `ready: true` are observed, restores at most once per iframe load, and
exercises successful open-with. Exact-head browser acceptance remains required.

- `packaging/fetch-apps.sh` — upstream organization/repository and version list; checksum and extraction behavior.
- `packaging/r2-publish.sh` — current per-app Pages Worker/R2 process for oversized WASM assets.
- `webos/src/os/registry.js` — current app hostnames and pinned display versions.
- `webos/src/shell/EmbedFrame.jsx` — remote frame behavior; no `sandbox` attribute.
- GitHub release asset header check: `storytold/cadcraft` tag `v0.13.0`, asset `cadcraft-web-0.13.0.zip`; redirect host `release-assets.githubusercontent.com`; final MIME `application/octet-stream`; no ACAO header.
- Cloudflare documentation: [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [R2 limits](https://developers.cloudflare.com/r2/platform/limits/), [Worker custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/).
- Web platform documentation: [WebAssembly streaming MIME requirements](https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static), [cross-origin isolation requirements](https://developer.mozilla.org/en-US/docs/Web/API/WorkerGlobalScope/crossOriginIsolated).
- `CLOUDFLARE_API_TOKEN` is invalid (Wrangler error 9109). The documented `CLOUDFLARE_BUILD_TOKEN`, when explicitly mapped to `CLOUDFLARE_API_TOKEN`, authenticates Wrangler and lists all 99 Pages projects and R2 buckets, including `craftweb`. The direct Cloudflare API request for the `cyopsys.com` zone returns 403, so DNS inventory and zone/Worker write permission remain unverified. HTTP checks on `blender-wasm.pages.dev` show the existing PWA wrapper; `blender-web-webos.pages.dev` fails DNS resolution. No upload, route, DNS or deployment mutation was attempted.

## Next action

Before implementation, verify Pages/Workers/R2 write scopes and read the `cyopsys.com` zone inventory with a correctly scoped token. The Blender release candidate now reuses `blender-wasm` and verifies its entry document plus R2 byte-range/MIME behavior in the tag workflow; those checks still need to pass on a valid credential. Then prototype the wildcard Worker on a non-production app, test iframe isolation, deep links, static MIME types, WASM, byte ranges, COOP/COEP needs, cache behavior and rollback, and only then migrate the other registry URLs. Do not spend the final Pages slot on another Craft app. Until those proofs pass, do not load release archives directly in the browser or serve app HTML from the shell origin.
