/* eslint-disable */
import { useEffect } from 'react'
import Taro from '@tarojs/taro'

/**
 * 开发环境下,监听外部 postMessage 消息,快速切换路由
 * 仅在 H5 开发环境生效,小程序端会被 tree-shake 掉
 *
 * 外部触发方式(在浏览器控制台或父窗口执行):
 *   window.postMessage({ type: 'NAVIGATE', method: 'navigateTo', url: '/pages/xxx/index?id=1' }, '*')
 */
export function useDevRouteSync() {
  useEffect(() => {
    // console.log('useDevRouteSync', process.env.TARO_ENV, process.env.NODE_ENV)
    if (process.env.TARO_ENV !== 'h5' || process.env.NODE_ENV !== 'development') {
      return
    }

    const handler = (e: MessageEvent) => {
      const data = e.data
      if (!data || data.type !== 'NAVIGATE' || typeof data.url !== 'string') return

      const method = data.method || 'navigateTo'
      const payload = { url: data.url }

      try {
        switch (method) {
          case 'redirectTo':
            Taro.redirectTo(payload)
            break
          case 'switchTab':
            Taro.switchTab(payload)
            break
          case 'reLaunch':
            Taro.reLaunch(payload)
            break
          case 'navigateBack':
            Taro.navigateBack({ delta: data.delta || 1 })
            break
          default:
            Taro.navigateTo(payload)
        }
        console.log('[DevRouteSync] navigated:', method, data.url)
      } catch (err) {
        console.error('[DevRouteSync] navigate failed:', err)
      }
    }

    window.addEventListener('message', handler)
    console.log('[DevRouteSync] listener registered')

    return () => {
      window.removeEventListener('message', handler)
    }
  }, [])
}
