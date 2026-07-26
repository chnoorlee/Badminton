const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { ak, flowspaceConfig } = require('../config.js');
const { uploadToCDN } = require('./cdnUploader.js');
const { runWorkflowOutputs } = require('./flowspaceClient.js');
const { logRequest } = require('./logger.js');

const execFileAsync = promisify(execFile);

function sanitizeName(value) {
  const cleaned = String(value || '')
    .trim()
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || `asset_${Date.now()}`;
}

function appendTimestampParam(uri, timestamp = Date.now()) {
  const separator = uri.includes('?') ? '&' : '?';
  return `${uri}${separator}t=${timestamp}`;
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
    throw new Error(`Failed to download generated asset: ${message}`);
  }

  fs.renameSync(tempPath, outputPath);
  return outputPath;
}

function defaultCdnDir(name) {
  return path.posix.join('ai-game', 'asset-produce', name);
}

function createWorkDir(name, workDir) {
  return workDir
    ? path.resolve(workDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), `sar-asset-produce-${name}-`));
}

async function produceCommonAsset(options) {
  const {
    scope,
    workflow,
    params,
    responseNodes,
    outputs,
    name: rawName,
    cdnDir: rawCdnDir,
    workDir: rawWorkDir,
    keepWorkdir = false,
  } = options;

  const name = sanitizeName(rawName);
  const cdnDir = rawCdnDir || defaultCdnDir(name);
  const workDir = createWorkDir(name, rawWorkDir);

  try {
    logRequest(scope, {
      workflowId: workflow.id,
      name,
      cdnDir,
      params,
      responseNodes,
    });

    const workflowResult = await runWorkflowOutputs({
      baseUrl: flowspaceConfig.baseUrl,
      timeoutSeconds: flowspaceConfig.timeout,
      workflowId: workflow.id,
      apiKey: ak,
      params,
      responseNodes,
    });

    const timestamp = Date.now();
    const result = {
      name,
      cdn_dir: cdnDir,
      workflow_id: workflow.id,
      task_id: workflowResult.taskId,
      outputs: {},
    };

    for (const output of outputs) {
      const sourceUrl = workflowResult.sourceUrls[output.key];
      const fileName = output.fileName(name);
      const localPath = path.join(workDir, fileName);
      await downloadUrlToFile(sourceUrl, localPath);

      const cdnUri = appendTimestampParam(
        await uploadToCDN(localPath, path.posix.join(cdnDir, fileName)),
        timestamp
      );

      result.outputs[output.key] = {
        source_uri: sourceUrl,
        local_path: keepWorkdir || rawWorkDir ? localPath : null,
        cdn_uri: cdnUri,
      };
      result[`${output.key}_uri`] = cdnUri;
    }

    if (keepWorkdir || rawWorkDir) {
      result.work_dir = workDir;
    }

    console.log(`[${scope}] Success`);
    console.log(JSON.stringify(result, null, 2));
    return result;
  } finally {
    if (!keepWorkdir && !rawWorkDir) {
      removeDir(workDir);
    }
  }
}

module.exports = {
  produceCommonAsset,
  sanitizeName,
};
