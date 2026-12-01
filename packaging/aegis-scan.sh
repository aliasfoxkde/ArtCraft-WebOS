#!/usr/bin/env bash
# Aegis security scan — the CI gate.
#
# Aegis is a Rust scanner published as release binaries at
# https://github.com/aliasfoxkde/aegis (the PyPI package `aegis-cli` is an
# unrelated project — it scaffolds starter files and cannot scan).
#
# The scanner version is pinned and the tarball checksum is verified, so the
# gate fails loudly on a tampered or substituted download rather than
# silently scanning with something else.
#
# Exit code: aegis exits non-zero only when the scan finds findings that are
# NOT in the baseline (accepted residuals, triaged by hand in
# docs/planning/QUALITY-PROGRAM.md). An empty result exits 0.
#
# Usage:
#   packaging/aegis-scan.sh                 # scan webos/src against the baseline
#   AEGIS_VERSION=v0.6.6 packaging/aegis-scan.sh
#
# The baseline is webos/.aegis-baseline.json and must be regenerated with the
# SAME pinned scanner version — see docs/planning/QUALITY-PROGRAM.md.

set -euo pipefail

AEGIS_VERSION="${AEGIS_VERSION:-v0.6.6}"
AEGIS_SHA256="${AEGIS_SHA256:-407baf725069f7075f3ed6e05538a8b17f6033286d6bce90302136669929d65d}"

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEBOS_DIR="$REPO_ROOT/webos"
BASELINE="$WEBOS_DIR/.aegis-baseline.json"

WORK_DIR="${AEGIS_WORK_DIR:-${TMPDIR:-/var/tmp}/aegis-$AEGIS_VERSION}"
# shellcheck source=../packaging/aegis-install.sh
source "$REPO_ROOT/packaging/aegis-install.sh"
AEGIS_BIN="$(aegis_install_pinned "$AEGIS_VERSION" "$AEGIS_SHA256" "$WORK_DIR")"

echo "aegis-scan: $("$AEGIS_BIN" --version) scanning webos/src against $(basename "$BASELINE")"
cd "$WEBOS_DIR"
set +e
"$AEGIS_BIN" --format sarif scan src --baseline "$BASELINE" > "$WORK_DIR/aegis-report.sarif"
status=$?
set -e

if [ "$status" -ne 0 ]; then
  echo "aegis-scan: FAILED — findings not present in the baseline:" >&2
  "$AEGIS_BIN" --format human scan src --baseline "$BASELINE" >&2 || true
  exit "$status"
fi

echo "aegis-scan: PASS — no findings beyond the triaged baseline"
