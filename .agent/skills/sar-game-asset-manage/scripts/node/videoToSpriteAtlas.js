#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const { fileURLToPath } = require('url');
const { uploadToCDN } = require('./lib/cdnUploader.js');

const execFileAsync = promisify(execFile);
const DEFAULT_MAX_ATLAS_SIZE = 2048;

function printUsage() {
  console.log(`Usage:
  node videoToSpriteAtlas.js <video_url> <frame_count> <speed> [options]

Args:
  video_url       Remote video URL to download before extraction. Local paths and file:// URLs are also supported.
                  MP4/MOV are supported; MOV alpha is preserved.
  frame_count     Number of evenly sampled frames. Must be a positive integer.
  speed           Playback speed / frame rate metadata returned in the result JSON.

Options:
  --name <name>          Output base name. Defaults to video file name or timestamp.
  --cdn-dir <path>       CDN directory. Defaults to ai-game/sprite-animation/<name>.
  --work-dir <path>      Local working directory. Defaults to a temp directory.
  --max-size <number>    Max atlas width/height. Defaults to ${DEFAULT_MAX_ATLAS_SIZE}.
  --keep-workdir         Keep extracted frames and local atlas files.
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
    workDir: '',
    maxSize: DEFAULT_MAX_ATLAS_SIZE,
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
      case '--work-dir':
        options.workDir = requireValue(argv, ++i, arg);
        break;
      case '--max-size':
        options.maxSize = parsePositiveInteger(requireValue(argv, ++i, arg), arg);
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
    throw new Error('Missing required arguments: <video_url> <frame_count> <speed>');
  }

  const [videoUrl, frameCountRaw, speedRaw] = positional;
  const frameCount = parsePositiveInteger(frameCountRaw, 'frame_count');

  const speed = Number(speedRaw);
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new Error(`Invalid speed: ${speedRaw}`);
  }

  return {
    videoUrl,
    frameCount,
    speed,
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

function sanitizeName(value) {
  const cleaned = String(value || '')
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || `sprite_${Date.now()}`;
}

function nameFromVideoUrl(videoUrl) {
  try {
    const url = new URL(videoUrl);
    const base = path.posix.basename(url.pathname);
    return sanitizeName(base);
  } catch {
    return sanitizeName(path.basename(videoUrl));
  }
}

function isHttpUrl(value) {
  return /^https?:\/\//i.test(String(value || ''));
}

function contentTypeToExtension(contentType) {
  const normalized = String(contentType || '').toLowerCase();
  if (normalized.includes('quicktime') || normalized.includes('mov')) {
    return '.mov';
  }
  if (normalized.includes('mp4') || normalized.includes('mpeg-4')) {
    return '.mp4';
  }
  if (normalized.includes('webm')) {
    return '.webm';
  }
  return '';
}

function extensionFromVideoUrl(videoUrl, contentType = '') {
  try {
    const url = new URL(videoUrl);
    const ext = path.posix.extname(url.pathname);
    if (ext) {
      return ext;
    }
  } catch {
    const ext = path.extname(videoUrl);
    if (ext) {
      return ext;
    }
  }
  return contentTypeToExtension(contentType) || '.video';
}

function resolveLocalVideoPath(videoUrl) {
  if (isHttpUrl(videoUrl)) {
    return null;
  }
  if (/^file:\/\//i.test(videoUrl)) {
    return fileURLToPath(videoUrl);
  }
  return path.resolve(videoUrl);
}

async function downloadVideo(videoUrl, workDir) {
  if (typeof fetch !== 'function') {
    throw new Error('Global fetch is unavailable in this Node.js runtime. Use Node.js 20+.');
  }

  const response = await fetch(videoUrl);
  if (!response.ok) {
    throw new Error(`Failed to download video: HTTP ${response.status} ${response.statusText}`);
  }
  if (!response.body) {
    throw new Error('Failed to download video: response body is empty');
  }

  const contentType = response.headers.get('content-type') || '';
  const videoPath = path.join(workDir, `source-video${extensionFromVideoUrl(videoUrl, contentType)}`);
  await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(videoPath));
  return videoPath;
}

async function prepareLocalVideo(videoUrl, workDir) {
  const localPath = resolveLocalVideoPath(videoUrl);
  if (localPath) {
    return localPath;
  }
  return downloadVideo(videoUrl, workDir);
}

function formatTime(seconds) {
  return Number(seconds).toFixed(6);
}

async function runCommand(command, args, options = {}) {
  try {
    const result = await execFileAsync(command, args, {
      maxBuffer: 20 * 1024 * 1024,
      ...options,
    });
    return result.stdout;
  } catch (error) {
    const stderr = error?.stderr ? String(error.stderr).trim() : '';
    const stdout = error?.stdout ? String(error.stdout).trim() : '';
    const details = stderr || stdout || error?.message || String(error);
    throw new Error(`${command} failed: ${details}`);
  }
}

async function assertFfmpegAvailable() {
  await runCommand('ffmpeg', ['-version']);
  await runCommand('ffprobe', ['-version']);
}

async function probeVideoDuration(videoPath) {
  const output = await runCommand('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    videoPath,
  ]);
  const duration = Number(String(output).trim());
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Unable to probe video duration: ${videoPath}`);
  }
  return duration;
}

