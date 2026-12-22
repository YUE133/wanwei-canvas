import { EXTRA_THEMES } from './themePacks'

/* -------------------------------------------------------------------------- */
/*                       风格主题包 · 可逆的语义换肤引擎                         */
/* -------------------------------------------------------------------------- */
/*
 * 画布内核与「万维课程表」风格解耦的关键：
 *   · 每个元素的外观都存放在可编辑的 props / fx 里；
 *   · 主题包把「墨色、主色、强调色、表面、描边……」这套语义色映射到另一套设计令牌；
 *   · 所有内置主题的颜色共同组成一张可逆的语义色表：松间纸感 → 午夜霓虹 → 山茶杂志
 *     可以来回切换，而不是只支持从默认风格单向改一次；
 *   · 新拖入的物料也通过 defaultPropsFor(type, themeId) 自动继承当前主题。
 *
 * 想增加一种全新风格，只要往 THEMES 里加一份调色板 + 可选字体 / 视效配方即可。
 */

export interface ThemeColors {
  primary: string
  primaryDeep: string
  primaryLight: string
  primarySoft: string
  primarySoft2: string
  softText: string
  secondary: string
  secondaryDeep: string
  secondarySoft: string
  ink: string
  muted: string
  pale: string
  surface: string
  surfaceAlt: string
  border: string
  track: string
  deep: string
  deepMid: string
  deepLight: string
  onDeep: string
  danger: string
}

export type ThemeRole = keyof ThemeColors

export interface ThemeFx {
  id: string
  strength: number
}

export interface ThemeDef {
  id: string
  name: string
  en: string
  kicker: string
  description: string
  /** 适合什么产品 / 场景 */
  suitable: string
  /** 风格家族（主题库按它分组筛选，见 themePacks.ts） */
  family?: string
  isDark: boolean
  previewBg: string
  swatches: string[]
  colors: ThemeColors
  pageBackground: string
  fontFamily?: string
  effects?: Record<string, ThemeFx>
  overrides?: Record<string, Record<string, any>>
}

/* ------------------------------ 二十四套主题令牌 ------------------------------ */

