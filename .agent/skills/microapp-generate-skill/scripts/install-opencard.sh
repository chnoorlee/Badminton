#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_DIR="${SKILL_DIR}/templates/fragments/opencard"

usage() {
  cat <<'EOF'
Usage:
  ./scripts/install-opencard.sh <microapp_root> [--force]

Description:
  Install the opencard template into an initialized microapp project.
  Also injects the server CardDataModule (dy_card/data).
  The opencard directory is installed as an independent pnpm project.
  This script only supports the latest microapp template that already exposes
  the root dev/build/lint scripts.
EOF
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

DEST_INPUT="$1"
shift

FORCE=false
while [[ $# -gt 0 ]]; do
  case "$1" in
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

DEST_ABS="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$DEST_INPUT")"
WORKSPACE_FILE="${DEST_ABS}/pnpm-workspace.yaml"
ROOT_PACKAGE="${DEST_ABS}/package.json"
OPENCARD_DIR="${DEST_ABS}/opencard"
SERVER_CARD_DATA_DIR="${DEST_ABS}/server/src/card-data"
APP_MODULE="${DEST_ABS}/server/src/app.module.ts"
SERVER_TSCONFIG="${DEST_ABS}/server/tsconfig.json"
SERVER_CARD_DATA_SRC="${TEMPLATE_DIR}/server-src/card-data"

if [[ ! -d "$DEST_ABS" ]]; then
  echo "ERROR: project root not found: $DEST_ABS" >&2
  exit 1
fi

if [[ ! -d "$TEMPLATE_DIR" ]]; then
  echo "ERROR: opencard template directory not found: $TEMPLATE_DIR" >&2
  exit 1
fi

if [[ ! -f "$WORKSPACE_FILE" || ! -f "$ROOT_PACKAGE" ]]; then
  echo "ERROR: target is not a valid microapp root: $DEST_ABS" >&2
  exit 1
fi

for required_script in dev build lint; do
  if grep -q "\"${required_script}\"" "$ROOT_PACKAGE"; then
    continue
  fi
  cat >&2 <<EOF
ERROR: current project does not expose the required root scripts.
Reason: ${ROOT_PACKAGE} is missing "${required_script}".
This script will not backport old templates.
Please recreate the project with the latest template, then retry.
EOF
  exit 1
done

if [[ -e "$OPENCARD_DIR" && "$FORCE" != "true" ]]; then
  echo "ERROR: ${OPENCARD_DIR} already exists. Use --force to overwrite it." >&2
  exit 1
fi

mkdir -p "$OPENCARD_DIR"

if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete \
    --exclude='node_modules/' \
    --exclude='.swc/' \
    --exclude='dist/' \
    --exclude='dist-*/' \
    --exclude='server-src/' \
    "$TEMPLATE_DIR/" "$OPENCARD_DIR/"
else
  find "$OPENCARD_DIR" -mindepth 1 -maxdepth 1 -exec rm -rf {} + 2>/dev/null || true
  (
    cd "$TEMPLATE_DIR"
    find . -mindepth 1 -maxdepth 1 \
      ! -name 'node_modules' \
      ! -name '.swc' \
      ! -name 'dist' \
      ! -name 'dist-*' \
      ! -name 'server-src' \
      -exec cp -R {} "$OPENCARD_DIR/" \;
  )
fi

echo "OK: installed opencard template at ${OPENCARD_DIR}"

if [[ ! -d "$SERVER_CARD_DATA_SRC" ]]; then
  echo "ERROR: server card-data fragment not found: $SERVER_CARD_DATA_SRC" >&2
  exit 1
fi

mkdir -p "$(dirname "$SERVER_CARD_DATA_DIR")"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete "$SERVER_CARD_DATA_SRC/" "$SERVER_CARD_DATA_DIR/"
else
  cp -R "$SERVER_CARD_DATA_SRC/." "$SERVER_CARD_DATA_DIR/"
fi
echo "OK: installed server CardDataModule at ${SERVER_CARD_DATA_DIR}"

python3 - "$APP_MODULE" <<'PY'
from pathlib import Path
import re
import sys

path = Path(sys.argv[1])
content = path.read_text(encoding="utf-8")
if "CardDataModule" in content:
    print("SKIP: CardDataModule already registered in app.module.ts")
    sys.exit(0)

content = content.replace(
    "import { AppService } from './app.service';",
    "import { AppService } from './app.service';\nimport { CardDataModule } from './card-data/card-data.module';",
)

if not re.search(r"@Module\(\{[\s\S]*?imports:\s*\[", content):
    content = re.sub(
        r"@Module\(\{\n",
        "@Module({\n  imports: [CardDataModule],\n",
        content,
        count=1,
    )
else:
    content = re.sub(
        r"(imports:\s*\[)",
        r"\1CardDataModule, ",
        content,
        count=1,
    )

path.write_text(content, encoding="utf-8")
print("OK: registered CardDataModule in app.module.ts")
PY

python3 - "$SERVER_TSCONFIG" <<'PY'
import json
from pathlib import Path
import sys

path = Path(sys.argv[1])
data = json.loads(path.read_text(encoding="utf-8"))
compiler = data.setdefault("compilerOptions", {})
compiler.pop("paths", None)
compiler["rootDir"] = "./src"
compiler["tsBuildInfoFile"] = "./dist/tsconfig.build.tsbuildinfo"
data["include"] = ["src/**/*"]
path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("OK: patched server/tsconfig.json (rootDir=src, include src only)")
PY

echo "Next step:"
echo "pnpm dev"
