# GitHub Wiki publication source

Status: published and rendered; GitHub Wiki confirmed enabled<br>
Last reviewed: 2026-12-02 (Home and Sidebar returned HTTP 200 and retained the canonical MVP/system-plan links at 05:36 UTC)

The authenticated `ArtCraft-WebOS.wiki` repository is available. Home and Sidebar were updated at Wiki commit `f23ada112772aec36b6aabcf26c0158aa14329a7`, preserving existing focused pages. After PR #84, rendered Home and Sidebar returned HTTP 200 and still link to the canonical MVP execution plan and system improvement plan. No Wiki page content change was needed: these are navigation links, not a second status database.

The Wiki is intentionally a reader-friendly index over canonical docs. It must not become a second plan/status database. Keep detailed technical content in docs/ and make Wiki pages link back to the corresponding files on the default branch.

When canonical navigation changes, republish only the affected pages from this folder, preserve focused Wiki pages, and verify rendered links and navigation. Do not treat the Wiki as a live issue, PR, branch, alert, or CI status database.
