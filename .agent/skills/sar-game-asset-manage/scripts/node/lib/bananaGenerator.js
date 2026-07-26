const path = require('path');
const { generateImage } = require('./genImage.js');
const { ak, bananaWorkflow } = require('../config.js');
const { buildBananaPrompt } = require('./promptBuilder.js');
const { logAssetRequest, logFailure, logSuccess } = require('./logger.js');
const { sanitizeUri } = require('./assetStore.js');

function buildCdnAssetPath(cdnRootPath, assetId) {
  return path.join(cdnRootPath, `${assetId}.png`);
}

// 统一结果结构，方便批量和单资产入口共用写回逻辑。
function createResult(asset) {
  return {
    id: asset.id,
    type: asset.type,
    usage: asset.usage || null,
    localPath: null,
    localPaths: {},
    sourceImageUrl: null,
    cdnUrl: null,
    uri: null,
    error: null,
  };
}

function getAssetPrompt(asset) {
  return asset.prompt || '';
}

function resolveParentMediaInput(parentAsset, sourceImageByAssetId) {
  if (!parentAsset) {
    return '';
  }

  // 批量生成优先使用本轮父资产的 Flowspace 原图；单独重跑则回退到父资产稳定 CDN uri。
  return sanitizeUri(sourceImageByAssetId.get(parentAsset.id)) || sanitizeUri(parentAsset.uri);
}

function buildWorkflowParams({ asset, parentAsset, workflowInfo, prompt, sourceImageByAssetId }) {
  const params = {
    [workflowInfo.promptNode]: prompt,
  };

  if (workflowInfo.mediaInputNode) {
    const parentMediaInput = resolveParentMediaInput(parentAsset, sourceImageByAssetId);
    if (!parentMediaInput) {
      throw new Error(`Asset ${asset.id} missing parent image uri for media input`);
    }
    params[workflowInfo.mediaInputNode] = parentMediaInput;
  }

  return params;
}

// 生成单个 raster_image 的唯一核心流程：校验 -> prompt -> workflow 参数 -> 重试 -> 产物结果。
async function generateBananaAsset(options) {
  const {
    asset,
    parentAsset = null,
    assetsData,
    rootPath,
    cdnRootPath,
    sourceImageByAssetId = new Map(),
    maxRetries = 5,
    scope = 'GenerateAssetsByBanana',
  } = options;

  const result = createResult(asset);

  if (asset.type !== 'raster_image') {
    result.error = `Only raster_image assets can be generated, got type: ${asset.type}`;
    logFailure(scope, asset.id, result.error);
    return result;
  }

  const workflowInfo = bananaWorkflow[asset.usage];
  if (!workflowInfo) {
    result.error = `No workflow found for usage: ${asset.usage}`;
    logFailure(scope, asset.id, result.error);
    return result;
  }

  const basePrompt = getAssetPrompt(asset);
  if (!basePrompt) {
    result.error = `No prompt found for asset ${asset.id}`;
    logFailure(scope, asset.id, result.error);
    return result;
  }

  const prompt = buildBananaPrompt({
    usage: asset.usage,
    prompt: basePrompt,
    gameArtStyle: assetsData.game_art_style,
    size: asset.size,
  });

  logAssetRequest(scope, {
    assetId: asset.id,
    usage: asset.usage,
    size: asset.size || null,
    parentAssetId: parentAsset?.id || null,
    workflowId: workflowInfo.id,
    prompt,
  });

  let lastError = null;

  // Flowspace/CDN 偶发失败较常见，保留原脚本的 5 次线性退避重试策略。
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const imageResult = await generateImage({
        params: buildWorkflowParams({
          asset,
          parentAsset,
          workflowInfo,
          prompt,
          sourceImageByAssetId,
        }),
        responseNode: workflowInfo.responseNode,
        flowspaceApiKey: ak,
        flowspaceWorkflowId: workflowInfo.id,
        outputPath: path.join(rootPath, `${asset.id}.png`),
        size: asset.size,
        cdnPath: buildCdnAssetPath(cdnRootPath, asset.id),
        usage: asset.usage,
      });

      result.localPath = imageResult.localPath;
      result.localPaths.imagePath = imageResult.localPath;
      result.sourceImageUrl = imageResult.sourceImageUrl || imageResult.imageUrl || null;
      result.cdnUrl = imageResult.cdnUrl;

      if (result.sourceImageUrl) {
        // 只放在内存里供后续子资产使用，避免 asset-list 出现临时字段。
        sourceImageByAssetId.set(asset.id, result.sourceImageUrl);
      }

      logSuccess(scope, asset.id, result);
      return result;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      logFailure(scope, `attempt ${attempt}/${maxRetries} for ${asset.id}`, lastError);

      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }
  }

  result.error = lastError?.message || 'Unknown error';
  logFailure(scope, asset.id, result.error);
  return result;
}

module.exports = {
  buildCdnAssetPath,
  generateBananaAsset,
};
