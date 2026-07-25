#!/usr/bin/env bash
set -euo pipefail

# SAR 游戏入口配置脚本：
# 1. microapp/config/index.ts 注入 withSarGameBuild
# 2. microapp/src/pages/index/index.tsx 替换为 SarGame 入口
#
# Usage:
#   replace_index.sh <workspace_root>

usage() {
  cat <<'EOF'
Usage:
  replace_index.sh <workspace_root>

Description:
  对 microapp 主应用做入口配置调整：
  1. config/index.ts 加入 import { withSarGameBuild } 并 wrap merge 返回值
  2. src/pages/index/index.tsx 替换为 SarGame 入口（Canvas 首帧即渲染；init 时序由 SarGame 内 waitPaintFrame 保证）

前置条件：
  - microapp/config/component_sar_game.ts 已存在（由 install-sar-game.sh 注入）
  - microapp/src/components/sar-game/ 已有 SAR 构建产物（或后续会拷贝）
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

WORKSPACE_ROOT="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$1")"
MICROAPP_DIR="${WORKSPACE_ROOT}/microapp"
CONFIG_FILE="${MICROAPP_DIR}/config/index.ts"
PAGE_FILE="${MICROAPP_DIR}/src/pages/index/index.tsx"

# ─── 校验 ─────────────────────────────────────────────────────────────────────

if [[ ! -d "$MICROAPP_DIR" ]]; then
  echo "ERROR: microapp/ not found: $MICROAPP_DIR" >&2
  exit 1
fi

if [[ ! -f "$CONFIG_FILE" ]]; then
  echo "ERROR: config/index.ts not found: $CONFIG_FILE" >&2
  exit 1
fi

if [[ ! -f "${MICROAPP_DIR}/config/component_sar_game.ts" ]]; then
  echo "ERROR: component_sar_game.ts not found, run install-sar-game.sh first" >&2
  exit 1
fi

# ─── Step 1: patch config/index.ts ────────────────────────────────────────────

echo ">>> [1/2] Patching microapp/config/index.ts ..."

python3 - "$CONFIG_FILE" <<'PY'
import re
import sys

path = sys.argv[1]
text = open(path, encoding="utf-8").read()

if "withSarGameBuild" in text:
    print(f"  SKIP: withSarGameBuild already present in {path}")
    sys.exit(0)

# 插入 import
if './component_sar_game' not in text:
    anchor = 'import { viteInlineJsonPlugin } from "./plugins/vite-inline-json";'
    if anchor in text:
        text = text.replace(
            anchor,
            anchor + '\nimport { withSarGameBuild } from "./component_sar_game";',
            1,
        )
    else:
        # fallback: 在最后一个 import 后插入
        last_import = max(text.rfind('\nimport '), text.rfind('\nconst '))
        if last_import == -1:
            raise SystemExit("Cannot find suitable anchor for import in config/index.ts")
        eol = text.index('\n', last_import + 1)
        text = text[:eol+1] + 'import { withSarGameBuild } from "./component_sar_game";\n' + text[eol+1:]

# wrap merge 返回值
text, n1 = re.subn(
    r"return merge\(\{\}, baseConfig, devConfig\);",
    "return withSarGameBuild(merge({}, baseConfig, devConfig));",
    text,
)
text, n2 = re.subn(
    r"return merge\(\{\}, baseConfig, prodConfig\);",
    "return withSarGameBuild(merge({}, baseConfig, prodConfig));",
    text,
)
if n1 == 0 and n2 == 0:
    raise SystemExit("Cannot find merge() return statements in config/index.ts")

open(path, "w", encoding="utf-8").write(text)
print(f"  OK: patched {path}")
PY

# ─── Step 2: replace pages/index/index.tsx ────────────────────────────────────

echo ">>> [2/2] Replacing microapp/src/pages/index/index.tsx ..."

mkdir -p "$(dirname "$PAGE_FILE")"

cat > "$PAGE_FILE" <<'TSX'
import { useMemo } from 'react'
import Taro from '@tarojs/taro'
import { View } from '@tarojs/components'
import SarGame from '@/components/sar-game'

export default function Index() {
  const gameSize = useMemo(() => {
    const info = Taro.getSystemInfoSync()
    return {
      width: info.windowWidth,
      height: info.windowHeight,
    }
  }, [])

  return (
    <View className="h-screen w-screen overflow-hidden bg-[#070A18]">
      <SarGame
        width={gameSize.width}
        height={gameSize.height}
        onGameReady={engine => console.log('[SAR] game ready', engine)}
        onGameInitError={error => console.error('[SAR] game init error', error)}
      />
    </View>
  )
}
TSX

echo "  OK: wrote $PAGE_FILE"

# ─── Done ─────────────────────────────────────────────────────────────────────

echo ""
echo "=== replace_index.sh complete ==="
echo "  config:  withSarGameBuild injected"
echo "  page:    Canvas 首帧即渲染，waitPaintFrame 保证 init 时 Canvas 已 ready"
echo "  Next:    cd ${MICROAPP_DIR} && pnpm dev"
