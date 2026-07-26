#!/usr/bin/env node
/**
 * pnpm verify / pnpm check-runtime-errors 统一入口。
 *
 * 全量 (pnpm verify / --full / --auto-start):
 *   1) static  (并行，错误汇总后一起抛出)
 *      - pnpm lint
 *      - pnpm build
 *      - pnpm init-mysql-db（仅配置 MYSQL_ADDRESS 时）
 *      - feed schema
 *   2) dynamic (串行)
 *      - 端口检查（失败则重启 pnpm dev 一次后再查）
 *      - /api/dy_card/data（存在 feed/feed-card.json 时）
 *      - browser runtime (agent-browser)
 *
 * 轻量 (pnpm check-runtime-errors): 仅 dynamic（默认不 auto-start）。
 * 成功时不刷 build/init-db 全文日志。
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// paths & constants
// ---------------------------------------------------------------------------

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDir, "..");
const workspaceRoot = resolve(projectRoot, "..");

const BACKEND_PORT = 3000;
const MAIN_H5_PORT = 10086;
const OPENCARD_H5_PORT = 10087;
const DEFAULT_WAIT_TIMEOUT_SECONDS = 90;
const PORT_POLL_INTERVAL_MS = 1000;

const sarGameDir = join(workspaceRoot, "sar_game");
const hasSarGame = existsSync(join(sarGameDir, "package.json"));

const runtimeRoot =
  process.platform === "linux"
    ? "/workspace/tmp"
    : resolve(projectRoot, ".tmp/microapp-dev");

const devLogPath = resolve(runtimeRoot, "microapp-logs", "dev.log");

const opencardDir = join(projectRoot, "opencard");
const hasOpencard = existsSync(join(opencardDir, "package.json"));
const feedCardPath = join(projectRoot, "feed/feed-card.json");
const feedDir = join(projectRoot, "feed");
const DEV_RUN_SEPARATOR = "--- DEV_RUN_START ---";
const DEV_LOG_ERROR_MARKER = "[error]";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const logPhase = (name) => console.log(`\n[verify] === ${name} ===`);

const fail = (message) => {
  console.error(`[verify] ERROR: ${message}`);
  throw new Error(message);
};

// ---------------------------------------------------------------------------
// shell helpers
// ---------------------------------------------------------------------------

/**
 * 捕获 stdout/stderr 执行命令（用于并行静态检查，避免输出交错）。
 * @returns {Promise<{ name: string, command: string, code: number, output: string }>}
 */
