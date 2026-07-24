import fs from 'fs';
import path from 'path';

interface NetworkCallInfo {
  method: string;
  url: string;
  file: string;
}

type EstreeNode = {
  type: string;
  [key: string]: any;
};

const TARGET_METHODS = new Set(['request', 'uploadFile', 'downloadFile']);
const CLIENT_ROUTES_FILE = '/tmp/routes/opencard-client-routes.json';

function extractUrlFromEstree(node: EstreeNode): string {
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return node.value;
  }
  if (node.type === 'TemplateLiteral') {
    let result = '';
    for (let i = 0; i < node.quasis.length; i += 1) {
      result += node.quasis[i].value.cooked ?? node.quasis[i].value.raw;
      if (i < node.expressions.length) {
        result += `\${${extractUrlFromEstree(node.expressions[i])}}`;
      }
    }
    return result;
  }
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    return extractUrlFromEstree(node.left) + extractUrlFromEstree(node.right);
  }
  if (node.type === 'Identifier') {
    return `\${${node.name}}`;
  }
  return '<dynamic>';
}

function visitEstree(node: EstreeNode, callback: (node: EstreeNode) => void) {
  callback(node);
  for (const key of Object.keys(node)) {
    const child = node[key];
    if (child && typeof child === 'object' && child.type) {
      visitEstree(child, callback);
    } else if (Array.isArray(child)) {
      for (const item of child) {
        if (item && typeof item === 'object' && item.type) {
          visitEstree(item, callback);
        }
      }
    }
  }
}

function collectNetworkCalls(
  ast: EstreeNode,
  id: string,
  srcDir: string,
  results: NetworkCallInfo[],
) {
  visitEstree(ast, node => {
    if (
      node.type === 'CallExpression' &&
      node.callee?.type === 'MemberExpression' &&
      node.callee.object?.type === 'Identifier' &&
      node.callee.object.name === 'Network' &&
      node.callee.property?.type === 'Identifier' &&
      TARGET_METHODS.has(node.callee.property.name)
    ) {
      const arg = node.arguments?.[1] ?? node.arguments?.[0];
      if (arg?.type !== 'ObjectExpression') {
        return;
      }

      const urlProp = arg.properties?.find(
        (property: EstreeNode) =>
          property.type === 'Property' &&
          ((property.key?.type === 'Identifier' && property.key.name === 'url') ||
            (property.key?.type === 'Literal' && property.key.value === 'url')),
      );
      if (!urlProp) {
        return;
      }

      results.push({
        method: node.callee.property.name,
        url: extractUrlFromEstree(urlProp.value),
        file: path.relative(path.resolve(srcDir, '..'), id),
      });
    }
  });
}

function getDedupedRoutes(results: NetworkCallInfo[]) {
  return Array.from(
    new Map(
      results.map(item => [`${item.method}:${item.url}:${item.file}`, item]),
    ).values(),
  );
}

function writeRoutes(results: NetworkCallInfo[]) {
  try {
    const outDir = path.dirname(CLIENT_ROUTES_FILE);
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }
    fs.writeFileSync(CLIENT_ROUTES_FILE, JSON.stringify(results, null, 2));
  } catch {
    // Ignore route dump failures in build-time analysis.
  }
}

export function networkUrlAnalyzerPlugin(srcDir: string) {
  const results: NetworkCallInfo[] = [];
  let isBuild = false;

  return {
    name: 'network-url-analyzer',
    buildStart(this: { meta: { watchMode?: boolean } }) {
      isBuild = !this.meta.watchMode;
      if (!isBuild) {
        return;
      }
      results.length = 0;
      try {
        fs.unlinkSync(CLIENT_ROUTES_FILE);
      } catch {
        // Ignore missing route snapshot files.
      }
    },
    transform(this: { parse: (code: string) => unknown }, code: string, id: string) {
      if (!isBuild) {
        return;
      }
      try {
        if (!id.startsWith(srcDir) || id.includes('network.ts')) {
          return;
        }
        if (!/\.(ts|tsx|js|jsx)$/.test(id)) {
          return;
        }

        const ast = this.parse(code) as EstreeNode;
        collectNetworkCalls(ast, id, srcDir, results);
      } catch {
        // Ignore analyzer failures and avoid blocking builds.
      }
    },
    closeBundle() {
      if (!isBuild) {
        return;
      }
      const deduped = getDedupedRoutes(results);
      writeRoutes(deduped);
      results.length = 0;
    },
  };
}
