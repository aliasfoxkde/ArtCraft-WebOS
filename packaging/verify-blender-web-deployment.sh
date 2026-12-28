#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 2 ]; then
  echo "usage: verify-blender-web-deployment.sh BASE_URL DIST_DIRECTORY" >&2
  exit 2
fi

BASE_URL=${1%/}
DIST_DIRECTORY=$2
TEMP_DIRECTORY="$(mktemp -d "${TMPDIR:-/tmp}/verify-blender-web.XXXXXX")"
trap 'rm -rf "$TEMP_DIRECTORY"' EXIT

index=0
while IFS= read -r -d '' local_file; do
  relative_path=${local_file#"$DIST_DIRECTORY"/}
  deployed_file="$TEMP_DIRECTORY/static-$index"
  curl --fail --location --silent --show-error \
    "$BASE_URL/$relative_path" --output "$deployed_file"
  cmp "$local_file" "$deployed_file"
  index=$((index + 1))
done < <(find "$DIST_DIRECTORY" -type f ! -name 'assets.tar.zst' ! -name 'blender.wasm.zst' -print0)

for asset in assets.tar.zst blender.wasm.zst; do
  expected_size="$(stat -c %s "$DIST_DIRECTORY/$asset")"
  headers="$TEMP_DIRECTORY/$asset.headers"
  body="$TEMP_DIRECTORY/$asset.range"
  status="$(curl --fail --location --silent --show-error --output "$body" \
    --dump-header "$headers" --write-out '%{http_code}' \
    --header 'Range: bytes=0-1023' "$BASE_URL/$asset")"
  [ "$status" = 206 ] || { echo "$asset range request returned HTTP $status" >&2; exit 1; }
  grep -Eiq '^content-type: application/zstd' "$headers"
  grep -Eiq "^content-range: bytes 0-1023/$expected_size" "$headers"
  [ "$(wc -c < "$body")" -eq 1024 ]
done

echo "Blender Web entry document and both byte-range runtime assets verified."
