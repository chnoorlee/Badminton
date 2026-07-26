#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { uploadToCDN } = require('./lib/cdnUploader.js');

const execFileAsync = promisify(execFile);

function isHttpUrl(value) {
  return /^https?:\/\//.test(value);
}

async function downloadAudio(url, workDir) {
  const inputPath = path.join(workDir, 'source-audio');
  await execFileAsync('curl', ['-L', '--fail', '--silent', '--show-error', '-o', inputPath, url]);
  return inputPath;
}

async function main() {
  const input = process.argv[2];
  if (!input || input === '--help' || input === '-h') {
    console.log('Usage: node audioToMp3AndUpload.js <local-audio-path-or-http-url>');
    process.exit(input ? 0 : 1);
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sar-audio-to-mp3-'));
  const sourcePath = isHttpUrl(input) ? await downloadAudio(input, workDir) : path.resolve(input);
  const mp3Path = path.join(workDir, 'output.mp3');

  try {
    await execFileAsync('ffmpeg', [
      '-y',
      '-i', sourcePath,
      '-codec:a', 'libmp3lame',
      '-b:a', '192k',
      mp3Path,
    ]);
    const mp3Uri = await uploadToCDN(mp3Path);
    console.log(mp3Uri);
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
