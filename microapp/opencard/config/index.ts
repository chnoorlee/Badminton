import path from 'path';
import { defineConfig, type UserConfigExport } from '@tarojs/cli';
import devConfig from './dev';
import prodConfig from './prod';
import { PROJECT_DOMAIN, previewBasePath, UPLOAD_URL, DOWNLOAD_URL } from './meta';
import { networkUrlAnalyzerPlugin } from './plugins/network-url-analyzer';
const isH5 = process.env.TARO_ENV === 'h5';
const ttOutputRoot = process.env.TT_OUTPUT_ROOT?.trim();
const DOUYIN_CLOUD_ENV_ID = process.env.DOUYIN_CLOUD_ENV_ID || '';
const DOUYIN_CLOUD_DEV_ENV_ID = process.env.DOUYIN_CLOUD_DEV_ENV_ID || '';
const DOUYIN_CLOUD_SERVICE_ID = process.env.DOUYIN_CLOUD_SERVICE_ID || '';
if (process.env.OPEN_CARD_ID) {
  process.env.TARO_APP_ID = process.env.OPEN_CARD_ID;
}
function shouldRewritePreviewRequest(req: any) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  if (req.headers.accept && !req.headers.accept.includes('text/html')) {
    return false;
  }
  return true;
}

export default defineConfig(async (merge) => {
  const srcDir = path.resolve(__dirname, '..', 'src');
  const baseConfig: UserConfigExport<'vite'> = {
    projectName: 'opencard',
    date: '2026-05-20',
    designWidth: 343,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2,
      343: 750 / 343,
    },
    sourceRoot: 'src',
    outputRoot: ttOutputRoot || 'dist',
    alias: {
      '@': path.resolve(__dirname, '..', 'src'),
    },
    plugins: [
      [
        "@tarojs/plugin-inject", // 注入抖音小程序的一些原生事件
        {
          components: {
            Button: {
              'bindaddshortcut': '', // 注入 bindaddshortcut 事件，当openType为addShortcut时回调触发
              'data-video-id': '', // 注入 data-video-id 属性，当openType为navigateToVideoView时，指定跳转的视频id
              'data-video-type': '', // 注入 data-video-type 属性，当openType为navigateToVideoView时，指定跳转的视频类型
              'bindnavigatetovideoview': '', // 注入 bindnavigatetovideoview 事件，当openType为navigateToVideoView时回调触发
            }
          }
        }
      ]
    ],
    defineConstants: {
      PROJECT_DOMAIN: JSON.stringify(PROJECT_DOMAIN),
      DOUYIN_CLOUD_ENV_ID: JSON.stringify(DOUYIN_CLOUD_ENV_ID),
      DOUYIN_CLOUD_DEV_ENV_ID: JSON.stringify(DOUYIN_CLOUD_DEV_ENV_ID),
      DOUYIN_CLOUD_SERVICE_ID: JSON.stringify(DOUYIN_CLOUD_SERVICE_ID),
      UPLOAD_URL: JSON.stringify(UPLOAD_URL),
      DOWNLOAD_URL: JSON.stringify(DOWNLOAD_URL),
    },
    framework: 'react',
    compiler: {
      type: 'vite',
      vitePlugins: [
        {
          name: 'taro-react-dedupe',
          config(config) {
            config.resolve = config.resolve ?? {};
            config.resolve.dedupe = [
              ...(config.resolve.dedupe ?? []),
              'react',
              'react-dom',
              '@tarojs/runtime',
              '@tarojs/shared',
              '@tarojs/components',
              '@tarojs/plugin-framework-react',
            ];
          },
        },
        {
          name: 'cloud-preview-hmr-path',
          config() {
            if (!isH5 || !previewBasePath) {
              return;
            }
            return {
              server: {
                hmr: {
                  path: `/ws`,
                },
              },
            };
          },
        },
        {
          name: 'allow-all-hosts',
          configureServer(server) {
            server.config.server.allowedHosts = true;
          },
        },
        {
          name: 'preview-history-fallback',
          configureServer(server) {
            server.middlewares.use((req, res, next) => {
              if (!shouldRewritePreviewRequest(req)) {
                return next();
              }
              if (
                previewBasePath &&
                req.url?.startsWith(previewBasePath) &&
                !req.url.startsWith(`${previewBasePath}/ws`) &&
                !req.url.includes('/@vite/') &&
                !/\.[a-zA-Z0-9]+($|\?)/.test(req.url)
              ) {
                const urlObj = new URL(req.url, `http://${req.headers.host}`);
                urlObj.pathname = `${previewBasePath}/`;
                req.url = urlObj.pathname + urlObj.search;
              }
              next();
            });
          },
        },
        {
          name: 'inject-dev-scripts',
          transformIndexHtml(html: string) {
            if (!isH5 || process.env.NODE_ENV === 'production') {
              return html;
            }
            return html.replace(
              '</head>',
              `  <script>window.__CONSOLE_BRIDGE_CONFIG__ = Object.assign({}, window.__CONSOLE_BRIDGE_CONFIG__, { appType: "opencard" });</script>\n  <script src="https://lf3-static.bytednsdoc.com/obj/eden-cn/lm_wwhpupt_ylwvslclk/ljhwZthlaukjlkulzlp/vibe-coding-inject/console-proxy.js?t=${Date.now()}"></script>\n  <script src="https://lf3-static.bytednsdoc.com/obj/eden-cn/lm_wwhpupt_ylwvslclk/ljhwZthlaukjlkulzlp/vibe-coding-inject/vite-overlay-observer.js?t=${Date.now()}"></script>\n</head>`,
            );
          },
        },
        {
          name: 'mini-disable-vite-css-minify',
          enforce: 'post' as const,
          config() {
            if (isH5) {
              return;
            }

            return {
              build: {
                cssMinify: false,
              },
            };
          },
        },
        networkUrlAnalyzerPlugin(srcDir),
      ],
    },
    mini: {
      postcss: {
        pxtransform: {
          enable: true,
          config: {},
        },
      },
    },
    h5: {
      publicPath: '/',
      staticDirectory: 'static',
      miniCssExtractPluginOption: {
        ignoreOrder: true,
        filename: 'css/[name].[hash].css',
        chunkFilename: 'css/[name].[chunkhash].css',
      },
      postcss: {
        autoprefixer: {
          enable: true,
          config: {},
        },
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
          config: {
            namingPattern: 'module', // 转换模式，取值为 global/module
            generateScopedName: '[name]__[local]___[hash:base64:5]',
          },
        },
      },
    },
  };

  if (process.env.NODE_ENV === 'development') {
    return merge({}, baseConfig, devConfig);
  }

  return merge({}, baseConfig, prodConfig);
});
