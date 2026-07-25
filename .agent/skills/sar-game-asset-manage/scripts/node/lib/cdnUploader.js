const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

const UPLOAD_URL = 'https://flowspace.bytedance.net/flowspace/api/asset/upload';
const OWNER = 'spreadsheet-creator';

async function uploadToCDN(localPath, _cdnPath) {
  const { stdout } = await execFileAsync('curl', [
    '-s',
    '-X', 'POST',
    UPLOAD_URL,
    '-F', `owner=${OWNER}`,
    '-F', `file=@${localPath}`,
  ]);

  return parseUploadResponse(stdout);
}

async function uploadRemoteToCDN(remoteUrl) {
  const { stdout } = await execFileAsync('curl', [
    '-s',
    '-X', 'POST',
    UPLOAD_URL,
    '-F', `owner=${OWNER}`,
    '-F', `url=${remoteUrl}`,
  ]);

  return parseUploadResponse(stdout);
}

function parseUploadResponse(stdout) {
  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw new Error(`CDN upload response is not valid JSON: ${stdout}`);
  }

  const url = parsed.url;
  if (!url) {
    throw new Error(`CDN upload succeeded but url is empty: ${stdout}`);
  }

  return url;
}

module.exports = {
  uploadToCDN,
  uploadRemoteToCDN,
};