export const THEMES: ThemeDef[] = [
  {
    id: 'wanwei',
    family: '自然东方',
    name: '松间纸感',
    en: 'Pine & Paper',
    kicker: '万维原生 · 温暖克制',
    description: '取自万维学生课程表的宣纸底色、竹绿主色与琥珀点缀，像在一张好纸上做设计。',
    suitable: '校园产品、学习工具、生活方式',
    isDark: false,
    previewBg: 'linear-gradient(135deg,#FAF8F1 0%,#EDF4EF 55%,#F6E9D2 100%)',
    swatches: ['#2F6B57', '#F3C17C', '#1E2B27', '#E7F1EC', '#F7F5EF'],
    colors: {
      primary: '#2F6B57',
      primaryDeep: '#245544',
      primaryLight: '#3A7C66',
      primarySoft: '#E7F1EC',
      primarySoft2: '#D7E6DF',
      softText: '#245C4B',
      secondary: '#F3C17C',
      secondaryDeep: '#B86B28',
      secondarySoft: '#F6D9B8',
      ink: '#1E2B27',
      muted: '#7C877F',
      pale: '#BFC5BE',
      surface: '#FFFFFF',
      surfaceAlt: '#F8F6EF',
      border: '#E3DED2',
      track: '#E9E4D8',
      deep: '#0C241F',
      deepMid: '#103C31',
      deepLight: '#175445',
      onDeep: '#FDF8EE',
      danger: '#B5432F',
    },
    pageBackground:
      'radial-gradient(120% 66% at 88% -8%, #FFFFFF 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 50% at 0% 38%, rgba(47,107,87,.07) 0%, rgba(47,107,87,0) 62%), radial-gradient(80% 40% at 100% 82%, rgba(240,163,94,.12) 0%, rgba(240,163,94,0) 65%), linear-gradient(180deg,#FBF8F0 0%,#F5F1E6 100%)',
    fontFamily: 'sans',
  },
  {
    id: 'midnight',
    family: '暗色奢华',
    name: '午夜霓虹',
    en: 'Midnight Neon',
    kicker: '暗色科技 · 玻璃与霓虹',
    description: '深靛夜色里的电光紫与冰川青，卡片化作半透玻璃，按钮边缘泛起霓虹微光。',
    suitable: '效率工具、AI 产品、音乐与运动 App',
    isDark: true,
    previewBg: 'radial-gradient(circle at 80% 0%, rgba(124,108,255,.55), transparent 58%), radial-gradient(circle at 0% 100%, rgba(94,234,212,.26), transparent 55%), #0B0E20',
    swatches: ['#7C6CFF', '#5EEAD4', '#F4F3FF', '#151937', '#0B0E20'],
    colors: {
      primary: '#7C6CFF',
      primaryDeep: '#5646D8',
      primaryLight: '#9B8CFF',
      primarySoft: '#252A58',
      primarySoft2: '#1E2350',
      softText: '#CFC6FF',
      secondary: '#5EEAD4',
      secondaryDeep: '#38BDF8',
      secondarySoft: '#1D4250',
      ink: '#F4F3FF',
      muted: '#9BA3C7',
      pale: '#6B7396',
      surface: '#151937',
      surfaceAlt: '#1D2246',
      border: '#2E3563',
      track: '#252B52',
      deep: '#0B0E24',
      deepMid: '#11163A',
      deepLight: '#1A2150',
      onDeep: '#F4F5FF',
      danger: '#FF7A93',
    },
    pageBackground:
      'radial-gradient(120% 70% at 88% -8%, rgba(124,108,255,.36) 0%, rgba(124,108,255,0) 60%), radial-gradient(80% 50% at 0% 40%, rgba(94,234,212,.12) 0%, rgba(94,234,212,0) 62%), linear-gradient(180deg,#0B0E20 0%,#11142C 100%)',
    effects: {
      button: { id: 'neon', strength: 0.55 },
      tabbar: { id: 'liquid', strength: 0.9 },
      'progress-card': { id: 'glass', strength: 0.9 },
      'course-card': { id: 'glass', strength: 0.82 },
      'entry-row': { id: 'glass', strength: 0.82 },
      'setting-row': { id: 'glass', strength: 0.82 },
      'feature-card': { id: 'glass', strength: 0.86 },
      'stat-card': { id: 'glass', strength: 0.86 },
      'pricing-card': { id: 'glass', strength: 0.86 },
    },
    fontFamily: 'sans',
    overrides: { 'status-bar': { theme: 'light' }, navbar: { fill: '#0B0E24' } },
  },
  {
    id: 'cream',
    family: '潮流活力',
    name: '奶油果冻',
    en: 'Peach Cream',
    kicker: '多巴胺 · 柔雾粉彩',
    description: '蜜桃粉、奶油黄与草莓牛奶般的表面，甜而不腻，像一勺刚打发的奶油。',
    suitable: '年轻消费品牌、社交、母婴与内容社区',
    isDark: false,
    previewBg: 'radial-gradient(circle at 82% 8%, #FFD9B8 0%, rgba(255,217,184,0) 55%), radial-gradient(circle at 8% 92%, #FFC7D8 0%, rgba(255,199,216,0) 58%), #FFF9F2',
    swatches: ['#E86888', '#F6B65F', '#3F2B36', '#FFE4EC', '#FFF9F2'],
    colors: {
      primary: '#E86888',
      primaryDeep: '#C2486B',
      primaryLight: '#F48CA5',
      primarySoft: '#FFE4EC',
      primarySoft2: '#FBD0DE',
      softText: '#A63D5C',
      secondary: '#F6B65F',
      secondaryDeep: '#C77A24',
      secondarySoft: '#FFE3C0',
      ink: '#3F2B36',
      muted: '#927D88',
      pale: '#C3B3BB',
      surface: '#FFF9F4',
      surfaceAlt: '#FFF1E9',
      border: '#F1DEDA',
      track: '#F9E3E6',
      deep: '#4D2E5E',
      deepMid: '#6A3D7E',
      deepLight: '#8E529D',
      onDeep: '#FFF7EF',
      danger: '#D1435F',
    },
    pageBackground:
      'radial-gradient(110% 70% at 88% -6%, #FFE9CC 0%, rgba(255,233,204,0) 58%), radial-gradient(90% 60% at 0% 42%, rgba(255,196,216,.5) 0%, rgba(255,196,216,0) 60%), radial-gradient(70% 50% at 100% 96%, rgba(255,225,166,.45) 0%, rgba(255,225,166,0) 62%), linear-gradient(180deg,#FFF9F2 0%,#FFF0EF 100%)',
    effects: {
      button: { id: 'glow', strength: 0.5 },
      'progress-card': { id: 'float', strength: 0.72 },
      'course-card': { id: 'float', strength: 0.55 },
      'feature-card': { id: 'float', strength: 0.72 },
      'pricing-card': { id: 'float', strength: 0.72 },
      'stat-card': { id: 'float', strength: 0.72 },
      'entry-row': { id: 'float', strength: 0.5 },
    },
    fontFamily: 'sans',
    overrides: { 'status-bar': { theme: 'dark' }, navbar: { fill: '#4D2E5E' } },
  },
  {
    id: 'ocean',
    family: '自然东方',
    name: '海盐晴空',
    en: 'Sea Salt Sky',
    kicker: '清透蓝白 · 呼吸感',
    description: '被海风洗过的浅蓝与纯净白卡，清爽、理性，留白里带着一点盐汽水的透明感。',
    suitable: '健康医疗、教育、出行与效率工具',
    isDark: false,
    previewBg: 'radial-gradient(circle at 84% 6%, #BDE8FF 0%, rgba(189,232,255,0) 56%), radial-gradient(circle at 0% 100%, #C8F5E6 0%, rgba(200,245,230,0) 55%), #F4FBFF',
    swatches: ['#1687C4', '#FFB454', '#13324A', '#DFF2FB', '#F4FBFF'],
    colors: {
      primary: '#1687C4',
      primaryDeep: '#0D6699',
      primaryLight: '#3CA5DB',
      primarySoft: '#DFF2FB',
      primarySoft2: '#C9E8F6',
      softText: '#0E638F',
      secondary: '#FFB454',
      secondaryDeep: '#C57A1E',
      secondarySoft: '#FFE2BC',
      ink: '#13324A',
      muted: '#6B869A',
      pale: '#A8C0D0',
      surface: '#FFFFFF',
      surfaceAlt: '#F1F9FD',
      border: '#D5E5EE',
      track: '#E3F0F6',
      deep: '#0B3B5C',
      deepMid: '#0F537A',
      deepLight: '#16749C',
      onDeep: '#F3FBFF',
      danger: '#D9534F',
    },
    pageBackground:
      'radial-gradient(110% 70% at 88% -8%, #DDF5FF 0%, rgba(221,245,255,0) 60%), radial-gradient(85% 55% at 0% 40%, rgba(125,211,252,.18) 0%, rgba(125,211,252,0) 60%), radial-gradient(70% 50% at 100% 96%, rgba(167,243,208,.25) 0%, rgba(167,243,208,0) 62%), linear-gradient(180deg,#F4FBFF 0%,#EBF7F8 100%)',
    effects: {
      tabbar: { id: 'glass', strength: 0.65 },
      'progress-card': { id: 'float', strength: 0.58 },
      'course-card': { id: 'float', strength: 0.35 },
      'feature-card': { id: 'float', strength: 0.58 },
      'stat-card': { id: 'float', strength: 0.58 },
      'pricing-card': { id: 'float', strength: 0.58 },
    },
    fontFamily: 'sans',
    overrides: { 'status-bar': { theme: 'dark' }, navbar: { fill: '#0B3B5C' } },
  },
  {
    id: 'editorial',
    family: '极简人文',
    name: '山茶杂志',
    en: 'Camellia Editorial',
    kicker: '人文编辑 · 衬线与酒红',
    description: '咖啡墨色、山茶酒红与旧书象牙白，衬线标题像杂志扉页一样从容而有叙事感。',
    suitable: '文化品牌、咖啡与茶、画廊、个人作品集',
    isDark: false,
    previewBg: 'radial-gradient(circle at 84% 8%, #E9C9A8 0%, rgba(233,201,168,0) 55%), radial-gradient(circle at 0% 100%, #B95845 0%, rgba(185,88,69,0) 52%), #FAF3E6',
    swatches: ['#9B3D2E', '#C59A62', '#2B2320', '#F6E4DA', '#FBF5EA'],
    colors: {
      primary: '#9B3D2E',
      primaryDeep: '#6F281E',
      primaryLight: '#B95845',
      primarySoft: '#F6E4DA',
      primarySoft2: '#EBCFC0',
      softText: '#7C2D20',
      secondary: '#C59A62',
      secondaryDeep: '#8C6A2A',
      secondarySoft: '#EAD5B5',
      ink: '#2B2320',
      muted: '#83736B',
      pale: '#BFAFA6',
      surface: '#FBF5EA',
      surfaceAlt: '#F5EBDD',
      border: '#E1D1BE',
      track: '#EADCCB',
      deep: '#3D1F1A',
      deepMid: '#5A2B22',
      deepLight: '#7A3A2C',
      onDeep: '#FAF0E1',
      danger: '#B23A2A',
    },
    pageBackground:
      'radial-gradient(110% 66% at 88% -8%, #F6E4C9 0%, rgba(246,228,201,0) 58%), radial-gradient(80% 50% at 0% 38%, rgba(155,61,46,.075) 0%, rgba(155,61,46,0) 62%), repeating-linear-gradient(0deg, rgba(120,90,60,.022) 0px, rgba(120,90,60,.022) 1px, rgba(0,0,0,0) 1px, rgba(0,0,0,0) 4px), linear-gradient(180deg,#FBF5EA 0%,#F3E9D7 100%)',
    effects: {
      'progress-card': { id: 'float', strength: 0.55 },
      'course-card': { id: 'float', strength: 0.35 },
      'feature-card': { id: 'retro', strength: 0.42 },
      'pricing-card': { id: 'float', strength: 0.55 },
      'stat-card': { id: 'retro', strength: 0.36 },
    },
    fontFamily: 'serif',
    overrides: { 'status-bar': { theme: 'dark' }, navbar: { fill: '#3D1F1A' } },
  },
  {
    id: 'pop',
    family: '潮流活力',
    name: '波普粗野',
    en: 'Pop Brutalism',
    kicker: '高饱和 · 粗描边硬投影',
    description: '克莱因蓝撞上明黄与奶油白，粗黑描边配上利落的实色偏移投影，像一张会动的海报。',
    suitable: '潮流品牌、校园活动、游戏与创意作品集',
    isDark: false,
    previewBg: 'radial-gradient(circle at 82% 10%, #FFE066 0%, rgba(255,224,102,0) 55%), radial-gradient(circle at 0% 100%, #8FA2FF 0%, rgba(143,162,255,0) 55%), #FFF4D6',
    swatches: ['#2748F5', '#FFD43B', '#141414', '#E7EAFF', '#FFF4D6'],
    colors: {
      primary: '#2748F5',
      primaryDeep: '#1A32C4',
      primaryLight: '#4D6BFF',
      primarySoft: '#E7EAFF',
      primarySoft2: '#D2DAFF',
      softText: '#1B2FBD',
      secondary: '#FFD43B',
      secondaryDeep: '#C28B00',
      secondarySoft: '#FFF0B3',
      ink: '#141414',
      muted: '#4C4A44',
      pale: '#8E8878',
      surface: '#FFFDF2',
      surfaceAlt: '#FFF7E0',
      border: '#161616',
      track: '#E9DFC6',
      deep: '#151515',
      deepMid: '#222222',
      deepLight: '#333333',
      onDeep: '#FFF9E8',
      danger: '#E63B2E',
    },
    pageBackground:
      'radial-gradient(70% 60% at 92% 0%, #FFE066 0%, rgba(255,224,102,0) 58%), radial-gradient(65% 55% at 0% 36%, rgba(114,137,255,.42) 0%, rgba(114,137,255,0) 60%), radial-gradient(70% 50% at 100% 96%, rgba(255,145,120,.38) 0%, rgba(255,145,120,0) 62%), linear-gradient(180deg,#FFF4D6 0%,#FFEAC2 100%)',
    effects: {
      button: { id: 'brutal', strength: 1 },
      tabbar: { id: 'brutal', strength: 1 },
      'progress-card': { id: 'brutal', strength: 1 },
      'course-card': { id: 'brutal', strength: 1 },
      'entry-row': { id: 'brutal', strength: 1 },
      'setting-row': { id: 'brutal', strength: 1 },
      'feature-card': { id: 'brutal', strength: 1 },
      'stat-card': { id: 'brutal', strength: 1 },
      'pricing-card': { id: 'brutal', strength: 1 },
      tag: { id: 'brutal', strength: 0.85 },
    },
    fontFamily: 'sans',
    overrides: { 'status-bar': { theme: 'dark' }, navbar: { fill: '#151515' } },
  },
  ...EXTRA_THEMES,
]

