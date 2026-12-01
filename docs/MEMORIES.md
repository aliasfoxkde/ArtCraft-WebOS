# Memory index

Status: active index<br>
Last reviewed: 2026-12-01

Memories are a compact retrieval layer, not a transcript archive and not a substitute for current code or GitHub state. Store only durable, verified project facts, recurring operational gotchas and accepted decisions.

## Durable project context

- [Project context](memories/PROJECT-CONTEXT.md) — product boundaries, important repository paths and stable operational facts.
- [Decisions](memories/DECISIONS.md) — durable decisions with rationale and links to the current plan/issue.
- [Folder rules](memories/README.md) — what qualifies as memory and when to retire a note.

## Retrieval rules

Load only the memory needed for the current task. Every note needs a source, verification date and review trigger. If a fact can change (version, branch, PR state, CI result, alert count), do not treat it as durable memory; query the live source instead.

Never store secrets, credentials, authentication tokens, personal sensitive information, customer data or full chat transcripts.
