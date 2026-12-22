import type { CSSProperties } from 'react'
import type { ControlOption } from './types'

/* ------------------------------ 设计令牌 ------------------------------ */

/** 以下颜色取自「万维学生课程表」现有项目的真实样式变量 */
export const TOKENS = {
  paper: '#F7F5EF',
  paperCool: '#F6F8F7',
  ink: '#1E2B27',
  moss: '#2F6B57',
  freshMoss: '#0C7D6E',
  cinnabar: '#B5432F',
  muted: '#7C877F',
  pale: '#BFC5BE',
  faint: '#E9E4D8',
  line: '#D8D2C4',
  freshLine: '#DEE6E3',
} as const

export const FONT_STACKS: Record<string, string> = {
  sans: '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Hiragino Sans GB",system-ui,sans-serif',
  serif: '"Songti SC","STSong","SimSun",Georgia,serif',
  mono: '"Cascadia Code","SF Mono","JetBrains Mono",Consolas,monospace',
  georgia: 'Georgia,"Times New Roman","Songti SC",serif',
  rounded: '"YouYuan","Microsoft YaHei UI","PingFang SC",sans-serif',
}

export const FONT_OPTIONS: ControlOption[] = [
  { label: '现代黑体', value: 'sans' },
  { label: '宋体 · 书卷', value: 'serif' },
  { label: '圆体 · 柔和', value: 'rounded' },
  { label: '等宽 · 代码', value: 'mono' },
  { label: 'Georgia · 西文', value: 'georgia' },
]

export function fontStack(key: string): string {
  return FONT_STACKS[key] || FONT_STACKS.sans
}

/* ------------------------------ 课程四色 ------------------------------ */

export interface CourseColorDef {
  key: CourseColorKey
  label: string
  from: string
  to: string
}

export type CourseColorKey = 'blue' | 'green' | 'purple' | 'orange'

/** 与万维课程表 COUSE_SWATCHES 完全一致的四种课程渐变色 */
export const COURSE_SWATCHES: CourseColorDef[] = [
  { key: 'blue', label: '竹青蓝', from: '#3d7dff', to: '#2f5fd0' },
  { key: 'green', label: '松石绿', from: '#4fb58a', to: '#2f8a66' },
  { key: 'purple', label: '藤萝紫', from: '#8b6cff', to: '#6a4bd6' },
  { key: 'orange', label: '琥珀橙', from: '#d08a4a', to: '#a8682f' },
]

export const COURSE_COLOR_OPTIONS: ControlOption[] = COURSE_SWATCHES.map((c) => ({
  label: `${c.label}`,
  value: c.key,
}))

export function courseSwatch(key: string): CourseColorDef {
  return COURSE_SWATCHES.find((c) => c.key === key) || COURSE_SWATCHES[0]
}

export function courseGradient(key: string, angle = 155): string {
  const s = courseSwatch(key)
  return `linear-gradient(${angle}deg,${s.from},${s.to})`
}

/* ------------------------------ 阴影预设 ------------------------------ */

export const SHADOW_OPTIONS: ControlOption[] = [
  { label: '无阴影', value: 'none' },
  { label: '轻柔', value: 'soft' },
  { label: '卡片', value: 'card' },
  { label: '悬浮', value: 'lift' },
]

export function shadowCss(kind: string | undefined): string | undefined {
  switch (kind) {
    case 'soft':
      return '0 1px 2px rgba(16,42,36,.04), 0 5px 14px rgba(16,42,36,.07)'
    case 'card':
      return '0 1px 2px rgba(16,42,36,.05), 0 10px 30px rgba(16,42,36,.10)'
    case 'lift':
      return '0 2px 4px rgba(16,42,36,.06), 0 14px 24px -8px rgba(16,42,36,.16), 0 30px 54px -22px rgba(16,42,36,.26)'
    default:
      return undefined
  }
}

export const SHADOW_LABELS = SHADOW_OPTIONS.map((o) => o.label)

/* ------------------------------ 小工具 ------------------------------ */

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

/** 把 #RGB / #RRGGBB 转成带透明度的 rgba；非 hex 时返回原色 */
export function hexToRgba(hex: string, alpha: number): string {
  if (typeof hex !== 'string') return `rgba(47,107,87,${alpha})`
  let h = hex.replace('#', '').trim()
  if (/^[0-9a-fA-F]{3}$/.test(h)) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('')
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return hex
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

export function splitList(v: any): string[] {
  if (Array.isArray(v)) return v.map(String)
  if (typeof v !== 'string') return []
  return v
    .split(/[,，\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function num(v: any, fallback = 0): number {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

export function fill100(): CSSProperties {
  return { width: '100%', height: '100%' }
}

/* ------------------------------ 控件片段生成 ------------------------------ */

export const cContent = (key: string, label: string, kind: any = 'text', extra: Record<string, any> = {}) => ({
  key,
  label,
  kind,
  group: '内容',
  ...extra,
})

export const cStyle = (key: string, label: string, kind: any = 'color', extra: Record<string, any> = {}) => ({
  key,
  label,
  kind,
  group: '外观',
  ...extra,
})

export const cType = (key: string, label: string, kind: any = 'number', extra: Record<string, any> = {}) => ({
  key,
  label,
  kind,
  group: '排版',
  ...extra,
})

export const COLOR_FONT_SIZE = {
  key: 'fontSize',
  kind: 'number',
  min: 8,
  max: 200,
  step: 1,
  suffix: 'px',
} as const
