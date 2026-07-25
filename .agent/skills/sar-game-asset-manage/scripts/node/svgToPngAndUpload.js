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

async function downloadSvg(svgUrl, workDir) {
  const outputPath = path.join(workDir, 'source.svg');
  await execFileAsync('curl', ['-L', '--fail', '--silent', '--show-error', '-o', outputPath, svgUrl]);
  return outputPath;
}

async function main() {
  const svg = process.argv[2];
  if (!svg || svg === '--help' || svg === '-h') {
    console.log('Usage: node svgToPngAndUpload.js <local-svg-path-or-http-url>');
    process.exit(svg ? 0 : 1);
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sar-svg-to-png-'));
  const svgPath = isHttpUrl(svg) ? await downloadSvg(svg, workDir) : path.resolve(svg);
  const pngPath = path.join(workDir, 'output.png');
  try {
    const sharp = require('sharp');
    await sharp(svgPath, { limitInputPixels: false }).png().toFile(pngPath);
    const pngUri = await uploadToCDN(pngPath);
    console.log(pngUri);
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
