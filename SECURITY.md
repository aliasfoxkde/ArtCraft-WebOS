# Security policy

ArtCraft WebOS is an experimental browser/PWA application. Do not use it to store or process sensitive information unless the relevant workflow and data boundary have been specifically reviewed.

## Browser security boundary

The same-origin remote HTML proxy was removed in v3.25.0 (PR #26; issue #12 is closed). WebOS does not rewrite arbitrary remote pages and serve them under the WebOS origin. The in-window Browser uses official embeds and cross-origin iframes where the destination permits framing; frame-hostile destinations require an ordinary browser-tab handoff.

Do not reintroduce same-origin remote HTML execution. A future compatibility service would need a separate origin, a documented threat model, redirect/private-network validation and adversarial tests before it could be considered.

Cross-origin iframe content is isolated by the browser, so WebOS and Page Agent cannot inspect or control its DOM. A successful iframe launch is not proof that a site is safe or fully integrated.

## Local data and credentials

WebOS stores user-managed data in the browser profile. Clearing site data or losing the profile can remove local files/settings; use the supported backup/export workflow once it is available and verified for the current release. Backups must be data-only and validated before restore. Browser credentials, extension tokens, model API keys and other secrets must not be included in backup/export or diagnostics.

Do not use the Page Agent testing/demo model endpoint for production or sensitive page content. Page content may contain information that the DOM-cleaning stage does not redact. The user must see the configured model destination and explicitly initiate each task.

## Reporting a vulnerability

Use **Security → Advisories → Report a vulnerability** in this repository to send a private report. Private vulnerability reporting is enabled. Do not publish exploit details, credentials or proof-of-concept payloads in a public issue.

The project does not currently make security-support or response-time guarantees. Reports are reviewed as maintainer capacity allows.
