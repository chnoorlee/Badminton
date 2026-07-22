#!/bin/bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEFAULT_WORKSPACE_PATH="$(cd "${SCRIPT_DIR}/.." && pwd)"
WORKSPACE_PATH="${WORKSPACE_PATH:-${DEFAULT_WORKSPACE_PATH}}"
# 容器环境 (Linux) 使用 /workspace/tmp；本机 macOS 落到项目，
# 对应容器侧 ai_coding_sandobox/ai_coding_app/microapp_server/src/dev.ts 中的路径轮训使用
if [[ "$(uname -s)" == "Linux" ]]; then
    RUNTIME_ROOT="/workspace/tmp"
else
    RUNTIME_ROOT="${WORKSPACE_PATH}/.tmp/microapp-dev"
fi
SCRIPT_PID_FILE="${RUNTIME_ROOT}/microapp-dev-script.pid"
PID_FILE="${RUNTIME_ROOT}/microapp-dev-run.pid"
LOG_DIR="${RUNTIME_ROOT}/microapp-logs"
LOG_FILE="${LOG_DIR}/dev.log"
LOG_SEPARATOR="--- DEV_RUN_START ---"
SERVER_PORT="${SERVER_PORT:-3000}"
DEPLOY_RUN_PORT="${DEPLOY_RUN_PORT:-10086}"
OPENCARD_PORT="${OPENCARD_PORT:-10087}"

iso_timestamp() {
    TZ=Asia/Shanghai date "+%Y-%m-%d %H:%M:%S"
}

# 去掉 concurrently / 终端 ANSI，便于按内容识别编译错误
strip_ansi() {
    # shellcheck disable=SC2001
    printf '%s' "$1" | sed $'s/\x1b\\[[0-9;]*[a-zA-Z]//g'
}

# concurrently -n 前缀形如 "[h5] " / "[opencard] "；分类时先剥掉，避免空行与源码帧匹配失败
strip_concurrent_prefix() {
    local plain=$1
    if [[ "${plain}" =~ ^\[[^][:space:]]+\][[:space:]]+(.*)$ ]]; then
        printf '%s' "${BASH_REMATCH[1]}"
        return
    fi
    if [[ "${plain}" =~ ^\[[^][:space:]]+\][[:space:]]*$ ]]; then
        printf ''
        return
    fi
    printf '%s' "${plain}"
}

# 编译错误首行（vite/esbuild/rollup/tsc/taro 等常见形态）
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

# 编译错误后续：源码帧、file:、空行等
is_compile_error_cont() {
    local plain=$1
    # 空行：仍处在错误块内时保留为 error
    [[ -z "${plain// }" ]] && return 0
    [[ "${plain}" =~ [0-9]+[[:space:]]+\| ]] && return 0
    [[ "${plain}" =~ \>[[:space:]]*[0-9]+[[:space:]]+\| ]] && return 0
    [[ "${plain}" =~ \|[[:space:]]+\^ ]] && return 0
    [[ "${plain}" =~ file:[[:space:]]*/ ]] && return 0
    [[ "${plain}" =~ ^[[:space:]]*\^[[:space:]]*$ ]] && return 0
    return 1
}

# 将 stderr 与编译错误标成 [error]，便于 UI 标红 / AI 修复；h5 经 concurrently 常走 stdout，需按内容识别
prefix_log_stream() {
    local stream=$1
    local line plain body label
    local in_error_block=0

    while IFS= read -r line || [[ -n "${line}" ]]; do
        plain="$(strip_ansi "${line}")"
        body="$(strip_concurrent_prefix "${plain}")"
        label="stdout"

        if [[ "${stream}" == "stderr" ]]; then
            label="error"
            in_error_block=1
        elif is_compile_error_start "${body}"; then
            label="error"
            in_error_block=1
        elif [[ "${in_error_block}" -eq 1 ]] && is_compile_error_cont "${body}"; then
            label="error"
        else
            in_error_block=0
            label="stdout"
        fi

        printf '[%s] [%s] %s\n' "$(iso_timestamp)" "${label}" "${line}"
    done
}

