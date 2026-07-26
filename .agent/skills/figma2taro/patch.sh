#!/usr/bin/env bash
set -euo pipefail

# Patches for Figma2Taro generated projects:
#   1. Strip the "html { font-size: 4vw !important; }" rule from base.css
#   2. Relax Tailwind enforcement in eslint.config.mjs (Figma scenario allows CSS)
#
# Usage:
#   ./patch.sh /path/to/taro/project

if [[ $# -ne 1 ]]; then
  echo "Usage: ./patch.sh <dest_dir>" >&2
  exit 1
fi

DEST_ABS="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$1")"

# ── Patch 1: base.css ──────────────────────────────────────────────
BASE_CSS="$DEST_ABS/src/base.css"

if [[ -f "$BASE_CSS" ]]; then
  python3 - "$BASE_CSS" <<'PY'
import pathlib, sys
path = pathlib.Path(sys.argv[1])
content = path.read_text()
needle = "html {\n  font-size: 4vw !important;\n}\n\n"
if needle in content:
  path.write_text(content.replace(needle, "", 1))
PY
  echo "OK: patched $BASE_CSS"
else
  echo "SKIP: $BASE_CSS not found, nothing to patch"
fi

# ── Patch 2: eslint.config.mjs – remove Tailwind enforcement ───────
ESLINT="$DEST_ABS/eslint.config.mjs"

if [[ -f "$ESLINT" ]]; then
  python3 - "$ESLINT" <<'PY'
import pathlib, re, sys

path = pathlib.Path(sys.argv[1])
content = path.read_text()

# 1. Remove tailwind plugin registration from all plugins blocks
content = re.sub(r'\s*tailwind:\s*tailwindEnforcementPlugin,\n', '\n', content)

# 2. Remove tailwind/* rule lines
content = re.sub(r"\s*'tailwind/[^']+'\s*:\s*[^,\n]+,?\n", '\n', content)

# 3. Remove no-restricted-imports referencing pageRestrictedCssImportPatterns
content = re.sub(
    r"\s*'no-restricted-imports':\s*\['warn',\s*\{\s*patterns:\s*pageRestrictedCssImportPatterns\s*\}\],?\n",
    '\n', content,
)

# 4. Remove pageRestrictedCssImportPatterns const
content = re.sub(
    r"const pageRestrictedCssImportPatterns\s*=\s*\[[\s\S]*?\];\n",
    '', content,
)

# 5. Remove tailwindEnforcementPlugin const (the whole object)
content = re.sub(
    r"const tailwindEnforcementPlugin\s*=\s*\{[\s\S]*?\n\};\n",
    '', content,
)

# 6. Remove TAILWIND_COVERED_PROPS const + its preceding JSDoc comment
content = re.sub(
    r"/\*\*\n \* 检测页面中[\s\S]*?\*/\nconst TAILWIND_COVERED_PROPS\s*=\s*new Set\([\s\S]*?\);\n",
    '', content,
)

# 7. Remove ARBITRARY_FONT_SIZE_CLASS_PATTERN const (only used by tailwind plugin)
content = re.sub(
    r"const ARBITRARY_FONT_SIZE_CLASS_PATTERN\s*=\s*[^;]+;\n",
    '', content,
)

# 8. Remove splitTailwindClassToken function (only used by tailwind plugin)
content = re.sub(
    r"function splitTailwindClassToken\([\s\S]*?\n\}\n",
    '', content,
)

# 9. Remove collectStaticStrings function (only used by tailwind plugin)
content = re.sub(
    r"function collectStaticStrings\([\s\S]*?\n\}\n",
    '', content,
)

# 10. Remove pageRestrictedSyntaxRules const
content = re.sub(
    r"const pageRestrictedSyntaxRules\s*=\s*\[[\s\S]*?\];\n",
    '', content,
)

# 11. Remove ...pageRestrictedSyntaxRules spread references
content = re.sub(r'\s*\.\.\.pageRestrictedSyntaxRules,\n', '\n', content)

# 12. Clean up blank line runs (3+ → 2)
content = re.sub(r'\n{3,}', '\n\n', content)

path.write_text(content)
PY
  echo "OK: patched $ESLINT"
else
  echo "SKIP: $ESLINT not found, nothing to patch"
fi
