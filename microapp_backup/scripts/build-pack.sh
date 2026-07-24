#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

NAMES=(tt server)
COLORS=(yellow cyan)
COMMANDS=(
  "pnpm build:tt"
  "pnpm build:server"
)

if [[ -f "$ROOT/opencard/package.json" ]]; then
  NAMES+=(opencard)
  COLORS+=(blue)
  COMMANDS+=("pnpm --dir opencard run build:pack")
fi

NAME_LIST="$(IFS=,; echo "${NAMES[*]}")"
COLOR_LIST="$(IFS=,; echo "${COLORS[*]}")"

pnpm exec concurrently --kill-others-on-fail --kill-signal SIGKILL \
  -n "$NAME_LIST" -c "$COLOR_LIST" \
  "${COMMANDS[@]}"
