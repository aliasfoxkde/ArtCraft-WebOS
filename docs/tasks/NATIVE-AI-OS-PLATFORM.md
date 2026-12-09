# Native AI WebOS / Open Interface — Atomic task register

**Status:** future planning; all tasks todo unless backed by linked evidence.  
**Plan:** [LOCAL-AI-OS-PLATFORM.md](../planning/LOCAL-AI-OS-PLATFORM.md).  
**Authority:** this file owns task state for the native OS programme.  
**Near-term constraint:** current browser/PWA productivity MVP and issue #37 remain the active product gate.

## Execution rules

- No task starts until its prerequisites are met.
- One task has one primary deliverable and independently testable acceptance.
- Do not mark done without commit/PR, exact test evidence and review.
- Use decision records for irreversible architecture choices.
- Keep system management privileged code small, typed and separately tested.
- Use disposable VMs and test disks for installer/rollback work.
- OS and llm.asm changes are separate PRs with versioned integration contracts.

## Phase A — Product requirements and system boundaries

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-A0 | todo | Reconcile native OS scope against current browser MVP and long-range vision | Scope matrix labels current/browser/native/future; MVP explicitly unaffected |
| AIOS-A1 | todo | Define supported first hardware class | Exact x86-64 baseline, firmware, RAM/storage/display/network requirements |
| AIOS-A2 | todo | Define capability/support-state vocabulary | Discovered, driver-present, API-usable, operator-supported, model-validated |
| AIOS-A3 | todo | Define threat model and trust boundaries | Boot, drivers, privileged broker, providers, apps, WASM, remote and update threats |
| AIOS-A4 | todo | Define support/maintenance lifecycle | Release channels, security-update window, hardware deprecation policy |

## Phase B — Base OS, image build and boot

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-B0 | todo | Compare bootc, NixOS, openSUSE transactional and conventional Linux baseline | Weighted decision matrix using the same acceptance workloads |
| AIOS-B1 | todo | Select base distribution/image architecture | ADR with support/driver/security/maintenance rationale |
| AIOS-B2 | todo | Build reproducible minimal system image | Clean-room rebuild produces matching declared artifacts |
| AIOS-B3 | todo | Produce UEFI bootable live ISO | Boots in disposable VM; signed/hashed manifest |
| AIOS-B4 | todo | Add boot diagnostics and recovery entry | Recoverable boot failure path, logs and documentation |
| AIOS-B5 | todo | Verify Secure Boot strategy | Key enrollment, signed kernel/modules and recovery documented |
| AIOS-B6 | todo | Define default system/user filesystem layout | Separate immutable/replaced system from mutable user data |

## Phase C — Hardware inventory and compatibility

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-C0 | todo | Design versioned hardware capability schema | CPU/GPU/NPU/RAM/storage/driver/topology/power fields and unknown semantics |
| AIOS-C1 | todo | Implement CPU/ISA/topology discovery | Cross-check with OS/vendor tools; no unsupported instruction assumption |
| AIOS-C2 | todo | Implement PCI/accelerator discovery | Device IDs, UUIDs, driver, API, memory, topology |
| AIOS-C3 | todo | Implement memory/storage discovery | RAM/NUMA/swap/storage/filesystem and health where supported |
| AIOS-C4 | todo | Implement sensors/power discovery | Source/scope/units, unavailable sensor handling |
| AIOS-C5 | todo | Publish initial hardware compatibility matrix | Exact tested SKUs, drivers, feature levels and known gaps |
| AIOS-C6 | todo | Add inventory export/support bundle sanitizer | No hostname, serial, MAC, private paths or tokens by default |

## Phase D — Compute providers and local AI service

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-D0 | todo | Define inference provider interface | Versioned probe/model/session/stream/error/shutdown contract |
| AIOS-D1 | todo | Build mock provider and conformance tests | Deterministic lifecycle/cancel/error tests |
| AIOS-D2 | todo | Define model artifact registry/manifest | Hash, license, tokenizer/template, quant, supported architecture |
| AIOS-D3 | todo | Implement local model import/download integrity | Hash verification, atomic write, storage quota and cancel |
| AIOS-D4 | todo | Implement provider manager lifecycle | Least-privilege launch, bounded resources and crash recovery |
| AIOS-D5 | todo | Implement local session/queue service | IDs, queue limits, cancel, streaming, backpressure and isolation |
| AIOS-D6 | todo | Integrate one CPU inference provider | Model smoke, quality gate, metrics and offline operation |
| AIOS-D7 | todo | Integrate llm.asm as optional provider | Versioned service, exact capability matching and no code copying |
| AIOS-D8 | todo | Add alternative provider for a second accelerator family | Conformance suite proves portability of the service contract |
| AIOS-D9 | todo | Add explicit loopback API and permission policy | Disabled network by default, auth/origin/rate limits |

