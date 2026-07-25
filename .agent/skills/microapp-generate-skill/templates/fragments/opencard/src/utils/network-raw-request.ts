import { appendGetQuery, createUrl } from './network-url'

/**
 * 底层 TT request 封装，仅 network 收敛层内部使用。
 * 业务代码须使用 Network.request，禁止直接调用本方法或 taro.request。
 */
export const requestRaw = <T = any, D = any>(
  taro: openCardTaro,
  option: OpenCardRequestOption<T, D>,
): Promise<OpenCardRequestSuccessResult<T>> => {
  const method = option.method ?? 'GET'
  const { url, data, success, fail, complete, ...rest } = option
  const finalUrl = appendGetQuery(
    createUrl(url),
    data as Record<string, any> | undefined,
    method,
  )

  return new Promise((resolve, reject) => {
    taro.request<T, D>({
      ...rest,
      url: finalUrl,
      method,
      header: option.header,
      ...(method.toUpperCase() === 'GET' ? {} : { data }),
      success: result => {
        success?.(result)
        complete?.(result)
        resolve(result)
      },
      fail: result => {
        fail?.(result)
        complete?.(result)
        reject(result)
      },
    })
  })
}
