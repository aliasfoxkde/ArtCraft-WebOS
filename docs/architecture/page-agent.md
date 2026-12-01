# Page Agent in Chat

The Chat window can optionally send an explicit browser task to the official
Page Agent browser extension. This integration is separate from WebOS
Browser: it does not proxy remote pages or read cross-origin iframe contents.

## Setup and data flow

- Install the Page Agent extension and review its publisher and broad browser
  permissions before enabling it. The extension controls tabs assigned to its
  task group.
- Copy its authorization token into Chat. WebOS stores it on this origin under
  the extension-required `PageAgentExtUserAuthToken` key. Scripts running on
  this origin can read that value; disconnecting removes it.
- Configure an OpenAI-compatible provider URL and model. WebOS stores those two
  settings locally. The optional API key remains in memory and is passed to the
  extension for that run.
- Save the extension authorization token before running a task. Remote provider
  URLs must use HTTPS; plain HTTP is accepted only for localhost endpoints.
- Each task requires explicit consent. The task text and page content may be
  sent to the exact provider URL shown beside the consent checkbox; do not use
  the agent on sensitive pages. Review its actions and stop it if it behaves
  unexpectedly.

The WebOS shell tab is excluded, and experimental all-tabs access is disabled.
The extension API supports ordinary browser windows, not installed PWA app
windows. Open WebOS in a normal browser tab to use this integration.

Agent instructions do not enforce permissions or prevent irreversible actions.
Do not treat them as a security boundary; the extension's own granted browser
permissions determine what it can access.