## Phase E — Resource, power and performance management

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-E0 | todo | Define system resource budget model | CPU/GPU/RAM/VRAM/KV/scratch/cache and concurrency accounting |
| AIOS-E1 | todo | Implement read-only system monitor service | Accurate inventory and metrics with source timestamps |
| AIOS-E2 | todo | Define quiet/balanced/performance policies | Reversible presets with documented effects and safety constraints |
| AIOS-E3 | todo | Implement CPU affinity/NUMA policy adapter | Tested safe defaults, explainable selection and rollback |
| AIOS-E4 | todo | Implement accelerator reservation/selection policy | No device used without driver/API/model eligibility |
| AIOS-E5 | todo | Implement thermal/power guardrails | Throttle/stop behavior under safe limits; missing sensor is not treated as safe |
| AIOS-E6 | todo | Evaluate advanced CPU/IRQ isolation | Isolated benchmark only; housekeeping cost and recovery documented |
| AIOS-E7 | todo | Add end-to-end resource telemetry | Per-app/provider/session attribution and privacy review |

## Phase F — Shell, system management and application model

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-F0 | todo | Choose native shell/compositor strategy | Comparison of GTK/Qt/Slint/web shell options on target hardware |
| AIOS-F1 | todo | Define platform capability/permission broker | Typed APIs, least privilege, revocation and audit |
| AIOS-F2 | todo | Build hardware/system dashboard prototype | Real inventory, device status and failure explanation |
| AIOS-F3 | todo | Build local AI control-centre prototype | Model/provider/session/resource operations through service API |
| AIOS-F4 | todo | Define native/WASM/PWA app package manifests | Versioned SDK, imports, resources, lifecycle and permissions |
| AIOS-F5 | todo | Implement WASM host sandbox prototype | Capability allowlist, quotas, adversarial package tests |
| AIOS-F6 | todo | Define CLI/automation/MCP surface | Same command catalog as UI; approvals and audit |
| AIOS-F7 | todo | Add accessible keyboard/touch/pen input matrix | Desktop/tablet/mobile acceptance with real devices |

## Phase G — Installer, update, data and recovery

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-G0 | todo | Select installer technology/flow | Safe install plan and supported partition layouts |
| AIOS-G1 | todo | Implement compatibility preflight | CPU/firmware/GPU/storage/network checks and actionable blockers |
| AIOS-G2 | todo | Implement disk selection/confirmation | Explicit destructive consent and target-device revalidation |
| AIOS-G3 | todo | Implement encryption and user-data policy | Key/recovery workflow tested |
| AIOS-G4 | todo | Implement install to disposable VM disk | Fresh boot, user creation, network and data persistence |
| AIOS-G5 | todo | Implement signed update/rollback | Fault-injected interrupted upgrade returns to known-good system |
| AIOS-G6 | todo | Implement backup/restore and recovery media | User data survives system rollback and recovery |
| AIOS-G7 | todo | Implement offline installation/recovery | No mandatory account/network dependency |

## Phase H — Browser continuity and cross-platform app ecosystem

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-H0 | todo | Define shared app/data/capability semantics | Browser and native host adapters pass common conformance tests |
| AIOS-H1 | todo | Define secure browser-to-native pairing | User-confirmed short-lived credential, loopback/origin/CSRF protection |
| AIOS-H2 | todo | Integrate browser shell as optional client | Browser remains useful without native pairing |
| AIOS-H3 | todo | Define portable app data/export migration | Browser profile data can be exported/imported without cloud |
| AIOS-H4 | todo | Add mobile/edge client mode | Explicit local/remote status and capability limits |

## Phase I — Benchmark, pilot and release readiness

| ID | Status | Atomic task | Acceptance |
|---|---|---|---|
| AIOS-I0 | todo | Define native OS benchmark profile | Image/kernel/driver/provider/model/suite hashes included |
| AIOS-I1 | todo | Compare live ISO and installed OS | Matched workload, no data leakage, explicit persistence differences |
| AIOS-I2 | todo | Compare installed WebOS to reference Linux | Same device/model/runtime/workload, repeated A/B, quality and energy |
| AIOS-I3 | todo | Run hardware compatibility pilot | At least one validated target per published support class |
| AIOS-I4 | todo | Complete security/recovery review | Threat model, signing, updates, rollback and support response approved |
| AIOS-I5 | todo | Publish native OS beta | ISO, signatures, checksums, compatibility matrix and known limitations |
| AIOS-I6 | todo | Establish maintenance/release ownership | Security cadence, support channel, deprecation and recovery policy |

## Promotion gates

- No native OS implementation is marked production-ready without signed image, installer and rollback evidence.
- No hardware/backend is marked supported from discovery alone.
- No performance claim is published without matched, reproducible data and quality pass.
- No app can call privileged system management APIs without explicit capability grant.
- No remote inference is enabled as a hidden fallback.
- No full release until all critical recovery, security and local-first requirements pass.
