# AI-native bootable WebOS program

**Status:** proposed / todo; long-range workstream.  
**Priority:** future installed-platform program; does not displace the browser/PWA productivity MVP.  
**Plan:** [AI-native bootable WebOS roadmap](../../planning/AI-NATIVE-BOOTABLE-OS-ROADMAP.md).  
**Product acceptance:** [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37) remains the near-term browser-first gate.  
**Long-range source:** [platform roadmap issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13).

## Objective

Evolve ArtCraft WebOS from its browser desktop foundation into a local-first, bootable and installable OS that users install from signed ISO media onto supported hardware. The installed system manages its own services/devices and runs local AI inference on the same machine. Browser/PWA stays an alternative.

## Task rules

All tasks begin todo. This ledger is planning, not authorization to write/flash disks or modify users' systems. Test in disposable VMs first. Physical installation requires a separate approved device/test plan and verified recovery. One task has one deliverable; record exact evidence before marking done.

## Phase 0 — product, threat and maintenance contracts

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-0.1 | todo | Confirm product hierarchy and scope | Installed ISO is full-product deployment; browser/PWA secondary; local inference has no server dependency |
| WOS-0.2 | todo | Define user, threat and maintenance models | Security boundaries, data classes, update ownership and support lifecycle |
| WOS-0.3 | todo | Define initial supported hardware class | Explicit CPU/firmware/RAM/storage/display/network target; assumptions separated from tested state |
| WOS-0.4 | todo | Define capability/support-state vocabulary | Discovered, driver-present, API-usable, operator-supported and model-validated |
| WOS-0.5 | todo | Define non-functional requirements | Boot, update, recovery, responsiveness, offline and performance targets with acceptance tests |

## Phase 1 — base OS, image and boot

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-1.1 | todo | Compare base OS candidates | Fedora Atomic/bootc, NixOS and conventional baseline scored; ADR reviewed |
| WOS-1.2 | todo | Define hardware support-tier design | Named x86_64 CPU/GPU tiers with unsupported/fallback outcomes |
| WOS-1.3 | todo | Prototype reproducible image build in VM | Pinned build, manifest/SBOM, checksum and reproducibility report |
| WOS-1.4 | todo | Produce UEFI live ISO prototype | Boot in disposable VM; diagnostic mode; no disk writes by default |
| WOS-1.5 | todo | Define Secure Boot/signing policy | Key enrollment, signed artifacts/modules and key recovery plan |
| WOS-1.6 | todo | Define system/user storage boundary | Replaceable system root, persistent user/model data and rollback semantics |

## Phase 2 — hardware discovery and compatibility

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-2.1 | todo | Define hardware capability manifest | CPU/ISA/NUMA/GPU/NPU/memory/driver/thermal facts, provenance and schema |
| WOS-2.2 | todo | Implement CPU and memory inventory | Cross-check OS/vendor tools; no unsupported ISA assumption |
| WOS-2.3 | todo | Implement accelerator/PCI inventory | Device identity, driver/API/features, memory and topology |
| WOS-2.4 | todo | Implement storage/network/display/audio inventory | Device health and supported/unknown states |
| WOS-2.5 | todo | Define and publish initial hardware matrix | Exact tested devices, firmware and driver revisions |
| WOS-2.6 | todo | Add privacy-safe diagnostic export | No hostname, serial, MAC, private paths or secrets by default |

## Phase 3 — local AI service and providers

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-3.1 | todo | Define local inference service contract | Provider/model/session/health/diagnostic API with ownership, auth and cancellation |
| WOS-3.2 | todo | Build mock provider and conformance tests | Deterministic create/load/stream/cancel/error/shutdown tests |
| WOS-3.3 | todo | Define model artifact manifest and registry | Model/revision/hash/license/tokenizer/template/quant/resource metadata |
| WOS-3.4 | todo | Implement model import/download integrity | Hash-verified, atomic, quota-aware and cancellable |
| WOS-3.5 | todo | Implement provider manager lifecycle | Least-privilege launch, bounded memory/queue and crash recovery |
| WOS-3.6 | todo | Integrate one native CPU provider | One local model passes quality/reference gate and works offline |
| WOS-3.7 | todo | Integrate llm.asm as optional provider | Versioned service and exact capability match; no code copied |
| WOS-3.8 | todo | Add explainable provider selection | Selected/rejected paths and reasons; deterministic safe fallback |
| WOS-3.9 | todo | Define local session/queue semantics | Session identity, bounded concurrency, streaming, backpressure and cancellation |
| WOS-3.10 | todo | Secure local API/IPC | Loopback/IPC only by default, authentication, limits and audit |

