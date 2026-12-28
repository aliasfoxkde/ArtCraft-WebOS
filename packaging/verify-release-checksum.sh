#!/usr/bin/env bash

verify_release_checksum() {
  local checksum_file=$1 target_file=$2 target_name digest filename expected='' matches=0 actual
  target_name=${target_file##*/}
  while read -r digest filename _; do
    filename=${filename#\*}
    [ "$filename" = "$target_name" ] || continue
    if [ "$matches" -ne 0 ] || [[ ! "$digest" =~ ^[[:xdigit:]]{64}$ ]]; then
      echo "invalid or duplicate checksum entry for $target_name" >&2
      return 1
    fi
    expected=${digest,,}
    matches=1
  done < "$checksum_file"

  if [ "$matches" -ne 1 ]; then
    echo "no unique checksum entry for $target_name" >&2
    return 1
  fi
  actual=$(sha256sum -- "$target_file")
  actual=${actual%% *}
  if [ "${actual,,}" != "$expected" ]; then
    echo "checksum mismatch for $target_file" >&2
    return 1
  fi
}
