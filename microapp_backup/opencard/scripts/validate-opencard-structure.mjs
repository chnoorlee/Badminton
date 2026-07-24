#!/usr/bin/env node
/**
 * opencard 结构校验：禁止 Taro App 入口，并要求唯一的 Actual FMP 标记。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(__dirname, '..', 'src');

const FORBIDDEN_APP_ENTRIES = ['app.ts', 'app.tsx', 'app.js', 'app.jsx'];
const TIMING_FLAG_PATTERN =
  /__lynx_timing_flag\s*=\s*(["'])__lynx_timing_actual_fmp\1/g;

function countTimingFlags(dir) {
  if (!fs.existsSync(dir)) return 0;

  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += countTimingFlags(target);
    } else if (/\.[jt]sx$/.test(entry.name)) {
      count += (fs.readFileSync(target, 'utf8').match(TIMING_FLAG_PATTERN)?.length ?? 0);
    }
  }
  return count;
}

function main() {
  const found = FORBIDDEN_APP_ENTRIES.filter((name) =>
    fs.existsSync(path.join(SRC, name)),
  ).map((name) => `opencard/src/${name}`);

  if (found.length === 0) {
    const timingFlagCount = countTimingFlags(SRC);
    if (timingFlagCount === 1) return;
    console.error(
      `ERROR: opencard/src 中必须恰好存在一个 __lynx_timing_flag="__lynx_timing_actual_fmp"，当前找到 ${timingFlagCount} 个。`,
    );
    process.exit(1);
  }

  console.error('ERROR: opencard 不支持 Taro App 入口文件（app.ts / app.tsx 等）。');
  console.error('请删除以下文件；应用级配置仅用 app.config.ts，全局样式用 app.css：');
  for (const file of found) {
    console.error(`  - ${file}`);
  }
  console.error(
    '页面入口、useLoad 等逻辑请写在 opencard/src/pages/index/index.tsx。',
  );
  process.exit(1);
}

main();
