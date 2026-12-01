# AGENTS.md — ArtCraft WebOS

This is the repository-wide operating contract for coding agents. Keep this file short enough to load first. Detailed context is linked, not copied here.

## Product and repository boundaries

ArtCraft WebOS is a browser/PWA productivity workspace built with React and Vite. The shell source is in webos/. Repository tooling, browser packaging and release automation live in packaging/. Product and engineering documentation lives in docs/. Agent workflow skills live in .agents/skills/.

Do not describe the browser-hosted shell as a native operating system or a full Chromium browser. Do not infer functionality from an app-catalog entry or iframe launch alone.

Treat the current local-first productivity beta as the near-term product milestone. The long-range native OS, Linux guest, arbitrary WASI, account/sync and full AI agent ambitions are separate tracks. Use the current issue tracker and planning indexes to determine scope.

## Cold start: minimum context

1. Check git status, current branch, recent commits and the current main SHA. Do not assume a prior handoff is current.
2. Read docs/README.md and the relevant root index: docs/TASKS.md, docs/PLANNING.md, docs/RESEARCH.md, docs/MEMORIES.md, docs/HISTORY.md, docs/ARCHITECTURE.md or docs/QUALITY.md.
3. Read only the focused plan/task linked from that index. Load detailed module documentation just before touching that module.
4. Read the originating GitHub issue and PR when the task has one. GitHub is the source of truth for live state, approvals and checks; docs are the source of truth for curated rationale and execution instructions.
5. For UI/client-side work, read .agents/skills/modern-web-guidance/SKILL.md. For behavior changes, use .agents/skills/tdd/SKILL.md. Before finalizing a change, use .agents/skills/code-review/SKILL.md. Use .agents/skills/implement/SKILL.md for ticket-driven implementation and .agents/skills/improve-codebase-architecture/SKILL.md for scoped architecture work.

Do not preload the whole docs tree, all memories, all history or every issue. Follow links only as needed. Prefer one task brief plus its direct references over a large context dump.

## Non-negotiable engineering rules

- Work in small vertical slices. Agree the public behavior and test seam before writing tests. Red → green → refactor; do not write a speculative suite before understanding one slice.
- Do not weaken lint rules, coverage floors, accessibility gates, security scanners, dependency review, CodeQL or required branch checks to make a branch pass.
- Fix real findings. For scanner false positives, upgrade/fix the scanner and prove the positive and negative cases; do not hand-edit a baseline to suppress a new finding.
- Run the applicable focused tests during development, then the full WebOS CI and browser E2E gates before merge. A successful local test is not a substitute for the current PR checks.
- Review each diff on two axes: repository standards and the originating spec/issue. Record unresolved findings and their owners.
- Preserve local-first behavior. No account, AI provider, network connection or cloud service may become mandatory for core shell workflows.
- Model output and page content are untrusted. Prompts do not authorize actions. Any host action must pass a typed capability/permission broker and the appropriate user approval.
- Never expose provider credentials, extension tokens, browser contents, user files or private diagnostics in logs, backups, test fixtures, docs or commits.
- Do not reintroduce same-origin remote HTML execution. The old browser proxy was removed; preserve the honest embed, cross-origin iframe and external hand-off model.
- Do not mount the WebOS IndexedDB disk wholesale into a guest runtime. Use explicit, validated file transfer.
- Do not commit downloaded app builds, release archives, caches, browser profiles, secrets or unrelated sibling repositories.

## Repository-specific gates

For WebOS source changes, work in webos/. Read docs/development/setup.md and docs/development/quality.md. The standard application gate is npm run ci. UI changes also require the repository E2E sweep and visual inspection. Packaging changes require Shellcheck and the relevant packaging/E2E tests. Docs changes must pass the existing docs-reference and docs-coverage gates; update the architecture module index when files under webos/src/ are added, removed or moved.

Use the gates documented by the repository as the authoritative commands. Do not infer current pass state from an old session log.

## Branch, PR and release discipline

- Start from an up-to-date main or a named, explicitly accepted integration branch. Use one branch per coherent change.
- Do not force-push, rewrite shared branches, merge a PR, close an issue or delete a branch merely to clean up a dashboard. First establish ownership, PR links, unique commits, dependency order, current checks and recovery path.
- Merge one PR at a time. Wait for its current required checks; then refresh main before continuing.
- Delete a feature branch only after the PR is merged or intentionally closed, its work is present elsewhere, no open PR depends on it, and a compare confirms it has no unique commits worth preserving.
- Never bypass protected main or required reviews/checks. A green historical run is not a green current head.
- Follow docs/development/release.md for a user-facing release. A merge is not proof of deployment.

## Documentation and context hygiene

The docs tree is intentionally tiered:
- Tier 0: this file — hard rules and cold-start routing.
- Tier 1: short indexes at docs/README.md and docs/{TASKS,PLANNING,RESEARCH,MEMORIES,HISTORY,ARCHITECTURE,QUALITY,HANDOFF}.md.
- Tier 2: folder README files and a focused plan/task/research/memory record.
- Tier 3: module architecture, decision records, tests, detailed runbooks and evidence.
- Tier 4: raw logs, patches, screenshots and generated diagnostics; retrieve only for a concrete question.

Keep one canonical home for each fact. Index files should link to the detailed record, not replicate it. Every detailed record should link back to its index and state its status, date, evidence and next action. Memories are concise verified facts and stable decisions, not conversation transcripts. Research records separate evidence from inference. History is append-only. Task records are actionable and retired when done. No secrets in any docs tier.

At session end, update the relevant task and progress record, append a factual history/session entry, update only the affected indexes, and commit a coherent unit. Use docs/planning/AGENT-HANDOFF.md for the current repository-remediation sequence; use docs/HANDOFF.md as the short route to the handoff.

## Stop conditions

Stop and report rather than bypassing controls when a required check is unavailable, a security alert cannot be validated, a PR's ownership or unique work is unclear, a migration/restore could destroy data, a release credential is missing, or a branch-protection rule conflicts with the proposed action. Record exact evidence and the smallest next action needed.
