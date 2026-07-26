#!/usr/bin/env bash
set -euo pipefail

SAR_CLI_VERSION="2.7.0-alpha.15f173f3"

# ─── SAR 游戏全量构建脚本 ─────────────────────────────────────────────────────
# 串联 SAR 游戏 taro 构建 → 拷贝 CLI 模板产物 → 叠加 platform-shell 扩展
#
# Usage:
#   ./build-sar-game.sh <workspace_root> --design-width <W> --design-height <H> [--ui-fit-strategy <auto|fitheight|fitwidth>]

usage() {
  cat <<'EOF'
Usage:
  build-sar-game.sh <workspace_root> --design-width <W> --design-height <H> [--ui-fit-strategy <auto|fitheight|fitwidth>]

Description:
  1. 在 <workspace_root>/sar_game/ 下执行 yarn build:taro
  2. 拷贝 taro 产物（index.tsx / entry / game-http-client.ts / assets）到 microapp
  3. 若存在 sar_game/src/platform-shell/，叠加游戏扩展（DOM 过场等）
  4. patch 引擎 assets（wasm 路径 + wasm-manifest.json）

Arguments:
  <workspace_root>        工作区根目录（microapp/ 和 sar_game/ 的共同父目录）
  --design-width <W>      设计稿宽度（必传）
  --design-height <H>     设计稿高度（必传）
  --ui-fit-strategy <S>   UI 适配策略：auto / fitheight / fitwidth（默认 auto）
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

DEST_INPUT="$1"
shift

DESIGN_WIDTH=""
DESIGN_HEIGHT=""
UI_FIT_STRATEGY="auto"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --design-width)
      DESIGN_WIDTH="${2:-}"
      if [[ -z "$DESIGN_WIDTH" ]]; then
        echo "ERROR: --design-width requires a value" >&2
        exit 1
      fi
      shift 2
      ;;
    --design-height)
      DESIGN_HEIGHT="${2:-}"
      if [[ -z "$DESIGN_HEIGHT" ]]; then
        echo "ERROR: --design-height requires a value" >&2
        exit 1
      fi
      shift 2
      ;;
    --ui-fit-strategy)
      UI_FIT_STRATEGY="${2:-}"
      if [[ -z "$UI_FIT_STRATEGY" ]]; then
        echo "ERROR: --ui-fit-strategy requires a value" >&2
        exit 1
      fi
      shift 2
      ;;
    *)
      echo "ERROR: unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ -z "$DESIGN_WIDTH" || -z "$DESIGN_HEIGHT" ]]; then
  echo "ERROR: --design-width and --design-height are required" >&2
  exit 1
fi

WORKSPACE_ROOT="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$DEST_INPUT")"
SAR_GAME_DIR="${WORKSPACE_ROOT}/sar_game"
MICROAPP_DIR="${WORKSPACE_ROOT}/microapp"
SAR_GAME_DEST="${MICROAPP_DIR}/src/components/sar-game"
PLATFORM_SHELL="${SAR_GAME_DIR}/src/platform-shell"
HOST_ADAPTER="${SAR_GAME_DIR}/src/host-adapter.ts"

if [[ ! -d "$SAR_GAME_DIR" ]]; then
  echo "ERROR: sar_game/ not found: $SAR_GAME_DIR" >&2
  exit 1
fi

if [[ ! -d "$MICROAPP_DIR" ]]; then
  echo "ERROR: microapp/ not found: $MICROAPP_DIR" >&2
  exit 1
fi

echo "=== [1/4] Building SAR game (taro) ==="
echo "  design: ${DESIGN_WIDTH}x${DESIGN_HEIGHT}"
echo ""

(
  cd "$SAR_GAME_DIR"
  npm_config_registry="https://bnpm.byted.org/" npm i -g "@sar-creator/cli@${SAR_CLI_VERSION}"
  npm_config_registry="https://bnpm.byted.org/" yarn build:taro --design-width "$DESIGN_WIDTH" --design-height "$DESIGN_HEIGHT" --ui-fit-strategy "$UI_FIT_STRATEGY"
)

