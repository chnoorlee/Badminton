export const createUrl = (url: string): string => {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  return `${PROJECT_DOMAIN}${url}`
}

export const createContainerPath = (url: string): string => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return url
  }

  const parsedUrl = new URL(url)
  return `${parsedUrl.pathname}${parsedUrl.search}`
}

const safeDecodeURIComponent = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const encodeExistingQuery = (url: string): string => {
  const queryIndex = url.indexOf('?')
  if (queryIndex === -1) {
    return url
  }

  const path = url.slice(0, queryIndex)
  const query = url.slice(queryIndex + 1)
  const encodedQuery = query
    .split('&')
    .filter(Boolean)
    .map(part => {
      const equalsIndex = part.indexOf('=')
      if (equalsIndex === -1) {
        return encodeURIComponent(safeDecodeURIComponent(part))
      }

      const key = part.slice(0, equalsIndex)
      const value = part.slice(equalsIndex + 1)
      return `${encodeURIComponent(safeDecodeURIComponent(key))}=${encodeURIComponent(
        safeDecodeURIComponent(value),
      )}`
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
    return encodeExistingQuery(url)
  }

  const queryString = Object.entries(data)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')

  const base = encodeExistingQuery(url)
  if (!queryString) {
    return base
  }

  return `${base}${base.includes('?') ? '&' : '?'}${queryString}`
}
