import type { ThemeColors, ThemeDef, ThemeFx } from './themes'

/**
 * 风格主题扩展包（第二季）：把原来的 6 套主题扩展到 24 套。
 * 每套主题仍然只输出语义令牌（颜色共同组成可逆映射表），不包含任何页面写死样式。
 * 为了让新增主题更易维护，这里用 mix() 从一个紧凑的核心色板派生完整的 21 个角色色。
 */

export type ThemeFamily = '自然东方' | '科技未来' | '潮流活力' | '极简人文' | '暗色奢华' | '复古艺术'

export const THEME_FAMILIES: ThemeFamily[] = ['自然东方', '科技未来', '潮流活力', '极简人文', '暗色奢华', '复古艺术']

interface CorePalette {
  primary: string
  secondary: string
  ink: string
  muted: string
  surface: string
  surfaceAlt: string
  border: string
  track: string
  deep: string
  onDeep: string
  primarySoft: string
  danger: string
}

function rgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

function toHex(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
}

/** 两色线性混合，t=0 取 a，t=1 取 b */
export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = rgb(a)
  const [br, bg, bb] = rgb(b)
  const k = Math.max(0, Math.min(1, t))
  return `#${toHex(ar + (br - ar) * k)}${toHex(ag + (bg - ag) * k)}${toHex(ab + (bb - ab) * k)}`
}

export function alpha(hex: string, a: number): string {
  const [r, g, b] = rgb(hex)
  return `rgba(${r},${g},${b},${a})`
}

export function buildColors(core: CorePalette, dark: boolean, tweaks: Partial<ThemeColors> = {}): ThemeColors {
  const light = dark ? mix(core.primary, '#ffffff', 0.34) : mix(core.primary, '#ffffff', 0.2)
  return {
    primary: core.primary,
    primaryDeep: mix(core.primary, core.deep, dark ? 0.24 : 0.34),
    primaryLight: light,
    primarySoft: core.primarySoft,
    primarySoft2: mix(core.primarySoft, core.primary, dark ? 0.2 : 0.14),
    softText: dark ? mix(core.primary, '#ffffff', 0.32) : mix(core.primary, core.ink, 0.24),
    secondary: core.secondary,
    secondaryDeep: mix(core.secondary, core.deep, 0.36),
    secondarySoft: mix(core.secondary, dark ? core.surface : '#ffffff', dark ? 0.68 : 0.64),
    ink: core.ink,
    muted: core.muted,
    pale: mix(core.muted, core.surface, 0.4),
    surface: core.surface,
    surfaceAlt: core.surfaceAlt,
    border: core.border,
    track: core.track,
    deep: core.deep,
    deepMid: mix(core.deep, core.primary, dark ? 0.1 : 0.13),
    deepLight: mix(core.deep, core.primary, dark ? 0.2 : 0.26),
    onDeep: core.onDeep,
    danger: core.danger,
    ...tweaks,
  }
}

interface ThemeSeed {
  id: string
  name: string
  en: string
  kicker: string
  description: string
  suitable: string
  family: ThemeFamily
  isDark?: boolean
  fontFamily?: string
  core: CorePalette
  tweaks?: Partial<ThemeColors>
  /** 页面底：用主色 / 强调色的半透明柔光叠一个基调，保证每套都有氛围但不干扰画板 */
  base: string
  glowA: string
  glowB: string
  glowAAlpha?: number
  glowBAlpha?: number
  effects?: Record<string, ThemeFx>
}

