#!/usr/bin/env bash
# Fetch the pinned upstream Blender 5 WebAssembly web build into ignored apps/.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/apps/blender-web"
URL="https://github.com/HeyPuter/blender-wasm/releases/download/1.0.0/blender8.tar.gz"
SHA256="58e1f2b3a6b658094a08a243216201deaf4844e907686c504e6a3bf8bfbdcba4"
LICENSE_COMMIT="e73ddff77079dc96b2a7af6e7b843a7ecfbbb11a"
LICENSE_SHA256="f2703dec1b0118070caabd3302e21738c00211b0cc3260dbeb1168d6eda726b7"

if [ -f "$DEST/.upstream-release" ] && [ -f "$DEST/LICENSE" ] && [ -f "$DEST/SOURCE.txt" ] \
  && [ -f "$DEST/dist/index.html" ] \
  && grep -qx "HeyPuter/blender-wasm 1.0.0 blender8 $SHA256 license $LICENSE_COMMIT $LICENSE_SHA256" "$DEST/.upstream-release"; then
  echo "Blender Web upstream build already fetched and verified."
  exit 0
fi
if [ -e "$DEST" ]; then
  echo "error: $DEST exists but is not the expected fetched release; preserve it and inspect manually" >&2
  exit 1
fi

TMP="$(mktemp -d "${TMPDIR:-/var/tmp}/blender-web-fetch.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
curl --fail --location --retry 3 "$URL" --output "$TMP/blender8.tar.gz"
printf '%s  %s\n' "$SHA256" "$TMP/blender8.tar.gz" | sha256sum --check --status || {
  echo "error: upstream Blender Web archive SHA-256 mismatch" >&2
  exit 1
}
mkdir -p "$TMP/stage"
tar -xzf "$TMP/blender8.tar.gz" -C "$TMP/stage"
curl --fail --location --retry 3 --retry-delay 1 --silent --show-error "https://raw.githubusercontent.com/HeyPuter/blender-wasm/$LICENSE_COMMIT/LICENSE" --output "$TMP/stage/LICENSE"
printf '%s  %s\n' "$LICENSE_SHA256" "$TMP/stage/LICENSE" | sha256sum --check --status || {
  echo "error: pinned upstream Blender Web license SHA-256 mismatch" >&2
  exit 1
}
cat > "$TMP/stage/SOURCE.txt" <<'SOURCE'
Blender Web binary build: HeyPuter/blender-wasm tag 1.0.0 (blender8)
Corresponding upstream source: https://github.com/HeyPuter/blender-wasm/tree/1.0.0
The tagged source archive is available from GitHub at:
https://github.com/HeyPuter/blender-wasm/archive/refs/tags/1.0.0.tar.gz
License: GNU General Public License, version 2. The upstream license file is
from immutable commit e73ddff77079dc96b2a7af6e7b843a7ecfbbb11a and verified
against SHA-256 f2703dec1b0118070caabd3302e21738c00211b0cc3260dbeb1168d6eda726b7.
SOURCE
printf 'HeyPuter/blender-wasm 1.0.0 blender8 %s license %s %s\n' "$SHA256" "$LICENSE_COMMIT" "$LICENSE_SHA256" > "$TMP/stage/.upstream-release"
mkdir -p "$ROOT/apps"
/bin/mv "$TMP/stage" "$DEST"
echo "Fetched and verified Blender Web 1.0.0 (Blender 5 WASM) into apps/blender-web."
