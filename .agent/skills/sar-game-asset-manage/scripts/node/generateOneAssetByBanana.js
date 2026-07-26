const { bananaWorkflow } = require('./config.js');
const {
  clearAssetUri,
  clearTransientFields,
  findAssetWithParent,
  getOutputPaths,
  loadAssetList,
  saveAssetList,
  writeResultUri,
} = require('./lib/assetStore.js');
const { generateBananaAsset } = require('./lib/bananaGenerator.js');
const { logFinalArtifact, logRequest } = require('./lib/logger.js');

const SCOPE = 'GenerateOneAssetByBanana';

class GenerateOneAssetByBanana {
  static getSupportedWorkflowTypes() {
    return Object.keys(bananaWorkflow);
  }

  static saveResult(assetsJsonPath, assetsData, result) {
    // 单资产生成只写回目标资产的最终 CDN uri；失败结果不会覆盖旧字段以外的数据。
    const uri = writeResultUri(assetsData.assets, result, Date.now());
    if (uri) {
      logFinalArtifact(SCOPE, result.id, uri);
    }

    saveAssetList(assetsJsonPath, assetsData);
    console.log(`[${SCOPE}] Writeback success`);
  }

  static async generateAsset(params) {
    return generateBananaAsset({
      ...params,
      sourceImageByAssetId: params.sourceImageByAssetId || new Map(),
      scope: SCOPE,
    });
  }

  static async generateFromConfig(assetsJsonPath, assetId) {
    let assetsData = null;

    try {
      assetsData = loadAssetList(assetsJsonPath);
      // 清理旧版本遗留字段；单资产重跑时父输入优先来自父资产稳定 uri。
      clearTransientFields(assetsData.assets);

      const { gameName, rootPath, cdnRootPath } = getOutputPaths(assetsJsonPath, assetsData);
      const found = findAssetWithParent(assetsData.assets, assetId);
      if (!found) {
        throw new Error(`Asset with id "${assetId}" not found in assets.json`);
      }

      const { asset, parentAsset } = found;
      // 生成前清掉目标旧 uri，避免失败时仍误用过期资源。
      clearAssetUri(assetsData.assets, assetId);
      saveAssetList(assetsJsonPath, assetsData);

      logRequest(SCOPE, {
        assetsJsonPath,
        gameName,
        targetAssetId: assetId,
        rootPath,
        cdnRootPath,
      });

      const result = await this.generateAsset({
        rootPath,
        cdnRootPath,
        assetsData,
        asset,
        parentAsset,
      });

      this.saveResult(assetsJsonPath, assetsData, result);
      console.log(`[${SCOPE}] Success: ${assetsJsonPath}`);

      return result;
    } catch (error) {
      console.error(`[${SCOPE}] Failed to generate asset:`, error instanceof Error ? error.message : error);
      throw error;
    } finally {
      if (assetsData) {
        // 当前链路不写临时字段，这里只兜底清理历史遗留内容。
        clearTransientFields(assetsData.assets);
        saveAssetList(assetsJsonPath, assetsData);
      }
    }
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node generateOneAssetByBanana.js <assets.json_path> <asset_id>');
    process.exit(1);
  }

  const [assetsJsonPath, assetId] = args;
  GenerateOneAssetByBanana.generateFromConfig(assetsJsonPath, assetId).catch(() => {
    process.exit(1);
  });
}

module.exports = {
  GenerateOneAssetByBanana,
};
