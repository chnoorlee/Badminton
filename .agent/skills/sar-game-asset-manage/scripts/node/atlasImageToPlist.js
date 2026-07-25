#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const { fileURLToPath } = require('url');
const sharp = require('sharp');
const { uploadToCDN } = require('./lib/cdnUploader.js');

const DEFAULT_INSET = 2;

function printUsage() {
  console.log(`Usage:
  node atlasImageToPlist.js <atlas_image> <rows> <columns> [options]

Args:
  atlas_image     Local image path, file:// URL, or remote HTTP(S) image URL.
  rows            Row count of the existing atlas grid.
  columns         Column count of the existing atlas grid.

Options:
  --name <name>          Output base name. Defaults to atlas image file name.
  --cdn-dir <path>       CDN directory. Defaults to ai-game/sprite-animation/<name>.
  --inset <pixels>       Pixels trimmed from every cell edge to avoid grid separator lines. Defaults to ${DEFAULT_INSET}.
  --frame-prefix <name>  Frame name prefix. Defaults to --name.
  --work-dir <path>      Local working directory for downloaded remote images.
  --keep-workdir         Keep downloaded temp files.
  --help                 Show this help.

Output:
  Prints a JSON result containing atlas_uri and atlas_plist_uri.`);
}

function parseArgs(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  const positional = [];
  const options = {
    name: '',
    cdnDir: '',
    inset: DEFAULT_INSET,
    framePrefix: '',
    workDir: '',
    keepWorkdir: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }

    switch (arg) {
      case '--name':
        options.name = requireValue(argv, ++i, arg);
        break;
      case '--cdn-dir':
        options.cdnDir = requireValue(argv, ++i, arg);
        break;
      case '--inset':
        options.inset = parseNonNegativeInteger(requireValue(argv, ++i, arg), arg);
        break;
      case '--frame-prefix':
        options.framePrefix = requireValue(argv, ++i, arg);
        break;
      case '--work-dir':
        options.workDir = requireValue(argv, ++i, arg);
        break;
      case '--keep-workdir':
        options.keepWorkdir = true;
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (positional.length < 3) {
    printUsage();
    throw new Error('Missing required arguments: <atlas_image> <rows> <columns>');
  }

  const [atlasImage, rowsRaw, columnsRaw] = positional;
  return {
    atlasImage,
    rows: parsePositiveInteger(rowsRaw, 'rows'),
    columns: parsePositiveInteger(columnsRaw, 'columns'),
    ...options,
  };
}

function requireValue(argv, index, optionName) {
  const value = argv[index];
  if (!value || value.startsWith('--')) {
    throw new Error(`${optionName} requires a value`);
  }
  return value;
}

function parsePositiveInteger(value, label) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${label}: ${value}`);
  }
  return parsed;
}

function parseNonNegativeInteger(value, label) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error(`Invalid ${label}: ${value}`);
  }
  return parsed;
}

function sanitizeName(value) {
  const cleaned = String(value || '')
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || `atlas_${Date.now()}`;
}

function nameFromImagePath(imagePath) {
  try {
    const url = new URL(imagePath);
    return sanitizeName(path.posix.basename(url.pathname));
  } catch {
    return sanitizeName(path.basename(imagePath));
  }
}

function isHttpUrl(value) {
  return /^https?:\/\//i.test(String(value || ''));
}

function extensionFromImagePath(imagePath) {
  try {
    const url = new URL(imagePath);
    const ext = path.posix.extname(url.pathname);
    if (ext) {
      return ext;
    }
  } catch {
    const ext = path.extname(imagePath);
    if (ext) {
      return ext;
    }
  }
  return '.png';
}

function resolveLocalImagePath(imagePath) {
  if (isHttpUrl(imagePath)) {
    return null;
  }
  if (/^file:\/\//i.test(imagePath)) {
    return fileURLToPath(imagePath);
  }
  return path.resolve(imagePath);
}

async function downloadImage(imageUrl, workDir) {
  if (typeof fetch !== 'function') {
    throw new Error('Global fetch is unavailable in this Node.js runtime. Use Node.js 20+.');
  }

  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Failed to download image: HTTP ${response.status} ${response.statusText}`);
  }
  if (!response.body) {
    throw new Error('Failed to download image: response body is empty');
  }

  const imagePath = path.join(workDir, `source-atlas${extensionFromImagePath(imageUrl)}`);
  await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(imagePath));
  return imagePath;
}

async function prepareLocalImage(imagePath, workDir) {
  const localPath = resolveLocalImagePath(imagePath);
  if (localPath) {
    return localPath;
  }
  return downloadImage(imagePath, workDir);
}

async function probeImageSize(imagePath) {
  const metadata = await sharp(imagePath).metadata();
  if (!Number.isInteger(metadata.width) || !Number.isInteger(metadata.height) || metadata.width <= 0 || metadata.height <= 0) {
    throw new Error(`Unable to probe image size: ${imagePath}`);
  }
  return { width: metadata.width, height: metadata.height };
}