async function extractFrames({ videoPath, frameCount, duration, framesDir }) {
  fs.mkdirSync(framesDir, { recursive: true });
  const framePaths = [];
  for (let index = 0; index < frameCount; index++) {
    const timestamp = ((index + 0.5) * duration) / frameCount;
    const framePath = path.join(framesDir, `frame_${String(index).padStart(4, '0')}.png`);
    await runCommand('ffmpeg', [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-ss',
      formatTime(timestamp),
      '-i',
      videoPath,
      '-vf',
      'format=rgba',
      '-frames:v',
      '1',
      '-f',
      'image2',
      framePath,
    ]);
    framePaths.push(framePath);
  }
  return framePaths;
}

async function probeImageSize(imagePath) {
  const output = await runCommand('ffprobe', [
    '-v',
    'error',
    '-select_streams',
    'v:0',
    '-show_entries',
    'stream=width,height',
    '-of',
    'csv=s=x:p=0',
    imagePath,
  ]);
  const [width, height] = String(output)
    .trim()
    .split('x')
    .map((value) => Number(value));
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error(`Unable to probe image size: ${imagePath}`);
  }
  return { width, height };
}

function computeLayout({ frameCount, sourceWidth, sourceHeight, maxSize }) {
  let best = null;
  for (let columns = 1; columns <= frameCount; columns++) {
    const rows = Math.ceil(frameCount / columns);
    const scale = Math.min(1, maxSize / (columns * sourceWidth), maxSize / (rows * sourceHeight));
    const frameWidth = Math.max(1, Math.floor(sourceWidth * scale));
    const frameHeight = Math.max(1, Math.floor(sourceHeight * scale));
    const atlasWidth = columns * frameWidth;
    const atlasHeight = rows * frameHeight;
    if (atlasWidth > maxSize || atlasHeight > maxSize) {
      continue;
    }

    const candidate = {
      columns,
      rows,
      scale,
      frameWidth,
      frameHeight,
      atlasWidth,
      atlasHeight,
    };

    if (
      !best ||
      candidate.scale > best.scale ||
      (candidate.scale === best.scale && candidate.atlasWidth * candidate.atlasHeight < best.atlasWidth * best.atlasHeight)
    ) {
      best = candidate;
    }
  }

  if (!best) {
    throw new Error(`Unable to fit ${frameCount} frames into ${maxSize}x${maxSize} atlas`);
  }

  return best;
}

async function buildAtlas({ framesDir, frameCount, layout, atlasPath }) {
  const inputPattern = path.join(framesDir, 'frame_%04d.png');
  const filter = [
    'format=rgba',
    `scale=${layout.frameWidth}:${layout.frameHeight}:flags=lanczos`,
    `tile=${layout.columns}x${layout.rows}:nb_frames=${frameCount}:padding=0:margin=0`,
    'format=rgba',
  ].join(',');

  await runCommand('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    '-start_number',
    '0',
    '-i',
    inputPattern,
    '-vf',
    filter,
    '-frames:v',
    '1',
    atlasPath,
  ]);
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

function buildSmartUpdate({ name, frameCount, layout }) {
  const textureHash = md5(`${name}.png:${layout.atlasWidth}x${layout.atlasHeight}`);
  const framesHash = md5(`${frameCount}:${layout.columns}x${layout.rows}:${layout.frameWidth}x${layout.frameHeight}`);
  const configHash = md5('sar-video-to-sprite-atlas-v1');
  return `$TexturePacker:SmartUpdate:${textureHash}:${framesHash}:${configHash}$`;
}

