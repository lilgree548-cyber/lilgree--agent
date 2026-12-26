#!/bin/sh
# The application uses JS-only dependencies. Preserve the upstream Mach-O and its permissions.
set -eu
cd "$(dirname "$0")/.."
root="$PWD"
mkdir -p "$root/dist"
build=$(mktemp -d "$root/dist/mac-XXXXXXXX")
stage="$build/LilGree"
mkdir -p "$stage/runtime"
archive=node-v24.22.3-darwin-arm64.tar.xz
if [ -n "${NODE_MAC_ARCHIVE:-}" ]; then
  cp "$NODE_MAC_ARCHIVE" "$build/$archive"
else
  curl -fsSL --retry 2 "https://nodejs.org/dist/v24.22.3/$archive" -o "$build/$archive"
fi
echo "1d64136c8a43d648d1b3bad10797a4c995b1ca032d2bde8799de43b37f058fe5  $build/$archive" | sha256sum -c -
tar -xJf "$build/$archive" -C "$stage/runtime" --strip-components=1 node-v24.22.3-darwin-arm64/bin/node node-v24.22.3-darwin-arm64/LICENSE
cp -R offline.cjs licenses web docs package.json package-lock.json server.js agent.js models.js roster.js THIRD_PARTY_NOTICES.txt README.md 使用说明.txt Start.command "$stage/"
(cd "$stage" && npm ci --no-bin-links --ignore-scripts --omit=dev --no-audit --no-fund)
test -x "$stage/runtime/bin/node"
test -x "$stage/Start.command"
test -z "$(find "$stage/node_modules" -name '*.node' -print -quit)"
node packaging/prepare.mjs darwin-arm64 "$stage/runtime/offline"
(cd "$build" && zip -qy -r lilgree.zip LilGree -x LilGree/runtime/offline/model.gguf && zip -q0 lilgree.zip LilGree/runtime/offline/model.gguf)
mv "$build/lilgree.zip" "$root/dist/LilGree-0.3.0-macOS-arm64.zip"
