# GitHub Wiki publication source

Status: current Wiki published, including the OS feature/theme plan link<br>
Last reviewed: 2026-12-14

The `ArtCraft-WebOS.wiki` repository is enabled and published. After PR #107 merged as `c4be148d7e558ceb130ec32f7d322e6c21bd560d`, only Home was updated from this source and pushed to Wiki commit `a3ef3024ec734fc68036ac48fe3e891b242953de`. The existing Sidebar and focused pages were preserved. Rendered Home contains the OS feature/theme plan link; both the Wiki page and canonical plan returned HTTP 200. This Wiki remains a navigation aid, not a second status database.

The Wiki is intentionally a reader-friendly index over canonical docs. It must not become a second plan/status database. Keep detailed technical content in docs/ and make Wiki pages link back to the corresponding files on the default branch.

When canonical navigation changes, republish only the affected pages from this folder, preserve focused Wiki pages, and verify rendered links and navigation. Do not treat the Wiki as a live issue, PR, branch, alert, or CI status database.
