# Packaging & Release

Current receipt (2026-12-28): WebOS v0.1.5 is deployed from main
`74f0542f2d3bf6ab991a8fbf7a8c09abec2abd39`. Release workflow
[52249822402](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52249822402)
passed on attempt 2, including exact-tag quality gates, artifact validation,
production deployment, served-byte checks and Editor/backup recovery smokes.
The GitHub release is still a draft pending issue #37's broader acceptance
and opt-in pilot. The next WebOS release candidate is v0.1.6.

The active product target and acceptance gates are in
[planning/MVP-EXECUTION-PLAN.md](../planning/MVP-EXECUTION-PLAN.md).
The current maintainer handoff is
[planning/HANDOFF.md](../planning/HANDOFF.md). This page summarizes the
actual release path; historical phase H6 is not the current release authority.

## External Craft-app builds

Releases come from GitHub as `{app}-web-<version>.zip`:

```bash
packaging/fetch-apps.sh                 # sync all 13 registered external apps into apps/<name>/
packaging/fetch-apps.sh --app firecraft # one app
```

- Never commit fetched builds (`apps/`, `zips/` are gitignored).
- Never run `fetch-apps.sh --force` while a source checkout lives in
  `apps/<name>` — it replaces the destination. Canonical source repositories
  are independent checkouts; `apps/<name>` is reserved for fetched release
  artifacts.
- Bundles over the Pages 25 MiB per-asset cap go to the R2 `craftweb`
  route: `packaging/r2-publish.sh <app>`, deployed **from the app
  directory**.
- EffectCraft ships its own PWA glue — `packaging/pwa-inject.sh` leaves it
  alone.
- Adopting new upstream versions = registry rows + `fetch-apps.sh` list +
  `sw.js` cache-name bump, verified by `tests/registry-versions.test.js`.
- `fetch-apps.sh` verifies the exact archive filename and bytes when upstream
  publishes `RELEASE_SHA256.txt` or `SHA256SUMS.txt`. If neither file exists,
  it warns and cannot prove archive integrity; the release record must then
  cite another reviewed provenance source before the app is adopted or
  updated.

## Blender Web WASM app

Blender Web runs at `blender-wasm.pages.dev` and opens inside a WebOS app
window as a cross-origin iframe. Keeping upstream HTML and scripts on a
separate origin prevents them from accessing WebOS shell storage. The existing
Pages project is reused; do not create a second Blender Pages project. Fetch
the pinned HeyPuter Blender 5 build (GitHub release `1.0.0`, asset
`blender8.tar.gz`) and publish the app and compressed runtime assets with:

For a review deployment, use a non-production branch name such as `pr-93`:

```bash
cd webos && npm run build
CLOUDFLARE_API_TOKEN="$VERIFIED_CLOUDFLARE_PAGES_TOKEN" \
  npx wrangler pages deploy dist --project-name artcraft-webos --branch pr-93
```

This creates a Pages preview deployment; it does not change the `main` alias.
Preview URLs may be protected by Cloudflare Access, in which case use the
authorized browser session for smoke checks. Production deployment remains
exclusive to the reviewed tag workflow below.

```bash
packaging/fetch-blender-web.sh
packaging/publish-blender-web.sh
```

Before a production release, verify the active Cloudflare credential and the
exact Pages project without printing the token. The credential must have Pages
deployment permission for `artcraft-webos`; checking only that it is present in
the environment is not enough:

```bash
curl -fsS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  https://api.cloudflare.com/client/v4/user/tokens/verify \
  | jq -e '.success and .result.status == "active"' >/dev/null
curl -fsS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/artcraft-webos" \
  | jq -e '.success and .result.name == "artcraft-webos"' >/dev/null
gh secret list --repo aliasfoxkde/ArtCraft-WebOS
```

The repository secret must be synchronized from the verified Pages deployment
token before pushing a release tag. After verifying a credential in a
non-echoing shell, set the repository secret through stdin:

