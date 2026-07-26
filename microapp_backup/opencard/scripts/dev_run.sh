#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MICROAPP_ROOT="$(cd "${ROOT}/.." && pwd)"
OPENCARD_PORT="${OPENCARD_PORT:-10087}"

# 与 microapp/scripts/dev_run.sh 的 RUNTIME_ROOT 对齐，便于单独 pnpm dev 时也写入统一 dev.log
if [[ "$(uname -s)" == "Linux" ]]; then
    DEFAULT_LOG_FILE="/workspace/tmp/microapp-logs/dev.log"
else
    DEFAULT_LOG_FILE="${MICROAPP_ROOT}/.tmp/microapp-dev/microapp-logs/dev.log"
fi
LOG_FILE="${LOG_FILE:-${DEFAULT_LOG_FILE}}"

iso_timestamp() {
  TZ=Asia/Shanghai date "+%Y-%m-%d %H:%M:%S"
}

strip_ansi() {
  # shellcheck disable=SC2001
  printf '%s' "$1" | sed $'s/\x1b\\[[0-9;]*[a-zA-Z]//g'
}

is_compile_error_start() {
  local plain=$1
  [[ "${plain}" =~ Unexpected[[:space:]]+token ]] && return 0
  [[ "${plain}" =~ SyntaxError|TypeError|ReferenceError|EvalError ]] && return 0
  [[ "${plain}" =~ ELIFECYCLE|Failed[[:space:]]+to[[:space:]]+compile|Build[[:space:]]+failed ]] && return 0
  [[ "${plain}" =~ error[[:space:]]+TS[0-9]+ ]] && return 0
  [[ "${plain}" =~ ERROR[[:space:]]+in[[:space:]] ]] && return 0
  [[ "${plain}" =~ Module[[:space:]]+not[[:space:]]+found|Cannot[[:space:]]+find[[:space:]]+module ]] && return 0
  [[ "${plain}" =~ \[commonjs\].*:[[:space:]].+ ]] && return 0
  [[ "${plain}" =~ Internal[[:space:]]+server[[:space:]]+error ]] && return 0
  [[ "${plain}" =~ [Ee]rror:[[:space:]] ]] && return 0
  return 1
}

is_compile_error_cont() {
  local plain=$1
  [[ -z "${plain// }" ]] && return 0
  [[ "${plain}" =~ [0-9]+[[:space:]]+\| ]] && return 0
  [[ "${plain}" =~ \>[[:space:]]*[0-9]+[[:space:]]+\| ]] && return 0
  [[ "${plain}" =~ \|[[:space:]]+\^ ]] && return 0
  [[ "${plain}" =~ file:[[:space:]]*/ ]] && return 0
  [[ "${plain}" =~ ^[[:space:]]*\^[[:space:]]*$ ]] && return 0
  return 1
}

# 终端 + 日志：[<时间>] [stdout|error] [opencard] <原行>
opencard_prefix_log_stream() {
  local stream=$1
  local line plain label
  local in_error_block=0

  while IFS= read -r line || [[ -n "${line}" ]]; do
    plain="$(strip_ansi "${line}")"
    label="stdout"

    if [[ "${stream}" == "stderr" ]]; then
      label="error"
      in_error_block=1
    elif is_compile_error_start "${plain}"; then
      label="error"
      in_error_block=1
    elif [[ "${in_error_block}" -eq 1 ]] && is_compile_error_cont "${plain}"; then
      label="error"
    else
      in_error_block=0
      label="stdout"
    fi

    printf '[%s] [%s] [opencard] %s\n' "$(iso_timestamp)" "${label}" "${line}"
  done
}

kill_process_tree() {
  local pid=$1
  local children

  children=$(pgrep -P "${pid}" 2>/dev/null || true)
  for child in ${children}; do
    kill_process_tree "${child}"
  done

  if kill -0 "${pid}" 2>/dev/null; then
    kill -9 "${pid}" 2>/dev/null || true
  fi
}

kill_port_if_listening() {
  local port=$1
  local pids

  pids=$(lsof -tiTCP:"${port}" -sTCP:LISTEN 2>/dev/null | sort -u | paste -sd' ' - || true)
  if [[ -z "${pids}" ]]; then
    echo "[opencard:dev] port ${port} is free"
    return
  fi

  echo "[opencard:dev] clearing port ${port}, pids: ${pids}"
  for pid in ${pids}; do
    kill_process_tree "${pid}"
  done
}

init_opencard_logging() {
  # 父级 microapp dev_run 已负责 dev.log 与 [error] 分类
  if [[ "${MICROAPP_NESTED_LOGGING:-0}" == "1" ]]; then
    return 0
  fi

  mkdir -p "$(dirname "${LOG_FILE}")"
  printf '[%s] [stdout] [opencard] [opencard:dev] mirroring output to %s\n' "$(iso_timestamp)" "${LOG_FILE}" >> "${LOG_FILE}"

  exec > >(opencard_prefix_log_stream stdout | tee -a "${LOG_FILE}")
  exec 2> >(opencard_prefix_log_stream stderr | tee -a "${LOG_FILE}" >&2)
}

kill_port_if_listening "${OPENCARD_PORT}"

cd "${ROOT}"
init_opencard_logging
exec env OPENCARD_PORT="${OPENCARD_PORT}" LOG_FILE="${LOG_FILE}" pnpm dev:h5
