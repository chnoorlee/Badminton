#!/usr/bin/env bash
set -euo pipefail

# Copy `templates/taro` into a destination directory, fully overwriting it.
#
# Usage:
#   ./init.sh /absolute/or/relative/path/to/dest
#
# Result:
#   DEST will become a full copy of templates/taro (DEST is deleted first if it exists).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_DIR="$SCRIPT_DIR/templates/taro"
INSTALL_OPENCARD_SCRIPT="$SCRIPT_DIR/scripts/install-opencard.sh"
INSTALL_SAR_GAME_SCRIPT="$SCRIPT_DIR/references/sargame/install-sar-game.sh"

usage() {
  cat <<'EOF'
Usage:
  ./init.sh <dest_dir> [--with opencard]
EOF
  cat <<'EOF'
  ./init.sh <workspace_root> --with sar -t <2d|3d> --name <project_name> [--design-width W] [--design-height H] [--ui-fit-strategy <auto|fitheight|fitwidth>]
EOF
  cat <<'EOF'

Description:
  Fully overwrite <dest_dir> with the contents of templates/taro.
  If <dest_dir> exists, it will be deleted first.
EOF
  cat <<'EOF'

  --with sar mode:
    <workspace_root> is the parent directory containing microapp/ and sar_game/.
    Templates are synced to <workspace_root>/microapp/, then SAR game is initialized
    at <workspace_root>/sar_game/ with entry configuration applied automatically.
    --design-width/--design-height default to 750/1600 if not specified.
EOF
  cat <<'EOF'

Example:
  ./init.sh ../my-new-microapp
  ./init.sh ../my-new-microapp --with opencard
EOF
  cat <<'EOF'
  ./init.sh ../workspace --with sar -t 2d --name my_game
  ./init.sh ../workspace --with sar -t 2d --name my_game --design-width 750 --design-height 1600
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

DEST_INPUT="$1"
shift

WITH_OPENCARD=false
WITH_SAR=false
SAR_TEMPLATE=""
SAR_NAME=""
DESIGN_WIDTH=""
DESIGN_HEIGHT=""
UI_FIT_STRATEGY="fitheight"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --with)
      case "${2:-}" in
        opencard)
          WITH_OPENCARD=true
          shift 2
          ;;
        sar)
          WITH_SAR=true
          shift 2
          ;;
        *)
          echo "ERROR: unsupported feature for --with: ${2:-<empty>}" >&2
          exit 1
          ;;
      esac
      ;;
    -t)
      SAR_TEMPLATE="${2:-}"
      if [[ -z "$SAR_TEMPLATE" ]]; then
        echo "ERROR: -t requires a value (2d or 3d)" >&2
        exit 1
      fi
      shift 2
      ;;
    --name)
      SAR_NAME="${2:-}"
      if [[ -z "$SAR_NAME" ]]; then
        echo "ERROR: --name requires a value" >&2
        exit 1
      fi
      shift 2
      ;;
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

# Validate SAR params
if [[ "$WITH_SAR" == "true" ]]; then
  if [[ "$WITH_OPENCARD" == "true" ]]; then
    echo "ERROR: --with sar and --with opencard are mutually exclusive" >&2
    exit 1
  fi
  if [[ -z "$SAR_TEMPLATE" ]]; then
    echo "ERROR: --with sar requires -t <2d|3d>" >&2
    exit 1
  fi
  if [[ -z "$SAR_NAME" ]]; then
    echo "ERROR: --with sar requires --name <project_name>" >&2
    exit 1
  fi
  # Default design dimensions
  if [[ -z "$DESIGN_WIDTH" ]]; then
    DESIGN_WIDTH="750"
  fi
  if [[ -z "$DESIGN_HEIGHT" ]]; then
    DESIGN_HEIGHT="1600"
  fi
fi

if [[ ! -d "$TEMPLATE_DIR" ]]; then
  echo "ERROR: template directory not found: $TEMPLATE_DIR" >&2
  exit 1
fi

# Resolve DEST to an absolute path (portable on macOS).
DEST_ABS="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$DEST_INPUT")"

# For SAR mode, DEST_INPUT is workspace_root, microapp goes inside it
if [[ "$WITH_SAR" == "true" ]]; then
  WORKSPACE_ROOT="$DEST_ABS"
  DEST_ABS="${WORKSPACE_ROOT}/microapp"
fi

# Safety checks to avoid catastrophic deletes.
if [[ -z "$DEST_ABS" ]]; then
  echo "ERROR: dest_dir is empty" >&2
  exit 1
fi
if [[ "$DEST_ABS" == "/" ]]; then
  echo "ERROR: refusing to operate on '/'" >&2
  exit 1
fi
if [[ "$DEST_ABS" == "." || "$DEST_ABS" == ".." ]]; then
  echo "ERROR: invalid dest_dir: $DEST_INPUT" >&2
  exit 1
fi
if [[ "$DEST_ABS" == "$SCRIPT_DIR" ]]; then
  echo "ERROR: refusing to overwrite the project directory itself: $DEST_ABS" >&2
  exit 1
fi

echo "Template: $TEMPLATE_DIR"
echo "Dest:     $DEST_ABS"
echo "Action:   SYNC (overwrite everything, then run pnpm i)"

# Ensure destination exists
mkdir -p "$DEST_ABS"

