#!/bin/sh
# Build on Linux with Node.js 24, NSIS 3.11+, curl, unzip, and coreutils.
set -eu
cd "$(dirname "$0")/.."
root="$PWD"
mkdir -p "$root/dist"
build=$(mktemp -d "$root/dist/build-XXXXXXXX")
stage="$build/app"
mkdir -p "$stage/runtime"
archive=node-v24.22.3-win-x64.zip
if [ -n "${NODE_WIN_ZIP:-}" ]; then
  cp "$NODE_WIN_ZIP" "$build/$archive"
else
  curl -fsSL --retry 2 "https://nodejs.org/dist/v24.22.3/$archive" -o "$build/$archive"
fi
echo "e612af99f626ab415ea225af6bce5c971feb448cb5cae250bb1c3fa50c5f7d9f  $build/$archive" | sha256sum -c -
unzip -qj "$build/$archive" node-v24.22.3-win-x64/node.exe node-v24.22.3-win-x64/LICENSE -d "$stage/runtime"
cp -R offline.cjs licenses web package.json package-lock.json server.js agent.js models.js roster.js packaging/windows.js THIRD_PARTY_NOTICES.txt "$stage/"
(cd "$stage" && npm ci --no-bin-links --ignore-scripts --omit=dev --no-audit --no-fund)
node packaging/prepare.mjs win32-x64 "$stage/runtime/offline" "${WIN_ENGINE:-}"
makensis -V2 "-DSTAGE=$stage" "-DOUTPUT=$root/dist/LilGree-0.3.0-Windows-x64-Setup.exe" "$root/packaging/windows.nsi"
