# Native AI OS base distribution and architecture research

**Reviewed:** 2026-12-09. **Status:** comparative research; no base distribution selected.

## Core finding

A general-purpose AI-native workstation OS should initially be built from a maintained Linux distribution, kernel and driver ecosystem. The first differentiator should be reproducible images, system services, hardware discovery, resource policy, model/provider management and an integrated shell—not a new kernel or replacement GPU driver.

## Candidate approaches

### Fedora bootc / image-based Fedora

Potential advantages:
- OCI/container-based description of the OS image;
- immutable/transactional deployments and rollback-oriented workflow;
- existing Fedora hardware, kernel, firmware, desktop and developer ecosystem;
- clear split between shipped image and mutable host state.

Questions to validate:
- reproducible ISO and installer composition;
- NVIDIA proprietary driver packaging and update compatibility;
- AMD/Intel accelerator stack lifecycle;
- optional package/layer model for users;
- user-data separation, rollback and migration semantics;
- secure boot, signing, offline install and recovery.

Reference: https://github.com/bootc-dev/bootc and https://github.com/bootc-dev/bootc/blob/main/docs/src/man/bootc-install-to-disk.8.md.

### NixOS

Potential advantages:
- declarative whole-system configuration;
- reproducible system generations and rollback;
- hardware profiles and explicit configuration;
- strong fit for testable, versioned system variants.

Questions:
- installer/ISO user experience;
- graphics/firmware/proprietary driver support;
- package and update ergonomics for mainstream users;
- model cache and mutable user-data lifecycle;
- support/maintenance workload for non-expert users.

Reference: https://wiki.nixos.org/wiki/NixOS_Installation_Guide.

### openSUSE transactional desktop/server

Potential advantages:
- transactional/immutable desktop direction;
- existing Linux desktop and hardware ecosystem;
- established system update/recovery concepts.

Questions:
- GPU/AI driver integration and packaging;
- system customization/app installation model;
- image build/reproducibility and rollback fit.

Evaluate Aeon/MicroOS as a real candidate only if the supported desktop/hardware experience compares favorably.

### Debian/Ubuntu-family baseline

A conventional baseline is useful to understand the cost of image-based management versus a familiar mutable system, and for vendor-specific accelerator support. It need not become the final product base.

### Yocto/OpenEmbedded

Best reserved for dedicated embedded/appliance images and specific board families. Its BSP/layer/tooling model is powerful but a general desktop app ecosystem would add considerable integration and maintenance work.

## Recommended base decision spike

Use the same scorecard for each candidate:

| Dimension | Evidence required |
|---|---|
| Reproducibility | clean build from pinned source/config and artifact hashes |
| Boot | UEFI boot in VM and at least one physical device |
| Secure boot | signing/key enrollment/recovery design |
| ISO/installer | unattended VM install, manual UX, data-loss safeguards |
| Hardware | AMD/Intel CPU and at least one supported GPU vendor per milestone |
| Driver lifecycle | kernel/driver update matrix, rollback and module signing |
| Update | signed staged update, interrupted-update recovery |
| User state | home/model cache preserved across system rollback |
| Offline | install/update/recovery without mandatory account or remote model |
| Operations | security updates, SBOM, license, vulnerability response |
| UX | app installation, settings, file manager and accessibility |
| AI integration | local provider service and model manager on supported hardware |

Do not select a base until the spike produces an evidence matrix and a reviewed ADR.

## System architecture decision boundaries

- Kernel and distro should remain upstream-derived.
- Hardware discovery is a small system service with versioned capability schema.
- Resource policy belongs in a broker/service, not inside the shell UI.
- Inference engines run as user-space providers.
- Model manager owns files, integrity and compatibility metadata.
- Shell uses typed service APIs; no shell process has blanket root.
- Native, browser and WASM app targets share semantic capabilities but have distinct execution/security boundaries.
- Public performance claims are backed by a matched benchmark suite.

## Research references

- bootc install-to-disk: https://github.com/bootc-dev/bootc/blob/main/docs/src/man/bootc-install-to-disk.8.md
- NixOS install guide: https://wiki.nixos.org/wiki/NixOS_Installation_Guide
- Yocto overview: https://www.yoctoproject.org/development/technical-overview/
- Linux CPU isolation: https://docs.kernel.org/admin-guide/cpu-isolation.html
- WebAssembly Component Model: https://component-model.bytecodealliance.org/

## Decision

Keep base distribution open. First test bootc and NixOS, with one conventional Linux baseline for comparison. Do not implement custom kernel, scheduler, bootloader or device driver until a measured product requirement justifies it.
