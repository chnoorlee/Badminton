function logRequest(scope, params) {
  console.log(`[${scope}] Request params:`, params);
}

function logAssetRequest(scope, params) {
  console.log(`[${scope}] Asset request:`, params);
}

function logSuccess(scope, label, result) {
  console.log(`[${scope}] Success ${label}:`, {
    assetId: result.id,
    usage: result.usage || null,
    localImagePath: result.localPath || result.localPaths?.imagePath || null,
    cdnUrl: result.cdnUrl || null,
    writtenUri: result.uri || null,
  });
}

function logFailure(scope, label, error) {
  console.error(`[${scope}] Failed ${label}:`, error instanceof Error ? error.message : error);
}

function logFinalArtifact(scope, assetId, uri) {
  console.log(`[${scope}] Final artifact: ${assetId} -> ${uri}`);
}

module.exports = {
  logAssetRequest,
  logFailure,
  logFinalArtifact,
  logRequest,
  logSuccess,
};
