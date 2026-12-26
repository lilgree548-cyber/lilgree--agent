#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ -x "./runtime/bin/node" ] && [ "$(uname -s)" = Darwin ]; then
  if [ -z "${LILGREE_HOME:-}" ] && [ -z "${LATTICE_HOME:-}" ] && [ ! -e ".lilgree/state.json" ] && [ ! -e ".lattice/state.json" ]; then
    base="$HOME/Library/Application Support"
    if [ -f "$base/Lattice/state.json" ] && [ ! -f "$base/LilGree/state.json" ]; then
      export LILGREE_HOME="$base/Lattice"
    else
      export LILGREE_HOME="$base/LilGree"
    fi
  fi
  export LILGREE_OPEN=1
  echo "正在启动 LilGree。使用时请保持此终端窗口打开，按 Control+C 退出。"
  exec ./runtime/bin/node server.js
fi
if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  echo '请安装 Node.js 24 LTS（含 npm）或使用适用于苹果芯片的完整包。'
  exit 1
fi
if [ ! -d node_modules/@earendil-works/pi-agent-core ]; then
  npm ci --ignore-scripts --no-fund --no-audit
fi
export LILGREE_OPEN=1
exec node server.js
