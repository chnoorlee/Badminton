import { PropsWithChildren } from 'react'
import { useLaunch } from '@tarojs/taro'
import './base.css'
import './app.css'
import { useIframeAuthSync } from '@/hooks/use-iframe-auth-sync'
import { useDevRouteSync } from '@/hooks/use-dev-route-sync'

function App({ children }: PropsWithChildren<any>) {



  useLaunch(() => {
    console.log('App launched.')
  })

  // 监听 web 端小程序预览的抖音授权信息，获取openid、access_token
  useIframeAuthSync()

  // 开发环境下,监听外部 postMessage 快速切路由
  useDevRouteSync()

  // children 是将要会渲染的页面
  return children
}

export default App
