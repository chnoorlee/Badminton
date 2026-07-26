const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CLIENT_FILE = '/tmp/routes/client-routes.json';
const OPENCARD_CLIENT_FILE = '/tmp/routes/opencard-client-routes.json';
const SERVER_FILE = '/tmp/routes/server-routes.json';
const FEED_CARD_SCHEMA_FILE = path.join(ROOT, 'feed/feed-card.json');
const OPENCARD_DIR = path.join(ROOT, 'opencard');

function loadJson(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`文件不存在: ${filePath}`);
    console.error('请确保前端和服务端都已经至少构建过一次。');
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function withRouteSourceTag(routes, sourceLabel) {
  return routes.map((route) => ({
    ...route,
    file: `${sourceLabel}/${route.file}`,
  }));
}

function loadClientRoutes() {
  const clientRoutes = withRouteSourceTag(loadJson(CLIENT_FILE), '主应用');
  if (!fs.existsSync(OPENCARD_DIR)) {
    return clientRoutes;
  }

  return clientRoutes.concat(
    withRouteSourceTag(loadJson(OPENCARD_CLIENT_FILE), 'opencard'),
  );
}

function normalizeUrl(url) {
  return '/' + url.replace(/^\/+/, '').replace(/\/+$/, '');
}

function isStaticUrl(url) {
  return !url.includes('${') && !url.includes('<dynamic>');
}

function matchRoute(clientUrl, serverRoutes) {
  const normalized = normalizeUrl(clientUrl);

  return serverRoutes.find((route) => {
    const routePath = normalizeUrl(String(route.path));
    if (normalized === routePath) return true;

    const routeParts = routePath.split('/');
    const clientParts = normalized.split('/');
    if (routeParts.length !== clientParts.length) return false;

    return routeParts.every((part, i) => part.startsWith(':') || part === clientParts[i]);
  });
}

function main() {
  const clientRoutes = loadClientRoutes();
  const serverRoutes = loadJson(SERVER_FILE);

  console.log('=== 前后端路由一致性检测报告 ===\n');

  // If feed-card.json exists, we require /api/dy_card/data to be present on server side.
  // This is a hard requirement because the feed card renderer relies on this endpoint.
  if (fs.existsSync(FEED_CARD_SCHEMA_FILE)) {
    const requiredPath = '/api/dy_card/data';
    const matched = matchRoute(requiredPath, serverRoutes);
    if (!matched) {
      console.error('--- Feed 卡接口校验失败 ---\n');
      console.error(`检测到 ${FEED_CARD_SCHEMA_FILE}，但服务端未注册必需接口：${requiredPath}`);
      console.error('请在服务端实现并注册该接口（通常为 Controller: @Controller(\'api\') + @All(\'dy_card/data\')）。');
      process.exit(1);
    }
  }

  const mismatched = [];
  for (const cr of clientRoutes) {
    if (cr.url.startsWith('http://') || cr.url.startsWith('https://') || !isStaticUrl(cr.url)) {
      continue;
    } else if (matchRoute(cr.url, serverRoutes)) {
      continue;
    } else {
      mismatched.push(cr);
    }
  }

  console.log('--- 检测结果 ---\n');

  if (mismatched.length > 0) {
    console.log(`未匹配（${mismatched.length} 条）：以下前端请求路径未匹配到服务端路由，请检查前端请求路径是否正确，或确认服务端已注册对应路由`);
    for (const r of mismatched) {
      console.log(`  [${r.method}] ${r.url}  (来源: ${r.file})`);
    }
  } else {
    console.log('所有前端静态请求路径均已在服务端注册对应路由，检测通过。');
  }
}

main();
