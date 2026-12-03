# GitHub and release state audit — 2026-12-02

Repository: `aliasfoxkde/ArtCraft-WebOS`<br>
Sources: authenticated GitHub CLI/API and direct production checks recorded in the active improvement plan.<br>
Snapshot: 2026-12-02 06:52 UTC for GitHub state; production/Wiki last checked 05:19 UTC.

This dated snapshot preserves the evidence used by the active plan. It is not live status; refresh GitHub and runtime state before acting.

## Current baseline (main `44e60e01f3944ab920ce82ee5afe49643e1be899`; GitHub state refreshed 2026-12-02 06:52 UTC; production/Wiki last verified 05:19 UTC)

| Area | Observed state | Evidence / implication |
|---|---|---|
| Main and PRs | Main is `44e60e01f3944ab920ce82ee5afe49643e1be899`; PR #86 merged; no PRs open | Authenticated GitHub API refreshed 2026-12-02 06:52 UTC |
| Open issues | #13, #16, #18, #19, #21, #37 | Authenticated issue API, refreshed 2026-12-02 06:52 UTC; #17 remains closed after disposable-profile recovery acceptance; #37 remains the P0 local-first MVP |
| Security alerts | 0 open CodeQL, 0 Dependabot, 0 secret-scanning | All three authenticated GitHub alert APIs returned zero open alerts at 2026-12-02 06:52 UTC. |
| Branch safeguards | Active `Safeguards` ruleset with deletion, non-fast-forward, PR, Copilot review, coverage, CodeQL scanning/quality, linear-history and required-status-check rules | Authenticated ruleset `26216868`, refreshed 2026-12-02 06:40 UTC |
| Branches | Five non-main branches remain: `codex/ai-first-page-agent`, `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27`, `feat/mvp-01-backup-restore`, `plan/repository-hygiene-context-graph`, and `plan/webos-mobile-unkernel-page-agent` | Authenticated branch API refreshed 2026-12-02 06:52 UTC; each remains preserved pending its documented unique-work disposition |
| CI and CodeQL | PR #86 final head `82e72ec45c6ede459ca90b2d61f21e5856d891f4`: CI/E2E/Aegis `46827398618`, CodeQL `46827398513` / check `143276204241`; post-merge main `44e60e0`: CI/E2E/Aegis `46828033559`, CodeQL `46828033558` / check `143277886145` | Exact-head and post-merge runs passed, including the Browser download-to-Files phase and screenshot artifact. CI includes lint, tests/coverage, Aegis, Shellcheck, docs/contrast gates, build and full plus targeted E2E workflows. |
| Production | `sw.js` still says `webos-v3.25.0` | Live `curl` check at 2026-12-02 05:19 UTC. Tag `v3.26.0` points to main `a33ad8d`; workflow `46803126714` passed reusable CI/CodeQL then failed at Cloudflare deploy because the configured API token was rejected (9109). No release or deployment was created. |
| Frontend styling and fonts | `webos/src/styles.css` is 1,522 lines across shell, app, persona and mobile rules. Desktop E2E screenshot `02-desktop.png` in run `46807109224` shows 0.72rem app labels and 0.6rem version tags; both look small at 1440px. | No CSS change yet: local 390px screenshot capture timed out, so narrow-width and zoom behavior are unverified. Next: restore a reliable viewport capture, then adjust one label region and compare desktop/mobile screenshots. Keep offline system-font fallback. |
| Wiki | Enabled; canonical navigation published | Wiki commit `f23ada112772aec36b6aabcf26c0158aa14329a7`; Home and Sidebar links were verified rendered. |
| Branch backlog | Five original backlog branches remain preserved | Authenticated GitHub branches API refreshed 2026-12-02 06:52 UTC; the PR #86 topic branch was auto-deleted after merge and its local tree matched main. PRs #79 and #80 feature branches were auto-deleted after merge. `codex/sweep-assertpoll-hardening` was deleted after its tree matched merged PR #24 head `8165a7a`; PRs #23/#24 are merged and no open PR depends on it. |
| Local workspace | Existing user changes remain in the original worktree | All work stayed in isolated `/var/tmp` worktrees; the original worktree was not edited or reset |


Remote branch snapshot (authenticated GitHub API, 2026-12-02 04:24 UTC):

- `codex/ai-first-page-agent` — closed PR #20. Main now contains a newer Page Agent panel/bridge/coordinator; the branch implementation is older, and its browser-proxy work stays excluded per #26. The branch also has unique AI-first architecture documentation; preserve pending a deliberate docs/commit disposition.
- `codex/sweep-assertpoll-hardening` — deleted 2026-12-02 after exact tree equality with merged PR #24 head `8165a7a385a6c4bb0faa43602a119a4817c39dce` was verified (tree `89d2ec77107f2bb41ff14c38376f6cee61bdf3b5`); PR #23 and #24 are merged, and there was no open PR dependency.
- `docs/firecraft-wasm-package-runtime-roadmap-2026-11-27` — preserve substantial FireCraft/runtime work; it is not merge-ready and requires clean-checkout build, dependency, documentation and architecture review.
- `feat/mvp-01-backup-restore` (tip `6e538472`) — focused comparison shows main has the newer allowlisted backup implementation and expanded path/manifest tests. This branch exports every `webos.*` localStorage setting, so its code must not be merged wholesale. Preserve it while reviewing remaining unique docs/commits; do not delete until each unique item has a disposition.
- `plan/repository-hygiene-context-graph` — preserve the starting plan branch and its history.
- `plan/webos-mobile-unkernel-page-agent` — preserve its unique mobile/unkernel/Page Agent planning work until it is reconciled with #37 and the capability architecture.

No other original backlog branch was deleted. GitHub automatically deleted merged PR branches #76–#80; this pass manually deleted only `codex/sweep-assertpoll-hardening` after the exact tree/merged-PR proof above.


