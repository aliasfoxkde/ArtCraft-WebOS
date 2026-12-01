# Documentation and handoff review — 2026-11-30

Status: completed source review; local CI not run<br>
Branch: plan/repository-hygiene-context-graph<br>
Review method: TDD documentation-contract checks plus separate Standards and Spec passes

## Scope

This change adds the repository agent contract, replaces stale Claude-specific continuation instructions with a short entrypoint, creates root documentation indexes and folder indexes, adds a detailed remediation hill climb and copy/paste handoff, prepares a Wiki mirror, and corrects the stale Browser proxy warning.

No application runtime, packaging, dependencies, issues, PR states, Security alerts or branch refs outside this plan branch were changed.

## TDD seam and documentation contract

The public seam is the documentation navigation graph: a new agent should be able to start at AGENTS.md, select one root index, follow one focused handoff/task/plan, and reach the evidence without reading every folder.

Assertions checked:
- Root AGENTS.md, CLAUDE.md, docs/README.md and eight root indexes exist.
- planning/, tasks/, research/, memories/, history/ and wiki/ each have a focused README/index.
- The active task, remediation plan, Security/Quality runbook, branch inventory, dated audit and agent handoff all exist.
- Former docs/memory/ remains a compatibility pointer to the plural docs/memories/ canonical location.
- The documentation links do not point to branch-only MVP/roadmap files that are absent from main; those references now use the live issues/PR.
- Local Markdown links were inspected across 32 changed entrypoint/detail files in two batches. No unresolved repository-relative Markdown links remained. The Wiki sidebar Home target is an intentional GitHub Wiki page slug, not a local repository path.

This was a documentation-graph verification, not a code-level red/green test cycle. The existing docs-reference and docs-coverage CI gates must still run on the branch before merge.

## Standards review

- Repository-wide rules are centralized in root AGENTS.md; CLAUDE.md is a thin model-specific route rather than a competing source of truth.
- Indexes route rather than copy whole plans, issue bodies or current PR status.
- Volatile GitHub counts/checks are stored in a dated research snapshot and must be refreshed before action.
- Stable project memories contain boundaries and decisions, not secrets or live status.
- History is explicitly append-only; tasks have status and acceptance evidence.
- The old same-origin Browser proxy warning was corrected to match the already-shipped PR #26 / closed issue #12 state.
- Security alert count is not reported as zero because the connected audit could not inspect those alert collections.
- Wiki publication is described as pending because the Wiki repository was not available.
- Upstream skills and license files from the prior plan branch remain unchanged; this change only references them.

## Spec review

| Requested outcome | Result |
|---|---|
| Plan all open issues and PRs | Covered by seven-issue and nine-PR disposition plans |
| Merge all PRs | Every open PR has a merge path or explicit repair/close-as-superseded path; no unsafe bulk merge |
| Resolve Security and Quality | Alert families, scanner, CodeQL, Dependabot, secret scanning, branch protection and acceptance evidence covered; actual alert count remains to be queried |
| Clean up branches | All audit-snapshot branches classified, with preserve/migrate/delete-after-merge rules |
| Detailed agent handoff | Staged hill climb, work packages, TDD seams, gates, stop conditions and copy/paste prompt supplied |
| Wiki and docs | Wiki mirror prepared, docs tree tiered, root indexes and folder readmes added |
| Context reduction | Tiered context contract, source precedence, stable memories and focused task structure added |
| Separate branch/commit | All files committed to the named plan branch; main untouched |

## Findings and limitations

1. GitHub Security alert endpoints were inaccessible through the audit connection. The runbook directs the next agent to query them with authenticated GitHub CLI/UI and forbids inferring zero alerts.
2. GitHub Wiki was not initialized/accessible. The pages are publish-ready but not published to a live Wiki.
3. No local checkout, package installation, npm test/build, E2E, Aegis run, CodeQL run, real-browser restore or deployment was performed. CI must validate the exact branch head.
4. The Nov 30 issue/PR/branch inventory is a snapshot; the next agent must refresh it before changing GitHub state.
5. The code-review criteria were applied sequentially on Standards and Spec axes. No independent parallel review agents were run.

## Merge gate

Before merging this documentation branch:
- run docs-reference and docs-coverage checks;
- verify the docs/Wiki links after the branch is integrated with the intended base;
- run the full repository CI because root instructions, SECURITY.md and planning state changed;
- review the exact diff and ensure no unrequested runtime or secret changes entered the branch.
