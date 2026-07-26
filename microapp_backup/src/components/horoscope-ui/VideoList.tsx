import { View, Text, Image } from '@tarojs/components'
import type { HoroscopeCardContent } from './horoscope-card-content'
import { DEFAULT_THEME, type ThemeConfig } from './theme'

export interface VideoListProps {
  horoscopeContent?: HoroscopeCardContent
  theme?: ThemeConfig
}

export default function VideoList(props: VideoListProps) {
  const theme = props.theme ?? DEFAULT_THEME
  const { Title, VideoDataList } = props.horoscopeContent?.VideoListInfo || {}
  const list = VideoDataList || []
  const clamp1 =
    'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:1]'
  const clamp2 =
    'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]'

  return (
    <View
      className='box-border w-full rounded-2xl p-4'
      style={{ background: theme.cardBg, border: `1px solid ${theme.accentBorder}` }}
    >
      <Text className='text-sm font-medium leading-5' style={{ color: theme.accent }}>{Title}</Text>
      <View className='mt-3'>
        {list.map((item, index) => (
          <View
            key={String(index)}
            className={index === 0 ? 'relative w-full pl-4' : 'relative mt-3 w-full pl-4'}
          >
            <View className='absolute left-0 top-1 flex h-full w-3 flex-col items-center'>
              <Text className='text-xs leading-3 text-[rgba(255,255,255,0.5)]'>"</Text>
              {index !== list.length - 1 ? (
                <View className='mt-2 flex-1 border-l border-dotted border-[rgba(255,255,255,0.2)]' />
              ) : null}
            </View>

            <View className='flex items-center gap-3'>
              <View className='min-w-0 flex-1'>
                <Text className={`text-sm font-medium leading-5 text-white ${clamp2}`}>
                  {item.VideoTitle}
                </Text>
                <View className='mt-1 flex items-center gap-2'>
                  <Image
                    src={item.AuthorIcon}
                    className='h-3.5 w-3.5 flex-shrink-0 rounded-full'
                    mode='aspectFill'
                  />
                  <Text className={`text-sm leading-5 text-[rgba(255,255,255,0.5)] ${clamp1}`}>
                    {item.AuthorName} · {item.HighQualityText}
                  </Text>
                </View>
              </View>

              <View className='relative h-[120rpx] w-[120rpx] flex-shrink-0 overflow-hidden rounded-lg'>
                <Image src={item.VideoCover} className='h-full w-full' mode='aspectFill' />
                <View className='absolute left-1/2 top-1/2 flex h-[42rpx] w-[42rpx] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,0.9)]'>
                  <View className='ml-[2rpx] h-0 w-0 border-y-[10rpx] border-y-transparent border-l-[16rpx] border-l-[rgba(0,0,0,0.8)]' />
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}
