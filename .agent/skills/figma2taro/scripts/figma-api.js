#!/usr/bin/env node

/**
 * Figma Node Info Fetcher
 * 通过 InCut OpenAPI 获取 Figma 设计稿节点信息（宽度等），用于自动配置 Taro designWidth。
 *
 * Usage:
 *   node figma-api.js <taskId>
 *   node figma-api.js --task-id=<taskId>
 *
 * Output (JSON):
 *   { "task_id": "xxx", "stage": "DONE", "name": "AgentProfile", "width": 390, "height": 844 }
 */

const BASE_URL = "https://incut.bytedance.net";
const OPENAPI_TOKEN = "incut_FrVDlRcHPOS0Kl7yxbbn07-5FrOfhA_OH8UNXwluvI0";

function parseArgs(argv) {
  const positional = [];
  const options = {};

  for (const arg of argv) {
    if (!arg.startsWith("--")) {
      positional.push(arg);
      continue;
    }

    const eq = arg.indexOf("=", 2);
    if (eq === -1) {
      options[arg.slice(2)] = true;
    } else {
      options[arg.slice(2, eq)] = arg.slice(eq + 1);
    }
  }

  return { positional, options };
}

function formatApiError(error) {
  if (!error) return "Unknown OpenAPI error";
  if (typeof error === "string") return error;
  return JSON.stringify(error, null, 2);
}

function getNodeBounds(node) {
  return (
    node?.absoluteBoundingBox ||
    node?.absoluteRenderBounds ||
    node?.bounds ||
    node?.size ||
    null
  );
}

function getNodeDimensions(node) {
  const bounds = getNodeBounds(node) || {};
  return {
    width: bounds.width ?? node?.width ?? bounds.x ?? null,
    height: bounds.height ?? node?.height ?? bounds.y ?? null,
  };
}

async function getTaskFigma(taskId) {
  const res = await fetch(`${BASE_URL}/openapi/v1/task:figma`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAPI_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ task_id: taskId }),
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON from task:figma (${res.status}): ${text}`);
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${formatApiError(json?.error || json)}`);
  }

  if (!json?.ok) {
    throw new Error(formatApiError(json?.error || json));
  }

  return json.data;
}

async function main() {
  const { positional, options } = parseArgs(process.argv.slice(2));
  const taskId = options["task-id"] || positional[0] || "";

  if (!taskId || taskId === true) {
    console.error("Usage: node figma-api.js <taskId> | --task-id=<taskId>");
    process.exit(1);
  }

  if (/^https?:\/\//.test(taskId)) {
    throw new Error(
      "Expected task_id. The /openapi/v1/task:figma endpoint only supports tasks submitted through OpenAPI.",
    );
  }

  const data = await getTaskFigma(taskId);
  const figmaJson = data?.figma_json || null;

  if (!figmaJson) {
    throw new Error(
      `Figma JSON is not available for task ${taskId} (stage=${data?.stage || "UNKNOWN"})`,
    );
  }

  const dimensions = getNodeDimensions(figmaJson);

  const result = {
    task_id: data?.task_id || taskId,
    stage: data?.stage || null,
    figma_image_url: data?.figma_image_url || null,
    name: figmaJson?.name || null,
    width: dimensions.width,
    height: dimensions.height,
  };

  // 输出 JSON 以便脚本解析
  console.log(JSON.stringify(result));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
