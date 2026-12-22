import { Clipboard, Copy, Paintbrush, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  BLEND_OPTIONS,
  BORDER_SWATCHES,
  FILL_GRADIENTS,
  FILL_SWATCHES,
  SHADOW_PRESETS,
  TEXT_SWATCHES,
} from '../lowcode/visual'
import type { ElementVisual, ShadowPresetId } from '../lowcode/types'
import { useDesignStore, useSelectedElement } from '../store/useDesignStore'

/**
 * 样式工坊（右侧「样式」Tab）
 * 在物料属性、主题、视效之外，给单个元素追加 CSS 级精细控制。
 * 所有修改写入 element.visual，可撤销、可复制粘贴、可一键还原。
 */

function Section({
  title,
  hint,
  active,
  onClear,
  children,
  testId,
}: {
  title: string
  hint?: string
  active?: boolean
  onClear?: () => void
  children: ReactNode
  testId?: string
}) {
  return (
    <section className={`vs-section${active ? ' is-active' : ''}`} data-visual-section={testId}>
      <div className="vs-section-head">
        <span className="vs-section-title">
          {title}
          {active && <i className="vs-active-dot" title="该项已有自定义值" />}
        </span>
        {active && onClear && (
          <button type="button" className="vs-clear" onClick={onClear} title={`还原${title}`}>
            还原
          </button>
        )}
      </div>
      {hint && <p className="vs-hint">{hint}</p>}
      {children}
    </section>
  )
}

function RangeRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  defaultValue,
  format,
  onChange,
  testId,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  defaultValue: number
  format?: (v: number) => string
  onChange: (v: number) => void
  testId: string
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))
  const modified = Math.abs(value - defaultValue) > 0.0001
  const text = format ? format(value) : `${Number.isInteger(step) ? Math.round(value) : value.toFixed(2)}${unit}`
  return (
    <div className={`vs-range${modified ? ' is-modified' : ''}`} data-visual-control={testId}>
      <div className="vs-range-top">
        <label htmlFor={`vs-${testId}`}>{label}</label>
        <b>{modified ? text : defaultLabel(label)}</b>
      </div>
      <input
        id={`vs-${testId}`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ['--pct' as any]: `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(defaultValue)}
        title="双击恢复默认"
      />
    </div>
  )
}

function defaultLabel(label: string): string {
  if (label === '亮度' || label === '对比度' || label === '饱和度') return '100%'
  if (label === '缩放' || label === '字距') return label === '缩放' ? '100%' : '原始'
  return '原始'
}

const shadowMiniBg: Record<string, string> = {
  soft: '#ffffff',
  float: '#ffffff',
  crisp: '#ffffff',
  hard: '#fff4d6',
  neon: '#14142a',
  gold: '#fff7e3',
  inner: '#e9eeec',
  glass: '#eaf3ff',
}

export function StyleTab() {
  const el = useSelectedElement()
  if (!el) {
    return (
      <div className="insp-empty">
        <span className="insp-empty-ico">
          <Paintbrush size={22} strokeWidth={1.6} />
        </span>
        <strong>选中一个元素，打开样式工坊</strong>
        <p>填充、描边、圆角、阴影、滤镜、变形都能单独调，不会影响其他同款组件。</p>
      </div>
    )
  }
  return <StyleStudio key={el.id} />
}

function StyleStudio() {
  const el = useSelectedElement()
  if (!el) return null
  const st = useDesignStore.getState()
  const v: ElementVisual = el.visual || {}
  const set = (patch: Partial<ElementVisual>, key?: string | null) =>
    st.setVisual(el.id, patch, key === null ? null : key ? `visual:${el.id}:${key}` : undefined)

  const hasRadius = v.radius !== undefined
  const hasCorners = Array.isArray(v.cornerRadii) && v.cornerRadii.length === 4
  const corners = v.cornerRadii || [v.radius ?? 16, v.radius ?? 16, v.radius ?? 16, v.radius ?? 16]
  const hasBorder = (v.borderWidth ?? 0) > 0 || !!v.borderStyle || !!v.borderColor
  const hasText = !!v.textColor || (v.letterSpacing !== undefined && v.letterSpacing !== 0)
  const hasFilters = ['brightness', 'contrast', 'saturate', 'grayscale', 'blur', 'hueRotate'].some((k) => (v as any)[k] !== undefined)
  const hasTransform = ['scale', 'skewX', 'skewY', 'backdropBlur'].some((k) => (v as any)[k] !== undefined) || (!!v.blend && v.blend !== 'normal')
  const customCount = Object.values(v).filter((x) => x !== undefined && x !== '' && x !== 0).length

  const hexOf = (s: string | undefined, fallback: string) => (s && /^#[0-9a-f]{6}$/i.test(s) ? s : fallback)
  const chooseShadow = (id: ShadowPresetId) => set({ shadow: v.shadow === id ? undefined : id }, null)

  return (
    <div className="insp-content vs-studio" data-style-studio>
      <div className="vs-hero">
        <div className="vs-hero-head">
          <span className="vs-hero-ico">
            <Paintbrush size={17} strokeWidth={1.9} />
          </span>
          <div className="vs-hero-text">
            <span className="eyebrow-mini">样式工坊 · CSS 级精调</span>
            <strong>{el.name}</strong>
          </div>
          <span className={`vs-count${customCount ? ' has' : ''}`}>{customCount ? `${customCount} 项` : '原始'}</span>
        </div>
        <p>只覆盖当前元素的视觉表现，可随时还原。与左侧 24 套主题、52 种视效自由叠加。</p>
        <div className="vs-actions">
          <button type="button" onClick={() => st.copyElementStyle(el.id)} title="复制视效与高级样式，不带内容与位置">
            <Copy size={13} /> 复制样式
          </button>
          <button type="button" onClick={() => st.pasteElementStyle(el.id)} title="把刚复制的样式粘贴到当前元素">
            <Clipboard size={13} /> 粘贴样式
          </button>
          <button type="button" className="is-reset" disabled={!customCount} onClick={() => { st.resetVisual(el.id); st.notify(`已还原「${el.name}」的全部高级样式`, 'success') }} title="清除当前元素的全部样式覆盖">
            <RotateCcw size={12} /> 清空
          </button>
        </div>
      </div>

      {/* ── 填充与文字 ─────────────────────────────────────────── */}
      <Section title="填充与文字" testId="paint" active={!!v.fill || hasText} onClear={() => set({ fill: undefined, textColor: undefined, letterSpacing: undefined }, null)} hint="点色块快速上色，也可以填任意 CSS 渐变。">
        <div className="vs-subhead">
          <span>表面填充</span>
          {v.fill && <button type="button" className="vs-clear" onClick={() => set({ fill: undefined }, null)}>还原填充</button>}
        </div>
        <div className="vs-swatches vs-swatches-fill">
          {FILL_SWATCHES.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={`填充 ${c.label}`}
              title={c.label}
              aria-pressed={v.fill === c.value}
              className={`vs-swatch${v.fill === c.value ? ' is-active' : ''}`}
              style={{ background: c.value }}
              onClick={() => set({ fill: v.fill === c.value ? undefined : c.value }, null)}
            />
          ))}
        </div>
        <div className="vs-grads">
          {FILL_GRADIENTS.map((g) => (
            <button
              key={g.label}
              type="button"
              aria-label={`渐变 ${g.label}`}
              title={g.label}
              aria-pressed={v.fill === g.value}
              className={`vs-grad${v.fill === g.value ? ' is-active' : ''}`}
              style={{ background: g.value }}
              onClick={() => set({ fill: v.fill === g.value ? undefined : g.value }, null)}
            >
              <span>{g.label}</span>
            </button>
          ))}
        </div>
        <div className="vs-inline">
          <input
            className="vs-text-input vs-code-input"
            aria-label="自定义填充 CSS"
            spellCheck={false}
            value={v.fill ?? ''}
            placeholder="原始填充，或输入 #hex / linear-gradient(…)"
            onChange={(e) => set({ fill: e.target.value || undefined }, 'fill')}
          />
          <label className="vs-color-btn" title="用取色器设置纯色填充">
            <span style={{ background: v.fill || '#ffffff' }} />
            <input type="color" aria-label="填充取色器" value={hexOf(v.fill, '#ffffff')} onChange={(e) => set({ fill: e.target.value }, 'fill')} />
          </label>
        </div>

        <div className="vs-subhead">
          <span>主文字颜色</span>
          {v.textColor && <button type="button" className="vs-clear" onClick={() => set({ textColor: undefined }, null)}>跟随主题</button>}
        </div>
        <div className="vs-swatches">
          {TEXT_SWATCHES.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={`文字 ${c.label}`}
              title={c.label}
              aria-pressed={v.textColor === c.value}
              className={`vs-swatch vs-swatch-text${v.textColor === c.value ? ' is-active' : ''}`}
              style={{ background: c.value, color: c.value === '#ffffff' ? '#334' : '#fff' }}
              onClick={() => set({ textColor: v.textColor === c.value ? undefined : c.value }, null)}
            >
              A
            </button>
          ))}
          <label className="vs-color-btn" title="自定义文字颜色">
            <span style={{ background: v.textColor || '#1e2b27' }} />
            <input type="color" aria-label="文字取色器" value={hexOf(v.textColor, '#1e2b27')} onChange={(e) => set({ textColor: e.target.value }, 'textColor')} />
          </label>
        </div>
        <RangeRow
          testId="letterSpacing"
          label="字距"
          value={v.letterSpacing ?? 0}
          min={-0.08}
          max={0.4}
          step={0.01}
          defaultValue={0}
          format={(x) => (x === 0 ? '原始' : `${x > 0 ? '+' : ''}${x.toFixed(2)}em`)}
          onChange={(x) => set({ letterSpacing: x === 0 ? undefined : x }, 'letterSpacing')}
        />
      </Section>

      {/* ── 描边与圆角 ─────────────────────────────────────────── */}
      <Section title="描边与圆角" testId="stroke" active={hasRadius || hasCorners || hasBorder} onClear={() => set({ radius: undefined, cornerRadii: undefined, borderWidth: undefined, borderStyle: undefined, borderColor: undefined }, null)}>
        <RangeRow
          testId="radius"
          label="圆角覆盖"
          value={v.radius ?? 16}
          min={0}
          max={120}
          step={1}
          defaultValue={16}
          unit="px"
          format={(x) => (hasCorners ? '见下方四角' : hasRadius ? `${x}px` : '跟随物料')}
          onChange={(x) => set({ radius: hasRadius && x === 16 ? undefined : x, cornerRadii: undefined }, 'radius')}
        />
        <div className="vs-corners" data-corners-editor>
          <div className="vs-subhead">
            <span>独立四角圆角</span>
            <button type="button" className="vs-clear" onClick={() => (hasCorners ? set({ radius: corners[0], cornerRadii: undefined }, null) : set({ cornerRadii: [...corners] as [number, number, number, number] }, null))}>
              {hasCorners ? '联动为统一圆角' : '拆分为四角'}
            </button>
          </div>
          {hasCorners && (
            <div className="vs-corner-grid">
              {(['↖ 左上', '↗ 右上', '↘ 右下', '↙ 左下'] as const).map((label, i) => (
                <label key={label} className="vs-corner-cell">
                  <span>{label}</span>
                  <input type="range" min={0} max={80} step={1} value={corners[i]} aria-label={`${label}圆角`} onChange={(e) => { const next = [...corners] as [number, number, number, number]; next[i] = Number(e.target.value); set({ cornerRadii: next, radius: undefined }, `corner${i}`) }} />
                  <b>{corners[i]}px</b>
                </label>
              ))}
            </div>
          )}
          {!hasCorners && <p className="vs-corner-hint">圆形头像、胶囊保持联动即可；卡片、对话框可拆成四角分别调，例如只让右上角是直角。</p>}
        </div>
        <RangeRow
          testId="borderWidth"
          label="描边粗细"
          value={v.borderWidth ?? 0}
          min={0}
          max={16}
          step={1}
          defaultValue={0}
          unit="px"
          format={(x) => (x === 0 ? '无' : `${x}px`)}
          onChange={(x) => set({ borderWidth: x === 0 ? undefined : x }, 'borderWidth')}
        />
        <div className="vs-subhead"><span>线型</span></div>
        <div className="vs-seg" role="group" aria-label="描边线型">
          {(['solid', 'dashed', 'dotted', 'double'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={(v.borderStyle || 'solid') === s}
              className={(v.borderStyle || 'solid') === s && hasBorder ? 'is-active' : ''}
              title={s === 'solid' ? '实线' : s === 'dashed' ? '虚线' : s === 'dotted' ? '点线' : '双线'}
              onClick={() => set({ borderStyle: s, borderWidth: v.borderWidth || 2 }, null)}
            >
              <i style={{ borderTopStyle: s }} />
              {s === 'solid' ? '实线' : s === 'dashed' ? '虚线' : s === 'dotted' ? '点线' : '双线'}
            </button>
          ))}
        </div>
        <div className="vs-subhead"><span>描边颜色</span></div>
        <div className="vs-swatches">
          {BORDER_SWATCHES.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={`描边 ${c.label}`}
              title={c.label}
              aria-pressed={(v.borderColor || '#1e2b27') === c.value && hasBorder}
              className={`vs-swatch vs-swatch-ring${(v.borderColor || '#1e2b27') === c.value && hasBorder ? ' is-active' : ''}`}
              style={{ background: c.value }}
              onClick={() => set({ borderColor: c.value, borderWidth: v.borderWidth || 2 }, null)}
            />
          ))}
          <label className="vs-color-btn" title="自定义描边颜色">
            <span style={{ background: v.borderColor || '#1e2b27' }} />
            <input type="color" aria-label="描边取色器" value={hexOf(v.borderColor, '#1e2b27')} onChange={(e) => set({ borderColor: e.target.value, borderWidth: v.borderWidth || 2 }, 'borderColor')} />
          </label>
        </div>
      </Section>

      {/* ── 阴影配方 ───────────────────────────────────────────── */}
      <Section title="阴影配方" testId="shadow" active={!!v.shadow} onClear={() => set({ shadow: undefined }, null)} hint="八种预调投影，比手写多重 box-shadow 更快。">
        <div className="vs-shadow-grid">
          {SHADOW_PRESETS.map((s) => {
            const on = v.shadow === s.id
            return (
              <button
                key={s.id}
                type="button"
                aria-label={`阴影 ${s.name}`}
                aria-pressed={on}
                title={`${s.name} · ${s.desc}`}
                className={`vs-shadow-tile${on ? ' is-active' : ''}`}
                onClick={() => chooseShadow(s.id)}
              >
                <span className="vs-shadow-demo" style={{ background: shadowMiniBg[s.id], boxShadow: s.css }} />
                <span className="vs-shadow-name">{s.name}</span>
              </button>
            )
          })}
        </div>
      </Section>

      {/* ── 滤镜调色 ───────────────────────────────────────────── */}
      <Section title="滤镜调色" testId="filters" active={hasFilters} onClear={() => set({ brightness: undefined, contrast: undefined, saturate: undefined, grayscale: undefined, blur: undefined, hueRotate: undefined }, null)} hint="非破坏性滤镜：只改当前元素的成像，原始内容与其他控件都不变。">
        <RangeRow testId="brightness" label="亮度" value={v.brightness ?? 1} min={0.4} max={1.8} step={0.01} defaultValue={1} format={(x) => `${Math.round(x * 100)}%`} onChange={(x) => set({ brightness: x === 1 ? undefined : x }, 'brightness')} />
        <RangeRow testId="contrast" label="对比度" value={v.contrast ?? 1} min={0.4} max={2} step={0.01} defaultValue={1} format={(x) => `${Math.round(x * 100)}%`} onChange={(x) => set({ contrast: x === 1 ? undefined : x }, 'contrast')} />
        <RangeRow testId="saturate" label="饱和度" value={v.saturate ?? 1} min={0} max={3} step={0.01} defaultValue={1} format={(x) => `${Math.round(x * 100)}%`} onChange={(x) => set({ saturate: x === 1 ? undefined : x }, 'saturate')} />
        <RangeRow testId="hueRotate" label="色相旋转" value={v.hueRotate ?? 0} min={-180} max={180} step={1} defaultValue={0} unit="°" format={(x) => (x === 0 ? '原始' : `${x > 0 ? '+' : ''}${x}°`)} onChange={(x) => set({ hueRotate: x === 0 ? undefined : x }, 'hueRotate')} />
        <RangeRow testId="grayscale" label="去色" value={v.grayscale ?? 0} min={0} max={1} step={0.01} defaultValue={0} format={(x) => (x === 0 ? '原始' : `${Math.round(x * 100)}%`)} onChange={(x) => set({ grayscale: x === 0 ? undefined : x }, 'grayscale')} />
        <RangeRow testId="blur" label="高斯模糊" value={v.blur ?? 0} min={0} max={24} step={0.5} defaultValue={0} unit="px" format={(x) => (x === 0 ? '无' : `${x}px`)} onChange={(x) => set({ blur: x === 0 ? undefined : x }, 'blur')} />
      </Section>

      {/* ── 变形与融合 ─────────────────────────────────────────── */}
      <Section title="变形与融合" testId="motion" active={hasTransform} onClear={() => set({ scale: undefined, skewX: undefined, skewY: undefined, backdropBlur: undefined, blend: undefined }, null)}>
        <RangeRow testId="scale" label="缩放" value={v.scale ?? 1} min={0.4} max={1.8} step={0.01} defaultValue={1} format={(x) => (x === 1 ? '原始' : `${Math.round(x * 100)}%`)} onChange={(x) => set({ scale: x === 1 ? undefined : x }, 'scale')} />
        <RangeRow testId="skewX" label="水平斜切" value={v.skewX ?? 0} min={-35} max={35} step={1} defaultValue={0} unit="°" format={(x) => (x === 0 ? '原始' : `${x > 0 ? '+' : ''}${x}°`)} onChange={(x) => set({ skewX: x === 0 ? undefined : x }, 'skewX')} />
        <RangeRow testId="skewY" label="垂直斜切" value={v.skewY ?? 0} min={-35} max={35} step={1} defaultValue={0} unit="°" format={(x) => (x === 0 ? '原始' : `${x > 0 ? '+' : ''}${x}°`)} onChange={(x) => set({ skewY: x === 0 ? undefined : x }, 'skewY')} />
        <RangeRow testId="backdropBlur" label="背景模糊" value={v.backdropBlur ?? 0} min={0} max={40} step={1} defaultValue={0} unit="px" format={(x) => (x === 0 ? '无' : `${x}px`)} onChange={(x) => set({ backdropBlur: x === 0 ? undefined : x }, 'backdropBlur')} />
        <div className="vs-subhead"><span>图层混合模式</span></div>
        <div className="ctrl-select-wrap">
          <select className="ctrl-select" aria-label="图层混合模式" value={v.blend || 'normal'} onChange={(e) => set({ blend: e.target.value === 'normal' ? undefined : (e.target.value as ElementVisual['blend']) }, null)}>
            {BLEND_OPTIONS.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        </div>
      </Section>

      <div className="vs-foot-note">
        <span>提示</span>
        <p>样式覆盖优先级高于物料与主题，但不会修改数据。双击任意滑块可快速恢复默认；每次调整都能 Ctrl + Z 撤销。</p>
      </div>
    </div>
  )
}
