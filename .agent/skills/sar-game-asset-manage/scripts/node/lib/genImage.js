const { flowspaceConfig } = require('../config.js');
const { uploadToCDN } = require('./cdnUploader.js');
const { runWorkflow } = require('./flowspaceClient.js');
const { downloadImage, resizeImageToAssetSize } = require('./imagePipeline.js');
const { logFailure, logRequest } = require('./logger.js');

function computeScaledSize(size, minArea) {
  if (!size || size.length < 2) return null;
  const [width, height] = size;
  if (typeof width !== 'number' || typeof height !== 'number') return null;
  if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
  if (width <= 0 || height <= 0) return null;

  const currentArea = width * height;
  if (!Number.isFinite(currentArea) || currentArea <= 0) return null;

  const targetArea = (minArea ?? 1100000) + 1;
  let k = Math.sqrt(targetArea / currentArea);
  if (!Number.isFinite(k) || k <= 0) return null;

  let scaledWidth = Math.ceil(width * k);
  let scaledHeight = Math.ceil(height * k);

  for (let i = 0; i < 1000 && scaledWidth * scaledHeight <= (minArea ?? 1100000); i++) {
    k *= 1.0001;
    scaledWidth = Math.ceil(width * k);
    scaledHeight = Math.ceil(height * k);
  }

  if (scaledWidth * scaledHeight <= (minArea ?? 1100000)) {
    scaledWidth = Math.ceil(width * k) + 1;
    scaledHeight = Math.ceil(height * (scaledWidth / width));
  }

  return { width: scaledWidth, height: scaledHeight };
}

function applyScaledSizeToWorkflowParams(workflowParams, scaledSize) {
  if (!workflowParams || !scaledSize) return workflowParams;
  const result = { ...workflowParams };

  for (const [key, value] of Object.entries(result)) {
    if (typeof value !== 'number') continue;
    const lowerKey = key.toLowerCase();
    if (lowerKey.includes('width')) result[key] = scaledSize.width;
    if (lowerKey.includes('height')) result[key] = scaledSize.height;
  }

  return result;
}

// 编排一次完整的图片生产：Flowspace 出图 -> 下载到本地 -> 按 asset.size 后处理 -> 上传 CDN。
async function generateImage(params) {
  const {
    params: workflowParams,
    responseNode,
    flowspaceApiKey,
    flowspaceWorkflowId,
    outputPath,
    size,
    cdnPath,
  } = params;

  const scaledSize = computeScaledSize(size, 1100000);
  // Banana workflow 可能通过任意 width/height 参数名接收尺寸，这里只调整数值型宽高参数。
  const effectiveWorkflowParams = applyScaledSizeToWorkflowParams(workflowParams, scaledSize);

  logRequest('Text2Image', {
    workflowId: flowspaceWorkflowId,
    responseNode,
    outputPath: outputPath || null,
    size: size || null,
    cdnPath: cdnPath || null,
    params: effectiveWorkflowParams,
  });

  try {
    const workflowResult = await runWorkflow({
      baseUrl: flowspaceConfig.baseUrl,
      timeoutSeconds: flowspaceConfig.timeout,
      workflowId: flowspaceWorkflowId,
      apiKey: flowspaceApiKey,
      params: effectiveWorkflowParams,
      responseNode,
    });

    let localPath = outputPath || null;
    if (localPath) {
      localPath = await downloadImage(workflowResult.sourceImageUrl, localPath);
      // 产物仍按 asset-list 中声明的 size 做基准，保证运行时代码使用稳定资源尺寸。
      localPath = await resizeImageToAssetSize(localPath, localPath, size);
    }

    let cdnUrl = null;
    if (cdnPath && localPath) {
      cdnUrl = await uploadToCDN(localPath, cdnPath);
    }

    console.log('[Text2Image] Success:', {
      taskId: workflowResult.taskId,
      sourceImageUrl: workflowResult.sourceImageUrl,
      localPath,
      cdnUrl,
    });

    return {
      imageUrl: workflowResult.sourceImageUrl,
      sourceImageUrl: workflowResult.sourceImageUrl,
      localPath,
      cdnUrl,
    };
  } catch (error) {
    logFailure('Text2Image', 'generation', error);
    throw error;
  }
}

module.exports = {
  generateImage,
  resizeImageToAssetSize,
};
