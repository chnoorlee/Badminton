import { View, Text } from '@tarojs/components'

export interface LoadingOverlayProps {
  loading: boolean
  cardBg: string
  accent: string
  accentBorder: string
}

export default function LoadingOverlay(props: LoadingOverlayProps) {
  const { loading, cardBg, accent, accentBorder } = props
  if (!loading) return null

  return (
    <View
      className='absolute inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.45)]'
      style={{
        backdropFilter: 'blur(2px)',
      }}
    >
      <View
        className='flex flex-col items-center gap-2 rounded-2xl px-6 py-4'
        style={{
          background: cardBg,
          border: `1px solid ${accentBorder}`,
          backdropFilter: 'blur(8px)',
        }}
      >
        <Text className='text-sm font-medium' style={{ color: accent }}>
          正在获取个性化运势
        </Text>
        <Text className='text-xs' style={{ color: 'rgba(255,255,255,0.5)' }}>
          稍等片刻…
        </Text>
      </View>
    </View>
  )
}
