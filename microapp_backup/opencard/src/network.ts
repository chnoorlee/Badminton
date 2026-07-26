import {
  canUseDouyinContainer,
  downloadByDouyinContainer,
  isDouyinMiniProgram,
  isDouyinPreviewEnv,
  isWebPreviewEnv,
  requestByDouyinContainer,
  uploadByDouyinContainer,
} from './utils/douyin-container-request'
import { getIframeIdentityHeaders } from './utils/iframe-auth'
import {
  downloadByDouyinLogin,
  requestByDouyinLogin,
  uploadByDouyinLogin,
} from './utils/douyin-login-request'
import { requestRaw } from './utils/network-raw-request'
import { createUrl } from './utils/network-url'

/**
 * opencard 网络收敛层：业务请求统一走 Network.request，自动添加 PROJECT_DOMAIN 前缀。
 * 如果 url 以 http:// 或 https:// 开头，则不会添加前缀。
 *
 * IMPORTANT: 除非你需要添加全局参数，如给所有请求加上 header，否则不能修改此文件
 */
export namespace Network {
  const mergeExternalPlatformChannelHeader = (
    header?: Record<string, unknown>,
  ): Record<string, unknown> | undefined => {
    const platformHeader = header
    return platformHeader
  }

  const mergeIdentityHeader = (header?: Record<string, unknown>) => {
    const platformHeader = mergeExternalPlatformChannelHeader(header)
    const identityHeaders = getIframeIdentityHeaders()
    if (Object.keys(identityHeaders).length === 0) {
      return platformHeader
    }

    return {
      ...platformHeader,
      ...identityHeaders,
    }
  }

  export const request = <T = any, D = any>(
    taro: openCardTaro,
    option: OpenCardRequestOption<T, D>,
  ): Promise<OpenCardRequestSuccessResult<T>> => {
    const method = option.method ?? 'GET'
    if (/^http(s)?:\/\//.test(option.url)) {
      return taro.request(option)
    }
    const header = mergeIdentityHeader(option.header)

    const logResponse = (url: string, res: OpenCardRequestSuccessResult<any>) => {
      console.log(`[Network] ${method} ${url} ${res.statusCode}`, res.data)
    }

    if (
      isDouyinMiniProgram(taro) &&
      !isWebPreviewEnv(taro) &&
      !isDouyinPreviewEnv(taro) &&
      canUseDouyinContainer(taro)
    ) {
      const promise = requestByDouyinContainer(taro, {
        ...option,
        method,
        header,
      })
      promise.then(res => logResponse(option.url, res)).catch(() => {})
      return promise
    }

    const promise = requestByDouyinLogin(taro, {
      ...option,
      method,
      header,
    }).catch(() => {
      return requestRaw(taro, {
        ...option,
        method,
        header,
      })
    })
    promise.then(res => logResponse(createUrl(option.url), res)).catch(() => {})
    return promise
  }

  export const uploadFile = ((
    taro: openCardTaro,
    option: OpenCardUploadFileOption,
  ) => {
    if (!option.url) {
      option.url = ''
    }
    if (/^http(s)?:\/\//.test(option.url)) {
      return taro.uploadFile(option)
    }
    option.header = mergeExternalPlatformChannelHeader(option.header)
    if (!option.name) {
      option.name = 'file'
    }
    if (
      isDouyinMiniProgram(taro) &&
      !isWebPreviewEnv(taro) &&
      !isDouyinPreviewEnv(taro) &&
      canUseDouyinContainer(taro)
    ) {
      return uploadByDouyinContainer(taro, option)
    }

    return uploadByDouyinLogin(taro, option, false)
  }) as (
    taro: openCardTaro,
    option: Omit<OpenCardUploadFileOption, 'url' | 'name'> & {
      url?: string
      name?: string
    },
  ) => ReturnType<openCardTaro['uploadFile']>

  export const downloadFile = ((
    taro: openCardTaro,
    option: OpenCardDownloadFileOption,
  ) => {
    if (!option.url) {
      option.url = ''
    }
    if (/^http(s)?:\/\//.test(option.url)) {
      return taro.downloadFile(option)
    }
    option.header = mergeExternalPlatformChannelHeader(option.header)
    if (
      isDouyinMiniProgram(taro) &&
      !isWebPreviewEnv(taro) &&
      !isDouyinPreviewEnv(taro) &&
      canUseDouyinContainer(taro)
    ) {
      return downloadByDouyinContainer(taro, option)
    }

    return downloadByDouyinLogin(taro, option, false)
  }) as (
    taro: openCardTaro,
    option: Omit<OpenCardDownloadFileOption, 'url'> & { url?: string },
  ) => ReturnType<openCardTaro['downloadFile']>
}
