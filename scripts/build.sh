#!/usr/bin/env bash
set -euo pipefail

project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
dist_root="$project_root/dist"

node "$project_root/scripts/sync-worker.mjs"
rm -rf "$dist_root"
mkdir -p "$dist_root/server" "$dist_root/.openai"
cp "$project_root/worker/index.js" "$dist_root/server/index.js"
cp "$project_root/.openai/hosting.json" "$dist_root/.openai/hosting.json"
cp "$project_root/index.html" "$project_root/robots.txt" "$project_root/sitemap.xml" "$project_root/"google*.html "$project_root/"naver*.html "$dist_root/"
cp -R "$project_root/assets" "$dist_root/assets"
echo "Built $dist_root"
