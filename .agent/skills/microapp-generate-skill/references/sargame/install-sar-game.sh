#!/usr/bin/env bash
set -euo pipefail

# ─── SAR 游戏项目安装脚本 ─────────────────────────────────────────────────────
# 在工作区根目录下创建 sar_game/ 目录（与 microapp/ 同级），初始化 SAR 游戏项目，
# 并将构建配置 component_sar_game.ts 注入 microapp/config/。
#
# Usage:
#   ./install-sar-game.sh <workspace_root> -t <2d|3d|lite> --name <project_name>

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPONENT_SAR_GAME_TS="${SCRIPT_DIR}/component_sar_game.ts"

SAR_CLI_VERSION="2.7.0-alpha.15f173f3"
SAR_REGISTRY="https://bnpm.byted.org/"

usage() {
  cat <<'EOF'
Usage:
  install-sar-game.sh <workspace_root> -t <2d|3d|lite> --name <project_name> [--force]

Description:
  在 <workspace_root>/sar_game/ 下初始化 SAR 游戏项目（与 microapp/ 同级），
  并将 component_sar_game.ts 复制到 <workspace_root>/microapp/config/ 中。

Arguments:
  <workspace_root>    工作区根目录（microapp/ 和 sar_game/ 的共同父目录）
  -t <template>       SAR 模板类型: 2d / 3d / lite (默认 2d)
  --name <name>       SAR 项目名称
  --force             若 sar_game/ 已存在则强制覆盖
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

DEST_INPUT="$1"
shift

TEMPLATE="2d"
PROJECT_NAME=""
FORCE=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    -t)
      TEMPLATE="${2:-}"
      if [[ -z "$TEMPLATE" ]]; then
        echo "ERROR: -t requires a value (2d|3d|lite)" >&2
        exit 1
      fi
      shift 2
      ;;
    --name)
      PROJECT_NAME="${2:-}"
      if [[ -z "$PROJECT_NAME" ]]; then
        echo "ERROR: --name requires a value" >&2
        exit 1
      fi
      shift 2
      ;;
    --force)
      FORCE=true
      shift
      ;;
    *)
      echo "ERROR: unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

# ─── 参数校验 ─────────────────────────────────────────────────────────────────

if [[ -z "$PROJECT_NAME" ]]; then
  echo "ERROR: --name is required" >&2
  exit 1
fi

case "$TEMPLATE" in
  2d|3d|lite) ;;
  *)
    echo "ERROR: invalid template type: $TEMPLATE (must be 2d|3d|lite)" >&2
    exit 1
    ;;
esac

# ─── 路径解析 ─────────────────────────────────────────────────────────────────

WORKSPACE_ROOT="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$DEST_INPUT")"
SAR_GAME_DIR="${WORKSPACE_ROOT}/sar_game"
MICROAPP_DIR="${WORKSPACE_ROOT}/microapp"
CONFIG_DIR="${MICROAPP_DIR}/config"

if [[ ! -d "$WORKSPACE_ROOT" ]]; then
  echo "ERROR: workspace root not found: $WORKSPACE_ROOT" >&2
  exit 1
fi

if [[ ! -d "$MICROAPP_DIR" ]]; then
  echo "ERROR: microapp/ directory not found in workspace: $MICROAPP_DIR" >&2
  exit 1
fi

if [[ ! -d "$CONFIG_DIR" ]]; then
  echo "ERROR: microapp/config/ directory not found: $CONFIG_DIR" >&2
  exit 1
fi

if [[ ! -f "$COMPONENT_SAR_GAME_TS" ]]; then
  echo "ERROR: component_sar_game.ts not found: $COMPONENT_SAR_GAME_TS" >&2
  exit 1
fi

if [[ -e "$SAR_GAME_DIR" && "$FORCE" != "true" ]]; then
  echo "ERROR: ${SAR_GAME_DIR} already exists. Use --force to overwrite." >&2
  exit 1
fi

# ─── 初始化 SAR 游戏项目 ──────────────────────────────────────────────────────

echo "=== SAR Game Installation ==="
echo "  Workspace root: $WORKSPACE_ROOT"
echo "  SAR game dir:   $SAR_GAME_DIR"
echo "  Microapp dir:   $MICROAPP_DIR"
echo "  Template:       $TEMPLATE"
echo "  Name:           $PROJECT_NAME"
echo ""

# 创建/清空 sar_game 目录
if [[ -e "$SAR_GAME_DIR" ]]; then
  echo ">>> Removing existing sar_game/ (--force) ..."
  rm -rf "$SAR_GAME_DIR"
fi
mkdir -p "$SAR_GAME_DIR"

echo ">>> Initializing SAR game project ..."
(
  cd "$SAR_GAME_DIR"
  npm_config_registry="$SAR_REGISTRY" npx -y "@sar-creator/cli@${SAR_CLI_VERSION}" create ./ -t "$TEMPLATE" --name "$PROJECT_NAME"
)

echo ">>> Installing SAR game dependencies ..."
(
  cd "$SAR_GAME_DIR"
  npm_config_registry="$SAR_REGISTRY" YARN_ENABLE_IMMUTABLE_INSTALLS=false yarn install
)

# ─── 注入构建配置到 microapp ──────────────────────────────────────────────────

echo ">>> Copying component_sar_game.ts to microapp/config/ ..."
cp "$COMPONENT_SAR_GAME_TS" "${CONFIG_DIR}/component_sar_game.ts"
echo "OK: installed ${CONFIG_DIR}/component_sar_game.ts"

# ─── 执行入口配置 ─────────────────────────────────────────────────────────────

echo ">>> Configuring microapp entry (replace_index.sh) ..."
bash "${SCRIPT_DIR}/replace_index.sh" "$WORKSPACE_ROOT"

# ─── 完成 ────────────────────────────────────────────────────────────────────

echo ""
echo "=== SAR Game Installation Complete ==="
