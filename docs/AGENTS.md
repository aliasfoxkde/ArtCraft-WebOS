# Agent operating guide — ArtCraft WebOS

This document expands the concise root contract in AGENTS.md. It is policy and navigation guidance; live PR, issue, check, alert and branch state must be fetched from GitHub at the start of a session.

## Read order

1. Root AGENTS.md — rules and context-loading protocol.
2. docs/README.md — documentation map.
3. One relevant index: docs/TASKS.md, PLANNING.md, RESEARCH.md, MEMORIES.md, HISTORY.md, ARCHITECTURE.md, QUALITY.md or HANDOFF.md.
4. The linked, scoped document only.
5. Current GitHub issue/PR, branch diff and required workflow runs.

If the task is repository-wide maintenance, begin with docs/planning/REMEDIATION-HILLCLIMB.md and docs/planning/AGENT-HANDOFF.md. If it is security or GitHub quality, use docs/planning/SECURITY-QUALITY-RUNBOOK.md. If it is backup/restore, read issue #17 and the current PR #36 diff/body before changing behavior. The detailed MVP execution plan is proposed in PR #36 and is not a canonical main-branch file until that PR is merged.

## Context discipline

- Load indexes first; do not read every file in a folder.
- Prefer one focused task file with explicit dependencies and acceptance criteria.
- Retrieve a memory only when it directly affects the task. Do not load the entire memory folder.
- Retrieve history only to understand a regression, migration or prior decision. History is not a current-state dashboard.
- Store durable facts with source links and a review date. Store uncertainty as uncertainty; do not silently promote a hypothesis into memory.
- Do not copy live issue/PR lists into multiple docs. Keep the dated audit in research and link it from planning; refresh GitHub before acting.
- Do not store secrets, access tokens, account IDs, private customer data or sensitive personal information in repo docs or agent memory.

## Task lifecycle

1. Resolve the user request to an issue/spec. Define what is in scope and what is not.
2. Inspect current state, git diff, and the relevant architecture/module index.
3. Identify the public behavior seam. Agree observable outcomes and failure cases before tests.
4. Use the TDD red/green/refactor loop for each behavior slice.
5. Run focused tests and relevant static/security checks continuously.
6. Run the full required CI, build and E2E suite before asking for merge.
7. Perform a two-axis review: (a) repository standards/security/accessibility and (b) fidelity to the issue/spec. Fix findings, or document why they are deferred.
8. Update focused docs, indexes and task status. Append history only for facts that happened.
9. Commit using the repository convention. Push the branch and monitor the exact head SHA checks.
10. Merge only when required checks, approvals and branch protections are satisfied. Verify main after merge.

## GitHub state is external

The repository docs are not a substitute for the current GitHub UI/API. Always refresh:
- open issues and PRs;
- PR head/base SHAs, mergeability, reviews and unresolved threads;
- all required CI, CodeQL, Aegis and dependency-review checks on the current PR head;
- Dependabot, code-scanning and secret-scanning alerts;
- repository rulesets/branch protection and required status checks;
- all branches and whether they have unique commits or open PRs.

When an API/connector cannot read a security page or alert collection, state that limitation and use the authenticated GitHub CLI in the repository checkout. Never infer zero alerts from an inaccessible endpoint.

## Quality gate policy

No finding may be hidden by lowering a threshold, disabling a workflow, editing a baseline by hand, skipping a test or force-merging. A false positive requires a reproducible fixture and a scanner fix/version update where appropriate. A baseline update must be regenerated with the pinned, checksum-verified scanner and a semantic before/after comparison.

Coverage floors and lint rules are ratchets. New exceptions require a scoped reason, owner and expiry/review date; do not create blanket exemptions.

## Documentation graph rules

Each index is a router, not a duplicate narrative. Every detailed page must have:
- title;
- status (draft, proposed, active, accepted, superseded or complete);
- last-reviewed date;
- owner or responsible role;
- source-of-truth links;
- dependencies and next action;
- links back to the relevant index.

Keep detailed records small and focused. Split a document when different readers need it for different reasons, not merely to reduce line count. When splitting, preserve a short parent summary and links.

## Source-of-truth precedence

1. Current GitHub state for issue/PR/check/alert/branch status.
2. Tests, code, workflows and exact current main for implementation behavior.
3. Accepted ADRs/decisions and focused architecture contracts.
4. Active plans and task records.
5. Research and dated audit snapshots.
6. Memories and historical notes.

A lower-ranked record cannot overrule a higher-ranked source. Correct stale docs when found; do not perpetuate them by copying them.
