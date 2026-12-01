# Project context memory

Status: verified context; review on major product or architecture change<br>
Last verified: 2026-11-30

## Product boundary

ArtCraft WebOS is a browser/PWA productivity workspace built with React and Vite. It has a desktop-style shell, registered apps, local browser persistence, embedded Craft apps and some first-party utilities. It is not a native OS or a full Chromium engine.

The near-term product goal is a reliable local-first productivity beta (GitHub issue #37). The broader platform roadmap is deliberately separate.

## Source boundaries

- Shell source: webos/.
- Release and repository tooling: packaging/.
- User, developer and planning documentation: docs/.
- Agent skills: .agents/skills/.
- Live issue/PR/security/branch/check state: GitHub, not a copied Markdown table.

## Important security boundary

The old Browser same-origin remote HTML proxy was removed in PR #26; issue #12 is closed. Current behavior is official embed, permitted cross-origin iframe, or external browser handoff. Never restore arbitrary remote HTML under the WebOS origin.

Embedded app file access passes through a scoped postMessage bridge with origin/source checks and path validation. Do not expand access or mount the WebOS disk into external runtimes without a capability review.

## Local-first data

WebOS manages browser-local state and an IndexedDB Files disk. Browser profile loss and site-data deletion can destroy local data; backup/restore is a P0 user-safety requirement in issue #17 and product acceptance in issue #37. Backups must be data-only, validated before mutation, clear about exclusions and tested in a disposable profile.

## AI and external runtimes

Page Agent is optional browser automation, not the OS capability broker. It cannot access cross-origin iframe DOM and its extension does not support installed PWA windows. Model/page content is untrusted and credentials stay out of logs/backups.

Unkernel is a potential isolated Linux guest, not a replacement for the WebOS shell or current terminal. It requires a worker, separate guest disk, resource limits and explicit host file/network capabilities. Licensing must be confirmed before bundling.

## Operational fact review rules

Versions, scanner pins, open PR counts, active branch names, current alerts and CI results are volatile. Never rely on this memory for those values; refresh GitHub and the lockfiles.

For more detail, see docs/ARCHITECTURE.md, docs/QUALITY.md, docs/PLANNING.md and docs/planning/INTEGRATION-MOBILE-AGENT-PLAN.md.
