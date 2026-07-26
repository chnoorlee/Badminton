#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

// 依赖链：src --(taro watch)--> dist --(rspuck watch)--> RSPUCK_OUTPUT_DIR --(preview-server)--> 浏览器
// 三个进程都是常驻的，必须按依赖就绪顺序级联启动，否则下游会因上游产物缺失而启动失败。
// 注意：dev 模式下 taro tt 产物输出到 dist（见 config/index.ts），与 build:tt 的 dist-tt 区分。
// rspuck 的产物与缓存放到 /tmp 下，避免写在项目根触发 taro watch 的回授循环。
const RSPUCK_OUTPUT_DIR = '/tmp/microapp_dist/app-dist';
const RSPUCK_CACHE_DIR = '/tmp/microapp_dist/app-dist-cache';
const TARO_READY_FILE = path.join(root, 'dist', 'app.json');
const META_PATH = '/opt/gem/ai_coding_app/.meta/ai_coding_app_meta.json';
const READY_TIMEOUT_MS = 5 * 60 * 1000;
const READY_POLL_MS = 500;
const AI_CODING_BUILTIN_PACKAGES_DIR = process.env.AI_CODING_BUILTIN_PACKAGES_DIR;

const children = [];
let shuttingDown = false;
let previewRuntime;

function log(message) {
    console.log(`[dev-watch] ${message}`);
}

async function loadPreviewRunner() {
    if (!AI_CODING_BUILTIN_PACKAGES_DIR) {
        return import('@byted/microapp-preview-runner');
    }

    const requireFromTarget = createRequire(
        path.join(path.resolve(AI_CODING_BUILTIN_PACKAGES_DIR), 'package.json'),
    );
    const runnerEntry = requireFromTarget.resolve('@byted/microapp-preview-runner');

    log(`using preview runner from ${AI_CODING_BUILTIN_PACKAGES_DIR}`);
    return import(pathToFileURL(runnerEntry).href);
}

function readMeta() {
    try {
        return JSON.parse(fs.readFileSync(META_PATH, 'utf-8'));
    } catch {
        return null;
    }
}

function getConversationId() {
    return (
        readMeta()?.conversation_id ??
        ''
    );
}

function getPreviewBasePath() {
    const conversationId = getConversationId();

    return conversationId
        ? `/api/apps/open_ai_coding_chat_server/aio_fe/${conversationId}/preview`
        : '';
}

function spawnChild(name, command, args, extraEnv, spawnOptions = {}) {
    log(`starting ${name}: ${command} ${args.join(' ')}`);
    const child = spawn(command, args, {
        cwd: root,
        stdio: spawnOptions.stdio ?? 'inherit',
        env: { ...process.env, ...extraEnv },
        detached: true,
    });
    children.push({ name, child });

    child.on('exit', (code, signal) => {
        if (shuttingDown) {
            return;
        }
        log(`${name} exited (code=${code}, signal=${signal ?? 'none'}), shutting down`);
        shutdown(code ?? 1);
    });

    return child;
}

function shutdown(exitCode) {
    if (shuttingDown) {
        return;
    }
    shuttingDown = true;

    for (const { child } of children) {
        if (child.pid && child.exitCode === null && child.signalCode === null) {
            try {
                // detached:true 让每个子进程成为独立进程组组长，kill 负 pid 可连带杀掉其孙进程
                process.kill(-child.pid, 'SIGKILL');
            } catch {
                // 子进程可能已退出，忽略
            }
        }
    }

    if (previewRuntime) {
        void previewRuntime.close().catch(() => {});
    }

    process.exit(exitCode);
}

function waitForFile(label, filePath) {
    return new Promise((resolve, reject) => {
        const startedAt = Date.now();

        const timer = setInterval(() => {
            if (shuttingDown) {
                clearInterval(timer);
                return;
            }
            if (fs.existsSync(filePath)) {
                clearInterval(timer);
                log(`${label} ready: ${path.relative(root, filePath)}`);
                resolve();
                return;
            }
            if (Date.now() - startedAt > READY_TIMEOUT_MS) {
                clearInterval(timer);
                reject(new Error(`Timed out waiting for ${label} (${filePath})`));
            }
        }, READY_POLL_MS);
    });
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => shutdown(0));
}

async function main() {
    const { startRspuckPreview } = await loadPreviewRunner();
    // 启动前清空产物目录：
    // 否则上一次遗留的 dist/app.json 会让 waitForFile 立即返回，导致 rspuck 在 taro
    // 本轮编译尚未完成时就拿着旧产物开始编译（首轮编译到旧代码）。清空后，等到的
    // app.json 必然是本轮 taro 新生成的，就绪判据才真正成立。
    fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
    fs.rmSync(RSPUCK_OUTPUT_DIR, { recursive: true, force: true });

    // 1. Taro 监听编译：src -> dist
    spawnChild('taro', 'pnpm', ['dev:tt']);
    await waitForFile('taro dist', TARO_READY_FILE);

    // 2. rspuck 监听编译：dist -> RSPUCK_OUTPUT_DIR（跳过 build:tt，复用上面的 taro watch 产物）
    //    产物与缓存均落到 /tmp，避免污染项目根并切断 taro watch 回授。
    previewRuntime = await startRspuckPreview({
        projectRoot: root,
        inputDir: path.join(root, 'dist'),
        outputDir: RSPUCK_OUTPUT_DIR,
        cacheDir: RSPUCK_CACHE_DIR,
        port: 10086,
        appid: process.env.APP_ID,
        previewBasePath: getPreviewBasePath(),
        readyTimeoutMs: READY_TIMEOUT_MS,
    });
}

main().catch((error) => {
    console.error(`[dev-watch] ${error.message}`);
    shutdown(1);
});