init_logging() {
    mkdir -p "${LOG_DIR}"

    # 追加分隔符而不是清空文件，保留之前的日志
    printf '\n%s\n' "${LOG_SEPARATOR}" | tee -a "${LOG_FILE}"

    # h5 / server / opencard 的 stdout、stderr 经 concurrently 回传后，全部 tee 到 dev.log
    # stderr 与编译错误统一标 [error]（不再使用 [stderr]）
    exec > >(prefix_log_stream stdout | tee -a "${LOG_FILE}")
    exec 2> >(prefix_log_stream stderr | tee -a "${LOG_FILE}" >&2)
}

kill_process_tree() {
    local pid=$1
    local children

    children=$(pgrep -P "${pid}" 2>/dev/null || true)
    for child in ${children}; do
        kill_process_tree "${child}"
    done

    if kill -0 "${pid}" 2>/dev/null; then
        echo "Killing PID ${pid}"
        kill -9 "${pid}" 2>/dev/null || true
    fi
}

kill_port_if_listening() {
    local port=$1
    local pids

    pids=$(lsof -tiTCP:"${port}" -sTCP:LISTEN 2>/dev/null | sort -u | paste -sd' ' - || true)
    if [[ -z "${pids}" ]]; then
        echo "Port ${port} is free."
        return
    fi

    echo "Port ${port} in use by PIDs: ${pids}"
    for pid in ${pids}; do
        kill_process_tree "${pid}"
    done

    sleep 1
    pids=$(lsof -tiTCP:"${port}" -sTCP:LISTEN 2>/dev/null | sort -u | paste -sd' ' - || true)
    if [[ -n "${pids}" ]]; then
        echo "Warning: port ${port} still busy after cleanup, PIDs: ${pids}"
    else
        echo "Port ${port} cleared."
    fi
}

cleanup_previous_run() {
    if [[ -f "${SCRIPT_PID_FILE}" ]]; then
        local old_script_pid

        old_script_pid=$(cat "${SCRIPT_PID_FILE}" 2>/dev/null || true)
        if [[ -n "${old_script_pid}" ]] && [[ "${old_script_pid}" != "$$" ]] && kill -0 "${old_script_pid}" 2>/dev/null; then
            echo "Cleaning previous dev_run.sh process tree, root PID: ${old_script_pid}"
            kill_process_tree "${old_script_pid}"
        fi

        rm -f "${SCRIPT_PID_FILE}"
    fi

    if [[ -f "${PID_FILE}" ]]; then
        local old_pid

        old_pid=$(cat "${PID_FILE}" 2>/dev/null || true)
        if [[ -n "${old_pid}" ]] && kill -0 "${old_pid}" 2>/dev/null; then
            echo "Cleaning previous dev process tree, root PID: ${old_pid}"
            kill_process_tree "${old_pid}"
        fi

        rm -f "${PID_FILE}"
    fi

    echo "Cleaning orphaned dev processes"
    local patterns=(
        "concurrently.*h5,server"
        "nest start --watch"
        "taro build --type h5 --watch"
        "node .*server/dist/main"
        "esbuild --service.*--ping"
    )

    for pattern in "${patterns[@]}"; do
        local pids

        pids=$(pgrep -f "${pattern}" 2>/dev/null || true)
        for pid in ${pids}; do
            if [[ "${pid}" != "$$" ]] && [[ "${pid}" != "${PPID}" ]]; then
                echo "Killing orphan PID ${pid} matching '${pattern}'"
                kill -9 "${pid}" 2>/dev/null || true
            fi
        done
    done

    sleep 1
}

cleanup_on_exit() {
    echo "dev_run.sh exiting, cleaning up child processes"
    kill -- -$$ 2>/dev/null || true
    rm -f "${PID_FILE}" "${SCRIPT_PID_FILE}"
    exit 0
}

trap cleanup_on_exit EXIT INT TERM HUP

cleanup_previous_run
mkdir -p "$(dirname "${SCRIPT_PID_FILE}")"
echo "$$" > "${SCRIPT_PID_FILE}"
init_logging

