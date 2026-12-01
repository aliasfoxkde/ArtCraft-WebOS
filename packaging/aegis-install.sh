#!/usr/bin/env bash
# Install the checksum-pinned Aegis archive into a reusable work directory.

aegis_install_pinned() {
  local version="$1"
  local expected_sha256="$2"
  local work_dir="$3"
  local asset="aegis-linux-x86_64.tar.gz"
  local tarball="$work_dir/$asset"
  local download="$tarball.download.$$"
  local binary="$work_dir/aegis"
  local actual_version

  command -v tar >/dev/null 2>&1 || { echo "aegis: required tool 'tar' not found" >&2; return 2; }
  command -v sha256sum >/dev/null 2>&1 || { echo "aegis: required tool 'sha256sum' not found" >&2; return 2; }

  mkdir -p "$work_dir"
  if [ ! -s "$tarball" ] || ! echo "$expected_sha256  $tarball" | sha256sum -c - >/dev/null 2>&1; then
    rm -f "$tarball"
    local url="https://github.com/aliasfoxkde/aegis/releases/download/$version/$asset"
    echo "aegis: fetching $version ($asset)" >&2
    if command -v curl >/dev/null 2>&1; then
      curl -fsSL -o "$download" "$url"
    elif command -v wget >/dev/null 2>&1; then
      wget -q -O "$download" "$url"
    else
      node -e 'const [u,d]=process.argv.slice(1);fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>require("fs").writeFileSync(d,Buffer.from(b)))' "$url" "$download"
    fi
    echo "$expected_sha256  $download" | sha256sum -c - >/dev/null
    mv -f "$download" "$tarball"
  fi

  echo "$expected_sha256  $tarball" | sha256sum -c - >/dev/null
  # Re-extract every time so a stale or substituted executable is never reused.
  # The release pins SOURCE_DATE_EPOCH to a sentinel; mtime is irrelevant here.
  tar --warning=no-timestamp -xzf "$tarball" -C "$work_dir" aegis
  chmod +x "$binary"
  actual_version="$("$binary" --version)"
  if [ "$actual_version" != "aegis ${version#v}" ]; then
    echo "aegis: expected version ${version#v}, got '$actual_version'" >&2
    return 1
  fi
  printf '%s\n' "$binary"
}
