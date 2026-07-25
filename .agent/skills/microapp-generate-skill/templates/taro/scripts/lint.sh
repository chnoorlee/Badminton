#!/usr/bin/env bash
# 与 package.json 中 `pnpm lint` 对齐：tsc、eslint、server lint 经 concurrently 并行执行；
# opencard 是独立 pnpm 项目，存在时通过 `pnpm --dir opencard` 单独编排。
# LINT_INCREMENTAL=1 时基于 git diff 仅检查变更文件；无 git / 无 diff / 全局配置变更时回退全量。
# Feed schema 校验由 pnpm verify 统一执行，不在 lint 中重复。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
OPENCARD_DIR="$ROOT/opencard"

resolve_git_base() {
  if ! git rev-parse --git-dir >/dev/null 2>&1; then
    return 1
  fi
  if git rev-parse --verify origin/main >/dev/null 2>&1; then
    echo "origin/main"
  elif git rev-parse --verify origin/master >/dev/null 2>&1; then
    echo "origin/master"
  else
    git rev-list --max-parents=0 HEAD 2>/dev/null | tail -n 1
  fi
}

collect_changed_files() {
  local base changed
  base="$(resolve_git_base || true)"
  if [[ -z "${base:-}" ]]; then
    return 1
  fi
  changed="$(git diff --name-only "${base}"...HEAD -- \
    'src/**' 'server/**' 'feed/**' 'opencard/src/**' \
    'eslint.config.mjs' 'tsconfig.json' 'package.json' 'pnpm-lock.yaml' \
    'opencard/eslint.config.mjs' 'opencard/tsconfig.json' 'opencard/package.json' 2>/dev/null || true)"
  if [[ -z "${changed}" ]]; then
    changed="$(git diff --name-only HEAD -- \
      'src/**' 'server/**' 'feed/**' 'opencard/src/**' \
      'eslint.config.mjs' 'tsconfig.json' 'package.json' \
      'opencard/eslint.config.mjs' 'opencard/tsconfig.json' 2>/dev/null || true)"
  fi
  if [[ -z "${changed}" ]]; then
    return 1
  fi
  printf '%s\n' "${changed}"
}

global_config_changed() {
  local changed="$1"
  echo "${changed}" | grep -Eq '^(eslint\.config\.mjs|tsconfig\.json|package\.json|pnpm-lock\.yaml|opencard/(eslint\.config\.mjs|tsconfig\.json|package\.json))$'
}

filter_prefix() {
  local prefix="$1"
  local changed="$2"
  echo "${changed}" | grep "^${prefix}" || true
}

NAMES=()
COLORS=()
COMMANDS=()

RUN_FULL=1
CHANGED_FILES=""

if [[ "${LINT_INCREMENTAL:-}" == "1" ]]; then
  CHANGED_FILES="$(collect_changed_files || true)"
  if [[ -n "${CHANGED_FILES}" ]] && ! global_config_changed "${CHANGED_FILES}"; then
    RUN_FULL=0
    echo "[lint] incremental mode"
  fi
fi

if [[ "${RUN_FULL}" -eq 1 ]]; then
  NAMES+=(tsc eslint server)
  COLORS+=(blue magenta green)
  COMMANDS+=(
    "tsc --noEmit"
    "eslint --cache --cache-location node_modules/.cache/eslint/root-src 'src/**/*.{js,jsx,ts,tsx,css,scss}'"
    "pnpm --filter server run lint"
  )
else
  SRC_CHANGED="$(filter_prefix src/ "${CHANGED_FILES}")"
  SERVER_CHANGED="$(filter_prefix server/ "${CHANGED_FILES}")"

  if [[ -n "${SRC_CHANGED}" ]]; then
    NAMES+=(tsc)
    COLORS+=(blue)
    COMMANDS+=("tsc --noEmit")

    ESLINT_FILES=()
    while IFS= read -r file; do
      [[ -n "${file}" ]] && ESLINT_FILES+=("${file}")
    done <<< "${SRC_CHANGED}"

    if [[ "${#ESLINT_FILES[@]}" -gt 0 ]]; then
      NAMES+=(eslint)
      COLORS+=(magenta)
      COMMANDS+=("eslint --cache --cache-location node_modules/.cache/eslint/root-src ${ESLINT_FILES[*]}")
    fi
  fi

  if [[ -n "${SERVER_CHANGED}" ]]; then
    NAMES+=(server)
    COLORS+=(green)
    COMMANDS+=("pnpm --filter server run lint")
  fi
fi

if [[ -f "$OPENCARD_DIR/package.json" ]]; then
  RUN_OPENCARD=0
  if [[ "${RUN_FULL}" -eq 1 ]]; then
    RUN_OPENCARD=1
  elif echo "${CHANGED_FILES}" | grep -q '^opencard/'; then
    RUN_OPENCARD=1
  fi

  if [[ "${RUN_OPENCARD}" -eq 1 ]]; then
    NAMES+=(opencard)
    COLORS+=(blue)
    if [[ "${RUN_FULL}" -eq 0 ]]; then
      COMMANDS+=("LINT_INCREMENTAL=1 pnpm --dir opencard run lint")
    else
      COMMANDS+=("pnpm --dir opencard run lint")
    fi
  fi
fi

if [[ "${#NAMES[@]}" -eq 0 ]]; then
  echo "[lint] nothing to lint"
  exit 0
fi

NAME_LIST="$(IFS=,; echo "${NAMES[*]}")"
COLOR_LIST="$(IFS=,; echo "${COLORS[*]}")"

if ! pnpm exec concurrently -n "$NAME_LIST" -c "$COLOR_LIST" "${COMMANDS[@]}"; then
  echo "" >&2
  echo "[lint] ERROR: lint 失败，需要修改后重新检测，直到通过为止" >&2
  exit 1
fi
