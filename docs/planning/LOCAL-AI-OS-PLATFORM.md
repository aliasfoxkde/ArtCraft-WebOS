# WebOS / Open Interface — Native AI Operating System and Local Compute Platform

**Status:** long-range architecture programme; research/planning only.  
**Reviewed:** 2026-12-09.  
**Near-term product authority:** browser/PWA productivity MVP and issue #37.  
**Long-term platform authority:** this plan and the phase task ledger in docs/tasks/NATIVE-AI-OS-PLATFORM.md.  
**Related runtime:** [llm.asm benchmark/product plan](https://github.com/aliasfoxkde/llm.asm/blob/planning/benchmark-platform-webapp-crossplatform-2026-12/docs/planning/2026-12-09-benchmark-platform-product-plan.md).

## 1. Executive direction

The long-term primary deployment of WebOS/Open Interface is a **compiled, installable operating system distributed through bootable ISO installation media**. A user obtains a signed ISO, boots a live environment, inspects device compatibility, installs to a local disk, then boots into WebOS running directly on the machine.

This is not simply the current browser desktop wrapped in a native window. It is a system-level product built on a supported OS/kernel/driver stack, with a boot process, installer, update and rollback mechanism, device services, hardware discovery, resource management, app platform and system shell.

The browser/PWA edition remains an important secondary option for zero-install trial, remote access, cross-device UI, collaboration and selected apps. WebAssembly is a portability/package technology within defined sandbox boundaries. Neither the browser nor WASM replaces the installed OS, kernel, drivers, native device services or full local compute access.

**The installed machine is the compute node.** Normal use should not require a separate AI server, cloud account or internet connection. The system should be able to discover its own hardware, download/import models, select supported local execution providers, manage resources and run AI workflows locally. Remote providers and multi-node compute are opt-in extensions.

This programme does not displace the current browser-first productivity MVP. The existing browser product remains the near-term delivery target. Native OS research and architecture can proceed in planning/spikes without delaying that MVP.

## 2. Product hierarchy and deployment modes

| Mode | Role | Product status |
|---|---|---|
| **Installed WebOS** | Recommended full product and performance-oriented daily use; ISO-installed to local hardware | Long-range target |
| **Live ISO** | Try hardware, verify compatibility, install, diagnose and recover | Required part of native distribution |
| **Browser / PWA** | Zero-install access, trial, lightweight client and secondary UI | Current prototype / near-term product |
| **WASM apps/components** | Portable application packages under explicit host capabilities | Future package/runtime capability |
| **Native app packages** | Full host application integration | Future installed-system capability |
| **Remote endpoint** | Optional remote AI or paired machine | Never required or silently selected |

The browser edition should retain useful functionality without an account or server. It cannot manage raw disks, kernel modules, power policy, device drivers or native process scheduling. Those operations belong to installed system services with explicit permissions.

## 3. Product principles

1. **Local-first by default.** The machine performs work locally when a supported provider is available.
2. **Native OS as primary full-platform deployment.** Browser access is an alternative, not the performance definition.
3. **One coherent platform, multiple hosts.** Browser, live ISO, installed OS and future device builds share product identity, app manifests, capability semantics and portable data where feasible.
4. **Capability-driven hardware support.** Discover and verify exact features; never claim every device works.
5. **No custom kernel by default.** Start from a maintained distribution/kernel/driver ecosystem. Custom kernel/scheduler work requires a concrete requirement and isolated evidence.
6. **Performance with safety.** Provide transparent performance profiles, but do not disable security, thermal limits, watchdogs or system services automatically.
7. **Inference is user-space.** Model execution belongs in sandboxed/least-privilege processes using kernel APIs and drivers, not in kernel mode.
8. **Multiple providers.** llm.asm is one high-performance inference provider, not the universal engine.
9. **User control and inspectability.** Explain hardware selection, provider decisions, permissions, resource use and system changes.
10. **Recoverability.** Signed updates, a known-good deployment, rollback and separate user data are fundamental.

## 4. Architecture overview

The platform is a set of cooperating system services, not one giant process.

### 4.1 Boot and operating-system substrate

Owns:
- UEFI/firmware discovery and boot entry;
- bootloader, initramfs, kernel and init/service manager;
- ACPI/device-tree, firmware blobs, kernel modules and device drivers;
- graphics/compositor/display, audio, input, network and storage services;
- secure boot policy, update lifecycle and recovery environment.

The first implementation should use a supported Linux distribution and kernel. Preserve upstream driver compatibility and security maintenance. Avoid writing a new scheduler, kernel, bootloader or GPU driver as a first milestone.

### 4.2 Hardware inventory and capability service

A privileged but narrowly scoped service discovers and reports:
- architecture, CPU vendor/model/stepping, ISA features, core topology, SMT, caches and NUMA;
- physical RAM, swap, memory pressure, huge-page availability and storage;
- GPUs/NPUs/accelerators, PCI IDs/UUIDs, driver/runtime/API version, VRAM/system memory, compute capability/features, peer access and interconnect;
- firmware and device health;
- display, audio, network, input and sensor support;
- power/thermal sensors, supported power policies and safe controllable limits.

Use platform interfaces and vendor tools as data sources; normalize into a versioned capability model. Distinguish detected, driver-enumerated, API-usable, operator-supported and model-validated. Enumeration alone is not support.

### 4.3 Resource and performance policy manager

Coordinates:
- CPU core affinity, P/E topology where relevant, NUMA and memory placement;
- CPU/GPU/NPU selection and per-provider concurrency;
- model weights, KV cache, activations, scratch, staging buffers and system memory budgets;
- background work, app priority, queues, cancellation and power profiles;
- thermal throttling, battery/AC state and sustained-performance envelopes;
- local storage/model-cache quotas and I/O scheduling.

Policies must be explainable, reversible and scoped. A "Performance" profile can prefer tuned kernels, eligible devices and measured CPU placement, but must respect thermal/electrical limits and system responsiveness.

### 4.4 Local AI runtime manager

The OS owns a local model/provider control service that:
- discovers registered inference providers and model formats;
- imports/downloads models with hash/signature checks and storage budgets;
- verifies model/backend/operator/quantization eligibility;
- launches providers with least privilege and bounded resources;
- owns user/session authorization, queues, cancellation and lifecycle;
- exposes stable local IPC and optionally a loopback OpenAI-compatible API;
- records per-request TTFT, prefill/decode, memory, queue, fallback and error metrics;
- supports no-network local operation.

The manager does not contain model kernels. It orchestrates providers. Provider selection is deterministic and explains why a provider was chosen or rejected.

### 4.5 WebOS / Open Interface shell

The native desktop shell owns:
- windowing, launcher, taskbar/dock, notifications and app lifecycle;
- settings, app store/package manager and permissions;
- Files, storage devices and backups;
- hardware/system monitor and local AI control centre;
- power/network/display/audio/input settings;
- accessible keyboard/touch/pen/controller experiences;
- system update, rollback, diagnostics and recovery entry points.

Keep the shell independent of inference engine implementation. The shell can work with no model configured.

### 4.6 Application and automation platform

Support multiple application kinds:
- native processes/packages;
- browser/PWA apps;
- sandboxed WebAssembly components;
- built-in WebOS plugins;
- optional remote/hosted apps.

A versioned SDK and capability broker should provide common functions (files, settings, notifications, local AI requests, media, network, input, diagnostics) without granting arbitrary system access. Use the same typed command/capability contract for UI, CLI, automation and MCP clients.

## 5. Hardware portability and provider architecture

"Runs on any hardware" is an architectural objective, not a promise. Hardware may lack supported firmware, driver, accelerator features, memory or operators. Publish a compatibility matrix by exact tested platform.

### 5.1 Architecture tiers

| Tier | Candidate | Order |
|---|---|---|
| x86-64 | Intel/AMD desktop/workstation/server | First supported native OS target |
| ARM64/AArch64 | desktop, SBC, edge and mobile | Next after Linux baseline |
| RISC-V | selected boards only | Research/stretch until a concrete target/toolchain exists |

### 5.2 Compute-provider families

| Provider | Purpose | Gate |
|---|---|---|
| CPU scalar/reference | correctness and universal baseline where ABI supports it | oracle parity |
| Native CPU SIMD | SSE/AVX/AVX2/AVX-512/AMX, NEON/SVE/dot-product as safely detected | ISA dispatch, exact tests |
| NVIDIA CUDA/PTX | NVIDIA acceleration | driver + compute capability + operator/model validation |
| AMD ROCm/HIP | AMD native acceleration | exact GPU/ROCm/operator support |
| Intel GPU/Level Zero/oneAPI | Intel graphics/accelerators | exact driver/API/operator coverage |
| Vulkan compute | cross-vendor path where practical | feature/subgroup/memory/sync/operator coverage and measured competitiveness |
| WebGPU/WASM | browser and sandboxed app execution | browser feature detection, distinct kernels and quality parity |
| Remote | optional network inference | explicit configuration, auth, locality disclosure |

Do not implement a universal plugin abstraction until at least two real providers prove the same lifecycle and capability contract. Keep provider-specific memory, streams/events, synchronization and kernel execution explicit behind narrow interfaces.

### 5.3 Eligibility pipeline

1. Discover OS/architecture and raw hardware identity.
2. Query actual driver/API features and limits.
3. Load model metadata, tokenizer/template and artifact hashes.
4. Resolve required operators, layouts, dtypes, quantization, attention/KV and context.
5. Validate model/provider/device eligibility using capability data and reference tests.
6. Check memory budgets, topology, power/thermal and concurrent workload policy.
7. Select the best measured eligible profile; otherwise deterministic safe fallback.
8. Report selected provider, device, build profile, rejected paths and reasons.

Never silently change model, quantization, context, quality target or locality to make an unsupported launch appear successful.

## 6. Local AI control centre and system management

A central OS application should let users inspect and control the computer without needing a separate server.

### Hardware

- CPU: topology, ISA, load per core, frequency where available, affinity and temperature;
- memory: physical use, pressure, NUMA, swap, huge pages and model allocations;
- GPU/NPU: device, driver, API/features, VRAM/shared memory, utilization, clocks, power, temperature and errors;
- storage: devices, filesystem, free space, SMART/health where supported, model cache and IO;
- network/display/audio/input/firmware/thermals and compatibility state.

### Models and inference

- model catalogue, local files, source, revision and SHA-256;
- quantization, context, tokenizer/template and adapter compatibility;
- available providers, eligibility and reasons;
- download/import, verification, storage budget and eviction;
- engine lifecycle, sessions, concurrency, queue depth, cancellation and logs;
- context/KV memory, tokens/sec, TTFT, request latency and errors;
- performance/quality/resource profile selection;
- local API state, access control and network binding.

### System policy

- Quiet, Balanced and Performance presets with documented behavior;
- app/system priorities and inference resource budgets;
- optional affinity/NUMA policy and accelerator reservation;
- power/thermal protection and battery-aware behavior;
- explicit controls for experimental tuning, rollback to safe defaults and audit records.

### AI-assisted system management

AI may explain inventory, recommend settings, create a proposed profile or initiate a typed OS action. It must not be an unrestricted root shell. Separate read-only diagnostics from write operations. Require user confirmation for destructive, privileged, externally visible or security-sensitive actions. Every privileged API has a capability, argument schema, bounds, audit record and rollback path.

## 7. Native performance strategy

The goal is to maximize performance on supported hardware without degrading correctness, security or reliability.

- Compile target-tuned native artifacts only for detected/declared architecture features; preserve a portable build and runtime dispatch.
- Measure CPU affinity, SMT, P/E-core placement, NUMA, cache and memory allocation rather than hard-code a universal policy.
- Consider huge pages, memory locking/pinning, first-touch placement, file-backed mapping and I/O scheduling only where measurements justify them.
- Measure GPU memory layout, allocation, transfer, stream/event synchronization, peer access, PCIe, host mapping and device residency.
- Separate model load, prefill, decode, tool execution and queue overhead.
- Benchmark sustained thermals/power, not only short boost windows.
- Keep system background tasks, interrupts and display responsiveness in view.
- Any CPU/IRQ isolation, full-dynticks, power-limit or clock changes are opt-in, reversible and platform-qualified. Never bypass vendor/system safety controls.
- Use profiler and roofline evidence to target bottlenecks; never optimize based only on tokens/sec anecdotes.
- Treat accuracy/quality as an equal gate. A faster inaccurate configuration is not promoted.

The benchmark programme in llm.asm should compare direct native host processes with the eventual installed WebOS image on the same hardware and matched workload. The OS uplift is an empirical question, not a predeclared marketing number.

## 8. Linux base and distribution strategy

Do not start by writing a distro from scratch. Evaluate a proven Linux base and image delivery method.

| Candidate | Benefits | Questions/gates |
|---|---|---|
| Fedora bootc / image-based Fedora | Container-described base image, atomic deployment updates, existing kernel/driver/desktop ecosystem | ISO composition, install UX, NVIDIA/AMD driver lifecycle, layering/customization, rollback and state migration |
| NixOS | Declarative machine configuration, reproducible system generations, rollback and hardware profiles | Driver packaging, user/application ergonomics, learning curve, reproducible ISO/installer, proprietary components |
| openSUSE Aeon/MicroOS family | Transactional/immutable desktop/server models, system management integration | GPU stack, package/app model, customization and long-term support |
| Debian/Ubuntu-based image | Broad hardware/application ecosystem and vendor documentation | Reproducible atomic image, rollback, driver packaging and system immutability strategy |
| Yocto/OpenEmbedded | Layered image construction and BSPs | Better fit for dedicated appliances/embedded boards than first general desktop target |

Initial recommendation: run a time-boxed bootable-image spike on Fedora bootc and NixOS, with one conventional Debian/Ubuntu-family baseline as an operational comparison if required. Avoid custom kernel work. Select the base only after image reproducibility, installation, driver, rollback, offline, upgrade and maintenance evidence.

References: [bootc](https://github.com/bootc-dev/bootc), [bootc install-to-disk](https://github.com/bootc-dev/bootc/blob/main/docs/src/man/bootc-install-to-disk.8.md), [NixOS install guide](https://wiki.nixos.org/wiki/NixOS_Installation_Guide), [Yocto technical overview](https://www.yoctoproject.org/development/technical-overview/).

## 9. ISO, installer, storage and recovery

A native release needs:
- reproducible signed ISO/image build and manifest;
- UEFI boot, Secure Boot policy and clear hardware requirements;
- live environment with compatibility scanner and safe installer launch;
- disk selection with explicit destructive-operation confirmation;
- partitioning, encryption, filesystem and user-data separation;
- first boot/user creation, networking and recovery access;
- offline install/update/recovery path where practical;
- bootloader integration, A/B or image rollback mechanism;
- known-good deployment retention, failed-update recovery and rescue media;
- install/upgrade/migration tests in disposable VMs and physical pilot systems.

Filesystem choice is a decision, not an assumption. Evaluate Btrfs subvolumes/snapshots, ext4 and other candidates against update rollback, user data, encryption, recovery, performance and operational complexity. A read-only system image and mutable user state should have separate lifecycles.

## 10. Security and trust model

- Verified/signed release artifacts, repository keys, checksums, SBOM and dependency/license inventory.
- Secure Boot policy with documented key enrollment/recovery.
- User-space inference daemons run least privilege; device access is narrowly granted.
- Privileged hardware/system manager is a small broker with typed allowlisted operations.
- App packages declare imports/capabilities and quotas; permissions are revocable.
- WASM is sandboxed but host-provided capabilities still require security review.
- Local inference endpoint binds loopback/IPC by default; LAN exposure requires explicit pairing/authentication.
- No automatic remote fallback or hidden telemetry.
- Updates are authenticated, atomic where possible, auditable and rollback-capable.
- Security updates, firmware, drivers, OS and model/provider artifacts have separately visible versions.
- Threat-model prompt injection, malicious model metadata, hostile app packages, compromised providers and benchmark submissions.

## 11. Relationship to llm.asm

llm.asm is one possible inference provider. It is not required for WebOS to boot or operate, and it is not expected to support all hardware.

| Responsibility | WebOS | llm.asm |
|---|---|---|
| Boot/installer/kernel/drivers | Own | None |
| Hardware inventory/system policy | Own | Consume bounded capability data |
| Model execution | Orchestrate provider | Own supported execution paths |
| Provider selection | Own | Report eligibility/diagnostics |
| Local service/session auth | Own policy and process lifecycle | Implement provider session API |
| Model/quant/operator execution | Provider-specific | Own |
| UI/system management | Own | Expose metrics only |
| Public benchmark portal | Cross-link | Own benchmark data/protocol for llm.asm provider |
| Browser/PWA host | Own platform client | Optional browser provider under separate work |

Integration uses a versioned capability/provider/service contract. Do not copy runtime implementation code between projects or tie OS and engine release cycles together.

A WebOS install should be able to register llm.asm as a provider, verify its build/device support, launch it as a user-space service, manage sessions locally, stream metrics and shut it down cleanly. If llm.asm is unavailable, WebOS should fall back to another installed provider or report that local inference is unavailable—not send data remotely without consent.

## 12. Phased delivery roadmap

See [native AI OS atomic task register](../tasks/NATIVE-AI-OS-PLATFORM.md). Recommended order:

1. Requirements, scope and hardware support policy.
2. Base distribution/image-build decision and reproducible live ISO prototype.
3. Hardware inventory and compatibility services.
4. Driver/provider capability model and conformance tests.
5. Local AI provider manager and security boundary.
6. Resource/power/thermal policy and monitoring.
7. Native shell, app/package system and system management UX.
8. Installer, storage, update/rollback and recovery.
9. Browser/PWA and WASM interoperability.
10. Pilot hardware matrix, independent review, release and support programme.

The current browser MVP remains independent and should not wait for this programme.

## 13. Non-goals and constraints

- No new kernel, hypervisor or custom scheduler as starting point.
- No LLM inference in kernel mode.
- No expectation that llm.asm runs on every CPU/GPU/NPU.
- No requirement for cloud identity, remote service or a central model server.
- No silent provider/quantization/remote fallback.
- No destructive disk/firmware/power actions without explicit consent and rollback.
- No claim of daily-driver readiness or hardware coverage without release evidence.
- No forced migration from browser MVP to native OS before native gates pass.