# TEMPLATE_HAS_NODE_MODULES=false
# [[ -d "$TEMPLATE_DIR/node_modules" ]] && TEMPLATE_HAS_NODE_MODULES=true

if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete --exclude='node_modules' "$TEMPLATE_DIR/" "$DEST_ABS/"
else
  # Delete all contents and copy template
  find "$DEST_ABS" -mindepth 1 -maxdepth 1 -exec rm -rf {} + 2>/dev/null || true
  cp -R "$TEMPLATE_DIR/." "$DEST_ABS/"

  # Fallback: preserve dest node_modules only when template has none
  # NODE_MODULES_BACKUP=""
  # if ! $TEMPLATE_HAS_NODE_MODULES && [[ -d "$DEST_ABS/node_modules" ]]; then
  #   NODE_MODULES_BACKUP=$(mktemp -d)
  #   mv "$DEST_ABS/node_modules" "$NODE_MODULES_BACKUP/"
  #   echo "Preserving: node_modules (backed up)"
  # fi

  # Restore node_modules if it was backed up
  # if [[ -n "$NODE_MODULES_BACKUP" && -d "$NODE_MODULES_BACKUP/node_modules" ]]; then
  #   mv "$NODE_MODULES_BACKUP/node_modules" "$DEST_ABS/"
  #   rm -rf "$NODE_MODULES_BACKUP"
  #   echo "Restored: node_modules"
  # fi
fi

# 若目标尚无 .env.dev：优先用模板里的 .env.dev（你可在本地 templates/taro/.env.dev 放一份，git 忽略），否则从 .env.dev.example 生成
if [[ ! -f "$DEST_ABS/.env.dev" ]]; then
  if [[ -f "$TEMPLATE_DIR/.env.dev" ]]; then
    cp "$TEMPLATE_DIR/.env.dev" "$DEST_ABS/.env.dev"
    echo "OK: copied templates/taro/.env.dev -> $DEST_ABS/.env.dev"
  elif [[ -f "$DEST_ABS/.env.dev.example" ]]; then
    cp "$DEST_ABS/.env.dev.example" "$DEST_ABS/.env.dev"
    echo "OK: created $DEST_ABS/.env.dev from .env.dev.example（请填写密钥）"
  fi
fi

echo "OK: initialized at $DEST_ABS"

if [[ "$WITH_OPENCARD" == "true" ]]; then
  if [[ ! -f "$INSTALL_OPENCARD_SCRIPT" ]]; then
    echo "ERROR: install script not found: $INSTALL_OPENCARD_SCRIPT" >&2
    exit 1
  fi

  echo "Installing optional feature: opencard"
  bash "$INSTALL_OPENCARD_SCRIPT" "$DEST_ABS"
fi

# ── Async dependency install + dev server ────────────────────────────────────
LOG_FILE="$DEST_ABS/install.log"
: > "$LOG_FILE"   # truncate / create

(
  log() { echo "[$(date '+%H:%M:%S')] $*" | tee -a "$LOG_FILE"; }

  log "=== 开始后台依赖安装 ==="
  echo ""
  echo "Install log: $LOG_FILE"
  echo ">>> AI: 依赖安装已在后台异步执行，无需等待安装完成，可立即开始生成小程序业务代码。"
  echo "        安装进度日志：${LOG_FILE}（可通过 Read 工具查看）"
  echo ""
  cd "$DEST_ABS"

  if ! command -v pnpm >/dev/null 2>&1; then
    log "WARN: pnpm not found in PATH; skipping install & dev"
    exit 0
  fi

  log ">>> 清理 node_modules ..."
  rm -rf node_modules

  log ">>> pnpm install ..."
  true
  pnpm i >> "$LOG_FILE" 2>&1
  if [[ "${WITH_SAR}" == "true" ]]; then
    # 并行执行：microapp pnpm install 和 SAR 游戏初始化
    log ">>> 并行执行: pnpm install (microapp) + install-sar-game (sar_game) ..."

    pnpm i >> "$LOG_FILE" 2>&1 &
    PNPM_PID=$!

    bash "$INSTALL_SAR_GAME_SCRIPT" "$WORKSPACE_ROOT" -t "$SAR_TEMPLATE" --name "$SAR_NAME" >> "$LOG_FILE" 2>&1 &
    SAR_PID=$!

    # 等待两者都完成
    wait $PNPM_PID
    log "=== microapp 依赖安装完成 ==="
    wait $SAR_PID
    log "=== SAR 游戏初始化完成（含入口配置） ==="

    # 两者完成后构建 SAR taro 产物
    log ">>> 构建 SAR taro 产物 ..."
    bash "$SCRIPT_DIR/references/sargame/build-sar-game.sh" "$WORKSPACE_ROOT" --design-width "$DESIGN_WIDTH" --design-height "$DESIGN_HEIGHT" --ui-fit-strategy "$UI_FIT_STRATEGY" >> "$LOG_FILE" 2>&1
    log "=== SAR taro 构建完成，产物已拷贝到 microapp ==="
  else
    log ">>> pnpm install ..."
    pnpm i >> "$LOG_FILE" 2>&1
    log "=== microapp 依赖安装完成 ==="
  fi

  log "=== 启动 pnpm dev ==="
  exec pnpm dev >> "$LOG_FILE" 2>&1
) &
