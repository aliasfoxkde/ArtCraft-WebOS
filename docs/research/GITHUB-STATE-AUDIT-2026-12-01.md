# GitHub and release closeout audit — 2026-12-01

Repository: `aliasfoxkde/ArtCraft-WebOS`<br>
Source: authenticated GitHub CLI/API, local Aegis/npm checks, a disposable headed Chrome profile, and direct production fetches.<br>
Final application main SHA after PR #57: `a24c2bd45de5eb824f710da359b0c2515f339d50`.<br>
Main after docs closeout PR #58: `22d98a89dfa248e85543f5bdf53f99f67652f42b`.<br>
Main after final docs receipt PR #59: `8a85bddd8c64b341538e85045416efdeec50ff4a`.<br>
Main after final verification PR #60: `d07a50ac00f1b66d7c58ab49bad165aac8b4011f`.

This is a dated record. GitHub remains the source of truth for live state.

## Pull requests and issues

- PR #58 merged at `22d98a89dfa248e85543f5bdf53f99f67652f42b` after exact-head CI/E2E and CodeQL passed. In the post-#58 snapshot before `docs/remediation-final` was pushed, no PRs were open. PR #59 subsequently merged the final docs receipt and index correction at `8a85bddd8c64b341538e85045416efdeec50ff4a`. At the post-#59 snapshot before `docs/final-main-receipts` was pushed, no PRs were open; PR #60 is the follow-up receipt update.
- Remediation PRs merged: #32, #35, #36, #38, #44, #45, #46, #47, #51, #52, #53, #54, #55, #56 and #57. They cover the low-risk action/dependency updates, paired CodeQL action update, Aegis v0.6.6, dependency alerts, the React/ReactDOM pair, Vite/plugin pair, test sanitization, Page Agent recovery, bridge/log CodeQL fixes, and large backup payload validation.
- Superseded PRs closed with rationale: #10 by #51; #15 by the canonical #36 MVP/platform roadmap (its stale issue #16 link was updated before deleting its one-commit branch); #42/#43 by #44; #20 by proxy removal #26 and Page Agent recovery #54; #48/#50 by #52. #11 and #49 remain deferred because the installed ESLint plugins do not support ESLint 10; the working ESLint/@eslint/js 9.39.5 pair remains intact. Older closed PRs remain closed; no stale PR was reopened.
- Issue #17 closed only after the populated-profile round trip and rollback acceptance passed. Its closing comment records the evidence and run IDs.
- Open product/roadmap issues: #13, #16, #18, #19, #21 and #37. They remain open because they are future work or have acceptance beyond this repository hygiene effort. #37 remains open until the product workflow and deployed build are accepted.
- Issue #12 was already closed after browser proxy removal in #26.

## Security and quality

Authenticated open-alert API queries on 2026-12-01 returned:

| Alert family | Open count | Evidence |
|---|---:|---|
| CodeQL code scanning | 0 | `GET /repos/aliasfoxkde/ArtCraft-WebOS/code-scanning/alerts?state=open` |
| Dependabot | 0 | `GET /repos/aliasfoxkde/ArtCraft-WebOS/dependabot/alerts?state=open` |
| Secret scanning | 0 | `GET /repos/aliasfoxkde/ArtCraft-WebOS/secret-scanning/alerts?state=open` |

The CodeQL alert history includes these dispositions:

| Alerts | State | Disposition |
|---|---|---|
| #1 `js/xss-through-dom`; #2 `js/incomplete-sanitization`; #9–#10 `js/regex/missing-regexp-anchor` | Fixed | Remediated in the CodeQL test-sanitization/video update; exact-head CodeQL and CI passed before merge. |
| #6–#7 `js/log-injection` | Fixed | E2E sweep now serializes page-controlled notes as JSON log records; fixed in #56, with exact-head CodeQL and CI/E2E passed. |
| #8 `js/remote-property-injection`; #11–#12 `js/missing-origin-check` | Fixed | Hostile app parameters are constrained; bridge messages check both origin and source. Fixed in #55, with exact-head CodeQL and CI/E2E passed. |
| #3–#5 `js/bad-code-sanitization` | Dismissed as false positive by `aliasfoxkde` | The sinks are CDP test-driver expressions serialized with `JSON.stringify`: fixed app IDs, synthetic SQL including a numeric per-run tag, and labels from a constant persona list. They are not arbitrary web-page input or production application execution. The authenticated API records each as `false positive`; source locations are `packaging/e2e/webos-sweep.mjs:424`, `webos/scripts/screenshot-drive.mjs:813`, and `:1385`. |

