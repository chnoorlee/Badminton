import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import type { HoroscopeCardContent, HoroscopeScoreItem } from './horoscope-card-content'
import { DEFAULT_THEME, type ThemeConfig } from './theme'
import { isH5 } from '@/lib/platform'

export interface SuggestionCardProps {
  horoscopeContent?: HoroscopeCardContent
  theme?: ThemeConfig
}

type BarChartItemData = HoroscopeScoreItem & {
  Height: number
  Color: string
}

/** 项目 designWidth 375，柱高用设计稿 px（最高柱约 80px） */
const MAX_BAR_HEIGHT = 80
const BAR_WIDTH = 40
const BAR_TOP_RADIUS = 12

/** 设计稿 rpx → 各端尺寸；H5 宽屏按 Lynx px 上限收敛 */
function toResponsiveSize(designRpx: number, maxPx?: number): string {
  if (isH5() && maxPx != null) {
    const windowWidth = Taro.getSystemInfoSync().windowWidth || 375
    const scaledPx = (designRpx / 750) * windowWidth
    if (scaledPx > maxPx) return `${maxPx}px`
  }
  return Taro.pxTransform(designRpx)
}

function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.replace('#', '').trim()
  if (normalized.length !== 6) return `rgba(255,255,255,${alpha})`
  const r = parseInt(normalized.slice(0, 2), 16)
  const g = parseInt(normalized.slice(2, 4), 16)
  const b = parseInt(normalized.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

function getChartData(
  list: HoroscopeScoreItem[],
  barPrimary: string,
  barSecondary: string,
): BarChartItemData[] {
  if (!list?.length) return []
  const maxScore = Math.max(1, ...list.map((i) => Number(i.Score || 0)))
  return list.map((item, index) => {
    const score = Math.max(0, Number(item.Score || 0))
    const height = (score / maxScore) * MAX_BAR_HEIGHT
    const color = index % 2 ? barSecondary : barPrimary
    return { ...item, Height: height, Color: color }
  })
}

/** Lynx 柱形：顶 10% 实色 + 向下淡出 + 内发光；颜色取主题 barPrimary / barSecondary */
function buildBarStyle(barHeight: string, topRadius: string, color: string) {
  const topColor = hexToRgba(color, 0.698)
  return {
    width: toResponsiveSize(BAR_WIDTH, 20),
    height: barHeight,
    flexShrink: 0,
    borderTopLeftRadius: topRadius,
    borderTopRightRadius: topRadius,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    backgroundImage: `linear-gradient(${topColor} 0%, ${topColor} 10%, ${hexToRgba(color, 0)} 100%)`,
    boxShadow: 'inset 1px 4px 5px 0 rgba(255,255,255,0.85)',
  } as const
}

export default function SuggestionCard(props: SuggestionCardProps) {
  const theme = props.theme ?? DEFAULT_THEME
  const { Title, HighlightText, CustomText = '' } = props.horoscopeContent?.AtmosphereInfo || {}
  const chatData = getChartData(
    props.horoscopeContent?.AtmosphereInfo?.ScoreDataList || [],
    theme.barPrimary,
    theme.barSecondary,
  )
  const clamp3 =
    'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3]'
  const barTopRadius = toResponsiveSize(BAR_TOP_RADIUS, 6)

  return (
    <View
      className='box-border flex w-full flex-col items-start rounded-2xl px-5 py-4'
      style={{ background: theme.cardBg, border: `1px solid ${theme.accentBorder}` }}
    >
      <Text className='block shrink-0 text-sm font-medium leading-5' style={{ color: theme.accent }}>
        {Title}
      </Text>

      <View className='mt-3 flex w-full shrink-0 flex-col items-start self-stretch'>
        <View className='relative w-full shrink-0'>
          <Text
            className='absolute left-0 top-px block h-4 w-4 shrink-0 text-sm leading-4'
            style={{ color: theme.accent }}
          >
            ✦
          </Text>
          <Text className={`block pl-5 text-sm leading-5 text-[rgba(255,255,255,0.72)] ${clamp3}`}>
            <Text className='font-medium' style={{ color: theme.accent }}>{HighlightText}</Text>
            <Text>{CustomText}</Text>
          </Text>
        </View>
      </View>

      {chatData.length > 0 ? (
        <View className='mt-3 flex w-full shrink-0 items-end justify-around'>
          {chatData.map((item, index) => {
            const barHeight = Taro.pxTransform(item.Height)

            return (
              <View
                key={String(index)}
                className='flex min-w-0 flex-1 flex-col items-center justify-end'
              >
                <Text className='shrink-0 text-center text-sm leading-4 text-white'>{item.Score}</Text>
                <View className='mt-1.5 flex w-full flex-col items-center self-stretch'>
                  <View style={buildBarStyle(barHeight, barTopRadius, item.Color)} />
                  <Text className='mt-[5px] w-full shrink-0 self-stretch text-center text-xs leading-4 text-[rgba(255,255,255,0.9)]'>
                    {item.Title}
                  </Text>
                </View>
              </View>
            )
          })}
        </View>
      ) : null}
    </View>
  )
}
