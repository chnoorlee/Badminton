import type { UserConfigExport } from "@tarojs/cli";
import { isCloudEnv, previewBasePath, aioServerPath, backendUrl } from "./meta";

const proxyConfig = isCloudEnv
  ? {
      [aioServerPath]: {
        target: backendUrl,
        changeOrigin: true,
        secure: false,
        rewrite: (path: string) => {
          const rest = path.replace(aioServerPath, '');
          return rest.startsWith('/api') ? rest : `/api${rest}`;
        },
      },
    }
  : {
      '/api': {
        target: backendUrl,
        changeOrigin: true,
        secure: false,
      },
    };

export default {
  logger: {
    quiet: false,
    stats: true
  },
  mini: {},
  h5: {
    publicPath: isCloudEnv ? `${previewBasePath}/` : '/',
    router: isCloudEnv
      ? { mode: 'browser', basename: previewBasePath }
      : { mode: 'hash' },
    devServer: {
      port: 10086,
      open: false,
      ...({ hmr: false } as Record<string, unknown>),
      proxy: proxyConfig,
    }
  }
} satisfies UserConfigExport<"vite">