export const THEME_MAP: Record<string, ThemeDef> = Object.fromEntries(THEMES.map((t) => [t.id, t]))

/** 这些类型的 fx 由主题皮肤托管：切主题时自动换成新主题的材质，切回原主题会移除主题视效 */
export const THEME_FX_TYPES = Array.from(new Set(THEMES.flatMap((t) => Object.keys(t.effects || {}))))

export function getTheme(id?: string): ThemeDef {
  return (id && THEME_MAP[id]) || THEME_MAP.wanwei
}

/* ------------------------- 源色 → 语义角色 的映射表 ------------------------- */

const ROLE_SOURCES: Record<ThemeRole, string[]> = {
  primary: ['#2f6b57', '#0c7d6e', '#2f7a62', '#367960', '#34765f', '#3a8167', '#3d9a80'],
  primaryDeep: ['#245544', '#245746', '#28604e', '#1f4d3e', '#1f5a4a', '#275c4b', '#264f45'],
  primaryLight: ['#3e8a73', '#3a7c66', '#428f78', '#4b9a82', '#56a88e'],
  primarySoft: ['#e7f1ec', '#edf4ef', '#eef4f0', '#ecf3ef', '#eef4ef', '#e4f0ea', '#e3f0e9', '#e8f2ed', '#eaf3ee', '#eaf2ed', '#e2efe8', '#e6f0ea', '#e8f2ed', '#e9f2ed', '#f1f7f3', '#eaf3ee', '#dcebe3', '#e1f0e9'],
  primarySoft2: ['#d7e6df', '#cfe3d8', '#d5e8df'],
  softText: ['#245c4b', '#1e5142', '#24604e'],
  secondary: ['#f3c17c', '#e9a856', '#e8a94f', '#f0a35e', '#f7d9a8', '#f8d39c', '#fad6a6', '#e8a35c', '#f4c57a', '#f3b36f'],
  secondaryDeep: ['#b86b28', '#b8752f', '#c27630', '#b56a2a', '#c78048', '#95662a', '#b45309'],
  secondarySoft: ['#f6d9b8', '#fbe9d2', '#f7e5ce', '#fbebdd', '#f5e6c8', '#ffe2bc'],
  ink: ['#1e2b27', '#1a2c26', '#162923', '#15251f', '#172720', '#1a2b24', '#1e2f28', '#223a31', '#31463d', '#132a24', '#182a23', '#1b2a24', '#2b2320'],
  muted: ['#7c877f', '#78857e', '#87938c', '#8a938c', '#6f7c75', '#66736d', '#5f6b66', '#5f6e66', '#5f6f68', '#78867e', '#4f5f59', '#7a8780', '#61736a', '#46564e'],
  pale: ['#bfc5be', '#a0aba4', '#b3bbb5', '#98a29c', '#97a39c', '#9ba69f', '#a1aca5', '#94a099'],
  surface: [],
  surfaceAlt: [],
  border: ['#d8d2c4', '#e3ded2', '#e4ded1', '#e7e1d5', '#eae4d8', '#ece7dc', '#eee9de', '#ece6d8', '#e5e0d2', '#e1dacb', '#e8e1d4', '#ece7d5', '#e9e3d6', '#eae4d8'],
  track: ['#e9e4d8', '#eae5d9', '#ece7db', '#eeeae0', '#efebe1', '#f1ede3', '#e8edf5', '#e4ebfa', '#f1eee4', '#ece7dc', '#eae4d8'],
  deep: ['#0c241f', '#0b1f1a', '#0e2a23', '#0f2822', '#0d2520'],
  deepMid: ['#103c31', '#0f332b', '#133b31', '#143c32'],
  deepLight: ['#175445', '#1a4c3e', '#1e5a4a', '#215a4b'],
  onDeep: ['#fdf8ee', '#fbf7ee', '#fbf7ec', '#fbf8ef', '#f7f1e2', '#fffdf6', '#fbf7ec'],
  danger: ['#b5432f', '#a33927', '#c24a3b', '#b23a2a'],
}

