import type { HoroscopeCardContent } from '@/components/horoscope-ui/horoscope-card-content'

/** 落地页星座 Tab 与 `user-constellation` 校验共用（顺序可按产品调整） */
export const ALL_SIGNS = [
  '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座',
  '双鱼座', '白羊座', '金牛座', '双子座', '巨蟹座', '狮子座',
] as const

export type HoroscopeSign = (typeof ALL_SIGNS)[number]

export const DEFAULT_SELECTED_SIGN: HoroscopeSign = '天秤座'

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 本地日历日 `YYYY-MM-DD`（用于 `GET public` 的 `date`） */
export function localYmd(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export interface WeekTabItem {
  key: string
  label: string
}

/** 今起连续 7 天，`key` 为 `YYYY-MM-DD`，供一周日期 Tab */
export function buildWeekTabItems(now: Date = new Date()): WeekTabItem[] {
  const items: WeekTabItem[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const key = localYmd(d)
    let label: string
    if (i === 0) label = '今天'
    else if (i === 1) label = '明天'
    else label = WEEKDAY_LABELS[d.getDay()]
    items.push({ key, label })
  }
  return items
}

/** 路由 query 安全解码 */
export function safeDecode(value?: string): string {
  if (!value) return ''
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** `constellation` 是否在支持的星座枚举内 */
export function isKnownHoroscopeSign(value: string): value is HoroscopeSign {
  return (ALL_SIGNS as readonly string[]).includes(value)
}

export function isHttpOk(res: { statusCode?: number } | undefined): boolean {
  const code = res?.statusCode ?? 200
  return code >= 200 && code < 400
}

export function isHoroscopeContentEmpty(c: HoroscopeCardContent): boolean {
  const a = c.AtmosphereInfo
  const atmoEmpty =
    !(a.Title || '').trim() &&
    !(a.HighlightText || '').trim() &&
    !(a.CustomText || '').trim() &&
    (a.ScoreDataList?.length ?? 0) === 0
  const dos = c.IconTextListInfo?.IconTextDataList ?? []
  const dosEmpty =
    dos.length === 0 ||
    dos.every((x) => !(x.CustomText || '').trim() && !(x.IconImageURI || '').trim())
  const paras = c.ParagraphListInfo ?? []
  const paraEmpty =
    paras.length === 0 ||
    paras.every((p) => !(p.Title || '').trim() && !(p.CustomText || '').trim())
  return atmoEmpty && dosEmpty && paraEmpty
}

/** 静态 / 无接口 / 无 Feed 时的示例 mock；可直接改这里的文案、分数和图片字段以驱动 `horoscope-ui` 渲染。业务替换规则见 horoscope-template §0b。 */
export function createExampleMockHoroscopeCard(): HoroscopeCardContent {
  return {
    AtmosphereInfo: {
      Title: '今日运势 · 示例',
      HighlightText: '整体走向',
      CustomText: '此为无 Feed 卡时的首屏占位示例，接口成功后将替换为真实数据。',
      ScoreDataList: [
        { Title: '爱情', Score: 78 },
        { Title: '事业', Score: 82 },
        { Title: '财富', Score: 75 },
        { Title: '学习', Score: 80 },
        { Title: '人际', Score: 77 },
      ],
    },
    IconTextListInfo: {
      Title: '今日宜忌',
      IconTextDataList: [
        { IconImageURI: '', CustomText: '宜：沟通协作、整理计划' },
        { IconImageURI: '', CustomText: '忌：冲动决策、熬夜透支' },
      ],
    },
    IconAttributeListInfo: {
      Title: '幸运事物',
      AttributeDataList: [
        { IconImageURI: '', Title: '紫水晶', SubTitle: '幸运物' },
        { IconImageURI: '', Title: '向东', SubTitle: '方位' },
        { IconImageURI: '', Title: '15:00', SubTitle: '吉时' },
        { IconImageURI: '', Title: '浅金', SubTitle: '幸运色' },
      ],
    },
    VideoListInfo: { Title: '相关视频', VideoDataList: [] },
    ParagraphListInfo: [
      {
        Title: '综合',
        TagMap: { TagText: '平稳', TagIcon: '' },
        CustomText: '今日适合稳步推进既定事项，情绪管理是关键。',
      },
      {
        Title: '感情',
        TagMap: { TagText: '温和', TagIcon: '' },
        CustomText: '单身者易有轻松社交；有伴者宜倾听对方。',
      },
    ],
  }
}
