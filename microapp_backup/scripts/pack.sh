#!/bin/bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_PATH="$(cd "${SCRIPT_DIR}/.." && pwd)"
ARTIFACTS_DIR="/tmp/microapp_artifacts"
DIST_DIR="${WORKSPACE_PATH}/dist-tt"
SERVER_DIR="${WORKSPACE_PATH}/server"

cd "${WORKSPACE_PATH}"

echo "Cleaning ${ARTIFACTS_DIR}"
rm -rf "${ARTIFACTS_DIR}"
mkdir -p "${ARTIFACTS_DIR}"
export ARTIFACTS_DIR

echo "Running build:pack"
pnpm build:pack

if [[ ! -d "${DIST_DIR}" ]]; then
    echo "Error: ${DIST_DIR} not found after build:pack"
    exit 1
fi

echo "Packing ${DIST_DIR} into ${ARTIFACTS_DIR}/microapp.zip"
rm -f "${ARTIFACTS_DIR}/microapp.zip"
(cd "${DIST_DIR}" && zip -rq "${ARTIFACTS_DIR}/microapp.zip" .)

if [[ ! -d "${SERVER_DIR}" ]]; then
    echo "Error: ${SERVER_DIR} not found"
    exit 1
fi

echo "Packing selected server files into ${ARTIFACTS_DIR}/server.zip"
rm -f "${ARTIFACTS_DIR}/server.zip"
REQUIRED_SERVER_INCLUDES=(dist Dockerfile package.json run.sh)
OPTIONAL_SERVER_INCLUDES=(sql scripts)
for item in "${REQUIRED_SERVER_INCLUDES[@]}"; do
    if [[ ! -e "${SERVER_DIR}/${item}" ]]; then
        echo "Error: ${SERVER_DIR}/${item} not found"
        exit 1
    fi
done

generate_server_dockerfile() {
    local dest="$1"
    awk -v scripts_copy="$(
        if [[ -d "${SERVER_DIR}/scripts" ]]; then
            echo 'COPY ./scripts ./scripts'
        fi
    )" -v sql_copy="$(
        if [[ -d "${SERVER_DIR}/sql" ]]; then
            echo 'COPY ./sql ./sql'
        fi
    )" '
        { print }
        $0 ~ /^COPY package\.json/ {
            if (scripts_copy != "") print scripts_copy
            if (sql_copy != "") print sql_copy
        }
    ' "${SERVER_DIR}/Dockerfile" > "${dest}"
}

SERVER_STAGE_DIR="$(mktemp -d)"
cleanup_server_stage() {
    rm -rf "${SERVER_STAGE_DIR}"
}
trap cleanup_server_stage EXIT

generate_server_dockerfile "${SERVER_STAGE_DIR}/Dockerfile"
for item in "${REQUIRED_SERVER_INCLUDES[@]}"; do
    if [[ "${item}" == "Dockerfile" ]]; then
        continue
    fi
    cp -R "${SERVER_DIR}/${item}" "${SERVER_STAGE_DIR}/"
done
for item in "${OPTIONAL_SERVER_INCLUDES[@]}"; do
    if [[ -e "${SERVER_DIR}/${item}" ]]; then
        cp -R "${SERVER_DIR}/${item}" "${SERVER_STAGE_DIR}/"
    fi
done
(cd "${SERVER_STAGE_DIR}" && zip -rq "${ARTIFACTS_DIR}/server.zip" .)

echo "Copying Dockerfile and run.sh to ${ARTIFACTS_DIR}"
cp "${SERVER_STAGE_DIR}/Dockerfile" "${ARTIFACTS_DIR}/Dockerfile"
cp "${SERVER_DIR}/run.sh" "${ARTIFACTS_DIR}/run.sh"

echo "Pack completed. Artifacts located in ${ARTIFACTS_DIR}"