## Phase 4 — system resource and performance manager

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-4.1 | todo | Define system resource budget model | CPU/GPU/RAM/VRAM/KV/scratch/cache/concurrency accounting |
| WOS-4.2 | todo | Build read-only system monitor | Accurate CPU/GPU/memory/storage/power/thermal metrics and provenance |
| WOS-4.3 | todo | Define quiet/balanced/performance profiles | Reversible profiles with documented effects and safe defaults |
| WOS-4.4 | todo | Implement CPU affinity/NUMA policy adapter | Capability-gated, explainable and rollback-tested |
| WOS-4.5 | todo | Implement accelerator selection/reservation | No provider selected without driver/API/model eligibility |
| WOS-4.6 | todo | Implement thermal/power guardrails | Safe throttle/stop behavior; unavailable sensor is not treated as safe |
| WOS-4.7 | todo | Evaluate CPU/IRQ isolation experimentally | Isolated benchmark; housekeeping costs and recovery documented |
| WOS-4.8 | todo | Add per-app/provider resource telemetry | Attribution, privacy review and bounded event retention |

## Phase 5 — shell, permissions and app ecosystem

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-5.1 | todo | Select native shell/compositor strategy | GTK/Qt/Slint/web-shell comparison on target hardware |
| WOS-5.2 | todo | Define capability/permission broker | Typed APIs, least privilege, revocation and audit |
| WOS-5.3 | todo | Prototype hardware/system dashboard | Real inventory, device state and actionable failures |
| WOS-5.4 | todo | Prototype local AI control centre | Model/provider/session/resource operations through service API |
| WOS-5.5 | todo | Define native/WASM/PWA package manifests | Versioned SDK/import/resource/lifecycle/permission contract |
| WOS-5.6 | todo | Prototype WASM host sandbox | Import allowlist, quotas and hostile-module tests |
| WOS-5.7 | todo | Define CLI/automation/MCP surface | Same command catalog as UI; approvals, cancel and audit |
| WOS-5.8 | todo | Validate accessibility/input modes | Keyboard, touch, pen, scaling and screen-reader acceptance |

## Phase 6 — installer, update, data and recovery

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-6.1 | todo | Select installer technology and disk flow | Safe disk identity, partition and encryption plan |
| WOS-6.2 | todo | Implement live-ISO compatibility preflight | CPU/firmware/GPU/storage/network checks and blockers |
| WOS-6.3 | todo | Implement installer on disposable VM disk | Fresh boot, user setup, network and data persistence |
| WOS-6.4 | todo | Implement signed atomic update and rollback | Interrupted update/bad deployment returns to known-good |
| WOS-6.5 | todo | Implement backup/restore and recovery media | User data survives system rollback and rescue |
| WOS-6.6 | todo | Verify offline install/update/recovery | No mandatory network/account dependency |

## Phase 7 — browser continuity and platform interoperability

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-7.1 | todo | Define common app/data/capability semantics | Browser/native adapters pass same contract tests |
| WOS-7.2 | todo | Define secure browser-to-native pairing | User-confirmed short-lived credential, loopback/origin/CSRF protections |
| WOS-7.3 | todo | Integrate browser shell as optional client | Browser remains useful without pairing |
| WOS-7.4 | todo | Define portable app-data export/import | Browser profile data migrates without cloud |
| WOS-7.5 | todo | Add mobile/edge access mode | Explicit local/remote state and capability limits |

## Phase 8 — benchmark, pilot and release

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-8.1 | todo | Define native OS benchmark profile | Image/kernel/driver/provider/model/suite hashes |
| WOS-8.2 | todo | Compare live ISO and installed OS | Matched workload; persistence differences explicit |
| WOS-8.3 | todo | Compare WebOS with reference Linux | Same device/model/runtime/workload, A/B repetitions, quality and energy |
| WOS-8.4 | todo | Run physical hardware compatibility pilot | At least one validated device per published support tier |
| WOS-8.5 | todo | Complete security/recovery review | Threat model, signing, updates, rollback and support response approved |
| WOS-8.6 | todo | Publish native OS beta | ISO, signatures, checksums, support matrix and limitations |
| WOS-8.7 | todo | Establish maintenance/release ownership | Security cadence, support channel, deprecation and incident policy |

## Dependencies

- Current MVP issue #37 and browser/PWA acceptance remain the immediate delivery sequence.
- Native AI service feasibility can be prototyped on a general Linux system before producing WebOS ISO.
- llm.asm P7 defines inference provider and public benchmark contracts; no code merge or shared repo ownership.
- Boot/installer/update tasks depend on a chosen base OS and reproducible build.
- Hardware tuning depends on a safe system service and matched baseline.

## Stop conditions

Stop rather than bypass:
- no recovery image or tested rollback;
- unsigned/unverifiable OS or package artifacts;
- unknown disk identity or ambiguous install target;
- unsupported kernel/driver/hardware claimed as supported;
- power/thermal controls without hardware capability and safety limits;
- user data loss or encryption/recovery uncertainty;
- browser-origin access to privileged local APIs without explicit pairing and least privilege.

## Completion

Do not call WebOS an installed OS or daily driver until it boots from installed media on a published hardware matrix, local services work offline, installer/update/rollback/recovery tests pass, data protections are demonstrated, and ongoing security maintenance has an owner.