/** 需要按「描边 vs 轨道」键名区分的浅色中性色 */
const LINE_KEYS_FOR_TRACK = new Set(['track', 'trackcolor', 'ringtrackcolor', 'activetrackcolor', 'e9e4d8', 'eae5d9', 'ece7db', 'eeea e0'.replace(' ', ''), 'efebe1', 'f1ede3', 'e8edf5', 'e4ebfa'])

/* ------------------------- 反查表：颜色 → 语义角色 ------------------------- */

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '')
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

function rgbKey(r: number, g: number, b: number): string {
  return `${r},${g},${b}`
}

/** 仅由内置主题输出的颜色组成的反查表，保证主题间来回切换可逆 */
const THEMED_HEX: Record<string, ThemeRole> = {}
const THEMED_RGB: Record<string, ThemeRole> = {}
for (const theme of THEMES) {
  for (const role of Object.keys(theme.colors) as ThemeRole[]) {
    const hex = theme.colors[role].toLowerCase()
    if (!THEMED_HEX[hex]) THEMED_HEX[hex] = role
    const [r, g, b] = hexToRgb(hex)
    const rk = rgbKey(r, g, b)
    if (!THEMED_RGB[rk]) THEMED_RGB[rk] = role
  }
}

/** 原始物料里出现过的各种近似色 → 语义角色 */
const SOURCE_HEX: Record<string, ThemeRole> = {}
const SOURCE_RGB: Record<string, ThemeRole> = {}
for (const role of Object.keys(ROLE_SOURCES) as ThemeRole[]) {
  for (const raw of ROLE_SOURCES[role]) {
    const low = raw.toLowerCase()
    if (!low.startsWith('#') || low.length !== 7) continue
    if (!SOURCE_HEX[low]) SOURCE_HEX[low] = role
    const [r, g, b] = hexToRgb(low)
    const rk = rgbKey(r, g, b)
    if (!SOURCE_RGB[rk]) SOURCE_RGB[rk] = role
  }
}
// 原始青色 rgba(47,107,87) 等与主题角色同 rgb；rgba(16,42,36) 深墨绿按墨色处理
SOURCE_RGB['47,107,87'] = 'primary'
SOURCE_RGB['30,43,39'] = 'ink'
SOURCE_RGB['16,42,36'] = 'ink'
SOURCE_RGB['243,193,124'] = 'secondary'
SOURCE_RGB['232,163,92'] = 'secondary'
SOURCE_RGB['240,163,94'] = 'secondary'
SOURCE_RGB['181,67,47'] = 'danger'
SOURCE_RGB['79,181,138'] = 'primaryLight'
SOURCE_RGB['255,255,255'] = 'onAccent' as ThemeRole

