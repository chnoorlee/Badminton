function collectSubAssetTasks(assets, parentAsset = null) {
  const tasks = [];

  for (const asset of assets || []) {
    if (asset.type === 'raster_image') {
      tasks.push({ asset, parentAsset });
    }

    tasks.push(...collectSubAssetTasks(asset.sub_assets, asset));
  }

  return tasks;
}

// 批量生成分两层：顶层 raster_image 先跑，sub_assets 后跑，保障父子素材依赖顺序。
function createGenerationPlan(assetsData) {
  const assets = assetsData.assets || [];
  const topLevelTasks = assets
    .filter((asset) => asset.type === 'raster_image')
    .map((asset) => ({ asset, parentAsset: null }));
  const subAssetTasks = assets.flatMap((asset) => collectSubAssetTasks(asset.sub_assets, asset));

  return {
    topLevelTasks,
    subAssetTasks,
    totalRasterTasks: topLevelTasks.length + subAssetTasks.length,
  };
}

// 保持批次切分独立，方便入口统一调整并发规模。
function toBatches(items, batchSize) {
  const batches = [];

  for (let start = 0; start < items.length; start += batchSize) {
    batches.push(items.slice(start, start + batchSize));
  }

  return batches;
}

module.exports = {
  createGenerationPlan,
  toBatches,
};
