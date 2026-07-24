import type { Plugin } from "vite";
import fs from "fs";
import path from "path";

/**
 * 将 `src/` 内 `import ... from '*.json'` 在 transform 阶段内联为 `const ... = {...}`。
 *
 * 背景：Taro H5 browser router 动态加载页面时，嵌套的 `.json` import 会触发
 * `.json?import` 请求；云端预览环境可能返回 `application/json` 而非 JS 模块，
 * 导致页面 import 失败、白屏。内联后可消除该运行时请求。
 *
 * 范围：src 目录下 ts/tsx/js/jsx 中的 @/ 或相对路径 .json import；enforce: pre。
 * 业务上 Feed 落地页应走 `feed-card-from-json.ts`，不 runtime import JSON；本插件仍兜底 Agent 误写 import。
 */

// 匹配默认导入、命名导入、混合导入
const JSON_IMPORT_RE =
  /\bimport\s+([\w{},\s]+?)\s+from\s+['"]([^'"]+\.json)(?:\?[^\s'"]*)?['"]/g;

export function viteInlineJsonPlugin(options: { projectRoot: string }): Plugin {
  const srcDir = path.join(options.projectRoot, "src");

  return {
    name: "vite-inline-json",
    enforce: "pre",

    transform(code, id) {
      const cleanId = id.split("?")[0]!;
      if (
        !/\.(tsx?|jsx?)$/.test(cleanId) ||
        cleanId.includes("node_modules") ||
        !cleanId.replace(/\\/g, "/").includes("/src/")
      ) {
        return null;
      }

      JSON_IMPORT_RE.lastIndex = 0;
      if (!JSON_IMPORT_RE.test(code)) return null;
      JSON_IMPORT_RE.lastIndex = 0;

      const replacements: Array<{ start: number; end: number; text: string }> =
        [];
      let match: RegExpExecArray | null;

      while ((match = JSON_IMPORT_RE.exec(code)) !== null) {
        const [fullMatch, specifiers, importPath] = match;
        const absPath = resolveJsonPath(importPath, cleanId, srcDir);
        if (!absPath) continue;

        let json: string;
        try {
          json = fs.readFileSync(absPath, "utf-8").trim();
          JSON.parse(json);
        } catch {
          continue;
        }

        const text = expandSpecifiers(specifiers.trim(), json);
        if (!text) continue;

        replacements.push({
          start: match.index,
          end: match.index + fullMatch.length,
          text,
        });
      }

      if (replacements.length === 0) return null;

      let result = code;
      for (let i = replacements.length - 1; i >= 0; i--) {
        const { start, end, text } = replacements[i]!;
        result = result.slice(0, start) + text + result.slice(end);
      }
      return { code: result, map: null };
    },
  };
}

/**
 * 将 import 说明符展开为 const 声明。
 *
 * 默认导入：  feedCard                       → const feedCard = <json>
 * 命名导入：  { AppID, PlanName as name }     → const __json = <json>; const AppID = __json.AppID; ...
 * 混合导入：  feedCard, { AppID }             → const feedCard = <json>; const AppID = feedCard.AppID;
 */
function expandSpecifiers(specifiers: string, json: string): string | null {
  const mixed = specifiers.match(/^(\w+)\s*,\s*\{(.+)\}$/);
  const named = specifiers.match(/^\{(.+)\}$/);
  const defaultOnly = specifiers.match(/^(\w+)$/);

  if (mixed) {
    return `const ${mixed[1]} = ${json};\n${namedDecls(mixed[2]!, mixed[1])}`;
  }
  if (named) {
    const tmp = `__json_${hash(specifiers)}`;
    return `const ${tmp} = ${json};\n${namedDecls(named[1]!, tmp)}`;
  }
  if (defaultOnly) {
    return `const ${defaultOnly[1]} = ${json}`;
  }
  return null;
}

/** 将 `{ foo, bar as baz }` 中的每一项展开为 `const xxx = obj.prop;` */
function namedDecls(part: string, obj: string): string {
  return (
    part
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((item) => {
        const m = item.match(/^(\w+)(?:\s+as\s+(\w+))?$/);
        if (!m) return null;
        const alias = m[2] ?? m[1];
        return `const ${alias} = ${obj}.${m[1]}`;
      })
      .filter((s): s is string => s !== null)
      .join(";\n") + ";"
  );
}

/** 简单哈希，用于生成唯一临时变量名 */
function hash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function resolveJsonPath(
  importPath: string,
  importerId: string,
  srcDir: string,
): string | null {
  const resolved = importPath.startsWith("@/")
    ? path.join(srcDir, importPath.slice(2))
    : importPath.startsWith(".")
      ? path.resolve(path.dirname(importerId), importPath)
      : null;

  if (!resolved) return null;
  try {
    if (fs.statSync(resolved).isFile() && resolved.endsWith(".json"))
      return resolved;
  } catch {
    /* ignore */
  }
  return null;
}
