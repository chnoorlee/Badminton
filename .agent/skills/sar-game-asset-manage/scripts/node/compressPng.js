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

async function downloadImage(url, workDir) {
  const inputPath = path.join(workDir, 'source.png');
  await execFileAsync('curl', ['-L', '--fail', '--silent', '--show-error', '-o', inputPath, url]);
  return inputPath;
}

async function main() {
  const input = process.argv[2];
  if (!input || input === '--help' || input === '-h') {
    console.log('Usage: node compressPng.js <local-png-path-or-http-url>');
    process.exit(input ? 0 : 1);
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sar-compress-png-'));
  const inputPath = isHttpUrl(input) ? await downloadImage(input, workDir) : path.resolve(input);
  const outputPath = path.join(workDir, 'output.png');

  try {
    const sharp = require('sharp');
    await sharp(inputPath, { limitInputPixels: false })
      .png({
        compressionLevel: 9,
        effort: 10,
        palette: true,
        quality: 80,
      })
      .toFile(outputPath);

    const cdnUrl = await uploadToCDN(outputPath);
    console.log(cdnUrl);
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