function buildPlist({ name, frameCount, layout }) {
  const textureFileName = `${name}.png`;
  const framesXml = [];

  for (let index = 0; index < frameCount; index++) {
    const column = index % layout.columns;
    const row = Math.floor(index / layout.columns);
    const x = column * layout.frameWidth;
    const y = row * layout.frameHeight;
    const frameName = `${name}_${String(index).padStart(5, '0')}.png`;

    framesXml.push(`            <key>${escapeXml(frameName)}</key>
            <dict>
                <key>aliases</key>
                <array/>
                <key>spriteOffset</key>
                ${plistString('{0,0}')}
                <key>spriteSize</key>
                ${plistString(`{${layout.frameWidth},${layout.frameHeight}}`)}
                <key>spriteSourceSize</key>
                ${plistString(`{${layout.frameWidth},${layout.frameHeight}}`)}
                <key>textureRect</key>
                ${plistString(`{{${x},${y}},{${layout.frameWidth},${layout.frameHeight}}}`)}
                <key>textureRotated</key>
                <false/>
            </dict>`);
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
            ${plistString(`{${layout.atlasWidth},${layout.atlasHeight}}`)}
            <key>smartupdate</key>
            ${plistString(buildSmartUpdate({ name, frameCount, layout }))}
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
  await assertFfmpegAvailable();

  const name = sanitizeName(args.name || nameFromVideoUrl(args.videoUrl));
  const workDir = args.workDir
    ? path.resolve(args.workDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), `sar-sprite-atlas-${name}-`));
  fs.mkdirSync(workDir, { recursive: true });
  const framesDir = path.join(workDir, 'frames');
  const atlasPath = path.join(workDir, `${name}.png`);
  const plistPath = path.join(workDir, `${name}.plist`);
  const cdnDir = args.cdnDir || path.posix.join('ai-game', 'sprite-animation', name);

  try {
    console.log(`[video-to-sprite-atlas] preparing local video: ${args.videoUrl}`);
    const videoPath = await prepareLocalVideo(args.videoUrl, workDir);

    console.log(`[video-to-sprite-atlas] probing video: ${videoPath}`);
    const duration = await probeVideoDuration(videoPath);

    console.log(`[video-to-sprite-atlas] extracting ${args.frameCount} frames`);
    const framePaths = await extractFrames({
      videoPath,
      frameCount: args.frameCount,
      duration,
      framesDir,
    });

    const sourceSize = await probeImageSize(framePaths[0]);
    const layout = computeLayout({
      frameCount: args.frameCount,
      sourceWidth: sourceSize.width,
      sourceHeight: sourceSize.height,
      maxSize: args.maxSize,
    });

    console.log(
      `[video-to-sprite-atlas] packing atlas: ${layout.columns}x${layout.rows}, frame=${layout.frameWidth}x${layout.frameHeight}, atlas=${layout.atlasWidth}x${layout.atlasHeight}`
    );
    await buildAtlas({
      framesDir,
      frameCount: args.frameCount,
      layout,
      atlasPath,
    });

    fs.writeFileSync(plistPath, buildPlist({
      name,
      frameCount: args.frameCount,
      layout,
    }), 'utf-8');

    console.log(`[video-to-sprite-atlas] uploading to CDN: ${cdnDir}`);
    const timestamp = Date.now();
    const atlasUrl = appendTimestampParam(
      await uploadToCDN(atlasPath, path.posix.join(cdnDir, `${name}.png`)),
      timestamp
    );
    const plistUrl = appendTimestampParam(
      await uploadToCDN(plistPath, path.posix.join(cdnDir, `${name}.plist`)),
      timestamp
    );

    const result = {
      name,
      frame_count: args.frameCount,
      speed: args.speed,
      video_duration: duration,
      original_frame_size: [sourceSize.width, sourceSize.height],
      frame_size: [layout.frameWidth, layout.frameHeight],
      layout: {
        columns: layout.columns,
        rows: layout.rows,
      },
      atlas_size: [layout.atlasWidth, layout.atlasHeight],
      atlas_uri: atlasUrl,
      atlas_plist_uri: plistUrl,
    };

    if (args.keepWorkdir) {
      result.work_dir = workDir;
      result.local_video = videoPath;
      result.local_atlas = atlasPath;
      result.local_plist = plistPath;
    }

    console.log('[video-to-sprite-atlas] Success');
    console.log(JSON.stringify(result, null, 2));
  } finally {
    if (!args.keepWorkdir && !args.workDir) {
      removeDir(workDir);
    }
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('[video-to-sprite-atlas] Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
