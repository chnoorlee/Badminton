#!/usr/bin/env bash
# opencard lint：结构校验 + tsc + eslint；LINT_INCREMENTAL=1 时仅检查 git 变更的 src 文件。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

resolve_git_base() {
  local top
  top="$(git rev-parse --show-toplevel 2>/dev/null || true)"
  if [[ -z "${top}" ]] || ! git -C "${top}" rev-parse --git-dir >/dev/null 2>&1; then
    return 1
  fi
  if git -C "${top}" rev-parse --verify origin/main >/dev/null 2>&1; then
    echo "origin/main"
  elif git -C "${top}" rev-parse --verify origin/master >/dev/null 2>&1; then
    echo "origin/master"
  else
    git -C "${top}" rev-list --max-parents=0 HEAD 2>/dev/null | tail -n 1
  fi
}

collect_opencard_changed() {
  local top base changed rel_prefix="opencard/"
  top="$(git rev-parse --show-toplevel 2>/dev/null || true)"
  if [[ -z "${top}" ]]; then
    return 1
  fi
  base="$(resolve_git_base || true)"
  if [[ -z "${base:-}" ]]; then
    return 1
  fi
  changed="$(git -C "${top}" diff --name-only "${base}"...HEAD -- 'opencard/src/**' 2>/dev/null || true)"
  if [[ -z "${changed}" ]]; then
    changed="$(git -C "${top}" diff --name-only HEAD -- 'opencard/src/**' 2>/dev/null || true)"
  fi
  if [[ -z "${changed}" ]]; then
    return 1
  fi
  while IFS= read -r file; do
    [[ -n "${file}" ]] && echo "${file#${rel_prefix}}"
  done <<< "${changed}"
}

node scripts/validate-opencard-structure.mjs
tsc --noEmit

ESLINT_FILES=()
if [[ "${LINT_INCREMENTAL:-}" == "1" ]]; then
  while IFS= read -r file; do
    [[ -n "${file}" ]] && ESLINT_FILES+=("${file}")
  done <<< "$(collect_opencard_changed || true)"
fi

if [[ "${#ESLINT_FILES[@]}" -gt 0 ]]; then
  echo "[opencard lint] incremental mode (${#ESLINT_FILES[@]} files)"
  eslint --cache --cache-location node_modules/.cache/eslint/opencard-src "${ESLINT_FILES[@]}"
else
  eslint --cache --cache-location node_modules/.cache/eslint/opencard-src 'src/**/*.{js,jsx,ts,tsx}'
fi
