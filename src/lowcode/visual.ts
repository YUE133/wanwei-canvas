import type { CSSProperties } from 'react'
import type { CSSVarStyle, DesignElement, ElementVisual, ShadowPresetId } from './types'

/**
 * 样式工坊 · 元素级高级样式引擎
 *
 * 三套能力各司其职、可以叠在一起：
 *   · 物料 props —— 组件自己的语义属性（标题、颜色、圆角…），由属性面板编辑；
 *   · 主题 / 视效 —— 整套风格令牌与 fx-* 材质外壳；
 *   · visual —— 只针对当前元素的 CSS 级覆盖（填充、文字、描边、滤镜、变形…）。
 * 这一层不写入布局数据，因此可以一键重置，也不影响复制、拖拽、对齐和撤销。
 */

export interface ShadowPresetDef {
  id: ShadowPresetId
  name: string
  desc: string
  css: string
}

export const SHADOW_PRESETS: ShadowPresetDef[] = [
  { id: 'soft', name: '轻柔', desc: '贴近纸面的短影', css: '0 2px 6px rgba(15,23,42,.08), 0 10px 24px -10px rgba(15,23,42,.18)' },
  { id: 'float', name: '悬浮', desc: '远而软的空气感', css: '0 6px 14px -4px rgba(15,23,42,.1), 0 24px 48px -18px rgba(15,23,42,.3)' },
  { id: 'crisp', name: '利落', desc: '近实远虚的边界', css: '0 1px 0 rgba(15,23,42,.1), 0 3px 0 rgba(15,23,42,.1)' },
  { id: 'hard', name: '硬偏移', desc: '新粗野主义黑投影', css: '5px 5px 0 #161616' },
  { id: 'neon', name: '青紫霓虹', desc: '两色光管外晕', css: '0 0 12px rgba(34,211,238,.72), 0 0 30px rgba(168,85,247,.48)' },
  { id: 'gold', name: '鎏金', desc: '香槟金的暖光', css: '0 3px 0 #b8893b, 0 12px 28px -8px rgba(184,137,59,.55)' },
  { id: 'inner', name: '内凹', desc: '压进表面的凹槽', css: 'inset 0 2px 6px rgba(15,23,42,.22), inset 0 -1px 0 rgba(255,255,255,.65)' },
  { id: 'glass', name: '高光玻璃影', desc: '顶边高光加冷色远影', css: 'inset 0 1px 0 rgba(255,255,255,.92), 0 16px 36px -14px rgba(15,42,70,.38)' },
]

export function shadowPresetCss(id?: ShadowPresetId): string | undefined {
  return SHADOW_PRESETS.find((s) => s.id === id)?.css
}

export const FILL_SWATCHES: { label: string; value: string }[] = [
  { label: '纯白', value: '#ffffff' },
  { label: '暖纸', value: '#f7f5ef' },
  { label: '墨黑', value: '#171a1f' },
  { label: '雾灰', value: '#eef1f4' },
  { label: '薄荷', value: '#dcf5ec' },
  { label: '晴空', value: '#dceeff' },
  { label: '丁香', value: '#e9e2ff' },
  { label: '樱粉', value: '#ffe1ea' },
  { label: '蜜桃', value: '#ffe6cf' },
  { label: '柠黄', value: '#fff4bf' },
  { label: '青绿', value: '#0c7d6e' },
  { label: '竹绿', value: '#2f6b57' },
  { label: '克莱因蓝', value: '#2447f5' },
  { label: '朱砂', value: '#b5432f' },
  { label: '鎏金', value: '#c9a15f' },
  { label: '莓粉', value: '#d9648e' },
]

export const FILL_GRADIENTS: { label: string; value: string }[] = [
  { label: '晨雾青', value: 'linear-gradient(135deg,#e0f7ef 0%,#c8e8ff 100%)' },
  { label: '蜜桃汽水', value: 'linear-gradient(135deg,#ffe3d1 0%,#ffd0e4 55%,#e5d4ff 100%)' },
  { label: '柠檬柚', value: 'linear-gradient(135deg,#fff7b8 0%,#ffd3a5 100%)' },
  { label: '暮光紫', value: 'linear-gradient(135deg,#c084fc 0%,#f472b6 55%,#fb923c 100%)' },
  { label: '极光蓝', value: 'linear-gradient(135deg,#34d399 0%,#38bdf8 48%,#818cf8 100%)' },
  { label: '黑金', value: 'linear-gradient(145deg,#1a1713 0%,#3b2f1e 58%,#8a6a32 100%)' },
  { label: '翡翠', value: 'linear-gradient(140deg,#064e3b 0%,#0c7d6e 55%,#5eead4 100%)' },
  { label: '赤霞', value: 'linear-gradient(140deg,#7f1d1d 0%,#dc2626 50%,#fb923c 100%)' },
]