function makeTheme(s: ThemeSeed): ThemeDef {
  const dark = !!s.isDark
  const c = buildColors(s.core, dark, s.tweaks)
  const pageBackground =
    `radial-gradient(110% 66% at 88% -8%, ${alpha(s.glowA, s.glowAAlpha ?? (dark ? 0.36 : 0.46))} 0%, ${alpha(s.glowA, 0)} 60%), ` +
    `radial-gradient(86% 52% at 0% 44%, ${alpha(s.glowB, s.glowBAlpha ?? (dark ? 0.18 : 0.22))} 0%, ${alpha(s.glowB, 0)} 62%), ` +
    `linear-gradient(180deg, ${s.base} 0%, ${mix(s.base, s.glowB, dark ? 0.07 : 0.06)} 100%)`
  return {
    id: s.id,
    name: s.name,
    en: s.en,
    kicker: s.kicker,
    description: s.description,
    suitable: s.suitable,
    isDark: dark,
    family: s.family,
    fontFamily: s.fontFamily || 'sans',
    previewBg: pageBackground,
    swatches: [c.primary, c.secondary, c.ink, c.primarySoft, c.surface],
    colors: c,
    pageBackground,
    effects: s.effects,
    // 暗色主题统一把状态栏切到浅色图标，避免深色底上的深色时间 / 电量看不清
    // 每套主题都显式写状态栏明暗：只给暗色写 light 的话，从暗色切到浅色会残留浅色图标
    overrides: { 'status-bar': { theme: dark ? 'light' : 'dark' } },
  }
}

const lightFx = {
  'course-card': { id: 'float', strength: 0.36 },
  'feature-card': { id: 'float', strength: 0.5 },
  'pricing-card': { id: 'float', strength: 0.5 },
  'stat-card': { id: 'float', strength: 0.46 },
  'progress-card': { id: 'float', strength: 0.5 },
} as const satisfies Record<string, ThemeFx>

const darkGlassFx = {
  button: { id: 'neonedge', strength: 0.8 },
  tabbar: { id: 'darkglass', strength: 0.9 },
  'progress-card': { id: 'glass', strength: 0.88 },
  'course-card': { id: 'glass', strength: 0.82 },
  'entry-row': { id: 'glass', strength: 0.8 },
  'setting-row': { id: 'glass', strength: 0.8 },
  'feature-card': { id: 'glass', strength: 0.86 },
  'stat-card': { id: 'glass', strength: 0.86 },
  'pricing-card': { id: 'glass', strength: 0.86 },
} as const satisfies Record<string, ThemeFx>