const runCaptured = (name, command, options = {}) =>
  new Promise((resolvePromise) => {
    const child = spawn(command, {
      cwd: options.cwd || projectRoot,
      shell: true,
      env: { ...process.env, ...options.env },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let output = "";
    child.stdout?.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.stderr?.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.on("error", (error) => {
      resolvePromise({
        name,
        command,
        code: 1,
        output: `${output}${output ? "\n" : ""}${error.message}`,
      });
    });
    child.on("close", (code) => {
      resolvePromise({
        name,
        command,
        code: code ?? 1,
        output,
      });
    });
  });

// ---------------------------------------------------------------------------
// dev.log helpers (dynamic: install marker + timeout error dump)
// ---------------------------------------------------------------------------

const readDevLog = () => {
  try {
    return readFileSync(devLogPath, "utf8");
  } catch {
    return "";
  }
};

/** 最近一次 --- DEV_RUN_START --- 之后的日志段 */
const getLastDevRunSection = (log = readDevLog()) => {
  if (!log) return "";
  const parts = log.split(DEV_RUN_SEPARATOR);
  return (parts[parts.length - 1] || "").trim();
};

/** 超时后输出 last run 全部 [error] 行（不截断） */
const printLastRunAllErrors = (reason) => {
  const section = getLastDevRunSection();
  if (!section) {
    console.log(
      `[verify] No dev.log section after last ${DEV_RUN_SEPARATOR} (${devLogPath}).`,
    );
    return;
  }
  const errors = section
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.includes(DEV_LOG_ERROR_MARKER));
  if (errors.length === 0) {
    console.log(
      `[verify] No [error] lines in last dev run section${
        reason ? ` (${reason})` : ""
      }. Full log: ${devLogPath}`,
    );
    return;
  }
  console.log(
    `[verify] Last dev run [error] lines${reason ? ` — ${reason}` : ""} (${errors.length} line(s), source: ${devLogPath}):`,
  );
  console.log(errors.join("\n"));
};

// ---------------------------------------------------------------------------
// static phase — parallel lint | build | init-db | feed schema
// ---------------------------------------------------------------------------

const resolveExternalFeedValidateScript = () => {
  const defaultValidate =
    "/workspace/project/.agent/skills/miniapp-feed-card-creator/scripts/validate.js";
  const defaultValidateV2 =
    "/workspace/project/.agent/skills/miniapp-feed-card-creator-v2/scripts/validate.js";
  const override = process.env.FEED_CARD_VALIDATE_SCRIPT;
  if (override) return override;
  if (existsSync(defaultValidate)) return defaultValidate;
  if (existsSync(defaultValidateV2)) return defaultValidateV2;
  return null;
};

/** feed schema：本地 rules + 可选 skill 侧 validate.js */
const runFeedSchemaTask = async () => {
  const parts = [];

  const rules = await runCaptured(
    "feed-schema/rules",
    "node scripts/validate-feed-card-rules.mjs",
  );
  parts.push(rules);
  if (rules.code !== 0) {
    return {
      name: "feed-schema",
      command: "feed schema (validate-feed-card-rules + optional skill validate)",
      code: rules.code,
      output: parts.map((p) => p.output).filter(Boolean).join("\n"),
    };
  }

  const validateScript = resolveExternalFeedValidateScript();
  if (existsSync(feedDir) && validateScript && existsSync(validateScript)) {
    const external = await runCaptured(
      "feed-schema/external",
      `node ${JSON.stringify(validateScript)}`,
    );
    parts.push(external);
    return {
      name: "feed-schema",
      command: `node scripts/validate-feed-card-rules.mjs && node ${validateScript}`,
      code: external.code,
      output: parts.map((p) => p.output).filter(Boolean).join("\n"),
    };
  }

  let note = "";
  if (existsSync(feedDir) && !validateScript) {
    note =
      "[verify] feed/ exists but external validate.js not found; skipped skill-side validate.\n";
  }

  return {
    name: "feed-schema",
    command: "node scripts/validate-feed-card-rules.mjs",
    code: 0,
    output: note + parts.map((p) => p.output).filter(Boolean).join("\n"),
  };
};

/**
 * 静态阶段：lint | build | 可选 init-db | feed-schema 并行。
 * lint 始终打印输出；其余成功只打一行状态（不刷 build/init-mysql-db 全文），
 * 失败才打完整输出并汇总退出。
 */
const runStaticPhase = async () => {
  logPhase("static (parallel: lint | build | optional init-db | feed schema)");

  /** @type {Array<{ name: string, run: () => Promise<{ name: string, command: string, code: number, output: string }> }>} */
  const tasks = [
    {
      name: "lint",
      run: () => runCaptured("lint", "pnpm lint"),
    },
    {
      name: "build",
      run: () => runCaptured("build", "pnpm build"),
    },
  ];

  if (process.env.MYSQL_ADDRESS?.trim()) {
    tasks.push({
      name: "init-db",
      run: () => runCaptured("init-db", "pnpm init-mysql-db"),
    });
  } else {
    console.log("[verify] MYSQL_ADDRESS is not configured; skipping external MySQL initialization.");
  }

  tasks.push({
    name: "feed-schema",
    run: () => runFeedSchemaTask(),
  });

  console.log(
    `[verify] Starting ${tasks.length} static tasks in parallel: ${tasks
      .map((t) => t.name)
      .join(", ")}`,
  );

  const results = await Promise.all(tasks.map((t) => t.run()));

  /** @type {typeof results} */
  const failures = [];

  for (const result of results) {
    const ok = result.code === 0;
    // lint 始终打印输出（便于看增量问题）；其余任务成功只报状态，失败才打完整日志
    const showOutput = !ok || result.name === "lint";
    if (!showOutput) {
      console.log(`[verify] static:${result.name} → OK`);
      continue;
    }
    const status = ok ? "OK" : `FAIL (exit ${result.code})`;
    console.log(`\n[verify] --- static:${result.name} → ${status} ---`);
    console.log(`[verify] $ ${result.command}`);
    if (result.output.trim()) {
      console.log(result.output.trimEnd());
    } else {
      console.log("(no output)");
    }
    if (!ok) failures.push(result);
  }

  if (failures.length > 0) {
    const summary = failures
      .map((f) => `  - ${f.name} (exit ${f.code}): ${f.command}`)
      .join("\n");
    fail(
      [
        `Static phase failed: ${failures.length}/${results.length} task(s).`,
        summary,
        "Fix all static failures above, then re-run pnpm verify.",
      ].join("\n"),
    );
  }

  console.log("[verify] Static phase passed (all parallel tasks OK).");
};

// ---------------------------------------------------------------------------
// dynamic: ports
// ---------------------------------------------------------------------------

const checkListeningPort = (port) => {
  try {
    const output = execFileSync("lsof", ["-tiTCP:" + port, "-sTCP:LISTEN"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return Boolean(output);
  } catch {
    return false;
  }
};

const buildTargetPorts = (frontendPort) => {
  const ports = [
    { label: "backend", port: BACKEND_PORT },
    { label: "main-h5", port: frontendPort ?? MAIN_H5_PORT },
  ];
  if (hasOpencard) {
    ports.push({ label: "opencard-h5", port: OPENCARD_H5_PORT });
  }
  return ports;
};

const inspectPorts = (targetPorts) =>
  targetPorts.map((entry) => ({
    ...entry,
    listening: checkListeningPort(entry.port),
  }));

const formatMissing = (missing) =>
  missing.map(({ label, port }) => `${label}:${port}`).join(", ");

const formatPortStatus = (targetPorts, status) => {
  const byPort = new Map(status.map((entry) => [entry.port, entry.listening]));
  return targetPorts
    .map(({ label, port }) => {
      const listening = byPort.get(port);
      const state =
        listening === undefined
          ? "unknown"
          : listening
            ? "listening"
            : "not listening";
      return `${label}:${port} (${state})`;
    })
    .join(", ");
};

const failPortsTimeout = (targetPorts, status, missing, timeoutSeconds) => {
  printLastRunAllErrors(`ports not ready after ${timeoutSeconds}s`);
  fail(
    [
      `Ports not ready after ${timeoutSeconds}s (already restarted once).`,
      `Monitored: ${formatPortStatus(targetPorts, status)}.`,
      `Missing: ${formatMissing(missing)}.`,
      `See [error] lines above. Full log: ${devLogPath}`,
    ].join(" "),
  );
};

const waitForPorts = async (targetPorts, timeoutSeconds) => {
  const deadline = Date.now() + timeoutSeconds * 1000;
  let status = inspectPorts(targetPorts);
  while (status.some((p) => !p.listening) && Date.now() < deadline) {
    await sleep(PORT_POLL_INTERVAL_MS);
    status = inspectPorts(targetPorts);
  }
  return status;
};

const waitForDevInstall = async (timeoutSeconds) => {
  const deadline = Date.now() + timeoutSeconds * 1000;
  const installMarker = "Dependencies installed successfully";
  while (Date.now() < deadline) {
    if (readDevLog().includes(installMarker)) {
      console.log(
        `[verify] Dev install ready (found "${installMarker}" in ${devLogPath}).`,
      );
      return true;
    }
    await sleep(PORT_POLL_INTERVAL_MS);
  }
  printLastRunAllErrors(`install timeout after ${timeoutSeconds}s`);
  fail(
    `Timed out waiting for "${installMarker}" after ${timeoutSeconds}s. See [error] lines above. Full log: ${devLogPath}`,
  );
  return false;
};

/** 启动 / 重启 dev：pnpm dev → dev_run.sh 会先清端口再起服务 */
const startDevDetached = () => {
  if (!existsSync(join(projectRoot, "package.json"))) {
    return {
      started: false,
      reason: `package.json not found at ${projectRoot}`,
    };
  }
  try {
    const child = spawn("pnpm", ["dev"], {
      cwd: projectRoot,
      detached: true,
      stdio: "ignore",
      env: process.env,
    });
    child.unref();
    return { started: true, pid: child.pid };
  } catch (error) {
    return { started: false, reason: error.message };
  }
};

/**
 * 端口检查：
 * - 已就绪 → 直接通过
 * - 未就绪 + autoStart → 重启 pnpm dev 一次，等 install + ports；仍失败则抛错（不再重试）
 * - 未就绪 + 无 autoStart → 直接失败
 */
const ensurePortsReady = async (cli, targetPorts) => {
  logPhase("dynamic: ports");

  let status = inspectPorts(targetPorts);
  let missing = status.filter((p) => !p.listening);

  if (missing.length === 0) {
    console.log(
      `[verify] Ports ready: ${status.map((p) => `${p.label}:${p.port}`).join(", ")}.`,
    );
    return true;
  }

  if (!cli.autoStart) {
    fail(
      [
        `Ports not listening: ${formatMissing(missing)}.`,
        "Pass --auto-start (pnpm verify) to restart once, or start services separately.",
        `Full log: ${devLogPath}`,
      ].join(" "),
    );
    return false;
  }

  console.log(
    `[verify] Ports not ready (${formatMissing(missing)}); restarting pnpm dev once...`,
  );

  const startResult = startDevDetached();
  if (!startResult.started) {
    fail(
      `Ports not listening: ${formatMissing(missing)}. Failed to restart dev: ${startResult.reason}. Full log: ${devLogPath}`,
    );
    return false;
  }

  console.log(
    `[verify] Restarted pnpm dev (pid ${startResult.pid}, log: ${devLogPath}); waiting up to ${cli.timeoutSeconds}s.`,
  );

  if (!(await waitForDevInstall(cli.timeoutSeconds))) {
    return false;
  }

  status = await waitForPorts(targetPorts, cli.timeoutSeconds);
  missing = status.filter((p) => !p.listening);
  if (missing.length > 0) {
    // 已重启过一次，不再二次重启
    failPortsTimeout(targetPorts, status, missing, cli.timeoutSeconds);
    return false;
  }

  console.log(
    `[verify] Ports ready after restart: ${status
      .map((p) => `${p.label}:${p.port}`)
      .join(", ")}.`,
  );
  return true;
};

// ---------------------------------------------------------------------------
// dynamic: feed API
// ---------------------------------------------------------------------------

const probeDyCardData = async () => {
  logPhase("dynamic: feed API (/api/dy_card/data)");

  if (!existsSync(feedCardPath)) {
    console.log(
      "[verify] No feed/feed-card.json; skipping /api/dy_card/data probe.",
    );
    return true;
  }

  const url = `http://localhost:${BACKEND_PORT}/api/dy_card/data`;
  try {
    const response = await fetch(url, { method: "GET" });
    const body = await response.text();
    if (!response.ok) {
      fail(`${url} returned HTTP ${response.status}: ${body.slice(0, 500)}`);
      return false;
    }
    let parsed;
    try {
      parsed = JSON.parse(body);
    } catch {
      fail(`${url} did not return JSON: ${body.slice(0, 500)}`);
      return false;
    }
    if (typeof parsed.success !== "boolean") {
      fail(`${url} response missing boolean "success" field.`);
      return false;
    }
    console.log(
      `[verify] /api/dy_card/data probe OK (success=${parsed.success}).`,
    );
    return true;
  } catch (error) {
    fail(`Failed to probe ${url}: ${error.message}`);
    return false;
  }
};

// ---------------------------------------------------------------------------
// dynamic: browser runtime (agent-browser)
// ---------------------------------------------------------------------------

const createRuntimeSessionId = () =>
  process.env.AGENT_BROWSER_SESSION ||
  `runtime-check-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const run = (sessionId, commandArgs, options = {}) => {
  const cliArgs = ["--session", sessionId];
  // --headers 仅作用于 open URL 的 origin，避免 set headers 污染跨域 CDN 请求触发 CORS 预检
  if (
    options.originScopedHeaders &&
    Object.keys(options.originScopedHeaders).length > 0
  ) {
    cliArgs.push("--headers", JSON.stringify(options.originScopedHeaders));
  }

  try {
    return execFileSync("agent-browser", [...cliArgs, ...commandArgs], {
      encoding: "utf8",
      stdio: options.stdio || ["ignore", "pipe", "pipe"],
      maxBuffer: 100 * 1024 * 1024,
    });
  } catch (error) {
    if (options.optional) return "";
    const stderr = error.stderr?.toString() || "";
    const stdout = error.stdout?.toString() || "";
    throw new Error([stdout, stderr, error.message].filter(Boolean).join("\n"));
  }
};

const runJson = (sessionId, commandArgs) => {
  const output = run(sessionId, [...commandArgs, "--json"]);
  return JSON.parse(output);
};

const AGENT_BROWSER_RUNTIME_HEADERS = {
  // "x-tt-env": "ppe_0710",
  // "x-use-ppe": "1",
};

const textOf = (value) => (value == null ? "" : String(value));

const BENIGN_RUNTIME_URL_HOSTS = new Set(["developer.toutiao.com"]);
const BENIGN_RUNTIME_URL_SUFFIXES = [".snssdk.com", ".zijieapi.com"];

const hostnameIsBenignRuntime = (hostname) => {
  if (!hostname) return false;
  if (BENIGN_RUNTIME_URL_HOSTS.has(hostname)) return true;
  return BENIGN_RUNTIME_URL_SUFFIXES.some(
    (suffix) => hostname === suffix.slice(1) || hostname.endsWith(suffix),
  );
};

const LOCAL_PREVIEW_PROXY_MARKER = "/__proxy__/";

const extractPreviewProxyTargetUrl = (url) => {
  const text = textOf(url);
  const markerIndex = text.indexOf(LOCAL_PREVIEW_PROXY_MARKER);
  if (markerIndex === -1) return null;
  try {
    return new URL(
      decodeURIComponent(text.slice(markerIndex + LOCAL_PREVIEW_PROXY_MARKER.length)),
    );
  } catch {
    return null;
  }
};

const isLocalPreviewProxyRequest = (url) =>
  textOf(url).includes(LOCAL_PREVIEW_PROXY_MARKER);

const flattenRuntimePayload = (value, depth = 0, seen = new Set()) => {
  if (value == null || depth > 8) return "";
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }
  if (typeof value !== "object") return String(value);
  if (seen.has(value)) return "";
  seen.add(value);

  if (depth === 0) {
    try {
      const json = JSON.stringify(value);
      if (json && json !== "{}" && json !== "[]") return json;
    } catch {
      // fall through
    }
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => flattenRuntimePayload(item, depth + 1, seen))
      .filter(Boolean)
      .join(" ");
  }

  const parts = [];
  for (const key of Object.keys(value)) {
    parts.push(String(key));
    parts.push(flattenRuntimePayload(value[key], depth + 1, seen));
  }
  return parts.filter(Boolean).join(" ");
};

const BENIGN_RUNTIME_TEXT_PATTERNS = [
  /request:fail.*url not in domain list/i,
  /url not in domain list/i,
  /errNo["']?\s*[:=]\s*21100/i,
  /errorCode["']?\s*[:=]\s*100001/i,
  /mcs\.zijieapi\.com/i,
  /snssdk\.com/i,
  /\[TMA\].*unhandledRejection/i,
];

const matchesBenignRuntimeText = (text) =>
  BENIGN_RUNTIME_TEXT_PATTERNS.some((pattern) => pattern.test(textOf(text)));

const buildRuntimeSessionContext = (consoleMessages, pageErrors) =>
  [...consoleMessages, ...pageErrors]
    .map((item) => flattenRuntimePayload(item))
    .filter(Boolean)
    .join(" ");

const isLocalPreviewOrigin = (url) => {
  try {
    const { hostname } = new URL(url);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]" ||
      hostname === "0.0.0.0"
    );
  } catch {
    return false;
  }
};

const runtimeMessageText = (payload) => {
  if (payload == null) return "";
  if (typeof payload !== "object") return textOf(payload);

  const candidate =
    payload.text ?? payload.message ?? payload.description ?? payload.error;
  if (candidate == null) return "";
  if (typeof candidate === "object") {
    const flattened = flattenRuntimePayload(candidate);
    if (flattened) return flattened;
    try {
      return JSON.stringify(candidate);
    } catch {
      return "[object Object]";
    }
  }
  return textOf(candidate);
};

const runtimeFindingText = (payload) => {
  if (payload == null) return "";
  if (typeof payload !== "object") return textOf(payload);

  const parts = [
    payload.text,
    payload.message,
    payload.description,
    payload.error,
    payload.reason,
    payload.args,
    payload.value,
    payload.stack,
    payload.detail,
  ];

  const texts = [];
  for (const part of parts) {
    if (part == null) continue;
    if (typeof part === "string") {
      texts.push(part);
      continue;
    }
    const flattened = flattenRuntimePayload(part);
    if (flattened) texts.push(flattened);
  }

  if (texts.length > 0) return texts.join(" ").trim();
  return flattenRuntimePayload(payload);
};

const isOpaqueObjectLabel = (message) =>
  /^(Object|\[object Object\])$/i.test(textOf(message).trim());

const isOpaquePromiseRejectionMessage = (message) => {
  const text = textOf(message).trim();
  if (!text) return false;
  if (isOpaqueObjectLabel(text)) return true;
  if (/^Uncaught \(in promise\)/i.test(text)) return true;
  if (/\[TMA\].*unhandledRejection/i.test(text)) return true;
  return false;
};

const isBenignRuntimeFinding = (payload, sessionContext = "") => {
  const flattened = flattenRuntimePayload(payload);
  const haystack = [flattened, sessionContext].filter(Boolean).join(" ");
  if (matchesBenignRuntimeText(haystack)) return true;
  if (matchesBenignRuntimeText(flattened)) return true;

  const message = runtimeMessageText(payload);
  const url =
    payload && typeof payload === "object"
      ? textOf(payload.url || payload.source || payload.filename)
      : "";
  const detail =
    payload && typeof payload === "object"
      ? textOf(payload.detail || payload.stack)
      : "";

  if (isOpaqueObjectLabel(message) && /^blob:/i.test(url)) return true;
  if (
    isOpaqueObjectLabel(message) &&
    (/^blob:/i.test(detail) ||
      /blob:|localhost|127\.0\.0\.1/i.test(`${url} ${detail}`))
  ) {
    return true;
  }

  if (
    isOpaquePromiseRejectionMessage(message) &&
    matchesBenignRuntimeText(sessionContext)
  ) {
    return true;
  }

  return matchesBenignRuntimeText(message);
};

const isBenignPreviewRuntimeFinding = (payload, sessionContext, previewUrl) => {
  const findingText = runtimeFindingText(payload);
  if (isBenignRuntimeFinding(payload, sessionContext)) return true;
  if (matchesBenignRuntimeText(findingText)) return true;
  if (!isLocalPreviewOrigin(previewUrl)) return false;

  const message = runtimeMessageText(payload);
  if (isOpaqueObjectLabel(message)) return true;
  if (isOpaquePromiseRejectionMessage(message)) return true;
  if (isOpaquePromiseRejectionMessage(findingText)) return true;

  return false;
};

const isBenignRuntimeUrl = (url) => {
  const text = textOf(url);
  try {
    if (hostnameIsBenignRuntime(new URL(text).hostname)) return true;
  } catch {
    // fall through
  }

  const proxyTarget = extractPreviewProxyTargetUrl(text);
  if (proxyTarget && hostnameIsBenignRuntime(proxyTarget.hostname)) {
    return true;
  }

  return false;
};

/**
 * agent-browser 经 CDP 采集网络请求时，Fetch/XHR 常拿不到 status，
 * 不能据此判失败。仅对明确 >=400，或同域 Document/Script 缺 status 报错。
 */
const isActionableNetworkRequestFailure = (request, pageOrigin) => {
  const requestUrl = textOf(request.url);
  if (isBenignRuntimeUrl(requestUrl)) return false;

  const status =
    typeof request.status === "number" ? request.status : Number(request.status);
  const hasStatus = Number.isFinite(status);
  if (hasStatus) return status >= 400;

  if (isLocalPreviewProxyRequest(requestUrl)) return false;
  if (["Fetch", "XHR"].includes(request.resourceType)) return false;
  if (!["Document", "Script"].includes(request.resourceType)) return false;

  try {
    return new URL(requestUrl).origin === pageOrigin;
  } catch {
    return false;
  }
};

const parseHttpUrl = (value, label) => {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`Invalid ${label} runtime check URL: ${value}`);
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error(`Unsupported ${label} URL protocol: ${parsed.protocol}`);
  }
  return parsed;
};

const browserRuntimeCheck = async (frontendUrlString, label) => {
  const frontendUrl = parseHttpUrl(frontendUrlString, label);
  const sessionId = createRuntimeSessionId();
  const findings = [];

  try {
    run(sessionId, ["network", "requests"], { optional: true });
    run(sessionId, ["open", frontendUrl.href], {
      originScopedHeaders: AGENT_BROWSER_RUNTIME_HEADERS,
    });
    run(sessionId, ["wait", "--load", "networkidle"], { optional: true });
  } catch (error) {
    findings.push({
      type: "page-load",
      message: `Unable to open or stabilize ${frontendUrl.href}`,
      detail: error.message,
    });
  }

  if (findings.length === 0) {
    try {
      await sleep(1500);
      const pageErrors = runJson(sessionId, ["errors"]).data?.errors || [];
      const consoleMessages =
        runJson(sessionId, ["console"]).data?.messages || [];
      const networkRequests =
        runJson(sessionId, ["network", "requests"]).data?.requests || [];
      const sessionContext = buildRuntimeSessionContext(
        consoleMessages,
        pageErrors,
      );

      for (const error of pageErrors) {
        if (
          isBenignPreviewRuntimeFinding(error, sessionContext, frontendUrl.href)
        ) {
          continue;
        }
        const message =
          runtimeFindingText(error) ||
          runtimeMessageText(error) ||
          "Unknown page error";
        findings.push({
          type: "page-error",
          message,
          detail: [error.url, error.line && `line ${error.line}`]
            .filter(Boolean)
            .join(": "),
        });
      }

      for (const message of consoleMessages) {
        if (["error", "assert"].includes(message.type)) {
          if (
            isBenignPreviewRuntimeFinding(
              message,
              sessionContext,
              frontendUrl.href,
            )
          ) {
            continue;
          }
          const text =
            runtimeFindingText(message) ||
            runtimeMessageText(message) ||
            "Unknown console error";
          findings.push({ type: "console-error", message: text });
        }
      }

      for (const request of networkRequests) {
        if (!isActionableNetworkRequestFailure(request, frontendUrl.origin)) {
          continue;
        }

        const requestUrl = textOf(request.url);
        const status =
          typeof request.status === "number"
            ? request.status
            : Number(request.status);
        const hasStatus = Number.isFinite(status);
        findings.push({
          type: "network-error",
          message: `${request.method || "GET"} ${requestUrl}`,
          detail: hasStatus ? `status ${status}` : "no response status captured",
        });
      }
    } finally {
      run(sessionId, ["close"], { optional: true });
    }
  } else {
    run(sessionId, ["close"], { optional: true });
  }

  if (findings.length === 0) {
    console.log(`[verify] No runtime issues at ${frontendUrl.href}.`);
    return;
  }

  console.log(
    `[verify] Detected ${findings.length} runtime issue(s) at ${frontendUrl.href}:`,
  );
  findings.forEach((finding, index) => {
    const detail = finding.detail ? ` (${finding.detail})` : "";
    console.log(`${index + 1}. [${finding.type}] ${finding.message}${detail}`);
  });
  fail(
    `Runtime check failed at ${frontendUrl.href} (${findings.length} issue(s)).`,
  );
};

const runBrowserRuntimeChecks = async (mainUrl) => {
  logPhase("dynamic: browser runtime");
  if (hasSarGame) {
    console.log(
      `[verify] SAR game project detected (${sarGameDir}); skipping agent-browser runtime check.`,
    );
    return;
  }
  await browserRuntimeCheck(mainUrl, "main-h5");
  if (hasOpencard) {
    await browserRuntimeCheck(
      `http://localhost:${OPENCARD_H5_PORT}/`,
      "opencard-h5",
    );
  }
};

