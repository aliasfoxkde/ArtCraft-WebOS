# Agent handoff — native AI WebOS / Open Interface planning

**Repository:** https://github.com/aliasfoxkde/ArtCraft-WebOS  
**Branch:** planning/native-ai-os-local-inference-platform-2026-12  
**Plan:** [LOCAL-AI-OS-PLATFORM.md](LOCAL-AI-OS-PLATFORM.md)  
**Tasks:** [NATIVE-AI-OS-PLATFORM.md](../tasks/NATIVE-AI-OS-PLATFORM.md)  
**Related engine:** https://github.com/aliasfoxkde/llm.asm/pull/8

## Mission

Plan a compiled, installable operating system distributed through bootable ISO media. The installed OS is the recommended full-product deployment and local compute node. Browser/PWA/WASM is a secondary access/evaluation mode, not the primary OS.

This is long-range scope. Do not interrupt or redefine the current browser/PWA productivity MVP and issue #37.

## First steps

1. Read the native AI OS plan and entire AIOS-A0 through AIOS-I6 task register.
2. Refresh current main, active PRs/issues, issue #13 and issue #37. Preserve active browser-MVP ownership.
3. Reconcile platform architecture, current browser shell, mobile work and any unmerged native/ISO branches.
4. Produce an evidence-backed base-OS decision matrix (bootc, NixOS, openSUSE transactional, conventional Linux baseline); do not choose based on preference alone.
5. Keep llm.asm as a separate provider dependency. Agree on a versioned mock-first service contract.

## Critical design constraints

- Start with a maintained Linux distribution/kernel/driver stack; no custom kernel or hypervisor first.
- Keep inference providers in least-privilege user space.
- WebOS owns boot/ISO/installer/kernel/drivers/services/update/recovery/hardware policy/system UI.
- llm.asm owns model inference/provider implementation and performance diagnostics.
- Browser remains a separate sandboxed client; WASM imports must be explicit.
- No automatic remote fallback, localhost scanning or unrestricted root agent.
- Hardware support is exact tested combinations, not a marketing claim of universal compatibility.
- Performance tuning is opt-in/reversible and safety-gated; do not disable thermal/security controls to chase benchmarks.
- No destructive disk/firmware action without explicit consent and recovery path.

## Execution sequence

Follow phases A through I in the task register. Start with AIOS-A0–A4 requirements and threat model. Then perform AIOS-B0 base-OS spike in disposable VMs. Avoid building the full desktop shell or installer before the boot/image/update strategy is proven.

## Required report per task

Record task ID, branch/commit, files, decision evidence, exact hardware/VM, commands, tests, screenshots/logs, known limits, security consequences, next task and any required llm.asm integration. Do not mark tasks done without linked evidence.
