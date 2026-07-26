import { View, Text, Image } from '@tarojs/components'
import type { HoroscopeCardContent } from './horoscope-card-content'
import { DEFAULT_THEME, type ThemeConfig } from './theme'

export interface TextCardProps {
  horoscopeContent?: HoroscopeCardContent
  theme?: ThemeConfig
}

export default function TextCard(props: TextCardProps) {
  const theme = props.theme ?? DEFAULT_THEME
  const { ParagraphListInfo } = props.horoscopeContent || {}
  const clamp3 =
    'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3]'

  return (
    <View>
      {(ParagraphListInfo || []).map((item, index) => (
        <View
          key={String(index)}
          className={index === 0
            ? 'box-border w-full rounded-2xl p-4'
            : 'mt-3 box-border w-full rounded-2xl p-4'}
          style={{ background: theme.cardBg, border: `1px solid ${theme.accentBorder}` }}
        >
          <View className='flex items-center justify-between gap-3'>
            <Text className='text-base font-medium leading-6' style={{ color: theme.accent }}>
              {item.Title}
            </Text>
            {item.TagMap?.TagText ? (
              <View
                className='flex h-5 items-center gap-2 rounded-full px-3'
                style={{
                  border: `1px solid ${theme.accentBorder}`,
                  background: theme.accentLight,
                }}
              >
                <Text className='text-xs leading-5' style={{ color: theme.accent }}>
                  {item.TagMap.TagText}
                </Text>
                {item.TagMap.TagIcon ? (
                  <Image
                    src={item.TagMap.TagIcon}
                    className='h-3 w-3'
                    mode='aspectFit'
                  />
                ) : (
                  <View className='h-3 w-3 rounded-full' style={{ background: theme.accent }} />
                )}
              </View>
            ) : null}
          </View>
          <Text className={`mt-2 text-sm leading-5 text-[rgba(255,255,255,0.75)] ${clamp3}`}>
            {item.CustomText}
          </Text>
        </View>
      ))}
    </View>
  )
}
