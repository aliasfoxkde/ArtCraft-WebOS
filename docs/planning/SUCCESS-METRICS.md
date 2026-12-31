# ArtCraft WebOS success metrics

Status: active scorecard for issue #37 P0 acceptance<br>
Baseline: main `f069e7773bab0e4305e2e5a9a8694efc5a208ed6`, 2026-12-31<br>
Source of scope: [MVP execution plan](MVP-EXECUTION-PLAN.md) and
[GitHub issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37)

Index route: [planning](README.md) and [repository planning index](../PLANNING.md).

## Goal and scoring rules

Every listed metric must score **8/10 or higher** before issue #37 is accepted
or the v0.1.5 draft is promoted. Scores are independent; a high release or
coverage score cannot compensate for a low workflow, security, accessibility,
or pilot score. This scorecard covers the browser-first local productivity MVP
in issue #37. Native OS, account/sync, arbitrary WASI and the long-range 90%
platform target remain outside this scorecard.

For workflow features, score the evidence level reached:

| Score | Evidence required |
|---:|---|
| 0 | No implemented behavior or no evidence. |
| 2 | Code or a launchable UI exists, without behavior tests. |
| 4 | Focused automated behavior tests pass. |
| 6 | Browser E2E proves the primary user outcome and persisted data on a current candidate; required failure paths or the exact deployed release are still missing. |
| 8 | The exact deployed release proves the user-visible outcome, persisted/exported data, and its relevant error, permission or recovery path. |
| 10 | Score 8 is met, every declared supported browser/device target passes, and an opt-in pilot achieves at least 80% unaided task completion with no unresolved P0 data-loss, security or accessibility blocker. |

For count-based metrics, `score = 10 × passed / required`, capped at 10.
For coverage, `score = coverage percentage / 10`. Preserve the repository's
existing coverage floors even when a score exceeds 8. Missing evidence scores
zero; do not infer a pass from implementation or a historical run. Every score
must link to a SHA and current test, scan or release receipt.

AAK's score is a repository security posture metric, not a score of AAK's own
CLI functionality. This repository has no standalone developer CLI; the
bundled Terminal app is a separate product surface.

## Product workflow scores

Evidence source for all release rows in this table: [v0.1.5 exact-tag
workflow, run 52249822402 attempt 2](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52249822402),
on tag commit `74f0542f2d3bf6ab991a8fbf7a8c09abec2abd39`. Phase names and
remaining acceptance items are listed in [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37)
and the [MVP execution plan](MVP-EXECUTION-PLAN.md). These are historical
release receipts, not evidence that every target browser or pilot passed.

The ten rows match the acceptance matrix in the MVP execution plan. Evidence
and gaps are based on the v0.1.5 exact-tag run and current source/tests.

| Workflow metric | Baseline | Evidence and gap | Next climb |
|---|---:|---|---|
| First run | 8 | Exact-release `boot-welcome` checks keyboard entry, storage/network disclosures and desktop readiness. Pilot comprehension is not measured. | Validate the first-run explanation with pilot users. |
| Notes | 6 | Exact-release Notepad E2E checks autosave, export bytes and reopen. Search, rename and Markdown preview are not covered together in the released UI flow. | Add a released-build notes workflow covering those actions and persistence. |
| Files | 6 | Keyboard create/open/preview, browser download-to-Files and Photos byte round trip pass. Physical-device picker flows, folder import and the full name/size matrix are not certified. | Finish import/export and path/size acceptance on the declared support matrix. |
| Editor | 6 | Exact-release Editor↔Files byte round trip passes. Full session recovery and failure/retry behavior are not part of the release smoke. | Cover reopen/session recovery and a save failure on the released build. |
| Craft handoff | 2 | Catalogue launches are covered; WordCraft, GridCraft and PdfCraft open/edit/save-back flows are not verified. | Select pilot apps and pass their open/edit/save-back and failure-path smokes. |
| Backup | 8 | Exact-release backup smoke passes. Current code uses explicit supported-key allowlists and shows included/excluded data before export. Migration from an older schema is not demonstrated. | Reconcile the allowlist with current app state and decide/test old-schema behavior. |
| Restore | 8 | Disposable-profile restore, tamper rejection, data retention, quota rollback and interrupted-transaction rollback pass in release E2E. Merge is unsupported; replacement is explicit. | Keep replacement semantics explicit and close schema compatibility acceptance. |
| Offline / reconnect | 8 | Exact-release E2E creates, saves, closes and reopens a local note offline; external-app limits and reconnect behavior are checked. | Re-run on every declared browser/device target. |
| Recovery | 8.3 | Five of six scenarios have evidence: clean restore, tampered input, quota rollback, interrupted transaction rollback, and duplicate/unsafe-path rejection. Prior-schema migration has no fixture. | Add a prior-release schema fixture and verify migration or explicit safe rejection. |
| Accessibility | 4 | Two of five checks have current evidence: keyboard Files workflow and automated contrast gate. Screen-reader/live announcements, zoom/reflow and reduced-motion review are missing. | Complete the three manual/accessibility checks on the supported matrix. |

The score 8 is not the claim that every workflow is finished. Rows below 8
remain blockers; the next-climb column is the ordered work queue.

## Cross-cutting metrics

