# CLAUDE.md — Claude Code entrypoint

Use the repository-wide operating contract in AGENTS.md. It is authoritative for product boundaries, security rules, test discipline, branch/merge hygiene and documentation structure.

## Start here

1. AGENTS.md
2. docs/README.md
3. The relevant index under docs/ (TASKS, PLANNING, RESEARCH, MEMORIES, HISTORY, ARCHITECTURE, QUALITY or HANDOFF)
4. The linked focused plan, task or module document
5. The corresponding GitHub issue/PR for live state

Do not load the entire docs tree or the entire history. Follow the context graph just in time.

## WebOS commands

WebOS is the Vite/React browser shell under webos/. Follow docs/development/setup.md and docs/development/quality.md for current commands. Do not run Cargo from the repository root. Packaging and release steps are in docs/development/release.md.

Before UI/client-side JavaScript work, use .agents/skills/modern-web-guidance/SKILL.md. For behavior changes, use .agents/skills/tdd/SKILL.md. Review changes against both repository standards and their issue/spec using .agents/skills/code-review/SKILL.md.

## Continuation

The current repository-wide remediation sequence is docs/planning/REMEDIATION-HILLCLIMB.md. The copy/paste agent instructions and staged work packages are in docs/planning/AGENT-HANDOFF.md. Historical notes are not a substitute for checking the current branch, issue, PR and workflow state.