export const TEXT_SWATCHES: { label: string; value: string }[] = [
  { label: '墨色', value: '#1e2b27' },
  { label: '纯黑', value: '#111111' },
  { label: '石灰', value: '#66736d' },
  { label: '纯白', value: '#ffffff' },
  { label: '青绿', value: '#0c7d6e' },
  { label: '竹绿', value: '#2f6b57' },
  { label: '酒红', value: '#9b2c2c' },
  { label: '宝蓝', value: '#1d4ed8' },
  { label: '鎏金', value: '#b8893b' },
  { label: '莓粉', value: '#be185d' },
]

export const BORDER_SWATCHES: { label: string; value: string }[] = [
  { label: '墨色', value: '#1e2b27' },
  { label: '纯黑', value: '#111111' },
  { label: '云灰', value: '#d6ddd9' },
  { label: '纯白', value: '#ffffff' },
  { label: '青绿', value: '#0c7d6e' },
  { label: '湖蓝', value: '#38bdf8' },
  { label: '紫罗兰', value: '#8b5cf6' },
  { label: '鎏金', value: '#c9a15f' },
  { label: '玫红', value: '#e11d48' },
  { label: '柠绿', value: '#84cc16' },
]

export const BLEND_OPTIONS: { label: string; value: NonNullable<ElementVisual['blend']> }[] = [
  { label: '正常', value: 'normal' },
  { label: '正片叠底', value: 'multiply' },
  { label: '滤色', value: 'screen' },
  { label: '叠加', value: 'overlay' },
  { label: '柔光', value: 'soft-light' },
  { label: '明度', value: 'luminosity' },
]

/** 把存储 / 导入的 visual 对象清洗成合法白名单字段 */
export function sanitizeVisual(raw: any): ElementVisual | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const out: ElementVisual = {}
  const str = (v: any, max = 220) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined)
  if (str(raw.fill)) out.fill = str(raw.fill)
  if (str(raw.textColor, 80)) out.textColor = str(raw.textColor, 80)
  if (str(raw.borderColor, 80)) out.borderColor = str(raw.borderColor, 80)
  if (Number.isFinite(raw.radius)) out.radius = Math.max(0, Math.min(999, raw.radius))
  if (Array.isArray(raw.cornerRadii) && raw.cornerRadii.length === 4 && raw.cornerRadii.every((x: any) => Number.isFinite(x))) {
    out.cornerRadii = raw.cornerRadii.map((x: number) => Math.max(0, Math.min(999, x))) as [number, number, number, number]
  }
  if (Number.isFinite(raw.borderWidth)) out.borderWidth = Math.max(0, Math.min(40, raw.borderWidth))
  if (['solid', 'dashed', 'dotted', 'double'].includes(raw.borderStyle)) out.borderStyle = raw.borderStyle
  if (SHADOW_PRESETS.some((s) => s.id === raw.shadow)) out.shadow = raw.shadow
  if (BLEND_OPTIONS.some((b) => b.value === raw.blend)) out.blend = raw.blend
  const ranges: [keyof ElementVisual, number, number][] = [
    ['brightness', 0, 3], ['contrast', 0, 3], ['saturate', 0, 4], ['grayscale', 0, 1], ['blur', 0, 30], ['hueRotate', -180, 180],
    ['skewX', -45, 45], ['skewY', -45, 45], ['scale', 0.2, 3], ['backdropBlur', 0, 60], ['letterSpacing', -0.2, 1],
  ]
  for (const [key, min, max] of ranges) {
    const v = raw[key]
    if (typeof v === 'number' && Number.isFinite(v)) (out as any)[key] = Math.max(min, Math.min(max, v))
  }
  return Object.keys(out).length ? out : undefined
}

export interface VisualRenderResult {
  radius?: string | number
  classes: string[]
  style: CSSVarStyle
}

