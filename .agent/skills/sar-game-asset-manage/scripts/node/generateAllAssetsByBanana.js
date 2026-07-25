const { bananaWorkflow } = require('./config.js');
const { createGenerationPlan, toBatches } = require('./lib/assetPlanner.js');
const {
  clearAssetUri,
  clearTransientFields,
  getOutputPaths,
  loadAssetList,
  saveAssetList,
  writeResultUri,
} = require('./lib/assetStore.js');
const { generateBananaAsset } = require('./lib/bananaGenerator.js');
const { logFinalArtifact, logRequest } = require('./lib/logger.js');

const SCOPE = 'GenerateAssetsByBanana';
const DEFAULT_BATCH_SIZE = 5;

class GenerateAssetsByBanana {
  static getSupportedWorkflowTypes() {
    return Object.keys(bananaWorkflow);
  }

  static saveBatchResults(assetsJsonPath, assetsData, batchResults) {
    const writebackTimestamp = Date.now();
    let updatedCount = 0;

    // 一个批次共享同一个时间戳，避免同批素材写回时出现不必要的缓存参数差异。
    for (const result of batchResults) {
      const uri = writeResultUri(assetsData.assets, result, writebackTimestamp);
      if (!uri) {
        continue;
      }

      updatedCount++;
      logFinalArtifact(SCOPE, result.id, uri);
    }

    saveAssetList(assetsJsonPath, assetsData);
    console.log(`[${SCOPE}] Writeback success: ${updatedCount} asset paths`);
  }

  static async processTaskBatch(params) {
    const {
      assetsJsonPath,
      assetsData,
      batch,
      rootPath,
      cdnRootPath,
      sourceImageByAssetId,
    } = params;

    // 生成前先清掉旧 uri，避免失败后 asset-list 继续暴露过期产物。
    for (const { asset } of batch) {
      clearAssetUri(assetsData.assets, asset.id);
    }
    saveAssetList(assetsJsonPath, assetsData);

    const batchResults = await Promise.all(
      batch.map(({ asset, parentAsset }) =>
        generateBananaAsset({
          asset,
          parentAsset,
          assetsData,
          rootPath,
          cdnRootPath,
          sourceImageByAssetId,
          scope: SCOPE,
        })
      )
    );

    this.saveBatchResults(assetsJsonPath, assetsData, batchResults);
    return batchResults;
  }

  static async processTaskCollection(params) {
    const {
      assetsJsonPath,
      assetsData,
      tasks,
      rootPath,
      cdnRootPath,
      sourceImageByAssetId,
      batchSize,
    } = params;

    const results = [];
    for (const batch of toBatches(tasks, batchSize)) {
      const batchResults = await this.processTaskBatch({
        assetsJsonPath,
        assetsData,
        batch,
        rootPath,
        cdnRootPath,
        sourceImageByAssetId,
      });
      results.push(...batchResults);
    }

    return results;
  }

  static async generateAssets(params) {
    const {
      rootPath,
      cdnRootPath,
      assetsData,
      assetsJsonPath,
      batchSize = DEFAULT_BATCH_SIZE,
    } = params;
    const plan = createGenerationPlan(assetsData);
    // 父素材的 Flowspace 原图地址只在本轮内存中传递给子素材，不再污染 asset-list。
    const sourceImageByAssetId = new Map();

    logRequest(SCOPE, {
      gameName: assetsData.game_name || null,
      rootPath,
      cdnRootPath,
      totalAssets: (assetsData.assets || []).length,
      rasterTasks: plan.totalRasterTasks,
      batchSize,
    });

    const results = [];
    // 顶层资产先生成，确保 character_extend 等子资产能拿到父资产输入图。
    results.push(
      ...(await this.processTaskCollection({
        assetsJsonPath,
        assetsData,
        tasks: plan.topLevelTasks,
        rootPath,
        cdnRootPath,
        sourceImageByAssetId,
        batchSize,
      }))
    );
    // 子资产后生成；单个子资产失败不会阻断其它同批任务写回成功结果。
    results.push(
      ...(await this.processTaskCollection({
        assetsJsonPath,
        assetsData,
        tasks: plan.subAssetTasks,
        rootPath,
        cdnRootPath,
        sourceImageByAssetId,
        batchSize,
      }))
    );

    return results;
  }

  static async generateFromConfig(assetsJsonPath) {
    let assetsData = null;

    try {
      assetsData = loadAssetList(assetsJsonPath);
      // 兼容清理旧版本遗留字段；当前生产链路不会再写入这些临时字段。
      clearTransientFields(assetsData.assets);
      const { rootPath, cdnRootPath } = getOutputPaths(assetsJsonPath, assetsData);

      const results = await this.generateAssets({
        rootPath,
        cdnRootPath,
        assetsData,
        assetsJsonPath,
      });

      console.log(`[${SCOPE}] Success: ${assetsJsonPath}`);
      return results;
    } catch (error) {
      console.error(`[${SCOPE}] Failed to generate from config:`, error instanceof Error ? error.message : error);
      throw error;
    } finally {
      if (assetsData) {
        // 无论成功或失败，都保证 asset-list 不残留历史临时字段。
        clearTransientFields(assetsData.assets);
        saveAssetList(assetsJsonPath, assetsData);
      }
    }
  }
}

if (require.main === module) {
  const assetsJsonPath = process.argv[2];
  if (!assetsJsonPath) {
    console.error('Usage: node generateAllAssetsByBanana.js <assets.json_path>');
    process.exit(1);
  }

  GenerateAssetsByBanana.generateFromConfig(assetsJsonPath).catch(() => {
    process.exit(1);
  });
}

module.exports = {
  GenerateAssetsByBanana,
};