// ---------------------------------------------------------------------------
// dynamic phase orchestrator
// ---------------------------------------------------------------------------

const runDynamicPhase = async (cli, portsToCheck, mainFrontendUrl) => {
  logPhase("dynamic");

  await ensurePortsReady(cli, portsToCheck);

  if (cli.portsOnly) {
    console.log("[verify] --ports-only: done.");
    return;
  }

  // 全量流水线才做 feed API；轻量 check-runtime-errors 只做端口 + browser
  if (cli.runFeedApi) {
    await probeDyCardData();
  }

  await runBrowserRuntimeChecks(mainFrontendUrl);
};

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const PORTS_ONLY_FLAGS = new Set(["--ports-only", "-p"]);
const AUTO_START_FLAGS = new Set(["--auto-start"]);
const FULL_FLAGS = new Set(["--full"]);
const RUNTIME_ONLY_FLAGS = new Set(["--runtime-only"]);
const STATIC_ONLY_FLAGS = new Set(["--static-only"]);
const HELP_FLAGS = new Set(["--help", "-h"]);

const usage = `Usage: pnpm verify | pnpm check-runtime-errors [options] [frontend-url]

Verification orchestrator with static + dynamic phases.

pnpm verify (= --auto-start --full):
  1) static  — parallel, aggregate all failures then exit:
       pnpm lint | pnpm build | pnpm init-mysql-db | feed schema
  2) dynamic — sequential:
       ports (restart pnpm dev once if not ready) →
       /api/dy_card/data (when feed/feed-card.json exists) →
       browser runtime (agent-browser; skip for SAR game)

pnpm check-runtime-errors (default): dynamic only — ports + browser (no auto-start).

URL precedence: [frontend-url] > RUNTIME_CHECK_URL > http://localhost:10086/

Options:
  -p, --ports-only      Stop after port check (still restarts once if --auto-start).
      --auto-start      On port failure, restart pnpm dev once and wait.
      --full            Run static phase then dynamic (includes feed API probe).
      --static-only     Run only the static parallel phase.
      --runtime-only    Alias for default lightweight dynamic check.
      --timeout <s>     Max wait after restart (default: ${DEFAULT_WAIT_TIMEOUT_SECONDS}).
  -h, --help            Show this help.

Exit codes: 0 = passed, 1 = failed or timed out.`;

