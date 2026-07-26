const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const sharp = require('sharp');

const execFileAsync = promisify(execFile);

async function downloadImage(imageUrl, outputPath) {
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const tempPath = `${outputPath}.download`;
  if (fs.existsSync(tempPath)) {
    fs.unlinkSync(tempPath);
  }

  try {
    await execFileAsync('curl', [
      '-L',
      '--fail',
      '--silent',
      '--show-error',
      '--output',
      tempPath,
      imageUrl,
    ]);
  } catch (error) {
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }

    const stderr = error?.stderr ? String(error.stderr).trim() : '';
    const message = stderr || error?.message || String(error);
    throw new Error(`Failed to download image with curl: ${message}`);
  }

  fs.renameSync(tempPath, outputPath);
  return outputPath;
}

// 生成图通常带纯色背景/透明区域，这里用 alpha 边界找到主体占用范围。
function computeAlphaBoundingBox(data, width, height, channels, alphaThreshold = 1) {
  const alphaIndex = channels - 1;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * channels + alphaIndex];
      if (alpha >= alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return null;
  }

  return {
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// 在不改变源图宽高比的前提下，以主体中心裁出最小可用区域。
function computeAspectCropRect(contentBounds, sourceWidth, sourceHeight) {
  if (!contentBounds) {
    return { left: 0, top: 0, width: sourceWidth, height: sourceHeight };
  }

  const aspect = sourceWidth / sourceHeight;
  let cropWidth = Math.max(contentBounds.width, Math.ceil(contentBounds.height * aspect));
  let cropHeight = Math.ceil(cropWidth / aspect);

  if (cropHeight < contentBounds.height) {
    cropHeight = contentBounds.height;
    cropWidth = Math.ceil(cropHeight * aspect);
  }

  cropWidth = Math.min(cropWidth, sourceWidth);
  cropHeight = Math.min(cropHeight, sourceHeight);

  const contentCenterX = contentBounds.left + contentBounds.width / 2;
  const contentCenterY = contentBounds.top + contentBounds.height / 2;
  const maxLeft = Math.max(0, sourceWidth - cropWidth);
  const maxTop = Math.max(0, sourceHeight - cropHeight);

  const left = clamp(Math.round(contentCenterX - cropWidth / 2), 0, maxLeft);
  const top = clamp(Math.round(contentCenterY - cropHeight / 2), 0, maxTop);

  return { left, top, width: cropWidth, height: cropHeight };
}

// 输出图按 asset.size 的 2x 上限处理，既保留清晰度，也避免生成图过大影响运行时。
function computeOutputSize(assetSize, originalWidth, originalHeight) {
  if (!assetSize || assetSize.length < 2) {
    throw new Error('Asset size missing, cannot resize generated image');
  }

  const [assetWidth, assetHeight] = assetSize;
  if (
    typeof assetWidth !== 'number' ||
    typeof assetHeight !== 'number' ||
    !Number.isFinite(assetWidth) ||
    !Number.isFinite(assetHeight) ||
    assetWidth <= 0 ||
    assetHeight <= 0
  ) {
    throw new Error(`Invalid asset size, cannot resize generated image: ${JSON.stringify(assetSize)}`);
  }

  const scale = Math.min(2, originalWidth / assetWidth, originalHeight / assetHeight);
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error(
      `Cannot compute output scale from asset size ${JSON.stringify(assetSize)} and original size ${originalWidth}x${originalHeight}`
    );
  }

  const width = Math.max(1, Math.min(originalWidth, Math.round(assetWidth * scale)));
  const height = Math.max(1, Math.min(originalHeight, Math.round(assetHeight * scale)));

  return { width, height, scale };
}

// 后处理职责限定为裁透明边、按目标比例裁切、缩放回运行时可控尺寸。
async function resizeImageToAssetSize(inputPath, outputPath, size) {
  if (!size || size.length < 2) {
    throw new Error('Asset size missing, cannot resize generated image');
  }

  const metadata = await sharp(inputPath).metadata();
  const sourceWidth = metadata.width;
  const sourceHeight = metadata.height;

  if (!sourceWidth || !sourceHeight) {
    throw new Error(`Unable to read generated image size: ${inputPath}`);
  }

  const image = sharp(inputPath, { limitInputPixels: false });
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const contentBounds = computeAlphaBoundingBox(data, info.width, info.height, info.channels);
  const cropRect = computeAspectCropRect(contentBounds, sourceWidth, sourceHeight);
  const outputSize = computeOutputSize(size, sourceWidth, sourceHeight);

  const parsed = path.parse(outputPath);
  const outputExt = parsed.ext || '.png';
  const tempPath = path.join(parsed.dir, `${parsed.name || 'image'}_resized${outputExt}`);

  try {
    await sharp(inputPath)
      .extract(cropRect)
      .resize({
        width: outputSize.width,
        height: outputSize.height,
        fit: 'fill',
      })
      .png()
      .toFile(tempPath);

    if (fs.existsSync(outputPath)) {
      fs.unlinkSync(outputPath);
    }

    fs.renameSync(tempPath, outputPath);
    return outputPath;
  } catch (err) {
    console.error('[Text2Image] Failed to resize image:', err instanceof Error ? err.message : String(err));
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    throw err;
  }
}

module.exports = {
  downloadImage,
  resizeImageToAssetSize,
};
