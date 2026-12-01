# Durable decisions

Status: active decision index  
Last reviewed: 2026-11-30

Record only decisions that should constrain future work. The issue/ADR remains the decision authority when one exists.

## Current decisions

### Browser remote HTML isolation
- Decision: do not serve arbitrary remote HTML under the WebOS shell origin.
- Current implementation: proxy removed; external handoff when a site blocks framing.
- Source: issue #12 (closed), PR #26, docs/architecture/browser.md.
- Reopen only with a separate-origin threat model and adversarial validation.

### Product sequencing
- Decision: prioritize browser-first local-first productivity and backup/recovery before native OS, arbitrary WASI, broad account sync or AI agent ambitions.
- Source: issue #37, issue #17 and PR #36. The branch-only execution plan becomes canonical documentation after merge.

### AI authorization
- Decision: model output is an untrusted request, not a permission. Page Agent is an optional browser adapter, not the OS capability broker.
- Source: issue #18, issue #21, planning/INTEGRATION-MOBILE-AGENT-PLAN.md.

### Guest runtime boundary
- Decision: any Unkernel Linux guest owns a separate disk and worker lifecycle. No wholesale WebOS disk mount or ambient host device/network access.
- Source: planning/INTEGRATION-MOBILE-AGENT-PLAN.md; upstream compatibility and license review remain prerequisites.

## Recording a new decision

For a material lasting choice, create an ADR or focused record with context, options, decision, consequences, rejected alternatives, date and owner. Link the GitHub issue/PR and code/tests. Do not store short-lived tactical preferences here.
