import { View, Text } from '@tarojs/components'
import type { ThemeConfig } from './theme'

/** 运势接口失败时写入 state 的默认说明（可与服务端返回文案替换使用） */
export const DEFAULT_HOROSCOPE_ERROR_MESSAGE =
  '运势接口暂不可用，请检查网络或服务后重试。'

/** 无 error 且内容为空时的默认说明 */
export const DEFAULT_HOROSCOPE_EMPTY_MESSAGE =
  '当前暂无可展示的运势详情，请稍后重试。'

export interface HoroscopeContentFallbackProps {
  theme: ThemeConfig
  /** 非空且 trim 后非空：视为接口/加载失败，展示「内容加载失败」+ 本文案 */
  errorDetail: string | null
  /** 无错误时的空态正文，默认 {@link DEFAULT_HOROSCOPE_EMPTY_MESSAGE} */
  emptyDetail?: string
  showRetry?: boolean
  onRetry?: () => void
}

export default function HoroscopeContentFallback(props: HoroscopeContentFallbackProps) {
  const {
    theme,
    errorDetail,
    emptyDetail = DEFAULT_HOROSCOPE_EMPTY_MESSAGE,
    showRetry,
    onRetry,
  } = props

  const hasError = Boolean((errorDetail ?? '').trim())

  return (
    <View
      className='rounded-2xl px-5 py-10'
      style={{
        background: theme.cardBg,
        border: `1px solid ${theme.accentBorder}`,
      }}
    >
      <Text
        className='mb-3 block text-center text-lg font-semibold'
        style={{ color: theme.accent }}
      >
        {hasError ? '内容加载失败' : '暂无运势内容'}
      </Text>
      <Text className='block text-center text-sm leading-6 text-[rgba(255,255,255,0.82)]'>
        {hasError ? String(errorDetail).trim() : emptyDetail}
      </Text>
      {showRetry && onRetry ? (
        <View
          className='mt-6 flex items-center justify-center'
          onClick={() => onRetry()}
        >
          <Text className='text-sm font-semibold' style={{ color: theme.accent }}>
            重试
          </Text>
        </View>
      ) : null}
    </View>
  )
}