const parseCli = (args) => {
  const options = {
    portsOnly: false,
    autoStart: false,
    full: false,
    runtimeOnly: false,
    staticOnly: false,
    help: false,
    timeoutProvided: false,
    timeoutSeconds: DEFAULT_WAIT_TIMEOUT_SECONDS,
    positionalArgs: [],
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (PORTS_ONLY_FLAGS.has(arg)) {
      options.portsOnly = true;
    } else if (AUTO_START_FLAGS.has(arg)) {
      options.autoStart = true;
    } else if (FULL_FLAGS.has(arg)) {
      options.full = true;
    } else if (RUNTIME_ONLY_FLAGS.has(arg)) {
      options.runtimeOnly = true;
    } else if (STATIC_ONLY_FLAGS.has(arg)) {
      options.staticOnly = true;
    } else if (HELP_FLAGS.has(arg)) {
      options.help = true;
    } else if (arg === "--timeout") {
      index += 1;
      if (!args[index]) throw new Error("--timeout requires a value in seconds.");
      options.timeoutSeconds = Number(args[index]);
      options.timeoutProvided = true;
    } else if (arg.startsWith("--timeout=")) {
      options.timeoutSeconds = Number(arg.slice("--timeout=".length));
      options.timeoutProvided = true;
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      options.positionalArgs.push(arg);
    }
  }

  if (!Number.isFinite(options.timeoutSeconds) || options.timeoutSeconds <= 0) {
    throw new Error("--timeout must be a positive number of seconds.");
  }
  if (options.timeoutProvided && !options.autoStart) {
    throw new Error("--timeout can only be used with --auto-start.");
  }
  if (options.positionalArgs.length > 1) {
    throw new Error("Only one frontend runtime check URL may be provided.");
  }
  if (options.staticOnly && options.portsOnly) {
    throw new Error("--static-only cannot be combined with --ports-only.");
  }
  return options;
};

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------

