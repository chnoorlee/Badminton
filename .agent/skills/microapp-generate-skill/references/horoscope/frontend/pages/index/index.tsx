/**
 * 落地编排参考：逻辑见 horoscope-template §2；勿整文件拷入业务仓库。
 * 默认示例为 **无 Feed**（§0b）：不 import `@/utils/feed-card-from-json`。
 * 有 Feed 时按 §0a / §4 片段 A 追加 import 与 `USE_FEED_CARD_JSON = true` 分支。
 * 请求层强约束：标准星座落地页的数据获取统一走
 * `useHoroscopeLandingRequests` + `fetchUserConstellationLockedSign`
 * （`@/hooks/use-horoscope-landing-requests`）。页面禁止直接写
 * `Network.request('/api/horoscope/public')` /
 * `Network.request('/api/horoscope/user-constellation')`。
 * 有后端时启动顺序固定：先用 `fetchUserConstellationLockedSign()` 获取用户星座；
 * 若返回合法星座，再立即用 Hook 返回的 `fetchHoroscope(userSign, dateStr)` 获取运势。
 * 后端已按 horoscope-template §7 实现同款接口时用 `effectiveFetchMode: 'dynamic'`；
 * 无接口 / 纯 mock 时仍用 `effectiveFetchMode: 'static'`，由 Hook 统一保留首屏 mock 与 loading / fallback 状态。
 * 样式强约束：页面布局与静态视觉必须优先使用 TailwindCSS className；
 * 内联 style 仅用于 Feed 背景、主题色 token、绝对定位等运行时动态值。
 * 小程序端永远不渲染 VideoList / VideoListInfo，因为不支持视频跳转。
 */
import { View, Text, ScrollView } from '@tarojs/components'
import { getCurrentInstance, useDidShow } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import {
  DosDontsCard,
  LuckyItems,
  SuggestionCard,
  TextCard,
  SelectorTabs,
  LoadingOverlay,
  buildTheme,
  HoroscopeContentFallback,
} from '@/components/horoscope-ui'
import type { ThemeConfig } from '@/components/horoscope-ui'
import {
  fetchUserConstellationLockedSign,
  useHoroscopeLandingRequests,
} from '@/hooks/use-horoscope-landing-requests'
import {
  ALL_SIGNS,
  createExampleMockHoroscopeCard,
  DEFAULT_SELECTED_SIGN,
  buildWeekTabItems,
  isKnownHoroscopeSign,
  safeDecode,
} from '@/utils/horoscope-page-helpers'
import type { HoroscopeSign } from '@/utils/horoscope-page-helpers'

/** false：无 Feed，首屏 mock；true 时须按 §0a 同步 feed-card-from-json 后再 import 该模块 */
const USE_FEED_CARD_JSON = false
const MOCK_DATA_FETCH_MODE: 'dynamic' | 'static' = 'dynamic'

const DEFAULT_ACCENT = '#8B5CF6'
const PAGE_BG = '#0c0c1d'
const INITIAL_CONTENT = createExampleMockHoroscopeCard()
const theme: ThemeConfig = buildTheme(DEFAULT_ACCENT, 'rgba(0,0,0,0.6)')
const effectiveFetchMode: 'dynamic' | 'static' = USE_FEED_CARD_JSON
  ? 'dynamic'
  : MOCK_DATA_FETCH_MODE
const ENABLE_HOROSCOPE_API = effectiveFetchMode === 'dynamic'