```bash
printf '%s' "$VERIFIED_CLOUDFLARE_PAGES_TOKEN" \
  | gh secret set CLOUDFLARE_API_TOKEN --repo aliasfoxkde/ArtCraft-WebOS
gh secret list --repo aliasfoxkde/ArtCraft-WebOS
```

The read-only checks above confirm that the token is active and can see the
intended project. A successful preview upload proves preview deployment
access; only the exact tag workflow proves the production branch deployment
and release verification path. Never put token values in command output, docs,
issues or commits. If either API request fails, stop before creating the tag
and replace the GitHub secret with a valid credential through the approved
secret channel.

The fetch script verifies the upstream SHA-256 and keeps the build under the
ignored `apps/` directory. The publish script updates only the existing
`blender-wasm` project; the shell is deployed only by the tagged release
workflow. The app's Pages Worker serves `assets.tar.zst`
(34 MiB) and `blender.wasm.zst` (24.6 MiB) from versioned keys in the
`craftweb` R2 bucket, with byte-range support and no shared caching. The
upstream GPL-2.0 license and corresponding source link ship beside the app.

## Site deploy

Before deploying, follow [the Cloudflare credential procedure](cloudflare-deployment-auth.md).
The release workflow publishes both the shell and the pinned Blender app from
the same reviewed tag; its credential needs Pages deploy and `craftweb` R2
write access.

Manual production deployment is not the release path. The release workflow
deploys the tested shell artifact and the checksum-verified Blender Web build.

## Release checklist (short form)

WebOS remains on the `0.x` pre-1.0 version line. Tags `v0.1.0`, `v0.1.1`, and `v0.1.2` are immutable failed attempts; v0.1.3, v0.1.4 and v0.1.5 are deployed as draft releases. None are rewritten or retagged. The next candidate is `v0.1.6`. Earlier `v3.x` identifiers are historical and are not reused or retagged.

1. Version bump ×3: `package.json`, `src/version.js`, `public/sw.js`.
2. `npm run ci` green; `node packaging/e2e/webos-sweep.mjs` PASS.
3. Create a reviewed PR with release version, HISTORY entry, registry/SW
   pins and any app asset updates. Merge only after required gates pass.
4. Push the release tag `vX.Y.Z` only after it points to a reviewed `main`
   commit. The tag-triggered workflow reruns the shared CI and CodeQL workflows
   on that exact SHA, checks that the tag matches `package.json`,
   `src/version.js`, and `public/sw.js`, then deploys to the production Pages
   branch. It verifies the service-worker cache stamp and byte-compares the
   deployed JavaScript and CSS bundles, runs isolated-profile Editor and
   backup/restore smoke flows against production, and attaches the generated
   PWA checksum manifest and dependency SBOM to a draft GitHub release.
   The Blender Web deploy queries its Pages project for `production_branch`
   and deploys to that returned branch; do not assume the branch named `main`
   is the production branch. The WebOS shell project currently uses `main`.
   Blender's static-file verifier follows canonical redirects before comparing
   bytes; the service-worker and JavaScript/CSS shell checks also compare the
   exact deployed build.
5. Inspect the release workflow's CI, CodeQL, deployment, smoke, checksum, and
   SBOM receipts. A green PR check alone does not prove that a tagged build was
   deployed or passed the production workflow smoke.
6. Update PROGRESS/HISTORY/SESSIONS with the actual run and deployment receipts.
7. Before publishing the draft or announcing broad availability, invite a small
   opt-in pilot cohort, record their acceptance-matrix results and workflow or
   recovery failures against [MVP-EXECUTION-PLAN.md](../planning/MVP-EXECUTION-PLAN.md),
   and link the evidence from issue #37. Publish only after the pilot user can
   complete the supported workflows on the deployed build and recover from the
   documented failure modes.

Do not treat a green build as a release receipt: the exact tag bytes must pass
the browser sweep, the deployed hashes must match, and the MVP backup/restore
workflow must be verified before promoting a productivity beta. See the
[MVP release acceptance](../planning/MVP-EXECUTION-PLAN.md#6-delivery-sequence).
