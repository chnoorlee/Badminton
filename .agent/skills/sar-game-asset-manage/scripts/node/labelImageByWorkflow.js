#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const sharp = require('sharp');
const { ak, flowspaceConfig, imageLabelWorkflow } = require('./config.js');
const { uploadToCDN } = require('./lib/cdnUploader.js');
const { runWorkflow } = require('./lib/flowspaceClient.js');

const execFileAsync = promisify(execFile);

const USAGE = `
Usage:
  node labelImageByWorkflow.js --prompt <prompt> --image-url <url> --name <name> [options]

Options:
  --prompt <prompt>              Image labeling prompt.
  --prompt-file <path>           Read prompt from a UTF-8 text file instead of --prompt.
  --image-url <url>              Original image URL accepted by Flowspace.
  --name <name>                  Output base name.
  --cdn-dir <path>               CDN directory. Defaults to ai-game/asset-produce/<name>.
  --work-dir <path>              Local working directory. Defaults to a temp directory.
  --keep-workdir                 Keep downloaded local assets.
  --help                         Show this help.

Output:
  Uploads <name>_marked.png to CDN, then prints JSON with marked_uri.
`;

function printUsage() {
  console.log(USAGE.trim());
}

function requireValue(argv, index, optionName) {
  const value = argv[index];
  if (!value || value.startsWith('--')) {
    throw new Error(`${optionName} requires a value`);
  }
  return value;
}

function readPromptFromFile(filePath) {
  return fs.readFileSync(filePath, 'utf-8').trim();
}

function parseArgs(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  const result = {
    prompt: '',
    promptFile: '',
    imageUrl: '',
    name: '',
    cdnDir: '',
    workDir: '',
    keepWorkdir: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--prompt':
        result.prompt = requireValue(argv, ++i, arg);
        break;
      case '--prompt-file':
        result.promptFile = requireValue(argv, ++i, arg);
        break;
      case '--image-url':
        result.imageUrl = requireValue(argv, ++i, arg);
        break;
      case '--name':
        result.name = requireValue(argv, ++i, arg);
        break;
      case '--cdn-dir':
        result.cdnDir = requireValue(argv, ++i, arg);
        break;
      case '--work-dir':
        result.workDir = requireValue(argv, ++i, arg);
        break;
      case '--keep-workdir':
        result.keepWorkdir = true;
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (result.promptFile) {
    result.prompt = readPromptFromFile(result.promptFile);
  }

  for (const key of ['prompt', 'imageUrl', 'name']) {
    if (!String(result[key] || '').trim()) {
      throw new Error(`Missing required option: --${toKebabCase(key)}`);
    }
  }

  return result;
}

function toKebabCase(value) {
  return value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function sanitizeName(value) {
  const cleaned = String(value || '')
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || `image_label_${Date.now()}`;
}

function appendTimestampParam(uri, timestamp = Date.now()) {
  const separator = uri.includes('?') ? '&' : '?';
  return `${uri}${separator}t=${timestamp}`;
}

function defaultCdnDir(name) {
  return path.posix.join('ai-game', 'asset-produce', name);
}

function createWorkDir(name, workDir) {
  const dir = workDir
    ? path.resolve(workDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), `sar-image-label-${name}-`));
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function removeDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

async function downloadUrlToFile(url, outputPath) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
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
      url,
    ]);
  } catch (error) {
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    const stderr = error?.stderr ? String(error.stderr).trim() : '';
    const message = stderr || error?.message || String(error);
    throw new Error(`Failed to download generated image: ${message}`);
  }

  fs.renameSync(tempPath, outputPath);
  return outputPath;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const name = sanitizeName(args.name);
  const cdnDir = args.cdnDir || defaultCdnDir(name);
  const workDir = createWorkDir(name, args.workDir);
  const markedPath = path.join(workDir, `${name}_marked.png`);

  try {
    const inputImagePath = path.join(workDir, `${name}_input.png`);
    console.log(`[ImageLabel] downloading input image to probe size`);
    await downloadUrlToFile(args.imageUrl, inputImagePath);
    const metadata = await sharp(inputImagePath).metadata();
    if (!Number.isInteger(metadata.width) || !Number.isInteger(metadata.height) || metadata.width <= 0 || metadata.height <= 0) {
      throw new Error(`Unable to probe input image size: ${args.imageUrl}`);
    }
    const imageWidth = metadata.width;
    const imageHeight = metadata.height;
    console.log(`[ImageLabel] input image size: ${imageWidth}x${imageHeight}`);

    console.log(`[ImageLabel] calling workflow: ${imageLabelWorkflow.id}`);
    const workflowResult = await runWorkflow({
      baseUrl: flowspaceConfig.baseUrl,
      timeoutSeconds: flowspaceConfig.timeout,
      workflowId: imageLabelWorkflow.id,
      apiKey: ak,
      params: {
        [imageLabelWorkflow.promptNode]: args.prompt,
        [imageLabelWorkflow.image]: args.imageUrl,
        [imageLabelWorkflow.widthNode]: imageWidth,
        [imageLabelWorkflow.heightNode]: imageHeight,
      },
      responseNode: imageLabelWorkflow.responseNode,
    });

    await downloadUrlToFile(workflowResult.sourceImageUrl, markedPath);

    const timestamp = Date.now();
    const markedUri = appendTimestampParam(
      await uploadToCDN(markedPath, path.posix.join(cdnDir, `${name}_marked.png`)),
      timestamp
    );

    const result = {
      name,
      cdn_dir: cdnDir,
      workflow_id: imageLabelWorkflow.id,
      task_id: workflowResult.taskId,
      source_marked_uri: workflowResult.sourceImageUrl,
      marked_uri: markedUri,
    };

    if (args.keepWorkdir || args.workDir) {
      result.work_dir = workDir;
      result.local_marked_image = markedPath;
    }

    console.log('[ImageLabel] Success');
    console.log(JSON.stringify(result, null, 2));
    return result;
  } finally {
    if (!args.keepWorkdir && !args.workDir) {
      removeDir(workDir);
    }
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('[ImageLabel] Error:', error instanceof Error ? error.message : error);
    printUsage();
    process.exit(1);
  });
}
