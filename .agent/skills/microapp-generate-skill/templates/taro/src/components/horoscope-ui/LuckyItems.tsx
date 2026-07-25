import { View, Text, Image } from '@tarojs/components'
import type { HoroscopeCardContent } from './horoscope-card-content'
import { DEFAULT_THEME, type ThemeConfig } from './theme'

export interface LuckyItemsProps {
  horoscopeContent?: HoroscopeCardContent
  theme?: ThemeConfig
}

export default function LuckyItems(props: LuckyItemsProps) {
  const theme = props.theme ?? DEFAULT_THEME
  const { Title, AttributeDataList } = props.horoscopeContent?.IconAttributeListInfo || {}
  const clamp1 =
    'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:1]'

  return (
    <View
      className='box-border w-full rounded-2xl p-4'
      style={{ background: theme.cardBg, border: `1px solid ${theme.accentBorder}` }}
    >
      <Text className='text-sm font-medium leading-5' style={{ color: theme.accent }}>{Title}</Text>
      <View className='mt-3 flex w-full items-center justify-between gap-4 overflow-hidden'>
        {(AttributeDataList || []).map((item, index) => (
          <View key={String(index)} className='flex min-w-0 flex-1 flex-col items-center'>
            {item.IconImageURI ? (
              <Image
                src={item.IconImageURI}
                className='h-10 w-10 flex-shrink-0 rounded-full border border-[rgba(22,24,35,0.12)]'
                mode='aspectFill'
              />
            ) : (
              <View
                className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full'
                style={{ background: theme.iconFallbackBg }}
              >
                <Text className='text-xl leading-5'>🍳</Text>
              </View>
            )}
            <Text className={`mt-3 w-full text-center text-sm font-medium leading-5 text-white ${clamp1}`}>
              {item.Title}
            </Text>
            <Text className={`mt-1 w-full text-center text-xs leading-4 text-[rgba(255,255,255,0.5)] ${clamp1}`}>
              {item.SubTitle}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}
