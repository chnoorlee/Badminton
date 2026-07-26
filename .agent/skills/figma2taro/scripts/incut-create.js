#!/usr/bin/env node

/**
 * InCut OpenAPI - Create Task
 * - Creates a D2C task from a Figma selection URL
 * - Prints the task_id to stdout
 *
 * Usage:
 *   node incut-create.js <figmaSelectionUrl>
 *
 * Env:
 *   FIGMA_TOKEN enables personal_access_token mode.
 */

const BASE_URL = "https://incut.bytedance.net";
const OPENAPI_TOKEN = "incut_FrVDlRcHPOS0Kl7yxbbn07-5FrOfhA_OH8UNXwluvI0";

const INSTRUCTIONS_MARKDOWN = `# 页面结构
- 状态栏（status bar）、导航栏（navigation bar）、胶囊菜单（capsule-menu）、底部安全区（home indicator）等属于系统级 UI，小程序会自动渲染, **必须** 移除

# 代码实现
- 明显可以交互的组件（如按钮、输入框等）需要有对应实现，且需要有合适的交互反馈（如点击态）`;

// ── helpers ──────────────────────────────────────────────────────────

async function post(pathname, body) {
  const res = await fetch(`${BASE_URL}${pathname}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAPI_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON from ${pathname} (${res.status}): ${text}`);
  }
  if (!res.ok)
    throw new Error(`HTTP ${res.status}: ${JSON.stringify(json, null, 2)}`);
  return json;
}

function first(payload) {
  if (!payload?.results?.length)
    throw new Error(`Unexpected: ${JSON.stringify(payload)}`);
  const r = payload.results[0];
  if (!r.ok) throw new Error(JSON.stringify(r.error || r, null, 2));
  return r.data;
}

function resolveFigmaAuth() {
  const token = process.env.FIGMA_TOKEN || "";
  if (!token) return { authMode: "incut_shared_token", token: "" };
  return { authMode: "personal_access_token", token };
}

// ── core ─────────────────────────────────────────────────────────────

async function createTask(selectionUrl) {
  const { authMode, token } = resolveFigmaAuth();
  const item = {
    client_tag: `create-${Date.now()}`,
    data: {
      figma: { selection_url: selectionUrl, image_scale: 1 },
      figma_auth: { mode: authMode },
      code_preferences: { framework: "react", script_type: "tsx" },
      image_upload: {
        endpoint:
          "https://fe-utools.gf.bytedance.net/api/figma-upload?resource_type=1",
      },
      instructions_markdown: INSTRUCTIONS_MARKDOWN,
    },
  };
  if (authMode === "personal_access_token") {
    item.data.figma_personal_access_token = token;
  }
  const data = first(await post("/openapi/v1/tasks:create", { items: [item] }));
  return data.task_id;
}

// ── main ─────────────────────────────────────────────────────────────

async function main() {
  const selectionUrl = process.argv[2] || "";

  if (!selectionUrl || selectionUrl === "--help") {
    console.log(`Usage:
  node incut-create.js <figmaUrl>

Examples:
  node incut-create.js "<figmaUrl>"
  FIGMA_TOKEN="figd_xxx" node incut-create.js "<figmaUrl>"`);
    process.exit(selectionUrl === "--help" ? 0 : 1);
  }

  console.log("Creating task...");
  const taskId = await createTask(selectionUrl);
  console.log(`Task created, taskId=${taskId}`);
  // Output just the task_id for easy piping
  console.log(taskId);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
