# System improvement plan

Status: active; execution started 2026-12-01<br>
Owner: repository maintainers<br>
Baseline: `origin/main` at `e335e5357515b8f7c5363f65e24496173e8bf9a3`<br>
Product source: [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37)<br>
User request: complete the recommendations in the 2026-12-01 architecture and quality review.

This plan is a task ledger, not another live GitHub status database. GitHub is authoritative for issues, PRs, alerts, workflows and branch protection. Update dated evidence only after rechecking the source SHA or runtime state.

## Current baseline (2026-12-01)

| Area | Observed state | Evidence / implication |
|---|---|---|
| Main and PRs | Main is `e335e535`; zero open PRs | `git fetch origin main`; authenticated `gh pr list --state open` |
| Open issues | #13, #16, #18, #19, #21, #37 | Authenticated `gh issue list --state open`; #37 is the P0 local-first MVP |
| Security alerts | 0 open CodeQL, 0 Dependabot, 0 secret-scanning | Authenticated GitHub alert API at execution start; recheck before final report |
| Branch safeguards | Active `Safeguards` ruleset; deletion and force-push blocked; PR, CodeQL, code quality, coverage, linear history and CI rules present | `gh api repos/aliasfoxkde/ArtCraft-WebOS/rulesets/26216868`; verify on the final candidate PR too |
| CI and CodeQL | Both pass on `e335e535`; CI run `46647348403`, CodeQL run `46647348358` | Live GitHub run receipts; these validate source, not deployment |
| Production | `sw.js` says `webos-v3.25.0`; served JS/CSS are `index-Dngo8Y6x.js` / `index-DFkpqkYJ.css` | Live `https://artcraft-webos.pages.dev`; main has subsequent runtime changes since v3.25.0 |
| Wiki | Enabled; repo Wiki source exists | `docs/wiki/README.md`; publish after reviewed docs are ready |
| Local workspace | Existing user changes are in the original worktree | Work for this plan is isolated in `/var/tmp/artcraft-system-improvement`; leave original changes untouched |

## Phases and exit criteria

| ID | Phase | Dependencies | Exit criteria | Status |
|---|---|---|---|---|
| A | Baseline and task ledger | None | Current main, issues, PRs, alerts, safeguards, CI, production and Wiki are recorded with evidence; planning/task indexes point here | Complete (2026-12-01; docs tests passed) |
| B | Deliver #37 local-first MVP evidence | A | Supported scenario matrix is truthful; clean-profile workflows verify bytes, persistence, recovery, browser/network limits, keyboard path and released bundle; issue closes only if every P0 criterion passes | Not started |
| C | Quality and accessibility | Confirm test boundaries | Fresh quality receipts are easy to find; keyboard/screen-reader and reduced-motion paths have user-facing acceptance coverage in addition to contrast tests | Not started |
| D | Embedded-app protocol ownership | Confirm test boundaries | Filesystem and app-RPC contracts are explicit; origin/source/request correlation/teardown tests pass; no protocol behavior changes without contract coverage | Not started |
| E | Page Agent lifecycle ownership | D or independent seam confirmation | Start/stop/consent/token/disconnect policy is behind a small coordinator boundary and stale callbacks are covered | Not started |
| F | E2E sweep maintainability | Existing sweep acceptance preserved | Reusable driver and behavior phases retain names, screenshots, reports and complete-run behavior; targeted phases aid diagnosis | Not started |
| G | Frontend visual ownership | C | One component region at a time is locally owned; desktop/mobile screenshots and focus/contrast checks show parity or intentional improvement | Not started |
| H | Docs and Wiki parity | A through G | Indexes describe current sources; task/history/memory records contain verified outcomes; Wiki navigation matches canonical docs and is published/rendered | Not started |
| I | Release and deployment | B through H | Exact release candidate passes CI, Aegis, CodeQL, dependency review, E2E and screenshots; deployment serves expected cache and asset hashes; rollback version is recorded | Not started |

## Execution order

1. Complete A and retain the evidence above.
2. Map each #37 P0 scenario to implemented behavior, missing behavior, test seam, release status and public support statement. Do not infer support from an app launch or passing unit test.
3. Implement the smallest missing P0 vertical slice at confirmed user-facing seams. Run focused tests after each slice; do not grow scope into AI, general OS parity, WASM execution, or native delivery.
4. Complete C and D. Do E and F as separate reviewable changes so lifecycle behavior and test-driver behavior remain attributable.
5. Improve G only with a measured visual target and screenshot review; avoid a wholesale stylesheet rewrite.
6. Complete H, then I. Publish the Wiki and deploy only after the exact reviewed candidate has passed repository gates.

## Risks and controls

- Backup coverage has strong unit and E2E checks. Treat clean browser-profile lifecycle and actual release-bundle recovery as remaining acceptance evidence; do not replace proven tests with mocks.
- Production deployment is external state. Preserve the currently served version as rollback and verify served hashes after deployment.
- Some browser capability behavior cannot be asserted in happy-dom. Use the browser sweep/profile harness at the agreed user-facing seam.
- Product and architecture changes need distinct commits/PRs. Do not combine a broad refactor with unrelated acceptance changes.
- Proposed test boundaries: user-facing product flows in a browser; bridge behavior through public handlers plus iframe origin/source events; Page Agent behavior through a coordinator interface plus panel flows. Await user confirmation before adding tests at these seams.

## Completion record

Append dated receipts here only after corresponding exit criteria pass. The final report must include issue disposition, PR/commit status, exact test/run receipts, alert counts, branch actions, Wiki publication, deployment verification, rollback and unresolved blockers.