/** 主题输出优先的反查：例如午夜霓虹的 #7c6cff → primary → 奶油果冻的 #e86888 */
function roleOfHex(low: string): ThemeRole | null {
  return THEMED_HEX[low] || SOURCE_HEX[low] || null
}

function roleOfRgb(r: number, g: number, b: number): ThemeRole | null {
  const rk = rgbKey(r, g, b)
  return THEMED_RGB[rk] || SOURCE_RGB[rk] || null
}

/** 把颜色字符串（纯色 / rgba / 渐变）按语义角色重新着色 */
export function transformColorValue(input: string, key: string, theme: ThemeDef): string {
  const c = theme.colors
  const lowKey = key.toLowerCase()
  const isFill = lowKey === 'fill' || lowKey === 'background'
  let out = input

  // 1) 处理 rgba(...) 半透明颜色
  out = out.replace(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([0-9.]+)\s*)?\)/g, (match, rs, gs, bs, as) => {
    const r = Number(rs)
    const g = Number(gs)
    const b = Number(bs)
    const alpha = as === undefined ? 1 : Number(as)
    const role = roleOfRgb(r, g, b)
    // 接近白色的半透明：仅把它当作「中性卡片表面 / 白纱」时才走表面兜底。
    // ⚠️ 暗色主题的墨色、柔字等本身也是近白色（例如午夜霓虹 ink=#F4F3FF），
    //    它们必须先按语义角色映射，否则 rgba(244,243,255,.055) 这类低透明度墨色
    //    会被误认成白纱而原样留下，切回浅色主题时就会残留成淡紫蒙层。
    const neutralWhite = !role || role === 'surface' || role === 'surfaceAlt' || role === 'onDeep'
    if (r >= 240 && g >= 240 && b >= 235 && neutralWhite) {
      if (isFill) {
        if (alpha >= 0.78) return c.surface
        if (alpha >= 0.45) return c.surfaceAlt
        return match
      }
      if (lowKey.includes('border') && alpha >= 0.75) return c.border
      return match
    }
    if (!role || !(role in c)) return match
    const [tr, tg, tb] = hexToRgb(c[role as ThemeRole])
    const aStr = as === undefined ? '' : `,${as}`
    return `rgba(${tr},${tg},${tb}${aStr})`
  })

  // 2) 处理十六进制颜色（#RGB / #RRGGBB，跳过带 alpha 的 8 位色）
  out = out.replace(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g, (match) => {
    const low = match.toLowerCase()
    if (low === '#ffffff') {
      if (isFill) return c.surface
      if (lowKey.includes('border')) return c.border
      return match
    }
    const role = roleOfHex(low)
    if (!role) return match
    // 浅色中性色：轨道类键名走 track，其余走 border
    if (role === 'border' || role === 'track') {
      const wantsTrack = lowKey.includes('track') || (lowKey === 'fill' && LINE_KEYS_FOR_TRACK.has(low))
      if (wantsTrack) return c.track
      if (role === 'track' && lowKey.includes('border')) return c.border
      return c[role]
    }
    if (role in c) return c[role as ThemeRole]
    return match
  })

  return out
}

/** 对一份 props 做主题换肤（纯函数，不改原对象） */
export function themeProps(type: string, props: Record<string, any>, themeId: string): Record<string, any> {
  const theme = getTheme(themeId)
  const next: Record<string, any> = { ...props }
  for (const key of Object.keys(next)) {
    const val = next[key]
    if (typeof val === 'string' && (val.includes('#') || val.includes('rgb'))) {
      next[key] = transformColorValue(val, key, theme)
    }
  }
  if ('fontFamily' in next) next.fontFamily = theme.fontFamily || 'sans'
  const override = theme.overrides?.[type]
  if (override) Object.assign(next, override)
  return next
}

export interface ThemeResult {
  themeId: string
  /** 主题管理的材质 */
  fxTypes: string[]
}

/** 计算某主题在一个元素上应使用的视效（如果该类型由主题托管） */
export function themedEffectFor(type: string, themeId: string): ThemeFx | undefined {
  return getTheme(themeId).effects?.[type]
}

export { LINE_KEYS_FOR_TRACK }
