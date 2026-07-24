/**
 * 绑定 `GET /api/horoscope/public` 与 `GET /api/horoscope/user-constellation` 的请求形态（路径、重试、响应体 `data` 等）。
 *
 * **仅当**业务后端已按 `horoscope-template` §7 / `references/horoscope/server` 提供**相同接口约定**的接口时，才可直接使用本 Hook 与 `fetchUserConstellationLockedSign`。
 * 若无对应后端、或接口路径/字段与诉求不一致，**勿照搬**上述 URL 与响应解析；须自写请求或走纯静态。
 *
 * **无接口实现时**：可直接用完整 `HoroscopeCardContent` mock（如 `createExampleMockHoroscopeCard`）接 `horoscope-ui` 渲染星座运势，**不必**调 `public` / `user-constellation`。若仍用本 Hook，传 `effectiveFetchMode: 'static'` 则不发请求；更简单可只用 `useState(mock)` + 组件，不引用本文件。
 */
import { useCallback, useState } from 'react'
import { Network } from '@/network'
import type { HoroscopeCardContent } from '@/components/horoscope-ui/horoscope-card-content'
import { DEFAULT_HOROSCOPE_ERROR_MESSAGE } from '@/components/horoscope-ui'
import {
  isHttpOk,
  isKnownHoroscopeSign,
  type HoroscopeSign,
} from '@/utils/horoscope-page-helpers'

const DEFAULT_RETRY_COUNT = 1
const DEFAULT_RETRY_DELAY_MS = 3000

export interface UseHoroscopeLandingRequestsOptions {
  /** `static`：不发 `public`，适合无后端、纯 mock 驱动 `horoscope-ui` */
  effectiveFetchMode: 'dynamic' | 'static'
  /** 失败回退与 `prepareRefetch` 重置用的首屏对象（须与页面 `useState` 初始值一致） */
  initialContent: HoroscopeCardContent
  retryCount?: number
  retryDelayMs?: number
}

export interface UseHoroscopeLandingRequestsResult {
  horoscopeContent: HoroscopeCardContent
  loading: boolean
  horoscopeFallbackNote: string | null
  /** `GET /api/horoscope/public`，含重试与响应体解析 */
  fetchHoroscope: (sign: string, date: string) => Promise<void>
  /** 切换 Tab 前：回到首屏 JSON/mock 并清错误态 */
  prepareRefetch: () => void
  /** 重试按钮：仅清错误文案，由调用方再 `fetchHoroscope` */
  clearFallbackForRetry: () => void
  /** 进入 bootstrap：清错误 + `loading=true`（与 `layoutMode=resolving'` 配合使用） */
  startBootstrapLoading: () => void
}

/**
 * `GET /api/horoscope/user-constellation`：已绑定且枚举合法则返回星座，否则 `null`（未登录、异常同 `null`）。
 * 可脱离 Hook 单独调用；**接口约定前提**见文件顶部，无对应后端时不要调用。
 */
export async function fetchUserConstellationLockedSign(): Promise<HoroscopeSign | null> {
  try {
    const ures = await Network.request({
      url: '/api/horoscope/user-constellation',
      method: 'GET',
    })
    if (!isHttpOk(ures)) return null
    const ubody = ures?.data as {
      constellation?: string | null
      hasConstellation?: boolean
    } | null
    if (
      ubody?.hasConstellation &&
      ubody.constellation &&
      isKnownHoroscopeSign(ubody.constellation)
    ) {
      return ubody.constellation
    }
    return null
  } catch {
    return null
  }
}

/**
 * 落地页运势请求：公开运势拉取 + 加载态 + 错误回退。
 * 使用前提见文件顶部说明；复制到业务页时须确认后端接口约定一致，否则改写 `url` / 解析逻辑或不用本 Hook。
 */
export function useHoroscopeLandingRequests(
  options: UseHoroscopeLandingRequestsOptions,
): UseHoroscopeLandingRequestsResult {
  const {
    effectiveFetchMode,
    initialContent,
    retryCount = DEFAULT_RETRY_COUNT,
    retryDelayMs = DEFAULT_RETRY_DELAY_MS,
  } = options

  const [horoscopeContent, setHoroscopeContent] =
    useState<HoroscopeCardContent>(initialContent)
  const [loading, setLoading] = useState(false)
  const [horoscopeFallbackNote, setHoroscopeFallbackNote] = useState<string | null>(null)

  const prepareRefetch = useCallback(() => {
    setHoroscopeContent(initialContent)
    setHoroscopeFallbackNote(null)
  }, [initialContent])

  const clearFallbackForRetry = useCallback(() => {
    setHoroscopeFallbackNote(null)
  }, [])

  const startBootstrapLoading = useCallback(() => {
    setHoroscopeFallbackNote(null)
    setLoading(true)
  }, [])

  const fetchHoroscope = useCallback(
    (sign: string, date: string): Promise<void> => {
      if (effectiveFetchMode !== 'dynamic') {
        setLoading(false)
        return Promise.resolve()
      }
      setLoading(true)

      const requestHoroscope = (remainingRetries: number): Promise<void> => {
        const retryAfterDelay = () => {
          return new Promise<void>((resolve) => {
            setTimeout(resolve, retryDelayMs)
          }).then(() => requestHoroscope(remainingRetries - 1))
        }

        return Network.request({
          url: '/api/horoscope/public',
          method: 'GET',
          data: { constellation: sign, date },
        })
          .then((res) => {
            if (!isHttpOk(res)) {
              if (remainingRetries > 0) {
                return retryAfterDelay()
              }
              setHoroscopeContent(initialContent)
              setHoroscopeFallbackNote(DEFAULT_HOROSCOPE_ERROR_MESSAGE)
              return
            }
            const body = res?.data as { data?: HoroscopeCardContent } | null
            if (body?.data) {
              setHoroscopeContent(body.data as HoroscopeCardContent)
              setHoroscopeFallbackNote(null)
            } else {
              if (remainingRetries > 0) {
                return retryAfterDelay()
              }
              setHoroscopeContent(initialContent)
              setHoroscopeFallbackNote(DEFAULT_HOROSCOPE_ERROR_MESSAGE)
            }
          })
          .catch(() => {
            if (remainingRetries > 0) {
              return retryAfterDelay()
            }
            setHoroscopeContent(initialContent)
            setHoroscopeFallbackNote(DEFAULT_HOROSCOPE_ERROR_MESSAGE)
          })
      }

      return requestHoroscope(retryCount).finally(() => setLoading(false))
    },
    [effectiveFetchMode, initialContent, retryCount, retryDelayMs],
  )

  return {
    horoscopeContent,
    loading,
    horoscopeFallbackNote,
    fetchHoroscope,
    prepareRefetch,
    clearFallbackForRetry,
    startBootstrapLoading,
  }
}
