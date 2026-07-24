import fs from "fs";

const META_PATH = '/opt/gem/ai_coding_app/.meta/ai_coding_app_meta.json';

export interface AppMeta {
  conversation_id?: string;
  [key: string]: unknown;
}

/**
 * 读取云端 meta 文件，本地开发时文件不存在则返回 null
 */
export const readMeta = (): AppMeta | null => {
  try {
    const content = fs.readFileSync(META_PATH, "utf-8");
    return JSON.parse(content) as AppMeta;
  } catch {
    return null;
  }
};

const meta = readMeta();
const CLOUD_DEV_PROJECT_DOMAIN = "https://douyin-ai-coding.bytedance.net";

/** 当前会话 ID，本地开发时为空字符串 */
export const conversationId: string = meta?.conversation_id || "";

/** 是否在云端环境中运行（meta 文件存在且包含 conversation_id） */
export const isCloudEnv: boolean = !!conversationId;

/** H5 预览的 basePath，仅云端有效 */
export const previewBasePath = isCloudEnv
  ? `/api/apps/open_ai_coding_chat_server/aio_fe/${conversationId}/preview`
  : "";

/** 后端 API 的代理路径前缀 */
export const aioServerPath = isCloudEnv
  ? `${CLOUD_DEV_PROJECT_DOMAIN}/api/apps/open_ai_coding_chat_server/aio_server/${conversationId}/api`
  : "http://localhost:10086/api";

/** 后端服务地址，供 devServer proxy 使用 */
export const backendUrl = `http://localhost:${process.env.NJS_SERVER_PORT || '3000'}`;

/** 后端上传文件的 URL */
export const uploadUrl = `/api/apps/open_ai_coding_chat_server/aio_server/${conversationId}/v1/file/upload`

/** 后端下载文件的 URL */
export const downloadUrl = `/api/apps/open_ai_coding_chat_server/aio_server/${conversationId}/v1/file/download?path=`

/**
 * 前端全局注入的 PROJECT_DOMAIN：
 * - 始终使用带协议的完整域名
 * - 优先使用环境变量 process.env.PROJECT_DOMAIN
 * - 仅线上 production 且云端环境时走 zijieapi 域名
 * - 仅 development 且云端环境时走构建产物配置的云端开发域名
 * - 其他场景统一回退到 localhost
 */
const isProduction = process.env.NODE_ENV === 'production';
const isDevelopment = process.env.NODE_ENV === 'development';
const aioServerUrl = new URL(aioServerPath);

const withProjectDomain = (urlPath: string): string => {
  if (isCloudEnv && isProduction) {
    return `https://ma.zijieapi.com${urlPath}`;
  }
  if (isCloudEnv && isDevelopment) {
    return `${CLOUD_DEV_PROJECT_DOMAIN}${urlPath}`;
  }
  const localOrigin = process.env.TARO_ENV === 'h5'
    ? 'http://localhost:10086'
    : backendUrl;
  return `${localOrigin}${urlPath}`;
};

export const UPLOAD_URL: string =
  process.env.UPLOAD_URL || withProjectDomain(uploadUrl);

export const DOWNLOAD_URL: string =
  process.env.DOWNLOAD_URL || withProjectDomain(downloadUrl);
export const PROJECT_DOMAIN: string = process.env.PROJECT_DOMAIN
  || withProjectDomain(aioServerUrl.pathname.replace(/\/api\/?$/, ''));
