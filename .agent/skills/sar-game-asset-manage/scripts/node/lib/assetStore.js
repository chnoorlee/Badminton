const fs = require('fs');
const path = require('path');

function loadAssetList(assetsJsonPath) {
  return JSON.parse(fs.readFileSync(assetsJsonPath, 'utf-8'));
}

function saveAssetList(assetsJsonPath, assetsData) {
  fs.writeFileSync(assetsJsonPath, JSON.stringify(assetsData, null, 2), 'utf-8');
}

function getOutputPaths(assetsJsonPath, assetsData) {
  const assetsDir = path.dirname(assetsJsonPath);
  const gameName = assetsData.game_name;

  return {
    gameName,
    rootPath: path.join(assetsDir, '..', 'ai-game', gameName),
    cdnRootPath: path.join('ai-game', gameName),
  };
}

// 给 CDN uri 追加时间戳参数，避免小游戏侧或 CDN 缓存继续命中旧图片。
function appendTimestampParam(uri, timestamp = Date.now()) {
  const separator = uri.includes('?') ? '&' : '?';
  return `${uri}${separator}t=${timestamp}`;
}

function sanitizeUri(uri) {
  if (!uri) return '';
  return String(uri).trim().replace(/^`+|`+$/g, '');
}

// 递归查找资产并返回直接父节点；character_extend 需要父资产作为输入图来源。
function findAssetWithParent(assets, assetId, parentAsset = null) {
  for (const asset of assets || []) {
    if (asset.id === assetId) {
      return { asset, parentAsset };
    }

    const found = findAssetWithParent(asset.sub_assets, assetId, asset);
    if (found) {
      return found;
    }
  }

  return null;
}

function updateAssetUri(assets, assetId, uri) {
  for (const asset of assets || []) {
    if (asset.id === assetId) {
      asset.uri = uri;
      return true;
    }

    if (updateAssetUri(asset.sub_assets, assetId, uri)) {
      return true;
    }
  }

  return false;
}

// 仅清目标资产 uri，不删除 prompt/size/usage 等资源契约字段。
function clearAssetUri(assets, assetId) {
  for (const asset of assets || []) {
    if (asset.id === assetId) {
      const hadUri = Object.prototype.hasOwnProperty.call(asset, 'uri');
      delete asset.uri;
      return hadUri;
    }

    if (clearAssetUri(asset.sub_assets, assetId)) {
      return true;
    }
  }

  return false;
}

// 旧版本脚本曾把父素材 TOS 地址临时写入 asset-list；新链路只做清理，不再写入。
function clearTransientFields(assets) {
  let clearedCount = 0;

  for (const asset of assets || []) {
    if (Object.prototype.hasOwnProperty.call(asset, 'temp_tos_uri')) {
      delete asset.temp_tos_uri;
      clearedCount++;
    }
    if (Object.prototype.hasOwnProperty.call(asset, 'temp_tos_url')) {
      delete asset.temp_tos_url;
      clearedCount++;
    }
    clearedCount += clearTransientFields(asset.sub_assets);
  }

  return clearedCount;
}

// 成功结果才会写回 uri；失败结果保持 asset-list 中其它资源契约不变。
function writeResultUri(assets, result, timestamp = Date.now()) {
  if (result.error || !result.cdnUrl) {
    return null;
  }

  const uri = appendTimestampParam(result.cdnUrl, timestamp);
  if (!updateAssetUri(assets, result.id, uri)) {
    return null;
  }

  result.uri = uri;
  return uri;
}

module.exports = {
  appendTimestampParam,
  clearAssetUri,
  clearTransientFields,
  findAssetWithParent,
  getOutputPaths,
  loadAssetList,
  sanitizeUri,
  saveAssetList,
  updateAssetUri,
  writeResultUri,
};
