#!/usr/bin/env bash
set -euo pipefail

# Figma2Taro project initializer.
# 1. Delegate to the shared microapp-generate-skill/init.sh (copy template + install + dev)
# 2. Apply Figma-specific CSS patch (strip html font-size rule)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SHARED_INIT="$SCRIPT_DIR/../microapp-generate-skill/init.sh"

if [[ $# -ne 1 ]]; then
  echo "Usage: ./init.sh <dest_dir>" >&2
  exit 1
fi

# Step 1: shared init (template sync + async pnpm install + dev)
"$SHARED_INIT" "$1"

# Step 2: Figma-specific patches (CSS + eslint relax)
"$SCRIPT_DIR/patch.sh" "$1"