echo "dev_run.sh starting"

cd "${WORKSPACE_PATH}"

install_dependencies() {
    echo "Running pnpm install"
    env \
        -u npm_config_registry \
        -u NPM_CONFIG_REGISTRY \
        -u yarn_registry \
        -u YARN_REGISTRY \
        pnpm install \
            --config.confirm-modules-purge=false
    if [[ -f "${WORKSPACE_PATH}/opencard/package.json" ]]; then
        echo "Running pnpm install for independent opencard project"
        pnpm --dir opencard install --ignore-workspace --config.confirm-modules-purge=false
    fi
    echo "Dependencies installed successfully"
}

install_dependencies

echo "Clearing port ${DEPLOY_RUN_PORT} (web) before start"
kill_port_if_listening "${DEPLOY_RUN_PORT}"

echo "Clearing port ${SERVER_PORT} (server) before start"
kill_port_if_listening "${SERVER_PORT}"

if [[ -f "${WORKSPACE_PATH}/opencard/package.json" ]]; then
    echo "Clearing port ${OPENCARD_PORT} (opencard) before start"
    kill_port_if_listening "${OPENCARD_PORT}"
fi

start_service() {
    cd "${WORKSPACE_PATH}"

    if [[ -f "${WORKSPACE_PATH}/.env.dev" ]]; then
        echo "Loading environment from ${WORKSPACE_PATH}/.env.dev"
        set -a
        # shellcheck disable=SC1090
        source "${WORKSPACE_PATH}/.env.dev"
        set +a
    fi

    if [[ -n "${PROJECT_DOMAIN:-}" ]]; then
        echo "Using existing PROJECT_DOMAIN=${PROJECT_DOMAIN}"
    else
        echo "PROJECT_DOMAIN not provided, using project default config"
    fi

    echo "Starting frontend and backend dev services"

    if [ -f "$HOME/.bashrc" ]; then
        # 用户 .bashrc 可能引用未定义变量（如 RVM），与本脚本的 set -u 冲突
        set +u
        # shellcheck disable=SC1090
        source "$HOME/.bashrc" || true
        set -u
    fi

    if [[ -f "${WORKSPACE_PATH}/.env.dev" ]]; then
        echo "Loading environment from ${WORKSPACE_PATH}/.env.dev"
        set -a
        # shellcheck disable=SC1090
        source "${WORKSPACE_PATH}/.env.dev"
        set +a
    fi

    for attempt in {1..10}; do
        if pnpm init-mysql-db; then
            break
        fi

        if [[ "${attempt}" -eq 10 ]]; then
            exit 1
        fi

        echo "pnpm init-mysql-db failed, retrying in 60s (${attempt}/10)"
        sleep 60
    done

    export PORT="${DEPLOY_RUN_PORT}"

    local names=("h5" "server")
    local colors=("blue" "green")
    local commands=(
        "pnpm dev:h5"
        "pnpm dev:server"
    )

    if [[ -f "${WORKSPACE_PATH}/opencard/package.json" ]]; then
        names+=("opencard")
        colors+=("yellow")
        # MICROAPP_NESTED_LOGGING=1：由本脚本统一写 dev.log，避免 opencard 再写一遍导致重复
        commands+=("env LOG_FILE=${LOG_FILE} MICROAPP_NESTED_LOGGING=1 pnpm --dir opencard run dev")
    fi

    local name_list
    local color_list
    name_list="$(IFS=,; echo "${names[*]}")"
    color_list="$(IFS=,; echo "${colors[*]}")"

    pnpm exec concurrently --kill-signal SIGKILL -n "${name_list}" -c "${color_list}" \
        "${commands[@]}" &
    local dev_pid=$!

    echo "${dev_pid}" > "${PID_FILE}"
    echo "Dev process started with PID ${dev_pid}, log file: ${LOG_FILE}"

    wait "${dev_pid}" || true
}

echo "Starting HTTP services on ports ${DEPLOY_RUN_PORT} and ${SERVER_PORT}"
start_service
