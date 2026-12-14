# Architecture index

Status: active index<br>
Last reviewed: 2026-12-14

## Product architecture

- [OS features and themes plan](planning/OS-FEATURES-AND-THEMES.md) — persona/theme ownership, staged shell features and quality constraints.

- [Architecture overview](architecture/overview.md) — browser/PWA shell, app registry, OS state and host responsibilities.
- [Browser contract](architecture/browser.md) — official embeds, cross-origin frames and external handoff; no same-origin HTML proxy.
- [Bridge protocol](architecture/bridge.md) — app-to-shell message contract and trust checks.
- [Enforced source module index](planning/webos-apps/ARCHITECTURE.md) — source-file inventory; update whenever files under webos/src/ are added, moved or deleted.
- [App registry reference](reference/craft-apps.md) — embedded app catalog and versions.

## Architecture decisions and proposals

- [Integration/mobile/AI/runtime plan](planning/INTEGRATION-MOBILE-AGENT-PLAN.md) — proposed boundaries for Page Agent, Unkernel, adaptive shell and host capabilities.
- [Platform roadmap issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13) — future platform direction.
- [Project context memory](memories/PROJECT-CONTEXT.md) — concise verified product boundaries.

The shell architecture is not a native OS architecture. Keep browser runtime capabilities distinct from guest Linux, WASI and native execution.
