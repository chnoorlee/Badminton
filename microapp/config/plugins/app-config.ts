import path from 'path';
import { previewBasePath } from '../meta';

type AppConfigPluginContext = {
  modifyAppConfig: (
    modifier: (payload: { appConfig: Record<string, any> }) => Record<string, any>,
  ) => void;
}

const withPreviewBasePath = (iconPath: string) => {
  if (!previewBasePath) {
    return iconPath
  }
  const previewPath = path.join(previewBasePath, iconPath)
  if (previewPath.startsWith('./')) {
    return previewPath
  }

  if (previewPath.startsWith('/')) {
    return `.${previewPath}`
  }

  return `./${previewPath}`
}

export default function appConfigPlugin(ctx: AppConfigPluginContext) {
  ctx.modifyAppConfig(({ appConfig }) => {
    if (!(process.env.TARO_ENV === 'h5' && process.env.NODE_ENV === 'development')) {
      return appConfig
    }
    if (Array.isArray(appConfig.tabBar?.list) && appConfig.tabBar.list.length > 0) {
      const list = appConfig.tabBar.list;
      list.forEach(item => {
        if (item.iconPath) {
          item.iconPath = withPreviewBasePath(item.iconPath)
        }
        if (item.selectedIconPath) {
          item.selectedIconPath = withPreviewBasePath(item.selectedIconPath)
        }
      })
    }
    return appConfig
  });
}
