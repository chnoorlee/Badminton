#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ -f "$ROOT/.env.dev" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT/.env.dev"
  set +a
fi

NAMES=(h5 server)
COLORS=(blue green)
COMMANDS=(
  "pnpm build:h5"
  "pnpm build:server"
)

if [[ -f "$ROOT/opencard/package.json" ]]; then
  NAMES+=(opencard)
  COLORS+=(yellow)
  COMMANDS+=("pnpm --dir opencard run build")
fi

NAME_LIST="$(IFS=,; echo "${NAMES[*]}")"
COLOR_LIST="$(IFS=,; echo "${COLORS[*]}")"

pnpm exec concurrently --kill-others-on-fail --kill-signal SIGKILL \
  -n "$NAME_LIST" -c "$COLOR_LIST" \
  "${COMMANDS[@]}"

pnpm check-routes
