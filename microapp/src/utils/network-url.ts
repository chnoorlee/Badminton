export const createUrl = (url: string): string => {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  const base = (PROJECT_DOMAIN || '').replace(/\/$/, '')
  if (base.endsWith('/api') && (url === '/api' || url.startsWith('/api/'))) {
    return `${base.slice(0, -4)}${url}`
  }
  return `${base}${url}`
}

const encodeExistingQuery = (url: string): string => {
  const qIndex = url.indexOf('?')
  if (qIndex === -1) return url

  const path = url.slice(0, qIndex)
  const query = url.slice(qIndex + 1)
  const encodedQuery = query
    .split('&')
    .filter(Boolean)
    .map(part => {
      const eqIndex = part.indexOf('=')
      if (eqIndex === -1) return encodeURIComponent(decodeURIComponent(part))
      const k = part.slice(0, eqIndex)
      const v = part.slice(eqIndex + 1)
      return `${encodeURIComponent(decodeURIComponent(k))}=${encodeURIComponent(decodeURIComponent(v))}`
    })
    .join('&')
  return `${path}?${encodedQuery}`
}

export const appendGetQuery = (
  url: string,
  data?: Record<string, any>,
  method?: string,
): string => {
  if ((method ?? 'GET').toUpperCase() !== 'GET' || !data) {
    const result = encodeExistingQuery(url)
    // console.log('[appendGetQuery] path:', result)
    return result
  }

  const queryString = Object.entries(data)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')

  const base = encodeExistingQuery(url)
  if (!queryString) {
    // console.log('[appendGetQuery] path:', base)
    return base
  }

  const result = `${base}${base.includes('?') ? '&' : '?'}${queryString}`
  // console.log('[appendGetQuery] path:', result)
  return result
}

export const createContainerPath = (url: string): string => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return url
  }

  const parsedUrl = new URL(url)
  return `${parsedUrl.pathname}${parsedUrl.search}`
}
