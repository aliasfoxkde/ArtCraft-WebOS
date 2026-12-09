# AI-native OS base distribution decision research

**Reviewed:** 2026-12-09. **Status:** research; no base OS selected.

## Recommendation

Start from a maintained Linux distribution, upstream kernel and supported firmware/driver stack. The first differentiator should be reproducible signed images, a safe ISO installer, hardware discovery, resource management, local AI services and a coherent shell—not a bespoke kernel.

Compare Fedora Atomic/bootc and NixOS first, with a conventional Debian/Ubuntu-family baseline to quantify the cost of image-based management versus familiar mutable desktop/server operation. Include openSUSE Aeon/MicroOS as a candidate if its desktop and accelerator support is competitive. Reserve Yocto/OpenEmbedded for device-specific embedded/appliance editions.

## Candidate analysis

### Fedora Atomic / bootc

Potential fit: general-purpose workstation/server with container-described OS image, atomic deployments, rollback-oriented update model and existing Linux desktop/kernel ecosystem.

Validate:
- reproducible build and signed ISO composition;
- live boot and installer support;
- NVIDIA/AMD/Intel driver and firmware lifecycle;
- Secure Boot/module signing and driver upgrades;
- layering/custom package UX for end users;
- mutable state separation, model cache, updates and rollback.

References: [bootc project](https://github.com/bootc-dev/bootc), [install to disk](https://github.com/bootc-dev/bootc/blob/main/docs/src/man/bootc-install-to-disk.8.md), [bootc installation docs](https://bootc.dev/bootc/bootc-installation.7.html).

### NixOS

Potential fit: declarative machine configuration, reproducible system generations, explicit hardware profiles and bootloader rollback.

Validate:
- first-run installer and recovery UX for non-experts;
- proprietary and open GPU driver packaging;
- kernel/driver compatibility matrix;
- user applications, sandboxed apps and mutable model data;
- build reproducibility, offline deployment and maintenance burden.

References: [NixOS installation guide](https://wiki.nixos.org/wiki/NixOS_Installation_Guide), [NixOS configuration](https://wiki.nixos.org/wiki/NixOS_system_configuration).

### openSUSE Aeon / MicroOS

Potential fit: transactional/immutable workstation and server approaches, established Linux desktop ecosystem and system update mechanisms.

Validate current project status, graphics/accelerator drivers, package/layering UX, image composition, rollback and long-term maintenance against the same test matrix. Treat as a real candidate only if it competes on user experience and hardware support.

### Conventional Debian/Ubuntu-family baseline

Useful control group for measuring the complexity and benefits of an image-based/immutable base. Its familiar packaging and large vendor support ecosystem may reduce first-device bring-up, but transactional image updates and rollback need deliberate design.

### Yocto / OpenEmbedded

Strong candidate for dedicated embedded boards, appliances and a narrow device family. Its BSP/layer/recipe model is not automatically a good fit for a broad general-purpose desktop with a large interactive app ecosystem.

Reference: [Yocto technical overview](https://www.yoctoproject.org/development/technical-overview/).

## Decision scorecard

All candidates must be evaluated with the same requirements and reproducible artifacts.

| Dimension | Required evidence |
|---|---|
| Reproducibility | clean build, pinned packages/source, manifest, artifact hashes |
| Boot | UEFI VM boot and at least one physical pilot device |
| Security | signing, Secure Boot, key enrollment/recovery, SBOM |
| Live ISO | boot, persistence policy, device discovery, diagnostics |
| Installer | safe disk identity, encryption, partitions, user creation, failure handling |
| Drivers | Intel/AMD/NVIDIA CPU/GPU device matrix and driver lifecycle |
| Updates | signed atomic/staged update, interruption injection and rollback |
| User state | home/model cache survives OS rollback and system replacement |
| Recovery | rescue boot, installer failure, bootloader failure, backup/restore |
| Offline | install and recovery without account/network dependency |
| Applications | package install/update/removal, native/WASM permission model |
| AI service | local provider lifecycle, model integrity, queue/session and diagnostics |
| Operations | security update cadence, CVE response, package provenance, maintenance owner |

## Architecture constraints

- Do not build a custom kernel or scheduler until profiling demonstrates an unmet requirement.
- Keep inference engines in user-space services.
- Keep kernel/driver update lifecycle independent from model/provider updates.
- Separate replaceable system image from user data and model storage.
- Do not treat filesystem snapshots as complete OS rollback or backup.
- Test install, update and rollback on disposable VM disks before physical media.
- Publish only device/driver combinations with actual boot, graphics, storage, network and inference evidence.

## Next experiment

Build a minimal image on the two strongest candidates, boot it in a disposable VM, run system inventory, test signed update/rollback, preserve a separate writable user-data volume, and integrate a mock local inference provider. Score reproducibility, boot/install time, rollback reliability, driver coverage, storage behavior and maintenance cost. No final base decision before this report is reviewed.
