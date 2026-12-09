# ArtCraft WebOS apps

ArtCraft WebOS combines bundled local-first tools with separately deployed
Craft applications. On first launch, the desktop groups available apps into
Office, Productivity, Design, and System folders. Camera and Voice Recorder
request browser permission only after the user starts capture and save chosen
media to the local WebOS disk. Calculator includes scientific, graphing,
programmer, converter, and history modes.

Spotify, YouTube, ChatGPT, Discord, and SnaePlayer remain in the Store but are
not installed as desktop defaults. Some services block iframe embedding; the
Browser uses official embeds where available and otherwise offers an honest
external handoff.

## Craft applications

| App | Focus | Current release |
|---|---|---|
| CADCraft | CAD and drafting | see [registry](../reference/craft-apps.md) |
| DeckCraft | Presentations | see [registry](../reference/craft-apps.md) |
| DesignCraft | Page layout | see [registry](../reference/craft-apps.md) |
| EffectCraft | Motion graphics and VFX | see [registry](../reference/craft-apps.md) |
| FireCraft | Web and screen design | see [registry](../reference/craft-apps.md) |
| GridCraft | Spreadsheets | see [registry](../reference/craft-apps.md) |
| LightCraft | Photo library | see [registry](../reference/craft-apps.md) |
| PdfCraft | PDF documents | see [registry](../reference/craft-apps.md) |
| PhotoCraft | Image editing | see [registry](../reference/craft-apps.md) |
| SoundCraft | Audio workstation | see [registry](../reference/craft-apps.md) |
| SolidCraft | Physics sandbox | see [registry](../reference/craft-apps.md) |
| VectorCraft | Vector illustration | see [registry](../reference/craft-apps.md) |
| WordCraft | Word processing | see [registry](../reference/craft-apps.md) |

## How embedding works

The shell hosts each app in an `EmbedFrame` (iframe). A blocked frame gets an
honest open-in-browser handoff instead of a blank window. Craft apps currently
use separate origins so remote app scripts do not run on the WebOS shell's
origin. The registry pins each app version. Read the [release hosting audit](../research/CRAFT-RELEASE-HOSTING-2026-12-05.md)
for the GitHub archive constraints and the proposed single Worker/R2 hosting
design that can reduce Pages-project use while retaining per-app origins.

New upstream candidates are tracked separately from installed apps in the [upstream app queue](../reference/upstream-app-candidates.md). A listing or released Web/WASM archive does not automatically make an app a default; candidates are reviewed for an upstream launch URL, framing, data behavior and local-first fit before an optional Store entry.

## Updating

`packaging/fetch-apps.sh` downloads published upstream web release archives,
checks the published SHA256SUMS file when available, and unpacks builds into
ignored directories. The WebOS consumes upstream releases and does not need a
source fork. Registry and release pins are currently updated together; direct
browser loading of a GitHub release ZIP is not an app-hosting mechanism.
