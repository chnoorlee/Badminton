import type { UserConfigExport } from "@tarojs/cli";
import { isCloudEnv, previewBasePath, aioServerPath, backendUrl } from "./meta";

const opencardPort = Number.parseInt(process.env.OPENCARD_PORT ?? "10087", 10);

const proxyCommon = {
  changeOrigin: true,
  secure: false,
};

const proxyConfig = isCloudEnv
  ? {
      [aioServerPath]: {
        target: backendUrl,
        ...proxyCommon,
        rewrite: (path: string) => {
          const rest = path.replace(aioServerPath, '');
          return rest.startsWith('/api') ? rest : `/api${rest}`;
        },
      },
    }
  : {
      '/api': {
        target: backendUrl,
        ...proxyCommon,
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
      port: Number.isNaN(opencardPort) ? 10087 : opencardPort,
      open: false,
      ...({ hmr: false } as Record<string, unknown>),
      proxy: proxyConfig,
    }
  }
} satisfies UserConfigExport<"vite">