| Metric | Formula / command | Baseline | Target |
|---|---|---:|---:|
| Required main checks | Passed required CI and CodeQL contexts ÷ 2 × 10; use current main SHA | 2/2 = 10 on `f069e7773bab0e4305e2e5a9a8694efc5a208ed6`; [CI/E2E 52255157252](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52255157252), [CodeQL 52255157069](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52255157069) | 10 |
| Exact-release E2E | Passed phases ÷ 37 × 10; v0.1.5 release workflow attempt 2 | 37/37 = 10; [release run 52249822402](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52249822402), tag SHA `74f0542f2d3bf6ab991a8fbf7a8c09abec2abd39` | 10 |
| Statement coverage | `npm run coverage`; percentage ÷ 10 | 98.80% = 9.88; [main CI 52255157252](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52255157252), SHA `f069e7773bab0e4305e2e5a9a8694efc5a208ed6` | ≥ 8 and never below repo floor |
| Branch coverage | `npm run coverage`; percentage ÷ 10 | 94.88% = 9.49; [main CI 52255157252](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52255157252), SHA `f069e7773bab0e4305e2e5a9a8694efc5a208ed6` | ≥ 8 and never below repo floor |
| Function coverage | `npm run coverage`; percentage ÷ 10 | 99.03% = 9.90; [main CI 52255157252](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52255157252), SHA `f069e7773bab0e4305e2e5a9a8694efc5a208ed6` | ≥ 8 and never below repo floor |
| Line coverage | `npm run coverage`; percentage ÷ 10 | 99.86% = 9.99; [main CI 52255157252](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52255157252), SHA `f069e7773bab0e4305e2e5a9a8694efc5a208ed6` | ≥ 8 and never below repo floor |
| AAK security posture | `aak score .` score ÷ 10; also require zero critical/high and owned, expiring waivers only | 0/100 = 0; 27 medium, zero high/critical | ≥ 80/100 = 8/10 |
| Recovery scenarios | Passed scenarios ÷ 6 × 10; list is the Recovery row above | 5/6 = 8.3 | ≥ 8 |
| Accessibility coverage | Passed checks ÷ 5 × 10: keyboard, contrast, screen reader/live announcements, zoom/reflow, reduced motion | 2/5 = 4 | ≥ 8 |
| Browser/device matrix | Tested supported targets ÷ declared targets × 10 | 0: no support matrix is published; Chromium CI and responsive emulation are not physical/browser-engine certification | ≥ 8, with matrix declared first |
| Release integrity | Passed controls ÷ 5 × 10: reviewed main tag, exact-tag gates, SBOM/checksums, served-byte match, production Editor/restore smoke | 5/5 = 10 for v0.1.5; [release run 52249822402](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/52249822402), tag SHA `74f0542f2d3bf6ab991a8fbf7a8c09abec2abd39` | 10 per release |
| Pilot readiness | Unaided completed pilot tasks ÷ assigned pilot tasks × 10; a data-loss/security/accessibility P0 blocks promotion regardless of score | 0: no opt-in pilot receipt | ≥ 8 and zero P0 incidents |

## AAK baseline and hill-climb policy

AAK 0.7.18 was already installed; no install or project integration change
was needed. On main `f069e77`, `aak scan . --format compact` found 27 medium
findings and no high or critical findings. `aak score .` returned 0/100 (F).
AAK's installed scoring rule subtracts 5 per medium finding, 10 per high and
20 per critical, clamped to 0–100.

Source review separates actionable findings from detector mismatches:

- Actionable: `webos/package.json` omits the MIT license declared by the root
  `LICENSE` (issue [#130](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/130));
  the bundled Modern Web Guidance skill uses a floating npm `@latest` pin
  (issue [#131](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/131)).
- Candidate false positives: Task Manager UI/process records reported as MCP
  tasks; documentation mentions of engineering “diagnosis”/“symptoms” reported
  as healthcare-agent surfaces; and a general architecture skill reported as
  public-interest AI content. Keep these findings visible until each path is
  source-reviewed. Use only narrow AAK waivers with a reason, owner and expiry
  for confirmed false positives; never suppress a real product risk to lift
  the score.

Hill climbs are one change at a time. Each ticket records one command, one
numeric baseline and target, and the exact files. Keep a change only when its
metric improves and the relevant tests/gates pass. Re-scan after each change;
stop and re-scope if the score does not move. The initial climbs are issues
#130 and #131. The overall AAK score remains below target until the verified
findings are fixed or false positives are narrowly waived with evidence.

### 2026-12-31 climb receipt

On the scorecard branch from `f069e77`, added `MIT` to `webos/package.json`
and pinned every Modern Web Guidance package invocation to `1.0.5` in its
repository skill. The targeted AAK scan for `AAK-LEGAL-002` and
`AAK-SKILL-INSTALL-UNPINNED-002` fell from nine medium findings (one license
plus eight unpinned uses) to zero. `aak score .` rose from 0/100 to 5/100;
the full scan fell from 27 to 19 medium findings, with zero high or critical.
This is an improvement, but it is not the 80/100 target. Remaining findings
are one architecture-skill composition report, nine healthcare-context
documentation reports, and eight Task Manager/MCP-task reports. Review these
rules and source paths before deciding whether to fix the detector signal or
add narrow expiring waivers. Package JSON parsing and `git diff --check`
passed; full WebOS CI and exact-head GitHub checks remain pending.

## Promotion gate

Issue #37 may close and the draft may be promoted only when every workflow and
cross-cutting metric above is at least 8, the latest exact main/release checks
pass, no critical/high AAK findings or P0 product defects remain, and pilot
evidence is recorded. A metric without current evidence remains below target.
