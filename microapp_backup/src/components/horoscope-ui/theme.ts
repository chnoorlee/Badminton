/**
 * 组件色彩主题 token。
 * 颜色由项目级 DESIGN.md 决定，通过 buildTheme(accent, cardBg) 构造后传入各组件。
 */
export interface ThemeConfig {
  /** 主强调色 hex，用于标题、高光文字、图标文字等 */
  accent: string
  /** 强调色低透明度填充，用于 Tag 背景等 */
  accentLight: string
  /** 强调色边框，用于卡片边框、Tag 边框 */
  accentBorder: string
  /** 卡片背景色 */
  cardBg: string
  /** 柱状图偶数列颜色 */
  barPrimary: string
  /** 柱状图奇数列颜色 */
  barSecondary: string
  /** 无图标时占位背景色（浅色） */
  iconFallbackBg: string
}

/**
 * 根据主强调色（hex）和可选卡片背景构造 ThemeConfig。
 * 从 DESIGN.md 中提取 accent 和 cardBg 后调用此函数。
 *
 * @example
 * // 从 DESIGN.md 读取到主色 #f9a8d4、背景 rgba(35,8,25,0.65)
 * const theme = buildTheme('#f9a8d4', 'rgba(35,8,25,0.65)')
 */
export function buildTheme(
  accent: string,
  cardBg = 'rgba(0,0,0,0.6)',
  barSecondary = '#A8B4A6',
  iconFallbackBg?: string,
): ThemeConfig {
  const normalized = accent.replace('#', '').trim()
  const r = parseInt(normalized.slice(0, 2), 16)
  const g = parseInt(normalized.slice(2, 4), 16)
  const b = parseInt(normalized.slice(4, 6), 16)
  return {
    accent,
    accentLight: `rgba(${r},${g},${b},0.12)`,
    accentBorder: `rgba(${r},${g},${b},0.2)`,
    cardBg,
    barPrimary: accent,
    barSecondary,
    iconFallbackBg: iconFallbackBg ?? `rgba(${r},${g},${b},0.18)`,
  }
}

/**
 * 兜底主题（暗夜暖金）。
 * 仅在 DESIGN.md 尚未生成时作为占位使用，不作为 AI 的设计选择依据。
 */
export const DEFAULT_THEME: ThemeConfig = buildTheme(
  '#fbc5a4',
  'rgba(0,0,0,0.6)',
  '#A8B4A6',
  '#f5e7d0',
)
