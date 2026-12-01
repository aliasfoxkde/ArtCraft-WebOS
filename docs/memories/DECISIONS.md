# Durable decisions

Status: active decision index<br>
Last reviewed: 2026-12-01

Record only decisions that should constrain future work. The issue/ADR remains the decision authority when one exists.

## Current decisions

### Browser remote HTML isolation
- Decision: do not serve arbitrary remote HTML under the WebOS shell origin.
- Current implementation: proxy removed; external handoff when a site blocks framing.
- Source: issue #12 (closed), PR #26, docs/architecture/browser.md.
- Reopen only with a separate-origin threat model and adversarial validation.

### Product sequencing
- Decision: prioritize browser-first local-first productivity and backup/recovery before native OS, arbitrary WASI, broad account sync or AI agent ambitions.
- Source: issue #37, issue #17 and merged PR #36; see planning/MVP-EXECUTION-PLAN.md. Issue #37 remains the authority for broader product acceptance.

### Large backup payload validation
- Decision: validate Base64 backup fields with a linear character scan before decoding, rather than a large-input regular expression.
- Reason: valid multi-megabyte file fields can overflow the JS engine stack during regex validation; reject malformed input before restore mutates profile data.
- Source: merged PR #57, `src/os/backup.js`, `tests/backup.test.js`, and the 4 MiB disposable-profile acceptance in the 2026-12-01 audit.

### AI authorization
- Decision: model output is an untrusted request, not a permission. Page Agent is an optional browser adapter, not the OS capability broker.
- Source: issue #18, issue #21, planning/INTEGRATION-MOBILE-AGENT-PLAN.md.

### Guest runtime boundary
- Decision: any Unkernel Linux guest owns a separate disk and worker lifecycle. No wholesale WebOS disk mount or ambient host device/network access.
- Source: planning/INTEGRATION-MOBILE-AGENT-PLAN.md; upstream compatibility and license review remain prerequisites.

## Recording a new decision

For a material lasting choice, create an ADR or focused record with context, options, decision, consequences, rejected alternatives, date and owner. Link the GitHub issue/PR and code/tests. Do not store short-lived tactical preferences here.
