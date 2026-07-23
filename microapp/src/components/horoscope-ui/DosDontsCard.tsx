import { View, Text, Image } from '@tarojs/components'
import type { HoroscopeCardContent } from './horoscope-card-content'
import { DEFAULT_THEME, type ThemeConfig } from './theme'

export interface DosDontsCardProps {
  horoscopeContent?: HoroscopeCardContent
  theme?: ThemeConfig
}

export default function DosDontsCard(props: DosDontsCardProps) {
  const theme = props.theme ?? DEFAULT_THEME
  const { Title, IconTextDataList } = props.horoscopeContent?.IconTextListInfo || {}
  const clamp2 =
    'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]'
  const items = IconTextDataList || []

  return (
    <View
      className='box-border w-full rounded-2xl px-5 py-4'
      style={{ background: theme.cardBg, border: `1px solid ${theme.accentBorder}` }}
    >
      <Text className='text-sm font-medium leading-5' style={{ color: theme.accent }}>{Title}</Text>
      <View className='mt-3'>
        {items.map((item, index) => (
          <View
            key={String(index)}
            className={index === 0 ? 'flex items-center' : 'mt-3 flex items-center'}
          >
            {item.IconImageURI ? (
              <Image
                src={item.IconImageURI}
                className='h-10 w-10 flex-shrink-0 rounded-full'
                mode='aspectFill'
              />
            ) : (
              <View className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.06)]'>
                <Text className='text-sm font-semibold' style={{ color: theme.accent }}>
                  {index === 0 ? '宜' : '忌'}
                </Text>
              </View>
            )}
            <Text className={`ml-3 flex-1 text-sm leading-5 text-[rgba(255,255,255,0.75)] ${clamp2}`}>
              {item.CustomText}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}
