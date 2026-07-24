#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
ARTIFACTS_DIR="${ARTIFACTS_DIR:-/tmp/microapp_artifacts}"
DIST_DIR="${PACKAGE_ROOT}/dist"
ARTIFACT_PATH="${ARTIFACTS_DIR}/opencard.zip"

cd "${PACKAGE_ROOT}"

echo "Running opencard build:pack"
taro build --type tt

if [[ ! -d "${DIST_DIR}" ]]; then
    echo "Error: ${DIST_DIR} not found after opencard build:pack"
    exit 1
fi

mkdir -p "${ARTIFACTS_DIR}"
echo "Packing ${DIST_DIR} into ${ARTIFACT_PATH}"
rm -f "${ARTIFACT_PATH}"
(cd "${DIST_DIR}" && zip -rq "${ARTIFACT_PATH}" .)