Main `npm audit` returned 0 vulnerabilities. Aegis v0.6.6 produced 1,399 findings before and after the final scan, with 0 semantic/fingerprint movement; `packaging/aegis-baseline.sh --check` passed. The Aegis release asset checksum is pinned as `407baf725069f7075f3ed6e05538a8b17f6033286d6bce90302136669929d65d`.

The active `Safeguards` ruleset (ID 26216868) targets the default branch and was confirmed active. It blocks deletion and non-fast-forward updates, requires linear history and the `webos — lint, test, coverage gate, contrast audit, build, e2e` status, and enforces CodeQL alerts at all thresholds. The legacy branch-protection endpoint returns 404 because the repository uses rulesets; this is not interpreted as disabled protection. No bypass actor is configured.

## Workflow receipts

| SHA / PR | CI and E2E | CodeQL | Other evidence |
|---|---|---|---|
| #55 head `1439e179fce7b56180e000d556eba0a99799be51` | PR run `46628650056` passed | PR run `46628650070` passed | Fresh Standards/Spec reviews; Aegis v0.6.6 |
| Main after #55 `ae2a6dfd13e93829f0f5a181feefda6439828b07` | `46629542856` passed | `46629542695` passed | CodeQL alert gate `142577637912` passed |
| #56 head `a27c9503bf539f96f056065185f944f0f61ca693` | `46630902177` passed after an initial external Aegis asset HTTP 618 | `46630902164` passed | Fresh Standards/Spec reviews |
| Main after #56 `99feb5eb6b41b12dece57c30ec7352b9ab10ecbd` | `46633249689` passed | `46633249737` passed | Live CodeQL open count 0 |
| #57 head `ce2de6dc19d7fd75591a4a900e4bc504d5688fc3` | `46634984735` passed, including E2E | `46634984665` passed | Fresh Standards/Spec reviews; Aegis semantic comparison; headed Chrome profile acceptance |
| Final main `a24c2bd45de5eb824f710da359b0c2515f339d50` | `46635685658` passed, including E2E | `46635685743` passed | Issue #17 closed after these completed |
| PR #58 head `227618fce281122463d2f568eebf8fe2bc82586f` | `46639946614` passed, including E2E | `46639946759` passed | Docs-only closeout; local docs coverage/reference tests passed (4/4) |
| Current main after #58 `22d98a89dfa248e85543f5bdf53f99f67652f42b` | PR head `46639946614` and main `46640593038` passed, including E2E | PR head `46639946759` and main `46640593047` passed | Wiki publication followed; no runtime changes |
| PR #59 head `658bf0dcf233ad8a9764a9616016ba5754e69f68` | `46642619956` passed, including E2E | `46642619921` passed | Standards/Spec reviews clear; docs tests 4/4 |
| Current main after #59 `8a85bddd8c64b341538e85045416efdeec50ff4a` | `46643254281` passed, including E2E | `46643254301` passed | No runtime changes; no PRs open at the post-#59/pre-#60 snapshot |
| PR #60 head `0a83a4fba7c163b287237cee1deb3a29fb840678` | `46644753126` passed, including E2E | `46644753180` passed | Standards/Spec reviews clear; docs tests 4/4 |
| Main after #60 `d07a50ac00f1b66d7c58ab49bad165aac8b4011f` | `46645437331` passed, including E2E | `46645437336` passed | Docs-only; no runtime changes |

Dependency-review runs passed on the relevant exact PR heads: #35 `46558175097`, #47 `46577758509`, #51 `46584033969`, and #52 `46582653178`. PR #57 changed no dependencies. Current main npm audit is clean.

## Backup/restore acceptance

On the exact #57 application code in headed Chrome 155 with a persistent disposable profile, acceptance verified:

- export from a populated profile, including a 4 MiB file, SQLite bytes, and a directory;
- tampered checksum rejection before any destination mutation;
- preservation of unknown auth/plugin settings and unknown IndexedDB keys;
- injected `QuotaExceededError` during the IndexedDB file batch, with rollback and no success state;
- injected interrupted settings write, with IndexedDB/settings rollback;
- successful restore, reload persistence, exact small-file bytes, complete large-file SHA-256, SQLite bytes, directory marker, and destination-only file removal.

