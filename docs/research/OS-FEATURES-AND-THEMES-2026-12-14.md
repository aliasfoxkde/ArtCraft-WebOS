# OS features and theme fidelity research — 2026-12-14

Status: evidence gathered; recommendations feed the [OS features and themes plan](../planning/OS-FEATURES-AND-THEMES.md)<br>
Reviewed revision: `35c6625f09f98220351b4bceecc98b53b83f4940` (`origin/main`)<br>
Method: source and test inventory, current GitHub workflow/issue refresh, and first-party platform design documentation. Findings are observations unless marked as recommendations.

## Current repository evidence

- The shell already has substantial OS-like workflows: windows and snapping, taskbar/launcher, keyboard controls, task views/screens, Calendar, notifications, mobile navigation/drawers, Camera, Recorder, Calculator, Files, Settings, Browser, and a local-first storage model. These names or launch cards alone do not prove each workflow is complete; use the acceptance matrix in the plan.
- `webos/src/os/personas.js` defines six personas: Windows, macOS, GNOME/Linux, Tiling WM, Android, and Omarchy. The `bsd` id is presented as a generic tiling window manager, which is not a BSD operating system or a single desktop environment. Defaults map Windows to Midnight, macOS to Ocean, GNOME to Forest, Android to Sunset, and `bsd` to Cobalt.
- `webos/src/os/themes.js` contains seven core palettes and fourteen editable theme-pack palettes. Presets primarily vary colors and decorative gradients; a separate persona CSS block changes selected window/store/taskbar details. There is no explicit pairing of light/dark variants for each OS persona.
- Windows and macOS currently share a Liquid Glass material treatment. Microsoft describes Mica as a subtle, mode-aware material for long-lived surfaces and Acrylic as a transient flyout/context-menu material. Applying one glass treatment to both desktop families loses that distinction.
- Android has large radii and pill-like controls, but the existing persona does not yet express Material color roles and responsive navigation changes as a complete design system. A browser shell can borrow these patterns; it cannot claim native Android services.
- The theme test suite requires text and dim text to reach 7:1 on theme paper and flattened chrome. This is a valuable AAA contrast guard, but it does not by itself certify all controls, image/background combinations, keyboard behavior, screen-reader output, or every WCAG 2.1 criterion.
- Current main CI run [49152549508](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49152549508) and CodeQL run [49152549462](https://github.com/aliasfoxkde/ArtCraft-WebOS/actions/runs/49152549462) passed at the reviewed SHA. The open issue set remains #13, #16, #18, #19, #21 and #37; draft PR #96 concerns the separate long-term bootable/AI-native track.

## Platform design evidence

### Windows

Microsoft's current [Windows app guidelines](https://learn.microsoft.com/en-us/windows/apps/design/guidelines-overview) organize Fluent design around geometry, layout, materials, motion, navigation, typography, usability and writing. Its [materials guidance](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/materials) distinguishes Mica for long-lived, subtly tinted base surfaces from Acrylic for transient light-dismiss surfaces. The [Windows 11 best practices](https://learn.microsoft.com/en-us/windows/apps/get-started/best-practices) emphasize calm, familiar, personal and coherent behavior.

**Recommendation:** give Windows a neutral light/dark surface system, restrained blue accent, focus/inactive window states, familiar taskbar/start/menu behavior, and Mica-like opaque/tinted persistent chrome. Reserve blur for transient flyouts and use a solid fallback when reduced transparency or contrast settings require it.

### macOS

Apple's [macOS HIG](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos/) calls for a visible menu bar, resizable/movable windows, full-screen support, keyboard shortcuts, high-precision pointer support and optional personalization. Apple's [menu-bar guidance](https://developer.apple.com/design/human-interface-guidelines/the-menu-bar) defines conventional menu ordering and a separate Window menu. The current HIG includes Liquid Glass and continues to emphasize adapting material appearance for legibility.

**Recommendation:** preserve recognizable left-side traffic lights and a floating Dock, but keep app menu conventions and macOS-specific materials distinct from Windows. Treat the theme as a browser-shell interpretation, not a native macOS clone.

### GNOME and KDE Plasma

The [GNOME HIG](https://developer.gnome.org/hig/index.html) is written for GTK 4/libadwaita and separates principles, guidelines and reusable patterns. Its [design principles](https://developer.gnome.org/hig/principles.html) prioritize inclusion, simplicity, reducing effort and avoiding unnecessary interruption. Its [navigation guidance](https://developer.gnome.org/hig/guidelines/navigation.html) recommends digestible views, shallow hierarchies and standard keyboard shortcuts.

KDE's [Plasma developer documentation](https://develop.kde.org/docs/plasma/) describes desktop themes as controlling panels, widgets, OSD, lock and logout surfaces, while system color schemes are shared across Qt, GTK and Plasma components.

**Recommendation:** use Adwaita-like calm blue/neutral tokens and focused header bars for GNOME; create a separate KDE Plasma persona with Breeze-inspired color and configurable panel/surface behavior. Remove “BSD” as a persona label; keep its persisted id as a migration alias so existing profiles do not break.

### Android and ChromeOS

Android's [adaptive layout guidance](https://developer.android.com/design/ui/mobile/guides/layout-and-content/adapt-layout) recommends adapting by available window size, with reflow, reveal or presentation changes instead of simply stretching a phone layout. Its [desktop windowing guidance](https://developer.android.com/develop/adaptive-apps/guides/support-desktop-windowing) documents resizable multi-window apps, a taskbar, keyboard/mouse input and window controls. The [adaptive do's and don'ts](https://developer.android.com/develop/adaptive-apps/guides/adaptive-dos-and-donts) explicitly include portrait/landscape, foldables, multi-window, external keyboards, mouse, trackpad and stylus.

Chrome's [PWA guidance](https://developer.chrome.com/docs/devtools/progressive-web-apps/) describes install metadata, launch-window behavior and install verification. PWA installability is a delivery feature, not a native OS API guarantee.

**Recommendation:** for Android use Material 3 semantic color roles and size-class-driven compact/expanded navigation; for ChromeOS add a distinct shelf/launcher/status-tray composition and keep windowed PWA constraints explicit. Do not promise hardware controls that browsers cannot actually read or change.

### Accessibility and color

The normative [WCAG 2.1 quick reference](https://www.w3.org/WAI/WCAG21/quickref/) defines Level AAA text contrast of 7:1 for normal text and 4.5:1 for large text; contrast is only one part of conformance. The retrieved [Modern Web Guidance color guide](https://github.com/GoogleChrome/modern-web-guidance) also calls out non-color state cues, 3:1 non-text contrast at AA, matching browser controls with `color-scheme`, and explicit forced-colors fallbacks. Its `contrast-color()` guide marks that API as newly available and requires a fallback; do not use it as the sole contrast guarantee for arbitrary user themes.

**Recommendation:** retain static, testable contrast calculations and existing user overrides; audit focus, active/selected states, borders, transparency, wallpapers, forced colors, zoom, reduced motion, keyboard and assistive technology separately. Report conformance only after manual and automated review of the applicable success criteria.

## Confidence and limits

First-party HIGs are strong evidence for the named platform conventions. Applying those conventions to a browser-only shell is a design adaptation, not platform parity. Theme appearance must be checked in the running shell at actual viewport sizes; source review and palette ratios cannot establish visual quality or user preference on their own.

## Next action

Use the linked plan to establish a persona taxonomy, preserve old stored ids, define semantic color/material tokens, build per-persona previews and implement one system at a time with contrast, responsive, keyboard and browser evidence.
