/** Feed 落地页首屏常量（runtime 不 import feed/feed-card.json）。Agent 同步规则见 horoscope-template.md §0a。 */
import type { HoroscopeCardContent } from '@/components/horoscope-ui/horoscope-card-content'
import { createExampleMockHoroscopeCard } from '@/utils/horoscope-page-helpers'

export const RAW_FEED_CARD_BACKGROUND_URL = ''

export const DATA_FETCH_MODE: 'dynamic' | 'static' = 'static'

/** 空则落地页用 DESIGN.md / DEFAULT_THEME 的 accent */
export const RAW_PRIMARY_COLOR = ''

export const RAW_INITIAL_CONTENT: HoroscopeCardContent =
  createExampleMockHoroscopeCard()