function makeCellBounds(totalSize, count, inset) {
  const bounds = [];
  for (let index = 0; index < count; index++) {
    const rawStart = Math.round((index * totalSize) / count);
    const rawEnd = Math.round(((index + 1) * totalSize) / count);
    const start = rawStart + inset;
    const end = rawEnd - inset;
    const size = end - start;
    if (size <= 0) {
      throw new Error(`Inset ${inset} is too large for ${count} cells in ${totalSize}px`);
    }
    bounds.push({ start, size });
  }
  return bounds;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function plistString(value) {
  return `<string>${escapeXml(value)}</string>`;
}

function md5(value) {
  return crypto.createHash('md5').update(String(value)).digest('hex');
}

function buildSmartUpdate({ name, rows, columns, width, height, inset }) {
  const textureHash = md5(`${name}.png:${width}x${height}`);
  const framesHash = md5(`${rows}x${columns}:${width}x${height}:${inset}`);
  const configHash = md5('sar-atlas-image-to-plist-v1');
  return `$TexturePacker:SmartUpdate:${textureHash}:${framesHash}:${configHash}$`;
}

function buildPlist({ name, framePrefix, rows, columns, imageWidth, imageHeight, inset, textureFileName }) {
  const xBounds = makeCellBounds(imageWidth, columns, inset);
  const yBounds = makeCellBounds(imageHeight, rows, inset);
  const framesXml = [];

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column;
      const x = xBounds[column];
      const y = yBounds[row];
      const frameName = `${framePrefix}_${String(index).padStart(5, '0')}.png`;

      framesXml.push(`            <key>${escapeXml(frameName)}</key>
            <dict>
                <key>aliases</key>
                <array/>
                <key>spriteOffset</key>
                ${plistString('{0,0}')}
                <key>spriteSize</key>
                ${plistString(`{${x.size},${y.size}}`)}
                <key>spriteSourceSize</key>
                ${plistString(`{${x.size},${y.size}}`)}
                <key>textureRect</key>
                ${plistString(`{{${x.start},${y.start}},{${x.size},${y.size}}}`)}
                <key>textureRotated</key>
                <false/>
            </dict>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple Computer//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
    <dict>
        <key>frames</key>
        <dict>
${framesXml.join('\n')}
        </dict>
        <key>metadata</key>
        <dict>
            <key>format</key>
            <integer>3</integer>
            <key>pixelFormat</key>
            ${plistString('RGBA8888')}
            <key>premultiplyAlpha</key>
            <false/>
            <key>realTextureFileName</key>
            ${plistString(textureFileName)}
            <key>size</key>
            ${plistString(`{${imageWidth},${imageHeight}}`)}
            <key>smartupdate</key>
            ${plistString(buildSmartUpdate({ name, rows, columns, width: imageWidth, height: imageHeight, inset }))}
            <key>textureFileName</key>
            ${plistString(textureFileName)}
        </dict>
    </dict>
</plist>
`;
}

function appendTimestampParam(uri, timestamp = Date.now()) {
  const separator = uri.includes('?') ? '&' : '?';
  return `${uri}${separator}t=${timestamp}`;
}

function removeDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const name = sanitizeName(args.name || nameFromImagePath(args.atlasImage));
  const framePrefix = sanitizeName(args.framePrefix || name);
  const imageExtension = extensionFromImagePath(args.atlasImage).toLowerCase();
  const workDir = args.workDir
    ? path.resolve(args.workDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), `sar-atlas-plist-${name}-`));
  fs.mkdirSync(workDir, { recursive: true });
  const plistPath = path.join(workDir, `${name}.plist`);
  const cdnDir = args.cdnDir || path.posix.join('ai-game', 'sprite-animation', name);

  try {
    console.log(`[atlas-image-to-plist] preparing local image: ${args.atlasImage}`);
    const localImagePath = await prepareLocalImage(args.atlasImage, workDir);
    const imageSize = await probeImageSize(localImagePath);
    const textureFileName = `${name}${imageExtension}`;

    console.log(
      `[atlas-image-to-plist] generating plist: ${args.rows}x${args.columns}, image=${imageSize.width}x${imageSize.height}, inset=${args.inset}`
    );
    fs.writeFileSync(plistPath, buildPlist({
      name,
      framePrefix,
      rows: args.rows,
      columns: args.columns,
      imageWidth: imageSize.width,
      imageHeight: imageSize.height,
      inset: args.inset,
      textureFileName,
    }), 'utf-8');

    console.log(`[atlas-image-to-plist] uploading to CDN: ${cdnDir}`);
    const timestamp = Date.now();
    const atlasUrl = appendTimestampParam(
      await uploadToCDN(localImagePath, path.posix.join(cdnDir, textureFileName)),
      timestamp
    );
    const plistUrl = appendTimestampParam(
      await uploadToCDN(plistPath, path.posix.join(cdnDir, `${name}.plist`)),
      timestamp
    );

    const frameWidth = Math.round(imageSize.width / args.columns) - args.inset * 2;
    const frameHeight = Math.round(imageSize.height / args.rows) - args.inset * 2;
    const result = {
      name,
      frame_count: args.rows * args.columns,
      rows: args.rows,
      columns: args.columns,
      inset: args.inset,
      atlas_size: [imageSize.width, imageSize.height],
      frame_size_approx: [frameWidth, frameHeight],
      atlas_uri: atlasUrl,
      atlas_plist_uri: plistUrl,
    };

    if (args.keepWorkdir) {
      result.work_dir = workDir;
      result.local_atlas = localImagePath;
      result.local_plist = plistPath;
    }

    console.log('[atlas-image-to-plist] Success');
    console.log(JSON.stringify(result, null, 2));
  } finally {
    if (!args.keepWorkdir && !args.workDir) {
      removeDir(workDir);
    }
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('[atlas-image-to-plist] Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