/** 把 visual 转成 ElementView 需要的圆角、类名与内联样式 */
export function composeVisual(element: DesignElement, radius: string | number): VisualRenderResult {
  const v = element.visual
  const hasCorners = Array.isArray(v?.cornerRadii) && v!.cornerRadii!.length === 4
  const baseRadius = hasCorners
    ? (v!.cornerRadii as [number, number, number, number]).map((n) => `${n}px`).join(' ')
    : v?.radius !== undefined
      ? v.radius
      : radius
  const classes: string[] = []
  const style: CSSVarStyle = {}
  if (!v || !Object.keys(v).length) return { radius: baseRadius, classes, style }
  if (v.radius !== undefined || hasCorners) classes.push('has-v-radius')

  const filters: string[] = []
  if (v.brightness !== undefined && v.brightness !== 1) filters.push(`brightness(${v.brightness})`)
  if (v.contrast !== undefined && v.contrast !== 1) filters.push(`contrast(${v.contrast})`)
  if (v.saturate !== undefined && v.saturate !== 1) filters.push(`saturate(${v.saturate})`)
  if (v.grayscale !== undefined && v.grayscale !== 0) filters.push(`grayscale(${v.grayscale})`)
  if (v.blur !== undefined && v.blur !== 0) filters.push(`blur(${v.blur}px)`)
  if (v.hueRotate !== undefined && v.hueRotate !== 0) filters.push(`hue-rotate(${v.hueRotate}deg)`)
  if (filters.length) style.filter = filters.join(' ')

  if (v.backdropBlur !== undefined && v.backdropBlur > 0) {
    style.backdropFilter = `blur(${v.backdropBlur}px) saturate(1.25)`
    ;(style as any).WebkitBackdropFilter = `blur(${v.backdropBlur}px) saturate(1.25)`
  }
  if (v.blend && v.blend !== 'normal') style.mixBlendMode = v.blend
  if (v.fill) { classes.push('has-v-fill'); style['--v-fill'] = v.fill }
  if (v.textColor) { classes.push('has-v-color'); style['--v-color'] = v.textColor }
  if (v.letterSpacing !== undefined && v.letterSpacing !== 0) { classes.push('has-v-track'); style['--v-track'] = `${v.letterSpacing}em` }
  if (v.borderWidth !== undefined && v.borderWidth > 0) {
    style.border = `${v.borderWidth}px ${v.borderStyle || 'solid'} ${v.borderColor || '#1e2b27'}`
  }
  const shadow = shadowPresetCss(v.shadow)
  if (shadow) style.boxShadow = shadow
  return { radius: baseRadius, classes, style }
}

/** 计算叠加在原有 transform:rotate(...) 后面的变形（不动几何数据） */
export function composeTransform(element: DesignElement): string | undefined {
  const v = element.visual
  const parts: string[] = []
  if (element.rotation) parts.push(`rotate(${element.rotation}deg)`)
  if (v?.scale !== undefined && v.scale !== 1) parts.push(`scale(${v.scale})`)
  if (v?.skewX) parts.push(`skewX(${v.skewX}deg)`)
  if (v?.skewY) parts.push(`skewY(${v.skewY}deg)`)
  return parts.length ? parts.join(' ') : undefined
}

export const VISUAL_CSS = `
/* ── 样式工坊：元素级覆盖 ─────────────────────────────────────── */
.lc-el.has-v-radius>.lc-content{border-radius:inherit}
.lc-el.has-v-radius>.lc-content>:first-child{border-radius:inherit !important;overflow:hidden}
.lc-el.has-v-fill{overflow:hidden}
.lc-el.has-v-fill>.lc-content{border-radius:inherit}
.lc-el.has-v-fill>.lc-content>:first-child{background:var(--v-fill) !important;border-radius:inherit !important}
.lc-el.has-v-color>.lc-content *{color:var(--v-color) !important}
.lc-el.has-v-track>.lc-content *{letter-spacing:var(--v-track) !important}
/* 主题字体：带 data-theme-font 的容器把主题字体真正作用到硬编码字体的物料上 */
[data-theme-font] .lc-el .lc-content,[data-theme-font] .lc-el .lc-content *{font-family:var(--lc-theme-font) !important}
@media (prefers-reduced-motion:reduce){.lc-el[class*="fx-"],.lc-el[class*="fx-"]>.lc-content{animation:none !important}}
`
