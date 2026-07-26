#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const TT_OUTPUT_DIR = 'dist-tt';

const RSPUCK_OUTPUT_DIR = '/tmp/microapp_dist/opencard-dist';
const RSPUCK_CACHE_DIR = '/tmp/microapp_dist/opencard-dist-cache';
const TARO_READY_FILE = path.join(root, TT_OUTPUT_DIR, 'app.json');
const META_PATH = '/opt/gem/ai_coding_app/.meta/ai_coding_app_meta.json';
const READY_TIMEOUT_MS = 5 * 60 * 1000;
const READY_POLL_MS = 500;
const DEFAULT_PORT = 10087;
const AI_CODING_BUILTIN_PACKAGES_DIR = process.env.AI_CODING_BUILTIN_PACKAGES_DIR;

const children = [];
let shuttingDown = false;
let previewRuntime;

function log(message) {
    console.log(`[opencard-dev-watch] ${message}`);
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
        ? `/api/apps/open_ai_coding_chat_server/aio_fe/${conversationId}/card_preview`
        : '';
}

function getPreviewPort() {
    const port = Number.parseInt(process.env.OPENCARD_PORT ?? `${DEFAULT_PORT}`, 10);

    return Number.isNaN(port) ? DEFAULT_PORT : port;
}

function spawnChild(name, command, args, extraEnv = {}, spawnOptions = {}) {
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
                process.kill(-child.pid, 'SIGKILL');
            } catch {
                // Process may have already exited.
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

    fs.rmSync(path.join(root, TT_OUTPUT_DIR), { recursive: true, force: true });
    fs.rmSync(RSPUCK_OUTPUT_DIR, { recursive: true, force: true });

    spawnChild('taro', 'pnpm', ['dev:tt']);
    await waitForFile(`taro ${TT_OUTPUT_DIR}`, TARO_READY_FILE);

    previewRuntime = await startRspuckPreview({
        projectRoot: root,
        inputDir: path.join(root, TT_OUTPUT_DIR),
        outputDir: RSPUCK_OUTPUT_DIR,
        cacheDir: RSPUCK_CACHE_DIR,
        port: getPreviewPort(),
        appid: process.env.APP_ID,
        previewBasePath: getPreviewBasePath(),
        readyTimeoutMs: READY_TIMEOUT_MS,
        cardMode: true
    });
}

main().catch((error) => {
    console.error(`[opencard-dev-watch] ${error.message}`);
    shutdown(1);
});
