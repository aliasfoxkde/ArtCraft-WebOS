#!/usr/bin/env bash
# Publish the pinned Blender Web app assets to WebOS's R2 bucket and deploy
# the shell with Blender running locally inside its WebOS app window.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_ROOT="${BLENDER_WEB_APP_DIR:-$ROOT/apps/blender-web}"
APP="$APP_ROOT/dist"
FETCH_SCRIPT="${BLENDER_WEB_FETCH_SCRIPT:-$ROOT/packaging/fetch-blender-web.sh}"
DEPLOY="$(mktemp -d "${TMPDIR:-/var/tmp}/blender-web-deploy.XXXXXX")"
PROJECT="${BLENDER_WEB_PAGES_PROJECT:-blender-wasm}"
WRANGLER_VERSION="4.171.0"
trap 'rm -rf "$DEPLOY"' EXIT

"$FETCH_SCRIPT"
for asset in assets.tar.zst blender.wasm.zst; do
  [ -s "$APP/$asset" ] || { echo "error: missing Blender runtime asset $APP/$asset" >&2; exit 1; }
done
BLENDER_WEB_PAGES_BRANCH="$("$ROOT/packaging/cloudflare-pages-production-branch.sh" "$PROJECT")"
echo "Deploying $PROJECT to its configured production branch '$BLENDER_WEB_PAGES_BRANCH'."

mkdir -p "$DEPLOY/dist"
tar -C "$APP" --exclude='./assets.tar.zst' --exclude='./blender.wasm.zst' -cf - . | tar -C "$DEPLOY/dist" -xf -
cp "$ROOT/packaging/blender-web-worker.js" "$DEPLOY/dist/_worker.js"
cp "$ROOT/packaging/blender-web-routes.json" "$DEPLOY/dist/_routes.json"
cp "$APP_ROOT/LICENSE" "$DEPLOY/dist/LICENSE"
cp "$APP_ROOT/SOURCE.txt" "$DEPLOY/dist/SOURCE.txt"
cat > "$DEPLOY/wrangler.toml" <<TOML
name = "$PROJECT"
pages_build_output_dir = "./dist"
compatibility_date = "2026-10-09"

[[r2_buckets]]
binding = "CRAFTWEB"
bucket_name = "craftweb"
TOML

for asset in assets.tar.zst blender.wasm.zst; do
  npx --yes "wrangler@$WRANGLER_VERSION" r2 object put "craftweb/blender-web/1.0.0/$asset" --file "$APP/$asset" --remote
done
cd "$DEPLOY"
npx --yes "wrangler@$WRANGLER_VERSION" pages deploy dist \
  --project-name "$PROJECT" --branch "$BLENDER_WEB_PAGES_BRANCH"
