#!/usr/bin/env node

/**
 * InCut OpenAPI - Query Task Status
 * - Queries a task once, prints stage
 * - If DONE/FAILED, writes the full result (including project_files) to a JSON file
 * - Run again to re-check, e.g.: sleep 15 && node incut-poll.js <taskId>
 *
 * Usage:
 *   node incut-poll.js <taskId>
 */

const fs = require("node:fs/promises");
const path = require("node:path");

const BASE_URL = "https://incut.bytedance.net";
const OPENAPI_TOKEN = "incut_FrVDlRcHPOS0Kl7yxbbn07-5FrOfhA_OH8UNXwluvI0";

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

// ── core ─────────────────────────────────────────────────────────────

async function getTask(taskId) {
  return first(
    await post("/openapi/v1/tasks:get", {
      items: [
        {
          client_tag: `get-${Date.now()}`,
          task_id: taskId,
          return_files_content: true,
        },
      ],
    }),
  );
}

// ── main ─────────────────────────────────────────────────────────────

async function main() {
  const taskId = process.argv[2] || "";

  if (!taskId || taskId === "--help") {
    console.log(`Usage:
  node incut-poll.js <taskId>

Examples:
  node incut-poll.js abc123
  sleep 15 && node incut-poll.js abc123`);
    process.exit(taskId === "--help" ? 0 : 1);
  }

  const data = await getTask(taskId);
  const now = new Date().toISOString();
  console.log(`[${now}] stage=${data.stage}`);

  if (data.stage !== "DONE" && data.stage !== "FAILED") {
    process.exit(0);
  }

  // Write full result to JSON
  const microappDir = process.env.WORKSPACE_DIR?.trim()
    ? path.join(process.env.WORKSPACE_DIR.trim(), "microapp")
    : "/workspace/project/microapp";
  const output = path.join(
    microappDir,
    ".incut-temp",
    `incut-result-${taskId}.json`,
  );
  const out = {
    task_id: taskId,
    stage: data.stage,
    platform_url: data.result?.platform_url || "",
    project_zip_url: data.result?.project_zip_url || "",
    project_files: data.result?.project_files || {},
    error: data.stage === "FAILED" ? data.error || null : null,
    fetched_at: new Date().toISOString(),
  };

  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, JSON.stringify(out, null, 2), "utf8");

  console.log(`\nDone. stage=${data.stage}`);
  console.log(`Output: ${output}`);
  if (data.stage === "FAILED") process.exit(1);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
