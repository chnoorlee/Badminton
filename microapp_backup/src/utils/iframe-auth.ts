import Taro from '@tarojs/taro'

type IframeIdentity = {
  accessToken: string
  expiresAt: number
  openId: string
}

type IframeIdentityMessage = {
  from?: unknown
  type?: unknown
  data?: unknown
}

const IFRAME_IDENTITY_STORAGE_KEY = '__iframe_douyin_identity__'
const IFRAME_IDENTITY_MESSAGE_FROM = 'agiPreview'
const IFRAME_IDENTITY_MESSAGE_TYPE = 'douyinAuth'
const IFRAME_LOGOUT_MESSAGE_TYPE = 'douyinLogout'

let cachedIdentity: IframeIdentity | null = null

const isWebIframeRuntime = () => {
  return (
    Taro.getEnv() === Taro.ENV_TYPE.WEB &&
    typeof window !== 'undefined' &&
    window.parent !== window
  )
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null
}

const isExpiredIdentity = (identity: IframeIdentity): boolean => {
  return identity.expiresAt <= Date.now()
}

const normalizeIdentity = (value: unknown): IframeIdentity | null => {
  if (!isRecord(value)) {
    return null
  }

  const accessToken = typeof value.accessToken === 'string' ? value.accessToken.trim() : ''
  const expiresAt =
    typeof value.expiresAt === 'number' && Number.isFinite(value.expiresAt)
      ? value.expiresAt
      : 0
  const openId = typeof value.openId === 'string' ? value.openId.trim() : ''

  if (!accessToken || !openId || expiresAt <= 0) {
    return null
  }

  return {
    accessToken,
    expiresAt,
    openId,
  }
}

const getParentOrigin = () => {
  if (typeof document === 'undefined' || !document.referrer) {
    return null
  }

  try {
    return new URL(document.referrer).origin
  } catch {
    return null
  }
}

const readStoredIdentity = (): IframeIdentity | null => {
  if (!isWebIframeRuntime() || typeof sessionStorage === 'undefined') {
    return null
  }

  try {
    const storedValue = sessionStorage.getItem(IFRAME_IDENTITY_STORAGE_KEY)
    if (!storedValue) {
      return null
    }

    return normalizeIdentity(JSON.parse(storedValue))
  } catch {
    return null
  }
}

export const getIframeIdentity = (): IframeIdentity | null => {
  if (cachedIdentity) {
    if (isExpiredIdentity(cachedIdentity)) {
      clearIframeIdentity()
      return null
    }
    return cachedIdentity
  }

  cachedIdentity = readStoredIdentity()
  if (cachedIdentity && isExpiredIdentity(cachedIdentity)) {
    clearIframeIdentity()
    return null
  }
  return cachedIdentity
}

export const persistIframeIdentity = (identity: IframeIdentity) => {
  if (isExpiredIdentity(identity)) {
    clearIframeIdentity()
    return
  }

  cachedIdentity = identity

  if (!isWebIframeRuntime() || typeof sessionStorage === 'undefined') {
    return
  }

  try {
    sessionStorage.setItem(
      IFRAME_IDENTITY_STORAGE_KEY,
      JSON.stringify(identity),
    )
  } catch {
    // Ignore storage failures and keep the in-memory copy.
  }
}

export const clearIframeIdentity = () => {
  cachedIdentity = null

  if (!isWebIframeRuntime() || typeof sessionStorage === 'undefined') {
    return
  }

  try {
    sessionStorage.removeItem(IFRAME_IDENTITY_STORAGE_KEY)
  } catch {
    // Ignore storage failures and rely on the in-memory reset.
  }
}

export const getIframeIdentityHeaders = (): Record<string, string> => {
  const identity = getIframeIdentity()
  if (!identity) {
    return {}
  }

  return {
    OpenId: identity.openId,
    Authorization: `Bearer ${identity.accessToken}`,
  }
}

export const mergeIframeIdentityHeaders = (
  header?: Record<string, unknown>,
): Record<string, unknown> | undefined => {
  const identityHeaders = getIframeIdentityHeaders()
  if (Object.keys(identityHeaders).length === 0) {
    return header
  }

  return {
    ...header,
    ...identityHeaders,
  }
}

export const parseIframeIdentityMessage = (
  event: MessageEvent<unknown>,
): IframeIdentity | null => {
  if (!isWebIframeRuntime() || event.source !== window.parent) {
    return null
  }

  const parentOrigin = getParentOrigin()
  if (parentOrigin && event.origin !== parentOrigin) {
    return null
  }

  const message = event.data as IframeIdentityMessage
  if (
    !message ||
    message.from !== IFRAME_IDENTITY_MESSAGE_FROM ||
    message.type !== IFRAME_IDENTITY_MESSAGE_TYPE
  ) {
    return null
  }

  return normalizeIdentity(message.data)
}

export const isIframeLogoutMessage = (
  event: MessageEvent<unknown>,
): boolean => {
  if (!isWebIframeRuntime() || event.source !== window.parent) {
    return false
  }

  const parentOrigin = getParentOrigin()
  if (parentOrigin && event.origin !== parentOrigin) {
    return false
  }

  const message = event.data as IframeIdentityMessage
  return Boolean(
    message &&
    message.from === IFRAME_IDENTITY_MESSAGE_FROM &&
    message.type === IFRAME_LOGOUT_MESSAGE_TYPE,
  )
}

export const shouldListenIframeIdentityMessage = () => isWebIframeRuntime()
