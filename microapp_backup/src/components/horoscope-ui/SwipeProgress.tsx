import { View } from '@tarojs/components'

export interface SwipeProgressProps {
  dataLength: number
  swipeIndex: number
}

export default function SwipeProgress(props: SwipeProgressProps) {
  const { dataLength, swipeIndex } = props

  return (
    <View className='box-border flex w-full gap-2 px-5 pb-5 pt-4'>
      {new Array(dataLength).fill(0).map((_, index) => {
        const isActive = index === swipeIndex
        return (
          <View
            key={String(index)}
            className='relative h-[6rpx] flex-1 overflow-hidden rounded-full bg-[rgba(255,255,255,0.15)]'
          >
            {isActive ? (
              <View className='absolute inset-0 rounded-full bg-[rgba(255,255,255,0.55)]' />
            ) : null}
          </View>
        )
      })}
    </View>
  )
}