const main = async () => {
  const cli = parseCli(process.argv.slice(2));
  if (cli.help) {
    console.log(usage);
    return;
  }

  const isFullPipeline =
    cli.full ||
    cli.autoStart ||
    cli.staticOnly ||
    process.env.npm_lifecycle_event === "verify";

  // feed API 仅全量动态阶段探测
  cli.runFeedApi = isFullPipeline && !cli.staticOnly && !cli.portsOnly;

  const [frontendUrlArg] = cli.positionalArgs;
  const mainFrontendUrl =
    frontendUrlArg ||
    process.env.RUNTIME_CHECK_URL ||
    `http://localhost:${MAIN_H5_PORT}/`;
  const parsedMainUrl = parseHttpUrl(mainFrontendUrl, "frontend");
  const mainFrontendPort = parsedMainUrl.port
    ? Number(parsedMainUrl.port)
    : MAIN_H5_PORT;

  const targetPorts = buildTargetPorts(
    isFullPipeline ? mainFrontendPort : MAIN_H5_PORT,
  );
  const portsToCheck = isFullPipeline
    ? targetPorts
    : targetPorts.filter((p) => p.label !== "opencard-h5");

  // --- static ---
  if (isFullPipeline) {
    await runStaticPhase();
  }

  if (cli.staticOnly) {
    console.log("\n[verify] --static-only: done.");
    return;
  }

  // --- dynamic ---
  await runDynamicPhase(cli, portsToCheck, mainFrontendUrl);

  console.log("\n[verify] All checks passed.");
};

try {
  await main();
  process.exit(0);
} catch (error) {
  console.error(`[verify] Failed: ${error.stack || error.message}`);
  process.exit(1);
}
