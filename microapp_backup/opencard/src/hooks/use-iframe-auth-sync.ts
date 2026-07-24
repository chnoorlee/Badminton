import { useEffect } from 'react'
import { clearDouyinLoginAuth } from '@/utils/douyin-login-request'
import {
  clearIframeIdentity,
  isIframeLogoutMessage,
  parseIframeIdentityMessage,
  persistIframeIdentity,
  shouldListenIframeIdentityMessage,
} from '@/utils/iframe-auth'

export const useIframeAuthSync = () => {
  useEffect(() => {
    if (!shouldListenIframeIdentityMessage()) {
      return
    }

    const handleMessage = (event: MessageEvent<unknown>) => {
      if (isIframeLogoutMessage(event)) {
        clearIframeIdentity()
        clearDouyinLoginAuth()
        return
      }

      const identity = parseIframeIdentityMessage(event)
      if (!identity) {
        return
      }

      persistIframeIdentity(identity)
    }

    window.addEventListener('message', handleMessage)
    return () => {
      window.removeEventListener('message', handleMessage)
    }
  }, [])
}