export default function Index() {
  const weekTabItems = useMemo(() => buildWeekTabItems(), [])
  const defaultDateKey = weekTabItems[0]?.key ?? ''
  const signTabItems = useMemo(
    () => ALL_SIGNS.map((s) => ({ key: s, label: s })),
    [],
  )

  const {
    horoscopeContent,
    loading,
    horoscopeFallbackNote,
    fetchHoroscope,
    prepareRefetch,
    clearFallbackForRetry,
    startBootstrapLoading,
  } = useHoroscopeLandingRequests({
    effectiveFetchMode,
    initialContent: INITIAL_CONTENT,
  })

  const [layoutMode, setLayoutMode] = useState<'resolving' | 'week' | 'today'>('resolving')
  const [selectedSign, setSelectedSign] = useState<HoroscopeSign>(DEFAULT_SELECTED_SIGN)
  const [selectedDate, setSelectedDate] = useState(defaultDateKey)

  const dateTitleLabel =
    weekTabItems.find((x) => x.key === selectedDate)?.label ?? selectedDate

  const bootstrap = useCallback(async () => {
    const params = getCurrentInstance()?.router?.params ?? {}
    const querySign = safeDecode(String(params.constellation || '')).trim()
    const queryDate = safeDecode(String(params.date || '')).trim()
    const allowedDates = new Set(weekTabItems.map((w) => w.key))

    setLayoutMode('resolving')
    startBootstrapLoading()

    const userSign = ENABLE_HOROSCOPE_API
      ? await fetchUserConstellationLockedSign()
      : null

    if (userSign) {
      const dateStr =
        queryDate && allowedDates.has(queryDate) ? queryDate : defaultDateKey
      setSelectedSign(userSign)
      setSelectedDate(dateStr)
      setLayoutMode('week')
      await fetchHoroscope(userSign, dateStr)
      return
    }

    const signFromQuery =
      querySign && isKnownHoroscopeSign(querySign) ? querySign : DEFAULT_SELECTED_SIGN
    setSelectedSign(signFromQuery)
    setSelectedDate(defaultDateKey)
    setLayoutMode('today')
    await fetchHoroscope(signFromQuery, defaultDateKey)
  }, [
    weekTabItems,
    defaultDateKey,
    fetchHoroscope,
    startBootstrapLoading,
  ])

  useDidShow(() => {
    void bootstrap()
  })

  const hasApiError = Boolean((horoscopeFallbackNote ?? '').trim())

  const retryFetch = useCallback(() => {
    clearFallbackForRetry()
    void fetchHoroscope(selectedSign, selectedDate)
  }, [clearFallbackForRetry, fetchHoroscope, selectedSign, selectedDate])

  return (
    <View className='relative h-screen' style={{ background: PAGE_BG }}>
      <ScrollView className='relative z-10 h-full text-white' scrollY>
        <View className='px-5 pb-10 pt-5'>
          {layoutMode === 'today' ? (
            <SelectorTabs
              items={signTabItems}
              activeKey={selectedSign}
              accent={theme.accent}
              accentBorder={theme.accentBorder}
              onChange={(sign) => {
                if (!isKnownHoroscopeSign(sign)) return
                setSelectedSign(sign)
                setSelectedDate(defaultDateKey)
                prepareRefetch()
                void fetchHoroscope(sign, defaultDateKey)
              }}
            />
          ) : null}

          {layoutMode === 'week' ? (
            <>
              <Text className='mb-2 mt-2 block text-xs text-white/55'>日期</Text>
              <SelectorTabs
                items={weekTabItems}
                activeKey={selectedDate}
                accent={theme.accent}
                accentBorder={theme.accentBorder}
                onChange={(dateKey) => {
                  setSelectedDate(dateKey)
                  prepareRefetch()
                  void fetchHoroscope(selectedSign, dateKey)
                }}
              />
            </>
          ) : null}

          <View className='mb-5 mt-5'>
            <Text className='block text-3xl font-bold' style={{ color: theme.accent }}>
              {layoutMode === 'resolving'
                ? '运势加载中'
                : layoutMode === 'week'
                  ? `${selectedSign}·${dateTitleLabel}运势`
                  : `${selectedSign}·今日运势`}
            </Text>
          </View>

          <View
            className='flex flex-col gap-4'
            style={{
              opacity: layoutMode === 'resolving' || loading ? 0.35 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            {hasApiError ? (
              <HoroscopeContentFallback
                theme={theme}
                errorDetail={horoscopeFallbackNote}
                showRetry={effectiveFetchMode === 'dynamic'}
                onRetry={retryFetch}
              />
            ) : (
              <>
                <SuggestionCard horoscopeContent={horoscopeContent} theme={theme} />
                <DosDontsCard horoscopeContent={horoscopeContent} theme={theme} />
                <LuckyItems horoscopeContent={horoscopeContent} theme={theme} />
                <TextCard horoscopeContent={horoscopeContent} theme={theme} />
              </>
            )}
          </View>
        </View>
      </ScrollView>

      <LoadingOverlay
        loading={loading || layoutMode === 'resolving'}
        cardBg={theme.cardBg}
        accent={theme.accent}
        accentBorder={theme.accentBorder}
      />
    </View>
  )
}
