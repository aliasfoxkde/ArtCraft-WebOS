#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "usage: cloudflare-pages-production-branch.sh PROJECT" >&2
  exit 2
fi

PROJECT=$1

[ -n "${CLOUDFLARE_API_TOKEN:-}" ] || { echo "error: CLOUDFLARE_API_TOKEN is required to read the Pages production branch" >&2; exit 1; }
[ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ] || { echo "error: CLOUDFLARE_ACCOUNT_ID is required to read the Pages production branch" >&2; exit 1; }

PROJECT_CONFIG="$(curl --fail --silent --show-error \
  --header "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/$PROJECT")"
PRODUCTION_BRANCH="$(jq --exit-status --raw-output --arg name "$PROJECT" \
  'select(.success == true) | .result | select(.name == $name) | .production_branch | strings | select(length > 0)' \
  <<< "$PROJECT_CONFIG")" \
  || { echo "error: could not read the configured production branch for Pages project $PROJECT" >&2; exit 1; }

if [[ ! "$PRODUCTION_BRANCH" =~ ^[A-Za-z0-9][A-Za-z0-9._/-]*$ || "$PRODUCTION_BRANCH" == *..* ]]; then
  echo "error: Cloudflare returned an invalid production branch for Pages project $PROJECT" >&2
  exit 1
fi

printf '%s\n' "$PRODUCTION_BRANCH"