export const EXTRA_THEMES: ThemeDef[] = [
  /* ───────────────────────── 暗色奢华 ───────────────────────── */
  makeTheme({
    id: 'obsidian',
    name: '曜石鎏金',
    en: 'Obsidian Gold',
    kicker: '暗色奢华 · 黑金 Art Deco',
    description: '黑曜石般的深色底上流淌着香槟金，衬线标题与柔金浮影，克制而昂贵。',
    suitable: '高定、珠宝、私宴与高端会员',
    family: '暗色奢华',
    isDark: true,
    fontFamily: 'serif',
    core: {
      primary: '#C9A15F', secondary: '#F1D9A8', ink: '#F8F1E2', muted: '#AAA08D', surface: '#171614', surfaceAlt: '#201E19',
      border: '#3B3428', track: '#2B2720', deep: '#090807', onDeep: '#F9EACB', primarySoft: '#332919', danger: '#FF7A6B',
    },
    tweaks: { primaryLight: '#E2BE82', softText: '#E7C78E', primarySoft2: '#40321D' },
    base: '#100E0C', glowA: '#D8AE68', glowB: '#6B4A1E', glowAAlpha: 0.22, glowBAlpha: 0.24,
    effects: {
      button: { id: 'emboss', strength: 0.62 }, tabbar: { id: 'darkglass', strength: 0.82 },
      'progress-card': { id: 'darkglass', strength: 0.72 }, 'course-card': { id: 'float', strength: 0.46 },
      'feature-card': { id: 'float', strength: 0.55 }, 'pricing-card': { id: 'deco', strength: 0.5 },
      'stat-card': { id: 'float', strength: 0.46 },
    },
  }),
  makeTheme({
    id: 'velvet',
    name: '午夜丝绒',
    en: 'Midnight Velvet',
    kicker: '暗夜歌舞厅 · 莓果丝绒',
    description: '深梅子色的丝绒幕布、莓粉高光与一点香槟金，像午夜开场前的一杯起泡酒。',
    suitable: '美妆香氛、夜经济、播客与女性品牌',
    family: '暗色奢华',
    isDark: true,
    fontFamily: 'serif',
    core: {
      primary: '#D2769A', secondary: '#EFC487', ink: '#FCECF5', muted: '#B99CB0', surface: '#281626', surfaceAlt: '#351D31',
      border: '#543149', track: '#3B2037', deep: '#170B15', onDeep: '#FFEAF4', primarySoft: '#47263D', danger: '#FF809B',
    },
    base: '#1B0D1A', glowA: '#C95A8B', glowB: '#F0B77A', glowAAlpha: 0.28, glowBAlpha: 0.16,
    effects: {
      button: { id: 'sheen', strength: 0.7 }, tabbar: { id: 'darkglass', strength: 0.82 },
      'progress-card': { id: 'glass', strength: 0.86 }, 'course-card': { id: 'glass', strength: 0.78 },
      'feature-card': { id: 'glass', strength: 0.8 }, 'pricing-card': { id: 'float', strength: 0.48 },
      'entry-row': { id: 'glass', strength: 0.76 }, 'stat-card': { id: 'glass', strength: 0.8 },
    },
  }),

  /* ───────────────────────── 科技未来 ───────────────────────── */
  makeTheme({
    id: 'cyber',
    name: '赛博夜城',
    en: 'Cyber Night City',
    kicker: '暗色赛博朋克 · 电光青与霓虹洋红',
    description: '雨夜街机的电光青撞上洋红霓虹，玻璃卡片泛着冷光，未来感从屏幕里溢出来。',
    suitable: '游戏电竞、潮流硬件、加密与前沿科技',
    family: '科技未来',
    isDark: true,
    core: {
      primary: '#22D3EE', secondary: '#FF4FA3', ink: '#E9FBFF', muted: '#8CA8BC', surface: '#0C1324', surfaceAlt: '#111B33',
      border: '#263A5A', track: '#172640', deep: '#050912', onDeep: '#E5FBFF', primarySoft: '#0D2F42', danger: '#FF5C7A',
    },
    tweaks: { primaryDeep: '#0E9AB4', softText: '#8DEBFA', primarySoft2: '#12405A' },
    base: '#070B18', glowA: '#22D3EE', glowB: '#FF3D9A', glowAAlpha: 0.24, glowBAlpha: 0.22,
    effects: {
      button: { id: 'neonedge', strength: 1.05 }, tabbar: { id: 'darkglass', strength: 0.95 },
      'progress-card': { id: 'prism', strength: 0.82 }, 'course-card': { id: 'glass', strength: 0.8 },
      'entry-row': { id: 'glass', strength: 0.76 }, 'setting-row': { id: 'glass', strength: 0.76 },
      'feature-card': { id: 'neonedge', strength: 0.64 }, 'stat-card': { id: 'glass', strength: 0.82 },
      'pricing-card': { id: 'glass', strength: 0.86 },
    },
  }),
  makeTheme({
    id: 'terminal',
    name: '极客终端',
    en: 'Hacker Terminal',
    kicker: '暗色 CRT · 荧光绿与等宽字',
    description: '黑绿磷光屏、琥珀色告警与等宽字，像深夜里一行行滚动的终端输出。',
    suitable: '开发者工具、极客社区、数据面板',
    family: '科技未来',
    isDark: true,
    fontFamily: 'mono',
    core: {
      primary: '#39E58C', secondary: '#FFD166', ink: '#DDFFEA', muted: '#7FB89A', surface: '#07130E', surfaceAlt: '#0B1D15',
      border: '#1D4532', track: '#123022', deep: '#020806', onDeep: '#D9FFE9', primarySoft: '#0F3523', danger: '#FF6B6B',
    },
    tweaks: { primaryDeep: '#1E9E5E', softText: '#7DF0B4', primarySoft2: '#155039', secondarySoft: '#3A3018' },
    base: '#040D09', glowA: '#39E58C', glowB: '#0E7490', glowAAlpha: 0.18, glowBAlpha: 0.2,
    effects: {
      button: { id: 'pulse', strength: 0.34 }, tabbar: { id: 'darkglass', strength: 0.9 },
      'progress-card': { id: 'darkglass', strength: 0.82 }, 'course-card': { id: 'darkglass', strength: 0.6 },
      'entry-row': { id: 'darkglass', strength: 0.64 }, 'feature-card': { id: 'neonedge', strength: 0.5 },
      'stat-card': { id: 'glass', strength: 0.7 }, 'pricing-card': { id: 'glass', strength: 0.72 },
    },
  }),
  makeTheme({
    id: 'y2k',
    name: '千禧银蓝',
    en: 'Y2K Chrome',
    kicker: '未来千禧 · 电光钴蓝与液态银',
    description: '银色金属、电光钴蓝与一点酸性青柠，回到千禧年对未来的闪亮想象。',
    suitable: '潮玩数码、电子音乐、Z 世代活动',
    family: '科技未来',
    core: {
      primary: '#2148F0', secondary: '#A3E635', ink: '#0D1740', muted: '#5E6D9C', surface: '#F8FBFF', surfaceAlt: '#E8F0FF',
      border: '#B7C6EE', track: '#D9E3FA', deep: '#101B5C', onDeep: '#F5FAFF', primarySoft: '#DFE8FF', danger: '#F43F78',
    },
    base: '#EAF1FF', glowA: '#7DD3FC', glowB: '#C4B5FD', glowAAlpha: 0.6, glowBAlpha: 0.46,
    effects: {
      ...lightFx,
      button: { id: 'liquid', strength: 0.76 }, tabbar: { id: 'liquid', strength: 0.8 },
      'progress-card': { id: 'chrome', strength: 0.44 }, 'feature-card': { id: 'iridescent', strength: 0.76 },
      'stat-card': { id: 'iridescent', strength: 0.62 }, 'course-card': { id: 'prism', strength: 0.58 },
      'pricing-card': { id: 'prism', strength: 0.62 },
    },
  }),

  /* ───────────────────────── 潮流活力 ───────────────────────── */
  makeTheme({
    id: 'bauhaus',
    name: '包豪斯原色',
    en: 'Bauhaus Primary',
    kicker: '形式追随功能 · 红黄蓝三原色',
    description: '包豪斯式的红、黄、蓝原色与粗黑线，几何、直接、功能主义，每一块颜色都有理由。',
    suitable: '艺术展览、设计工作室、独立品牌',
    family: '复古艺术',
    core: {
      primary: '#D7261E', secondary: '#F2B705', ink: '#141414', muted: '#5B5851', surface: '#FFFDF4', surfaceAlt: '#F7F1DF',
      border: '#171717', track: '#EDE4CA', deep: '#151515', onDeep: '#FFF9E8', primarySoft: '#F9DFD8', danger: '#B71C1C',
    },
    // 同一主题内每个角色色必须唯一，否则「颜色反查语义角色」时会歧义，切回原主题就不完全可逆
    tweaks: { primaryLight: '#2B5BD7', secondaryDeep: '#173F9C', softText: '#254BAA' },
    base: '#F7F0DD', glowA: '#F2B705', glowB: '#D7261E', glowAAlpha: 0.3, glowBAlpha: 0.14,
    effects: {
      button: { id: 'brutal', strength: 0.9 }, tabbar: { id: 'brutal', strength: 0.76 },
      'progress-card': { id: 'memphis', strength: 0.66 }, 'course-card': { id: 'papercut', strength: 0.72 },
      'feature-card': { id: 'memphis', strength: 0.78 }, 'stat-card': { id: 'papercut', strength: 0.66 },
      'pricing-card': { id: 'papercut', strength: 0.78 }, 'course-block': { id: 'brutal', strength: 0.5 },
    },
  }),
  makeTheme({
    id: 'sakura',
    name: '樱雾初春',
    en: 'Sakura Mist',
    kicker: '粉彩日系 · 樱花粉与丁香紫',
    description: '清晨薄雾里的樱花粉、奶油白与一点丁香紫，柔软、轻盈，像一封春天的信。',
    suitable: '美妆、甜品、手账与生活方式社区',
    family: '潮流活力',
    isDark: false,
    fontFamily: 'serif',
    core: {
      primary: '#D9648E', secondary: '#A78BFA', ink: '#402B3C', muted: '#957F91', surface: '#FFF9FB', surfaceAlt: '#FDEFF5',
      border: '#F2D4E2', track: '#FADFE9', deep: '#5C345B', onDeep: '#FFF2FA', primarySoft: '#FCE0EB', danger: '#C93D68',
    },
    base: '#FFF5F8', glowA: '#F9A8D4', glowB: '#C4B5FD', glowAAlpha: 0.48, glowBAlpha: 0.32,
    effects: {
      button: { id: 'glow', strength: 0.36 }, tabbar: { id: 'glass', strength: 0.62 },
      'progress-card': { id: 'iridescent', strength: 0.58 }, 'course-card': { id: 'float', strength: 0.42 },
      'feature-card': { id: 'float', strength: 0.56 }, 'pricing-card': { id: 'float', strength: 0.56 },
      'stat-card': { id: 'float', strength: 0.48 },
    },
  }),
  makeTheme({
    id: 'storybook',
    name: '童话绘本',
    en: 'Storybook',
    kicker: '童趣绘本 · 油墨蓝与蜂蜜黄',
    description: '绘本油墨蓝、蜂蜜黄与亚麻纸色，搭配圆润衬线和剪纸叠层，像翻开一本睡前故事。',
    suitable: '儿童教育、亲子、插画与手作品牌',
    family: '潮流活力',
    fontFamily: 'serif',
    core: {
      primary: '#2F6DB5', secondary: '#F2A93B', ink: '#26324B', muted: '#70798E', surface: '#FFF9EA', surfaceAlt: '#FDF1D6',
      border: '#E8D6A8', track: '#F3E4BF', deep: '#263B66', onDeep: '#FFF6DA', primarySoft: '#DDEBFA', danger: '#D45A4A',
    },
    base: '#FFF4D9', glowA: '#7DD3FC', glowB: '#FDBA74', glowAAlpha: 0.36, glowBAlpha: 0.32,
    effects: {
      button: { id: 'emboss', strength: 0.72 }, tabbar: { id: 'sticker', strength: 0.44 },
      'progress-card': { id: 'papercut', strength: 0.78 }, 'course-card': { id: 'papercut', strength: 0.6 },
      'feature-card': { id: 'sticker', strength: 0.52 }, 'pricing-card': { id: 'papercut', strength: 0.78 },
      'stat-card': { id: 'float', strength: 0.5 },
    },
  }),

  /* ───────────────────────── 极简人文 ───────────────────────── */
  makeTheme({
    id: 'swiss',
    name: '瑞士国际主义',
    en: 'Swiss International',
    kicker: '网格秩序 · 信号红与纯白',
    description: '干净的瑞士网格、纯白纸面与一抹信号红，不加装饰，秩序本身就是风格。',
    suitable: '建筑、设计事务所、编辑品牌与年报',
    family: '极简人文',
    core: {
      primary: '#E2231A', secondary: '#4B5563', ink: '#111111', muted: '#666660', surface: '#FFFFFF', surfaceAlt: '#F3F3EF',
      border: '#D8D8D0', track: '#ECECE6', deep: '#0A0A0A', onDeep: '#FAFAF7', primarySoft: '#FCE7E4', danger: '#B71C1C',
    },
    tweaks: { secondarySoft: '#E4E4DE', softText: '#C51B13' },
    base: '#FAFAF7', glowA: '#FFFFFF', glowB: '#E2231A', glowAAlpha: 0.5, glowBAlpha: 0.05,
    effects: { 'course-card': { id: 'sheen', strength: 0.34 }, 'progress-card': { id: 'float', strength: 0.32 } },
  }),
  makeTheme({
    id: 'mono',
    name: '墨白极简',
    en: 'Monochrome Ink',
    kicker: '黑白灰 · 克制的高对比',
    description: '只用墨黑、纸白与几级中性灰，去掉所有颜色干扰，让版式与留白说话。',
    suitable: '摄影作品集、独立杂志、极简品牌',
    family: '极简人文',
    fontFamily: 'serif',
    core: {
      primary: '#1C1C1C', secondary: '#9A968C', ink: '#141414', muted: '#777772', surface: '#FFFFFF', surfaceAlt: '#F4F4F1',
      border: '#DEDED8', track: '#ECECE8', deep: '#101010', onDeep: '#FAFAF8', primarySoft: '#E9E9E5', danger: '#A4261E',
    },
    base: '#F5F5F2', glowA: '#FFFFFF', glowB: '#1C1C1C', glowAAlpha: 0.6, glowBAlpha: 0.04,
    effects: { button: { id: 'sheen', strength: 0.42 }, 'feature-card': { id: 'float', strength: 0.46 }, 'pricing-card': { id: 'float', strength: 0.46 } },
  }),
  makeTheme({
    id: 'morandi',
    name: '莫兰迪雾灰',
    en: 'Morandi Haze',
    kicker: '低饱和 · 鼠尾草与干枯玫瑰',
    description: '所有颜色都像蒙了一层薄灰：鼠尾草绿、干枯玫瑰、燕麦白，安静得恰到好处。',
    suitable: '家居软装、香氛、瑜伽与心理疗愈',
    family: '极简人文',
    core: {
      primary: '#75897B', secondary: '#C49E9A', ink: '#3B4541', muted: '#818983', surface: '#FAF9F5', surfaceAlt: '#F0EEE7',
      border: '#DCD7CB', track: '#E8E3D8', deep: '#485650', onDeep: '#F7F4EC', primarySoft: '#E1EAE2', danger: '#B26D64',
    },
    base: '#F1EFE8', glowA: '#C9D8CE', glowB: '#E3C4BF', glowAAlpha: 0.6, glowBAlpha: 0.46,
    effects: { button: { id: 'neu', strength: 0.34 }, 'course-card': { id: 'float', strength: 0.32 }, 'feature-card': { id: 'papercut', strength: 0.42 } },
  }),

  /* ───────────────────────── 自然东方 ───────────────────────── */
  makeTheme({
    id: 'wabi',
    name: '侘寂素陶',
    en: 'Wabi-Sabi Clay',
    kicker: '东方侘寂 · 素陶、亚麻与枯山水',
    description: '未上釉的素陶、风化木与亚麻本色，不完美的肌理里藏着时间留下的安静。',
    suitable: '茶室、陶艺、民宿与东方美学',
    family: '自然东方',
    fontFamily: 'serif',
    core: {
      primary: '#8A6A4F', secondary: '#C9A06E', ink: '#372E26', muted: '#85786C', surface: '#F6F0E4', surfaceAlt: '#ECE2D2',
      border: '#D6C8B3', track: '#E2D6C1', deep: '#392C22', onDeep: '#FAF2E2', primarySoft: '#EADFD0', danger: '#A34D3C',
    },
    base: '#F1E8D8', glowA: '#E7C99E', glowB: '#8A6A4F', glowAAlpha: 0.42, glowBAlpha: 0.12,
    effects: {
      button: { id: 'papercut', strength: 0.56 }, tabbar: { id: 'float', strength: 0.36 },
      'progress-card': { id: 'retro', strength: 0.34 }, 'course-card': { id: 'float', strength: 0.28 },
      'feature-card': { id: 'papercut', strength: 0.66 }, 'pricing-card': { id: 'papercut', strength: 0.66 },
      'stat-card': { id: 'float', strength: 0.32 },
    },
  }),
  makeTheme({
    id: 'forest',
    name: '苔原森居',
    en: 'Moss & Fern',
    kicker: '森系自然 · 苔藓绿与蜂蜜',
    description: '雨后森林里的苔藓绿、蕨叶与一罐野生蜂蜜，呼吸感十足，适合慢下来的产品。',
    suitable: '有机食品、户外露营、可持续生活',
    family: '自然东方',
    fontFamily: 'serif',
    core: {
      primary: '#3A6B4C', secondary: '#D9A441', ink: '#1F2D23', muted: '#738276', surface: '#FBFDF8', surfaceAlt: '#EFF4EA',
      border: '#D3DECC', track: '#E1EADD', deep: '#143321', onDeep: '#F2F8ED', primarySoft: '#DDEBDD', danger: '#B34A3C',
    },
    base: '#F1F6EC', glowA: '#A7D7A0', glowB: '#F3D9A0', glowAAlpha: 0.46, glowBAlpha: 0.38,
    effects: {
      button: { id: 'papercut', strength: 0.48 }, 'course-card': { id: 'float', strength: 0.34 },
      'feature-card': { id: 'linen', strength: 0.38 }, 'pricing-card': { id: 'papercut', strength: 0.66 },
      'progress-card': { id: 'float', strength: 0.46 }, 'stat-card': { id: 'linen', strength: 0.34 },
    },
  }),
  makeTheme({
    id: 'terracotta',
    name: '陶土暖阳',
    en: 'Terracotta Sun',
    kicker: '地中海暖调 · 赤陶橙与橄榄',
    description: '被午后太阳晒热的赤陶砖、石灰墙与橄榄叶，奔放、温暖、充满生命力。',
    suitable: '餐饮烘焙、家居旅行、手作市集',
    family: '自然东方',
    core: {
      primary: '#C2603F', secondary: '#E9B44C', ink: '#3C241B', muted: '#91756A', surface: '#FFF9F1', surfaceAlt: '#FBEFE2',
      border: '#EAD5C2', track: '#F3E2D2', deep: '#4A2518', onDeep: '#FFF4E4', primarySoft: '#FBE3D6', danger: '#B33A2A',
    },
    base: '#FFF1E2', glowA: '#FFD29E', glowB: '#E8A87C', glowAAlpha: 0.62, glowBAlpha: 0.3,
    effects: { ...lightFx, button: { id: 'glow', strength: 0.34 }, 'progress-card': { id: 'sunset', strength: 0.42 } },
  }),
  makeTheme({
    id: 'celadon',
    name: '青瓷雨过',
    en: 'Celadon Rain',
    kicker: '宋韵天青 · 润如玉的东方色',
    description: '雨过天青云破处，温润的青瓷釉色配一点描金，像一件被反复摩挲的汝窑小器。',
    suitable: '茶饮咖啡、香器文房、东方生活方式',
    family: '自然东方',
    fontFamily: 'serif',
    core: {
      primary: '#4F8A82', secondary: '#D7B46A', ink: '#24383B', muted: '#6F8A8A', surface: '#F7FBFA', surfaceAlt: '#EAF3F1',
      border: '#CDE0DD', track: '#DCECE9', deep: '#1F4448', onDeep: '#F2FAF8', primarySoft: '#DDEFEA', danger: '#C1574A',
    },
    base: '#EFF8F6', glowA: '#A5DED5', glowB: '#E7D7A4', glowAAlpha: 0.55, glowBAlpha: 0.38,
    effects: {
      button: { id: 'enamel', strength: 0.46 }, tabbar: { id: 'glass', strength: 0.66 },
      'progress-card': { id: 'float', strength: 0.4 }, 'course-card': { id: 'float', strength: 0.28 },
      'feature-card': { id: 'enamel', strength: 0.56 }, 'pricing-card': { id: 'float', strength: 0.5 },
    },
  }),

  /* ───────────────────────── 复古艺术 ───────────────────────── */
  makeTheme({
    id: 'guochao',
    name: '国潮朱砂',
    en: 'Vermilion Heritage',
    kicker: '新中式国潮 · 朱砂红与描金',
    description: '宫墙朱砂、鎏金细线与墨色题字，把东方纹样做成年轻人愿意穿在身上的潮牌。',
    suitable: '国货美妆、节庆礼盒、文创与非遗',
    family: '复古艺术',
    fontFamily: 'serif',
    core: {
      primary: '#B3312A', secondary: '#D9A441', ink: '#2C1814', muted: '#8A6D63', surface: '#FFF8EC', surfaceAlt: '#FBEDDA',
      border: '#E8CFB4', track: '#F2DEC8', deep: '#3B0F0D', onDeep: '#FFE9C2', primarySoft: '#F8DEDA', danger: '#9F1F1F',
    },
    base: '#FCEEDB', glowA: '#E8B75A', glowB: '#C13B32', glowAAlpha: 0.44, glowBAlpha: 0.2,
    effects: {
      button: { id: 'deco', strength: 0.46 }, tabbar: { id: 'papercut', strength: 0.5 },
      'progress-card': { id: 'papercut', strength: 0.72 }, 'course-card': { id: 'papercut', strength: 0.54 },
      'feature-card': { id: 'deco', strength: 0.56 }, 'pricing-card': { id: 'deco', strength: 0.6 },
      'stat-card': { id: 'float', strength: 0.42 },
    },
  }),
  makeTheme({
    id: 'vaporwave',
    name: '蒸汽波落日',
    en: 'Vaporwave Sunset',
    kicker: '千禧故障美学 · 霓虹粉与电子青',
    description: '紫罗兰暮色、霓虹粉与电子青，带一点点录像带失真的浪漫，永远停在 1989 年的夏天。',
    suitable: '电子音乐、潮流服饰、创意活动',
    family: '复古艺术',
    isDark: true,
    core: {
      primary: '#FF71CE', secondary: '#01CDFE', ink: '#FFF0FF', muted: '#B9A4D6', surface: '#24113D', surfaceAlt: '#30194F',
      border: '#55337C', track: '#3B215D', deep: '#100622', onDeep: '#FFE6FA', primarySoft: '#4A2158', danger: '#FF5C8A',
    },
    tweaks: { primaryLight: '#FF9EDD', softText: '#FFC2EE', secondarySoft: '#123B52' },
    base: '#1A0B2E', glowA: '#FF71CE', glowB: '#01CDFE', glowAAlpha: 0.28, glowBAlpha: 0.2,
    effects: {
      button: { id: 'neon', strength: 0.6 }, tabbar: { id: 'darkglass', strength: 0.9 },
      'progress-card': { id: 'sunset', strength: 0.72 }, 'course-card': { id: 'glass', strength: 0.8 },
      'feature-card': { id: 'vhs', strength: 0.46 }, 'pricing-card': { id: 'prism', strength: 0.68 },
      'stat-card': { id: 'glass', strength: 0.8 }, 'entry-row': { id: 'glass', strength: 0.76 },
    },
  }),
  makeTheme({
    id: 'vintageprint',
    name: '复古活版',
    en: 'Letterpress Vintage',
    kicker: '旧书铅字 · 孔雀蓝与焦糖橙',
    description: '旧书页的米黄、铅字油墨的孔雀蓝与焦糖橙点缀，像一间开在老街转角的独立书店。',
    suitable: '书店咖啡、黑胶唱片、复古杂货与播客',
    family: '复古艺术',
    fontFamily: 'serif',
    core: {
      primary: '#1F5668', secondary: '#D9773B', ink: '#29221D', muted: '#827263', surface: '#F9EFDB', surfaceAlt: '#F0E2C9',
      border: '#D8C39D', track: '#E8D8B8', deep: '#2B1E17', onDeep: '#FAEBCB', primarySoft: '#D9E8E8', danger: '#B2442E',
    },
    tweaks: { primaryLight: '#34798D', softText: '#164858' },
    base: '#F4E7CB', glowA: '#E8B67D', glowB: '#71B2BF', glowAAlpha: 0.44, glowBAlpha: 0.22,
    effects: {
      button: { id: 'emboss', strength: 0.56 }, tabbar: { id: 'papercut', strength: 0.46 },
      'progress-card': { id: 'riso', strength: 0.58 }, 'course-card': { id: 'riso', strength: 0.42 },
      'feature-card': { id: 'newsprint', strength: 0.46 }, 'pricing-card': { id: 'riso', strength: 0.52 },
      'stat-card': { id: 'papercut', strength: 0.42 },
    },
  }),
]
