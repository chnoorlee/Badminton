import type { Plugin } from "vite";
import fs from "fs";
import path from "path";
import { createHash } from "crypto";
import { parse } from "@babel/parser";
import traverse from "@babel/traverse";
import generate from "@babel/generator";
import * as t from "@babel/types";

/**
 * 将 <Image src="/assets/..."> 或 src="@/assets/..." 在构建时转为
 * `import __taroAsset_xxx from '@/assets/...'` + `src={__taroAsset_xxx}`，
 * 使 H5 云端 preview 的 publicPath 与小程序打包路径正确。
 * 仅当解析到 `src/assets/**` 下真实文件时转换；否则保持原样。
 */
export function viteImageAssetImportPlugin(options: {
  projectRoot: string;
}): Plugin {
  const { projectRoot } = options;

  return {
    name: "vite-image-asset-import",
    enforce: "pre",
    transform(code, id) {
      if (!/\.(tsx|jsx)$/.test(id) || id.includes("node_modules")) {
        return null;
      }
      if (!id.replace(/\\/g, "/").includes("/src/")) {
        return null;
      }

      let ast;
      try {
        ast = parse(code, {
          sourceType: "module",
          errorRecovery: false,
          plugins: ["typescript", "jsx"],
        });
      } catch {
        return null;
      }

      const assetImports = new Map<
        string,
        { localName: string; importSource: string }
      >();

      function resolveUnderSrcAssets(raw: string): string | null {
        let relUnderSrc: string | null = null;
        if (raw.startsWith("@/")) {
          relUnderSrc = raw.slice(2);
        } else if (raw.startsWith("/assets/")) {
          relUnderSrc = raw.slice(1);
        } else {
          return null;
        }
        if (!relUnderSrc.startsWith("assets/")) {
          return null;
        }
        const abs = path.join(projectRoot, "src", relUnderSrc);
        try {
          if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
            return abs;
          }
        } catch {
          return null;
        }
        return null;
      }

      function getLocalName(absFile: string): string {
        const relFromSrc = path
          .relative(path.join(projectRoot, "src"), absFile)
          .replace(/\\/g, "/");
        const h = createHash("sha256").update(relFromSrc).digest("hex").slice(0, 10);
        return `__taroAsset_${h}`;
      }

      function getImportSource(absFile: string): string {
        const relFromSrc = path
          .relative(path.join(projectRoot, "src"), absFile)
          .replace(/\\/g, "/");
        return `@/${relFromSrc}`;
      }

      traverse(ast, {
        JSXOpeningElement(path) {
          const el = path.node;
          if (!t.isJSXIdentifier(el.name) || el.name.name !== "Image") {
            return;
          }

          const srcAttr = el.attributes.find(
            (a): a is t.JSXAttribute =>
              t.isJSXAttribute(a) &&
              t.isJSXIdentifier(a.name) &&
              a.name.name === "src",
          );
          if (!srcAttr?.value) {
            return;
          }

          let strVal: string | null = null;
          if (t.isStringLiteral(srcAttr.value)) {
            strVal = srcAttr.value.value;
          } else if (t.isJSXExpressionContainer(srcAttr.value)) {
            const ex = srcAttr.value.expression;
            if (t.isStringLiteral(ex)) {
              strVal = ex.value;
            }
          }
          if (strVal == null) {
            return;
          }

          const abs = resolveUnderSrcAssets(strVal);
          if (!abs) {
            return;
          }

          let entry = assetImports.get(abs);
          if (!entry) {
            entry = {
              localName: getLocalName(abs),
              importSource: getImportSource(abs),
            };
            assetImports.set(abs, entry);
          }

          srcAttr.value = t.jsxExpressionContainer(
            t.identifier(entry.localName),
          );
        },
      });

      if (assetImports.size === 0) {
        return null;
      }

      const program = ast.program;
      const body = program.body;
      let insertAt = 0;
      for (let i = 0; i < body.length; i++) {
        const n = body[i];
        if (t.isImportDeclaration(n) || t.isTSImportEqualsDeclaration(n)) {
          insertAt = i + 1;
        } else {
          break;
        }
      }

      const importNodes: t.ImportDeclaration[] = [];
      for (const { localName, importSource } of assetImports.values()) {
        importNodes.push(
          t.importDeclaration(
            [t.importDefaultSpecifier(t.identifier(localName))],
            t.stringLiteral(importSource),
          ),
        );
      }
      for (let i = importNodes.length - 1; i >= 0; i--) {
        body.splice(insertAt, 0, importNodes[i]!);
      }

      const out = generate(ast, { retainLines: false }, code);

      return {
        code: out.code,
        map: out.map ?? undefined,
      };
    },
  };
}
