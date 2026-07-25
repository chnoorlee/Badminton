#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SKILL_NAME="$(basename "$ROOT")"
OUT_DIR="$ROOT/dist"
OUT_FILE="$OUT_DIR/${SKILL_NAME}.zip"

mkdir -p "$OUT_DIR"
rm -f "$OUT_FILE"

cd "$ROOT/.."
zip -r "$OUT_FILE" "$SKILL_NAME" \
  -x "${SKILL_NAME}/.git/*" \
  -x "${SKILL_NAME}/.git/**" \
  -x "${SKILL_NAME}/dist/*" \
  -x "${SKILL_NAME}/dist/**" \
  -x "${SKILL_NAME}/tmp/*" \
  -x "${SKILL_NAME}/tmp/**" \
  -x "${SKILL_NAME}/**/__pycache__/*" \
  -x "${SKILL_NAME}/**/__pycache__/**" \
  -x "${SKILL_NAME}/**/*.pyc" \
  -x "${SKILL_NAME}/**/*.code-workspace" \
  -x "${SKILL_NAME}/.DS_Store" \
  -x "${SKILL_NAME}/**/.DS_Store"

echo "Packaged: $OUT_FILE"
