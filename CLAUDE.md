# CLAUDE.md

This file provides guidance to coding agents working in this repository.

## What this repository is

This repository is **ArtCraft WebOS**: a Vite + React browser desktop, its
first-party apps, release/deployment tooling, and documentation. It is not
a Cargo workspace and is not a source monorepo for the independently
developed Craft applications.

- `webos/` contains the browser/PWA shell and 13 bundled first-party plugins.
- `webos/src/os/registry.js` registers external Craft apps and hosted web apps.
  The current external Craft catalogue has 13 apps; see
  [docs/reference/craft-apps.md](docs/reference/craft-apps.md) and
  [docs/getting-started/apps.md](docs/getting-started/apps.md).
- `packaging/` contains app-release fetch, deploy, security and E2E tooling.
- `apps/`, `zips/` and `r2-blobs/` are fetched/release artifacts and are
  gitignored. Never hand-edit or commit generated app bundles.
- Craft source repositories are independently versioned and maintained.
  They may exist as optional sibling checkouts in a maintainer's workspace,
  but they are not required to clone, build or work on the WebOS shell and
  must never be committed into this repository.

Do not use a machine-specific path (for example a maintainer's NAS checkout)
as an application integration contract. Use canonical repository names,
release assets, registry rows and documented public interfaces.

## Active product objective

The near-term target is a **dependable local-first productivity beta** for
real users in the browser/PWA. Its active scope, user-workflow acceptance
matrix, backup/restore contract, work sequencing, WIP limits, token/task
receipts and infrastructure measurement method are in
[docs/planning/MVP-EXECUTION-PLAN.md](docs/planning/MVP-EXECUTION-PLAN.md),
tracked by [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37).

The immediate P0 work is user-visible backup/export and validated restore,
followed by end-to-end Files, Notepad, Editor and supported Craft-app
handoff workflows. Native host, ISO/Btrfs, device ROM, arbitrary WASM,
identity/sync, general-purpose AI agents and the broad SDK are long-term
tracks; do not make them prerequisites for the browser MVP.

The published Chat app currently has no configured production model
adapter. Do not describe the no-model/echo adapter as a working assistant.
The same-origin remote HTML proxy was removed; do not reintroduce it or
serve untrusted remote HTML under the WebOS origin.

## Development and quality gates

WebOS application work happens in `webos/` (Vite + React; no Rust):

```bash
cd webos
npm ci
npm run ci       # strict lint, coverage floors, production build
npm run sweep    # production build + headless Chrome E2E sweep
```

Run targeted tests while iterating, then the relevant full gate and browser
sweep at integration/release points. Never lower coverage, lint, security or
accessibility gates to make a change pass. Do not repeatedly run the full
build from multiple agents against the same unchanged tree.

The repository workflows are in `.github/workflows/`; verify the actual
required jobs on the exact candidate commit. A green run on an earlier SHA
or another branch is not a release receipt.

## Release artifact and data rules

- Fetch external Craft app releases through `packaging/fetch-apps.sh`.
  Do not hand-edit downloaded assets or commit fetched builds.
- Registry versions, release asset hashes and WASM hashes must agree;
  `webos/tests/registry-versions.test.js` enforces the deployed set.
- PWA/local data lives in browser-managed storage. IndexedDB/localStorage
  persistence is not a backup. Do not claim complete export/restore, cloud
  sync, E2EE, a native filesystem or arbitrary WASM sandbox unless the
  corresponding feature and tests exist.
- Keep third-party apps isolated through the documented host bridge;
  validate origin and source window, namespace storage, and do not grant
  capabilities based only on an app's presence in the registry.
- After a release, verify the deployed bundle hashes and service-worker
  cache stamp against the exact release SHA.

## Source-of-truth docs

- Active MVP: [MVP-EXECUTION-PLAN.md](docs/planning/MVP-EXECUTION-PLAN.md)
- Current status: [PROGRESS.md](docs/planning/PROGRESS.md)
- Continuation and operating rules: [HANDOFF.md](docs/planning/HANDOFF.md)
- Long-term vision: [product-vision.md](docs/planning/product-vision.md)
- Long-term platform architecture: [PLATFORM-ARCHITECTURE-ROADMAP.md](docs/planning/PLATFORM-ARCHITECTURE-ROADMAP.md)
- Current docs index: [docs/README.md](docs/README.md)

## Repository-specific workflow

This checkout is maintained independently from the Craft application source
repositories. Work on WebOS through its JavaScript tooling and the paths in
this repository. Optional sibling checkouts are not required for CI and must
not be treated as source dependencies.