The browser's CDP quota override was ineffective in this Chromium build, so the quota acceptance is an injected browser `QuotaExceededError`, not a claim that physical disk capacity was exhausted. The local profile, archive and screenshot are under `/var/tmp/artcraft-issue17-*` and contain synthetic data only.

## Branches and unique work

- Merged PR branches were auto-deleted by GitHub where applicable. After proving their tips reachable from main and confirming the associated PRs #1–#3 were merged, deleted the three old Dependabot action refs. Deleted the React-only Dependabot ref after #10's explicit superseded rationale and confirming paired upgrade #51 is merged. PR #57's merged ref was auto-deleted by GitHub.
- Preserve `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` (46 commits ahead / 19 behind after the final main merge). Its unique work is substantial. Review found: clean-checkout build fails because `apps/*` are gitignored but `bundle-apps.mjs` requires them and CI does not fetch them; branch lockfile has 2 high and 1 critical npm audit vulnerabilities; app-count docs and H8.1/H8.2 checklist are stale. It is not merge-ready.
- Preserve `codex/ai-first-page-agent` because the closed #20 branch still contains unique AI-first architecture docs; the recovered Page Agent implementation merged in #54.
- `codex/webos-production-roadmap` contained only its one roadmap-document commit. PR #15 explicitly closed it as a competing plan superseded by merged PR #36 and the canonical platform/product roadmaps; issue #16's stale link was updated to the canonical platform roadmap and product vision. Deleted the branch after confirming no open PR and that its only commit was intentionally discarded.
- Preserve `codex/sweep-assertpoll-hardening` (11 branch-only commits), `feat/mvp-01-backup-restore` (65), `codex/ai-first-page-agent` (10), `plan/repository-hygiene-context-graph` (24), `plan/webos-mobile-unkernel-page-agent` (18), and the FireCraft/runtime branch (19). Their branch-only commits are not all ancestors of main; preserve them until tree-level content comparison establishes migration or explicit disposition.
- The exact post-#58 inventory, captured after the #58 branch was deleted and before `docs/remediation-final` was pushed, was `main` plus the six preserved branches above. PR #59's branch was deleted after it merged. The post-#59 snapshot before `docs/final-main-receipts` was pushed also had main plus those six branches; PR #60's branch was deleted after merge. After PR #60 and before `docs/final-handoff` was pushed, inventory was main plus the six preserved branches. Do not delete any preserved branch solely because it is behind main.
- `feat/mvp-01-backup-restore` has 65 branch-only commits by graph comparison, despite substantial overlap with #36; preserve it until its actual tree and unique commits are reviewed.
- Current direct tree comparison against main confirmed these distinct remaining artifacts: AI-first architecture material on `codex/ai-first-page-agent`; FireCraft/runtime handoff, hosting consolidation, bundle provisioning and five proposed app assets on the FireCraft branch; and the planning index on `plan/repository-hygiene-context-graph` (now migrated in this docs closeout). The mobile plan branch's installed skills and plan are represented on main. The sweep and MVP branches remain divergent, with code/test changes beyond simple ancestry overlap; keep both while reviewing exact behavioral equivalence and commit disposition. No preserved branch was deleted.

## Wiki and production

- The GitHub Wiki is enabled and contains 16 content pages plus `_Footer.md` and `_Sidebar.md`. Refreshed `Home.md` and `_Sidebar.md` were published after PR #58 merged; Wiki commit `48b5bae6a1f47d08762fc7dc6c1f8d805e112a8c` is confirmed on remote `master`. The pages link to canonical repository docs and the dated audit.
- Production at `https://artcraft-webos.pages.dev/` responded successfully and served service worker cache `webos-v3.25.0`, index asset `index-Dngo8Y6x.js`, and stylesheet `index-DFkpqkYJ.css`. A clean build of pre-#57 main SHA `99feb5eb6b41b12dece57c30ec7352b9ab10ecbd` produced `index-CWBnyEYC.js`; the merged #57 code changes the app bundle again. The live production bundle therefore does not match the final remediation build. No deployment was performed; production deployment remains a follow-up.

## Remaining work

1. Reconcile remaining branches by tree content. Preserve FireCraft, Page Agent architecture, sweep-hardening, MVP and plan work until migrated or explicitly deferred.
2. Resolve FireCraft branch build provisioning, dependency advisories and documentation review findings before proposing a PR.
3. Deploy and verify final main if/when the maintainer authorizes the production release.
4. Keep product issues #13/#16/#18/#19/#21/#37 open until their own acceptance criteria are met.
