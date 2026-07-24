import Taro from '@tarojs/taro'
import {
  canUseDouyinContainer,
  downloadByDouyinContainer,
  isDouyinMiniProgram,
  isDouyinPreviewEnv,
  isWebPreviewEnv,
  requestByDouyinContainer,
  requestSSEByDouyinContainer,
  uploadByDouyinContainer,
} from '@/utils/douyin-container-request'
import { mergeIframeIdentityHeaders } from '@/utils/iframe-auth'
import {
  mergeCachedDouyinLoginHeaders,
  requestByDouyinLogin,
  requestSSEByDouyinLogin,
  requestSSEByFetch,
  uploadByDouyinLogin,
  downloadByDouyinLogin,
} from '@/utils/douyin-login-request'
import { appendGetQuery, createUrl } from '@/utils/network-url'

/**
 * 网络请求模块
 * 封装 Taro.request、Taro.uploadFile、Taro.downloadFile，自动添加项目域名前缀
 * 如果请求的 url 以 http:// 或 https:// 开头，则不会添加域名前缀
 *
 * IMPORTANT: 项目已经全局注入 PROJECT_DOMAIN
 * IMPORTANT: 除非你需要添加全局参数，如给所有请求加上 header，否则不能修改此文件
 */
export namespace Network {
  const localProject = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/.test(
    PROJECT_DOMAIN || '',
  )

  const mergePortalIdentityHeaders = (
    header?: Record<string, unknown>,
  ): Record<string, unknown> | undefined => {
    if (!localProject) return header

    return {
      'X-Portal-User-Id': 'local-user',
      'X-Portal-Role': 'merchant',
      'X-Portal-Venue-Id': '1',
      ...header,
    }
  }

  const mergeExternalPlatformChannelHeader = (
    header?: Record<string, unknown>,
  ): Record<string, unknown> | undefined => {
    const platformHeader = mergePortalIdentityHeaders(header)
    return platformHeader
  }

  export const request = (option => {
    const method = option.method ?? 'GET'
    if (/^http(s)?:\/\//.test(option.url)) {
      return Taro.request(option)
    }
    const externalPlatformHeader = mergeExternalPlatformChannelHeader(option.header)
    const fallbackHeader = isWebPreviewEnv()
      ? mergeCachedDouyinLoginHeaders(externalPlatformHeader)
      : mergeIframeIdentityHeaders(externalPlatformHeader)

    const logResponse = (url: string, res: Taro.request.SuccessCallbackResult<any>) => {
      console.log(`[Network] ${method} ${url} ${res.statusCode}`, res.data)
    }

    if (
      isDouyinMiniProgram() &&
      !isWebPreviewEnv() &&
      !isDouyinPreviewEnv() &&
      canUseDouyinContainer()
    ) {
      const header = mergeIframeIdentityHeaders(externalPlatformHeader)
      const promise = requestByDouyinContainer({
        ...option,
        method,
        header,
      })
      promise.then(res => logResponse(option.url, res)).catch(() => { })
      return promise
    }

    const promise = requestByDouyinLogin({
      ...option,
      method,
      header: fallbackHeader,
    }).catch(() => {
      const { url, data, ...rest } = option
      const finalUrl = appendGetQuery(
        createUrl(url),
        data as Record<string, any> | undefined,
        method,
      )
      return Taro.request({
        ...rest,
        url: finalUrl,
        method,
        header: fallbackHeader,
        ...(method.toUpperCase() === 'GET' ? {} : { data }),
      })
    })
    promise.then(res => logResponse(option.url, res)).catch(() => { })
    return promise
  }) as typeof Taro.request

  export const uploadFile = ((option: Taro.uploadFile.Option) => {
    if (!option.url) {
      option.url = '';
    }
    if (/^http(s)?:\/\//.test(option.url)) {
      return Taro.uploadFile(option)
    }
    option.header = mergeExternalPlatformChannelHeader(option.header)
    if (!option.name) {
      option.name = 'file';
    }
    if (
      isDouyinMiniProgram() &&
      !isWebPreviewEnv() &&
      !isDouyinPreviewEnv() &&
      canUseDouyinContainer() &&
      !/^http(s)?:\/\//.test(option.url)
    ) {
      return uploadByDouyinContainer(option)
    }
    return uploadByDouyinLogin(option)
  }) as (
    option: Omit<Taro.uploadFile.Option, 'url' | 'name'> & { url?: string, name?: string },
  ) => ReturnType<typeof Taro.uploadFile>

  export const downloadFile = ((option: Taro.downloadFile.Option) => {
    if (!option.url) {
      option.url = '';
    }
    if (/^http(s)?:\/\//.test(option.url)) {
      return Taro.downloadFile(option)
    }
    option.header = mergeExternalPlatformChannelHeader(option.header)
    if (
      isDouyinMiniProgram() &&
      !isWebPreviewEnv() &&
      !isDouyinPreviewEnv() &&
      canUseDouyinContainer() &&
      !/^http(s)?:\/\//.test(option.url)
    ) {
      return downloadByDouyinContainer(option)
    }
    return downloadByDouyinLogin(option)
  }) as (
    option: Omit<Taro.downloadFile.Option, 'url'> & { url?: string },
  ) => ReturnType<typeof Taro.downloadFile>

  export const streamSse = async (option: {
    url: string;
    method?: string;
    data?: unknown;
    header?: Record<string, unknown>;
    onMessage(frame: string): void;
    onError?(error: Error): void;
    onComplete?(): void;
  }) => {
    const method = (option.method ?? "POST") as Taro.request.Option<
      any,
      any
    >["method"];
    const externalPlatformHeader = /^http(s)?:\/\//.test(option.url)
      ? option.header
      : mergeExternalPlatformChannelHeader(option.header);
    const fallbackHeader = mergeIframeIdentityHeaders(externalPlatformHeader);

    let eventSourceTask: EventSourceTask;
    if (
      isDouyinMiniProgram() &&
      !isWebPreviewEnv() &&
      !isDouyinPreviewEnv() &&
      canUseDouyinContainer() &&
      !/^http(s)?:\/\//.test(option.url)
    ) {
      const header = mergeIframeIdentityHeaders(externalPlatformHeader);
      eventSourceTask = await requestSSEByDouyinContainer({
        ...option,
        method,
        header,
      });
    } else {
      try {
        eventSourceTask = await requestSSEByDouyinLogin({
          ...option,
          method,
          header: fallbackHeader,
        });
      } catch {
        const { url, data, ...rest } = option;
        const finalUrl = appendGetQuery(
          createUrl(url),
          data as Record<string, any> | undefined,
          method,
        );
        eventSourceTask = await requestSSEByFetch({
          ...rest,
          url: finalUrl,
          method,
          header: fallbackHeader,
          ...(method?.toUpperCase() === "GET" ? {} : { data }),
        });
      }
    }
 
    eventSourceTask.onMessage((chunk) => {
      option.onMessage(chunk.data);
    });

    eventSourceTask.onClose(() => {
      option.onComplete?.();
    });

    return {
      close: eventSourceTask.close,
    };
  
  };
}
