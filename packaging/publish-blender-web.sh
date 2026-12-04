#!/usr/bin/env bash
# Publish the pinned Blender Web app assets to WebOS's R2 bucket and deploy
# the shell with Blender running locally inside its WebOS app window.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP="$ROOT/apps/blender-web/dist"
DEPLOY="$(mktemp -d "${TMPDIR:-/var/tmp}/blender-web-deploy.XXXXXX")"
trap 'rm -rf "$DEPLOY"' EXIT

"$ROOT/packaging/fetch-blender-web.sh"
for asset in assets.tar.zst blender.wasm.zst; do
  [ -s "$APP/$asset" ] || { echo "error: missing Blender runtime asset $APP/$asset" >&2; exit 1; }
done

mkdir -p "$DEPLOY/dist"
tar -C "$APP" --exclude='./assets.tar.zst' --exclude='./blender.wasm.zst' -cf - . | tar -C "$DEPLOY/dist" -xf -
cp "$ROOT/packaging/blender-web-worker.js" "$DEPLOY/dist/_worker.js"
cp "$ROOT/packaging/blender-web-routes.json" "$DEPLOY/dist/_routes.json"
cp "$ROOT/apps/blender-web/LICENSE" "$DEPLOY/dist/LICENSE"
cp "$ROOT/apps/blender-web/SOURCE.txt" "$DEPLOY/dist/SOURCE.txt"
cat > "$DEPLOY/wrangler.toml" <<'TOML'
name = "blender-web-webos"
pages_build_output_dir = "./dist"
compatibility_date = "2026-10-09"

[[r2_buckets]]
binding = "CRAFTWEB"
bucket_name = "craftweb"
TOML

for asset in assets.tar.zst blender.wasm.zst; do
  npx wrangler r2 object put "craftweb/blender-web/1.0.0/$asset" --file "$APP/$asset" --remote
done
cd "$DEPLOY"
npx wrangler pages deploy dist --project-name blender-web-webos --branch main

cd "$ROOT/webos"
VITE_BLENDER_WEB_URL=https://blender-web-webos.pages.dev/ npm run build
npx wrangler pages deploy dist --project-name artcraft-webos --branch main
