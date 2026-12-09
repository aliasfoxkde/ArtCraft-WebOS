# AI-native bootable WebOS — installed platform roadmap

**Status:** long-range product program; proposed, not implemented.  
**Project:** ArtCraft WebOS / Open Interface  
**Near-term authority:** browser/PWA productivity MVP, [issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37) and [MVP execution plan](MVP-EXECUTION-PLAN.md).  
**Long-range authority:** [platform architecture roadmap](PLATFORM-ARCHITECTURE-ROADMAP.md) and [product vision](product-vision.md).  
**Related inference project:** [llm.asm](https://github.com/aliasfoxkde/llm.asm), which may supply a local inference runtime/provider.

## 1. Executive direction

The long-term full-product WebOS should be a **bootable, installable operating system** that users install on their own hardware from signed ISO installation media (with later device-specific images where justified). It boots directly on the physical machine, owns the OS-level device/system lifecycle and provides local AI inference and system management as first-class platform capabilities.

The browser/PWA experience remains important, but is an alternate deployment and access mode:
- try WebOS without installing;
- use the UI from an existing OS or another device;
- manage or access a separately installed WebOS system;
- run the subset of apps and local inference that browser security, memory and device APIs permit.

The browser build is not a substitute for the installed OS. A browser tab cannot own the boot process, kernel, system drivers, unrestricted hardware policy, raw storage, or all system services.

**Primary product promise to pursue:** install WebOS on one supported machine and use that machine as a complete local computing and AI environment. No separate inference server, hosted model endpoint or remote machine is required for ordinary local model use. The installed system itself runs the inference engine and agent processes on its own CPU/GPU/NPU where supported. Networking and remote providers remain optional.

This does not describe current functionality. The current repository is an experimental browser desktop and its near-term delivery remains the dependable browser/PWA productivity MVP.

## 2. Terminology and non-confusion

- **Installed WebOS:** OS installed from ISO/image to local storage and booted on the physical device.
- **Live ISO:** temporary boot environment for evaluation, hardware probing, recovery and installation.
- **Browser/PWA WebOS:** web experience running under an existing browser; no privileged host control.
- **WASM application/component:** sandboxed application package with explicitly granted host interfaces.
- **Local AI service:** user-space process on the same WebOS machine, not a separate server computer.
- **Remote inference:** explicit optional provider on another machine/network; never a hidden dependency.
- **Bare metal:** may be used informally to mean WebOS is installed and runs directly on physical hardware. Do not imply a custom kernel or execution without an OS.

## 3. Product principles

1. **Local-first:** core OS, files, applications, model execution and system management work without account or cloud dependency.
2. **Installable first for the full product:** signed ISO, install flow, direct boot and supported device matrix define the completed OS deployment.
3. **Browser remains a first-class alternative:** same product concepts and compatible UI where possible, with honest capability differences.
4. **Hardware-adaptive:** discover hardware and choose verified execution providers; do not promise that every GPU/NPU is supported.
5. **Performance with evidence:** optimize local inference end-to-end; publish matched benchmarks against a reference OS and workload.
6. **Safe system control:** performance tuning and AI-driven actions are inspectable, bounded, reversible and consent-based.
7. **Open and extensible:** stable platform APIs, sandboxed WASM apps, native services where needed, reproducible image build.
8. **Maintainable over bespoke:** use proven Linux kernel, drivers, security/update and installer technology before writing replacements.

## 4. Recommended technical strategy

### 4.1 Start from an established Linux platform

Do not begin by writing a custom kernel, bootloader, scheduler or GPU driver stack. Build the first installed OS from a supported Linux distribution/kernel/driver foundation, then own the image, user experience, services, system policy, application model and integration.

Compare candidates in a documented decision:
- **Fedora Atomic / OSTree image model:** attractive for image-based deployments, layered updates, immutable base and rollback.
- **NixOS:** attractive for declarative system configuration, reproducible system generations and rollback.
- **Conventional base + image builder:** may reduce early learning/compatibility cost but needs a strong transactional update/rollback strategy.
- **Custom kernel:** deferred; consider only if a measured performance/device requirement cannot be achieved through upstream kernel interfaces, scheduler configuration or an out-of-tree module.

These are candidates, not a final base-distribution decision. Prototype each viable candidate in VMs and on disposable hardware. Evaluate GPU driver packaging, Secure Boot, kernel cadence, firmware coverage, installer maturity, recovery, update/rollback, package ecosystem and maintenance cost.

### 4.2 Boot and install architecture

A real installed target must specify:
1. UEFI/firmware boot requirements and Secure Boot/signing policy.
2. Bootloader and boot-entry management.
3. Linux kernel, initramfs, firmware and supported driver stack.
4. Live ISO boot path and hardware-detection report.
5. Installer with disk/partition selection, filesystem, encryption, user creation and bootloader installation.
6. First-boot setup, recovery environment and diagnostic export.
7. Signed OS image/package repository, update checks, staged activation and rollback.
8. Release channels, version support, CVE/security updates and end-of-life process.

The ISO pipeline must be reproducible. Build artifacts include version, source revision, package manifest/SBOM, checksums and cryptographic signatures. A download without a verified signature/checksum is not a supported install path.

### 4.3 Storage and recovery

Evaluate Btrfs and image-based system deployment as related but distinct concerns:
- immutable/transactional OS root with previous bootable deployments;
- user data and model storage on separately managed writable filesystem/subvolumes;
- optional Btrfs snapshots for rollback/recovery of selected user-data states;
- encryption at rest, key recovery and external backup;
- quota and retention policies for large model weights and cache;
- installer rollback and rescue media.

A filesystem snapshot alone is not a complete transactional OS update design. Likewise OSTree-style deployment rollback does not replace user-data backup. Test disk-full, interrupted update, failed boot, damaged bootloader, failed migration and restore.

### 4.4 Hardware and driver support

Define an explicit support matrix with tiers:
- **Tier 1:** x86-64 CPU boot/display/storage/network/input and safe CPU inference fallback.
- **Tier 2:** selected NVIDIA GPU models and supported driver/CUDA combinations.
- **Tier 3:** selected AMD and Intel GPU paths through proven vendor/runtime options or Vulkan where coverage justifies it.
- **Tier 4:** ARM64 systems and selected integrated/mobile accelerators.
- **Exploratory:** NPU-specific stacks, unusual firmware, hybrid/multi-GPU and device-specific images.

Do not promise universal hardware support. Firmware, Wi-Fi, audio, GPU, power management, suspend/resume, Secure Boot, hybrid graphics and peripherals all need real tests. Publish supported combinations and known gaps.

## 5. AI-native system architecture

### 5.1 System layers

1. **Firmware and boot:** UEFI, Secure Boot policy, bootloader, recovery.
2. **Kernel/platform:** Linux kernel, drivers, memory management, process scheduling, device nodes, power/thermal and IOMMU.
3. **Base OS:** init/service manager, networking, storage, user/session security, package/image manager and updates.
4. **Hardware inventory:** CPU/ISA/core topology, NUMA, RAM, GPU/NPU, PCIe/interconnect, driver/API, device memory, storage and accessible sensors.
5. **Resource manager:** system-wide CPU/GPU/NPU/memory/thermal/power view, bounded policies and workload arbitration.
6. **Inference provider layer:** llm.asm and other compatible native runtimes as user-space services.
7. **Agent/control plane:** model/session management, typed tools, app discovery, approvals, audit and local API.
8. **WebOS shell:** browser-like desktop/interface with system panels, application launcher, windowing, Files and settings.
9. **App ecosystem:** first-party apps, trusted native packages and capability-scoped WASM components.
10. **Optional browser client:** same UI concepts served to an existing browser under a restricted capability set.

The UI must not own kernel/device internals. The OS services expose versioned, policy-checked capabilities to the shell and apps.

### 5.2 Hardware discovery and capability model

The machine inventory should report observed facts separately from inferred or user-configured settings:
- CPU vendor/model/stepping, ISA/HWCAP, P/E core topology, SMT, caches and NUMA;
- memory size/type/topology, allocatable memory, page/huge-page support;
- GPU/NPU identity, PCI IDs, compute features, memory, driver/runtime/API and supported operators;
- PCIe generation/width, BAR, P2P/NVLink or other interconnect where available;
- storage type/latency/capacity, IOMMU and device memory mapping;
- power/thermal sensors, firmware and platform limits where available;
- model architecture/quant/KV/operator compatibility and estimated resource budget.

Capability probes must fail closed. Driver enumeration is not proof that a model, kernel or device path is supported.

### 5.3 Local inference and model management

The installed OS should provide a local inference manager:
- model catalog with source, version/revision, artifact hashes, license, format, quantization and storage requirements;
- local download/import, integrity checks, safe cache and deletion;
- runtime/provider selection based on model and device capabilities;
- per-model profiles for performance, balanced, efficiency and user-defined policy;
- context/KV/memory budget and clear OOM/fallback diagnostics;
- inference sessions and persistent session ownership;
- headless local API for apps/agents, bound to local interfaces with authentication/policy;
- multi-model scheduling and concurrency only after memory accounting and fairness tests;
- visible controls for unload, cancel, priority and background execution.

The local manager may use llm.asm, llama.cpp or other providers depending on verified support. Provider choice remains explicit and explainable. Keep the model engine in user space; do not load model weights or run inference inside kernel space.

### 5.4 System performance and resource manager

The differentiator should be more than a benchmark dashboard. WebOS should manage the physical machine's resources with safe, reversible policies:
- CPU affinity/cpuset and P/E core policy;
- memory placement, NUMA locality and bounded pinning;
- GPU/NPU process visibility and supported resource controls;
- model/KV/activation/workspace memory accounting;
- device residency, staging and transfer paths;
- workload priorities and background task budgets;
- power/thermal-aware profile changes;
- storage pressure and model cache management;
- responsiveness for shell/input/audio/desktop while inference runs.

Default policies should be conservative. Aggressive CPU/IRQ isolation, power limit/clock changes, CPU governor changes or vendor-specific controls are opt-in, capability-gated, reversible and safety checked. The Linux kernel's CPU-isolation documentation describes substantial constraints and housekeeping requirements; nohz/IRQ isolation is not a universal performance toggle.

### 5.5 Local agent and OS control plane

A local AI assistant may manage system state and run applications through the same typed capability service used by UI/terminal/MCP:
- read hardware and diagnostics;
- explain and recommend settings;
- load/unload approved models;
- run benchmarks with explicit consent;
- manage permitted app/session/file workflows;
- inspect resource pressure and suggest reversible changes.

Destructive actions, filesystem/device changes, installs, security changes, remote network access and external publishing require explicit approval. Use capability-scoped tools, bounded execution, request IDs, audit records, cancellation and safe handling of prompt injection. Local inference must work with no sign-in or cloud credentials.

## 6. UI and application model

The installed WebOS shell may continue using the web technology/UI foundation where it provides maintainability and portability, but it is hosted by the installed OS and calls native system services through narrow contracts. This is different from a browser-only shell.

Application classes:
- first-party WebOS apps/plugins;
- web apps served locally or from an explicitly trusted origin;
- WASM component packages with declared WASI/host imports and resource limits;
- native service/desktop applications for capabilities not suitable for browser/WASM;
- optional browser/PWA clients.

The WASM runtime should provide a well-defined component/host API for filesystem, GPU, network, notifications, device information and other capabilities. Grants are explicit and scoped. Do not interpret “WASM support” as permission to upload and run arbitrary binaries with unrestricted system access.

## 7. Browser and remote options

Browser/PWA remains useful:
- trial WebOS without installing;
- access the same public product site/benchmark explorer;
- manage a paired installed machine through authenticated, explicit local/remote service;
- execute supported WASM/WebGPU models on devices that pass browser probes.

Browser mode cannot provide the installed system's complete hardware and lifecycle control. It must not silently discover a local daemon, scan ports or use a remote inference endpoint without user approval. A remote UI/client is not the same as remote inference; clarify where the computation occurs.

## 8. Benchmark and performance program

Performance claims require matched experiments. Compare installed WebOS with a known reference Linux distribution on the same physical hardware. Hold constant:
- CPU/GPU/NPU, firmware and power settings;
- kernel/driver versions where possible;
- model/tokenizer/adapter/quant and artifact hash;
- inference runtime commit, build flags, algorithm and context;
- prompts/agent traces, output length, sampling, concurrency and quality gate;
- thermal state, warmup, repetitions and power measurement source.

Measure:
- boot/desktop idle and system overhead;
- model download, cold/warm model load and time-to-ready;
- prefill/decode, TTFT/TPOT/ITL, aggregate throughput and tail latency;
- useful agent task completion/time-to-useful-result;
- CPU/GPU/NPU/memory/PCIe utilization and peak/sustained memory;
- power/energy, thermals, clocks and throttling;
- responsiveness of desktop and other apps under inference load;
- recovery, update/rollback, driver lifecycle and long-run reliability.

Separate OS-level gains from inference-runtime gains. Publish raw manifests and cohort rules. Never attribute a speedup to WebOS if model/runtime/driver/build/power settings changed at the same time.

## 9. Phased execution program

This program must not displace the current browser MVP. Suggested long-range phases:

| Phase | Goal | Exit evidence |
|---|---|---|
| WOS-0 | Product charter and scope | Define installed OS as full-product target; browser/PWA secondary; threat model and non-goals |
| WOS-1 | Base distribution/kernel decision | Comparative POC for Fedora Atomic/OSTree, NixOS and alternatives; update/rollback, GPU drivers, installer and support costs |
| WOS-2 | Native AI service on existing Linux | Hardware manifest, local model manager, inference provider, API/policy and benchmark on real hardware |
| WOS-3 | Reproducible live ISO | VM boot, secure artifact, hardware discovery and rescue mode; no disk writes by default |
| WOS-4 | Installer/storage/update/recovery | Disposable VM install, encryption, signed update and rollback, failure recovery |
| WOS-5 | System hardware and AI resource manager | Capability report, safe profile controls, local inference and responsiveness tests |
| WOS-6 | Installed WebOS shell and apps | Local service integration, app permissions, WASM package model and offline functionality |
| WOS-7 | Physical-device alpha | Published hardware support matrix; install/update/recovery on named devices |
| WOS-8 | Public beta/release readiness | Security/maintenance ownership, release automation, support lifecycle, reproducible installer and benchmark evidence |

Each phase has its own task ledger and review. Do not move to broad physical rollout while boot recovery, Secure Boot, driver support, update rollback or user-data protection remain unproven.

## 10. Non-goals and explicit deferrals

- No new kernel from scratch as the initial architecture.
- No claim of “any hardware”; support matrix and capability tests are mandatory.
- No cloud account or remote inference requirement.
- No automatic clock/voltage/power-limit manipulation.
- No LLM or agent running in kernel space.
- No unrestricted WASM/native package execution.
- No claim that a browser PWA is equivalent to installed OS.
- No daily-driver marketing until the capability matrix and acceptance gates justify it.
- No custom ROM/device image until a named device, boot chain, driver, recovery and update path are maintained.

## 11. Integration with llm.asm

The [llm.asm P7 plan](https://github.com/aliasfoxkde/llm.asm/tree/planning/benchmark-platform-webapp-crossplatform-2026-12) defines the inference and public benchmark side. The repositories should integrate through:
- versioned capability report and local inference-service contract;
- provider identity, health, model inventory and session APIs;
- explicit lifecycle and resource-ownership boundaries;
- benchmark manifests that label installed WebOS separately from general Linux;
- mock-provider integration tests, then tests against real installed images.

WebOS owns the OS and policy layer; llm.asm owns engine execution and its correctness/performance. Do not share kernel internals or copy code between repositories. Release cycles remain independent.