TARO_OUTPUT=""
if [[ -d "${SAR_GAME_DIR}/outputs/dist/taro-component/src" ]]; then
  TARO_OUTPUT="${SAR_GAME_DIR}/outputs/dist/taro-component/src"
elif [[ -d "${SAR_GAME_DIR}/dist/taro-component/src" ]]; then
  TARO_OUTPUT="${SAR_GAME_DIR}/dist/taro-component/src"
else
  echo "ERROR: taro build output not found" >&2
  exit 1
fi

echo ""
echo "=== [2/4] Copying taro component output to microapp ==="
echo "  from: $TARO_OUTPUT"
echo "  to:   $SAR_GAME_DEST"

mkdir -p "$SAR_GAME_DEST"
rm -rf "${SAR_GAME_DEST:?}/"*
cp -r "${TARO_OUTPUT}/." "$SAR_GAME_DEST/"
echo "  OK: copied taro template (index.tsx, entry/, game-http-client.ts, assets/)"

echo ""
echo "=== [3/4] Overlaying platform-shell extensions ==="

if [[ ! -d "$PLATFORM_SHELL" ]]; then
  echo "  skip: platform-shell/ not found (${PLATFORM_SHELL})"
else
  if [[ -f "$HOST_ADAPTER" ]]; then
    cp "$HOST_ADAPTER" "${SAR_GAME_DEST}/host-adapter.ts"
    echo "  OK: copied host-adapter.ts"
  else
    echo "  WARN: host-adapter.ts not found, skip (${HOST_ADAPTER})"
  fi

  while IFS= read -r -d '' shell_file; do
    rel_path="${shell_file#${PLATFORM_SHELL}/}"
    if [[ "$rel_path" == entry/* ]]; then
      continue
    fi
    target_path="${SAR_GAME_DEST}/${rel_path}"
    mkdir -p "$(dirname "$target_path")"
    cp "$shell_file" "$target_path"
  done < <(find "$PLATFORM_SHELL" -type f ! -path '*/assets/*' ! -path '*/entry/*' -print0)

  echo "  OK: overlaid platform-shell extensions"

  RESOURCE_BRIDGE="${SAR_GAME_DEST}/resource-loading-bridge.ts"
  if [[ -f "$RESOURCE_BRIDGE" ]]; then
    if [[ "$(uname -s)" == "Darwin" ]]; then
      sed -i '' "s|from '../host-adapter'|from './host-adapter'|g" "$RESOURCE_BRIDGE"
    else
      sed -i "s|from '../host-adapter'|from './host-adapter'|g" "$RESOURCE_BRIDGE"
    fi
    echo "  OK: patched resource-loading-bridge.ts import path"
  fi
fi

echo ""
echo "=== [4/4] Patching engine assets ==="

MAIN_JS="${SAR_GAME_DEST}/assets/main.js"
if [[ -f "$MAIN_JS" ]]; then
  if [[ "$(uname -s)" == "Darwin" ]]; then
    sed -i '' 's|"/assets/emcc-build|"./assets/emcc-build|g' "$MAIN_JS"
  else
    sed -i 's|"/assets/emcc-build|"./assets/emcc-build|g' "$MAIN_JS"
  fi
  echo "  OK: patched $MAIN_JS (assets path)"
fi

WASM_FILE=""
if [[ -d "${SAR_GAME_DEST}/assets" ]]; then
  wasm_path="$(find "${SAR_GAME_DEST}/assets" -maxdepth 1 -name 'emcc-build-gl-*.wasm' -print -quit 2>/dev/null || true)"
  if [[ -n "$wasm_path" ]]; then
    WASM_FILE="$(basename "$wasm_path")"
  fi
fi
if [[ -n "$WASM_FILE" ]]; then
  printf '{\n  "file": "%s"\n}\n' "$WASM_FILE" > "${SAR_GAME_DEST}/assets/wasm-manifest.json"
  echo "  OK: wrote ${SAR_GAME_DEST}/assets/wasm-manifest.json (${WASM_FILE})"
fi

echo ""
echo "=== Build Complete ==="
