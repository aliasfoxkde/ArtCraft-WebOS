# ArtCraft WebOS documentation

This is the documentation entrypoint. The documentation is organized as a context graph: short indexes route to focused documents, and those documents link to their supporting evidence. Read only the depth needed for the current task.

## Users

| Start here | Purpose |
|---|---|
| getting-started/quickstart.md | Launch WebOS and understand the shell |
| getting-started/apps.md | First-party and embedded Craft apps |
| architecture/browser.md | Browser capabilities and framing limitations |

## Developers

| Start here | Purpose |
|---|---|
| development/setup.md | Local environment and commands |
| development/quality.md | Required tests, CI and quality gates |
| development/release.md | Versioning, packaging and deployment |
| architecture/overview.md | Shell architecture |
| architecture/bridge.md | App-to-shell bridge |
| planning/webos-apps/ARCHITECTURE.md | Enforced source-module index |
| planning/OS-FEATURES-AND-THEMES.md | Phased OS workflow, persona and theme modernization plan |
| planning/OS-WORKFLOW-CAPABILITY-MATRIX.md | Source-backed current workflow status, limits, evidence and next acceptance |
| reference/upstream-app-candidates.md | Upstream-first app queue, Web/WASM evidence and recurring audit |

## Root indexes: select one, then follow its links

| Index | Use when |
|---|---|
| TASKS.md | Find actionable work, owners, blockers and acceptance checks |
| PLANNING.md | Understand the active roadmap and delivery sequence |
| RESEARCH.md | Find evidence-backed investigations and unresolved questions |
| MEMORIES.md | Retrieve concise, durable project facts and decisions |
| HISTORY.md | Find dated milestones and immutable session/release records |
| ARCHITECTURE.md | Navigate architecture, contracts and module ownership |
| QUALITY.md | Navigate test, CI, security, accessibility and release gates |
| HANDOFF.md | Start or resume an agent session |

## Folder map

- planning/ — accepted and proposed plans, roadmaps, remediation and detailed handoffs. Start at planning/README.md.
- tasks/ — atomic execution records. Start at tasks/README.md.
- research/ — dated investigations and evidence. Start at research/README.md.
- memories/ — verified facts and stable decisions only. Start at memories/README.md.
- history/ — chronological, append-only records. Start at history/README.md.
- wiki/ — publish-ready GitHub Wiki content that mirrors canonical docs. Start at wiki/README.md.
- architecture/, development/, getting-started/, reference/ — curated product and engineering documentation.

## Current work

The current OS feature and theme work is tracked in [planning/OS-FEATURES-AND-THEMES.md](planning/OS-FEATURES-AND-THEMES.md) and [tasks/active/OS-FEATURES-THEMES.md](tasks/active/OS-FEATURES-THEMES.md). The broader system/product improvement work remains in planning/SYSTEM-IMPROVEMENT-PLAN.md; issue #37 remains open until exact-release workflows are verified. GitHub remains authoritative for live status.

Agent skills: read the local workflow skills in [../.agents/skills/README.md](../.agents/skills/README.md).

Agents: read the repository contract at [../AGENTS.md](../AGENTS.md). Do not preload the full docs tree.
