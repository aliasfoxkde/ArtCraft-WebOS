# Agent handoff — AI-native bootable WebOS / Open Interface

**Repository:** https://github.com/aliasfoxkde/ArtCraft-WebOS  
**Branch:** planning/ai-native-bootable-webos-iso-platform-2026-12  
**Draft PR:** #96  
**Plan:** AI-NATIVE-BOOTABLE-OS-ROADMAP.md  
**Task authority:** tasks/active/AI-NATIVE-BOOTABLE-OS.md  
**Related inference project:** https://github.com/aliasfoxkde/llm.asm/pull/8

## Mission and product boundary

The long-term full WebOS product is a **compiled, installable operating system distributed through signed bootable ISO media**. Users boot live, inspect compatibility, install on supported hardware and run the OS directly on that machine. Local inference and system management happen on the same machine; no separate inference server is required.

Browser/PWA remains the near-term product and a secondary zero-install access/evaluation option. The current MVP issue #37 is not blocked or redefined by this long-range programme.

## First actions

1. Read repository AGENTS.md and docs/AGENTS.md, then the bootable OS roadmap, task ledger, existing platform architecture roadmap, product vision and MVP execution plan.
2. Refresh main, issue #13, issue #37, open PRs and active native/mobile branches. Preserve the browser MVP's current scope and ownership.
3. Reconcile any overlap with existing browser shell, mobile, native packaging and runtime work before editing files.
4. Start with WOS-0.1 and WOS-0.2: confirm scope, support tiers, threat model and maintenance model.
5. Run a base-OS decision spike in disposable VMs only. Compare Fedora Atomic/bootc, NixOS and a conventional Linux baseline using the same scorecard. Do not commit to a base before evidence.

## Non-negotiable engineering constraints

- Start from a maintained Linux kernel, distribution and driver ecosystem; no custom kernel, bootloader, scheduler or GPU driver as the first implementation.
- Keep model inference in least-privilege user-space providers.
- WebOS owns boot/ISO/installer/kernel/driver policy/system services/updates/recovery/system UI.
- Inference providers own model execution and kernel performance; llm.asm is optional and not a universal backend.
- Hardware support is exact tested combinations, not "runs on any device" by assertion.
- Privileged OS operations are typed, allowlisted, bounded and auditable; never expose unrestricted root shell to an AI agent.
- No automatic remote inference fallback, hidden telemetry or ambient localhost scanning.
- Disk/firmware/system changes require explicit consent and tested recovery.
- Performance profiles must respect hardware thermal/power limits and remain reversible.

## Execution sequence

Follow WOS-0 through WOS-6 in the task ledger. First complete product/scope/security requirements, then base-OS/image build and hardware capability model. Prove one local inference provider on general Linux before producing a full WebOS desktop. Build live ISO and installer prototypes in disposable VMs, then test signed update/rollback, data preservation and recovery. Only after these gates pass should physical hardware pilot and public beta begin.

## Cross-project integration

Use the llm.asm P7 draft for provider and benchmark semantics. Agree on a versioned, mock-first local inference service/capability contract. Do not copy code, share private implementation files or couple release schedules. Validate integration first with a fake provider, then a real local provider on a supported Linux system, then an installed WebOS image.

## Completion report

For every task provide exact task ID, changed files, branch/commit, decision evidence, commands/tests, VM or hardware target, logs/screenshots, security implications, known limitations and next atomic task. Do not mark complete without linked evidence and review.
