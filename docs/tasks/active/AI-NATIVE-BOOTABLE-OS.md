# AI-native bootable WebOS program

**Status:** proposed / todo; long-range workstream.  
**Priority:** future installed-platform program; does not displace the browser/PWA productivity MVP.  
**Plan:** [AI-native bootable WebOS roadmap](../../planning/AI-NATIVE-BOOTABLE-OS-ROADMAP.md).  
**Product acceptance:** [MVP issue #37](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/37) remains the near-term browser-first gate.  
**Long-range source:** [platform roadmap issue #13](https://github.com/aliasfoxkde/ArtCraft-WebOS/issues/13).

## Objective

Evolve ArtCraft WebOS from its browser desktop foundation into a local-first, bootable and installable OS that users install from signed ISO media onto supported hardware. The installed system manages its own services/devices and runs local AI inference on the same machine. Browser/PWA stays an alternative.

## Task rules

All tasks begin todo. This ledger is planning, not authorization to write/flash disks or modify users' systems. Test in disposable VMs first. Physical installation requires a separate approved device/test plan and verified recovery.

| ID | Status | Task | Acceptance |
|---|---|---|---|
| WOS-0.1 | todo | Confirm product hierarchy and scope | Charter: installed ISO is full-product deployment; browser/PWA secondary; no mandatory remote inference |
| WOS-0.2 | todo | Define user, threat and maintenance models | Security boundary, data classes, update ownership and support lifecycle |
| WOS-1.1 | todo | Compare base OS candidates | Fedora Atomic/OSTree, NixOS and conventional image builder scored on reproducibility, drivers, Secure Boot, installer, rollback and maintenance |
| WOS-1.2 | todo | Establish hardware support-tier design | Named x86_64 CPU/GPU tiers and explicit unsupported/fallback outcomes |
| WOS-1.3 | todo | Prototype image build in VM | Reproducible image artifact, SBOM, checksum and signature verification |
| WOS-2.1 | todo | Define hardware capability manifest | CPU/ISA/NUMA/GPU/NPU/memory/driver/thermal facts, provenance and schema |
| WOS-2.2 | todo | Define local inference service contract | Provider/model/session/health/diagnostics API with ownership, auth and cancellation |
| WOS-2.3 | todo | Integrate one native inference provider on general Linux | One supported local model path; quality/parity, resource and performance baseline |
| WOS-2.4 | todo | Define system resource policy | Reversible CPU/memory/device priority profiles; safe default and user consent |
| WOS-3.1 | todo | Build live ISO prototype | UEFI VM boot, hardware discovery, diagnostic mode, no disk writes by default |
| WOS-3.2 | todo | Add installer and disk lifecycle design | Disposable VM partitioning/encryption/user setup and rollback plan |
| WOS-3.3 | todo | Implement signed atomic update/rollback | Interrupted update, bad deployment, recovery boot and signature failure tests |
| WOS-4.1 | todo | Define system/app capability broker | Typed host API, permissions, audit, cancellation and policy tests |
| WOS-4.2 | todo | Integrate WebOS shell with local services | Offline desktop and inference management without external server |
| WOS-4.3 | todo | Define WASM app/component runtime | Import allowlist, resource limits, sandbox and hostile-module tests |
| WOS-5.1 | todo | Define installed OS benchmark suite | Reference Linux comparator, matched hardware/model/runtime and OS-level metrics |
| WOS-5.2 | todo | Execute first same-hardware OS comparison | Raw records, quality gate, variance, power/thermal and no unsupported causal claims |
| WOS-6.1 | todo | Physical-device alpha readiness | Named devices, boot/recovery, driver/firmware, update/rollback and user-data protection |
| WOS-6.2 | todo | Public beta/release operations | Security updates, release pipeline, support policy, rollback and incident ownership |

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
