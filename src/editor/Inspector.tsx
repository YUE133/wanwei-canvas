import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Copy,
  Eye,
  FileText,
  Globe,
  MessageCircle,
  Monitor,
  Paintbrush,
  MousePointerClick,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Workflow,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { resolveComponentElement } from '../lowcode/components'
import { childrenOf, defaultAutoLayout } from '../lowcode/layout'
import { effectDef } from '../lowcode/effects'
import { EFFECT_MAP, EFFECTS } from '../lowcode/effects'
import { getMaterial } from '../lowcode/materials'
import { getTheme } from '../lowcode/themes'
import type { AutoLayoutDef, ControlDef, DesignElement, DesignPage, ElementConstraints, Interaction, InteractionAction, VariableDef } from '../lowcode/types'
import { useCurrentPage, useCurrentProject, useDesignStore, useSelectedElement, useSelectedElements } from '../store/useDesignStore'
import { EffectGroups, applyEffectToSelected } from './EffectLibrary'
import { PropertyControl } from './PropertyControls'
import { StyleTab } from './StyleStudio'

type Tab = 'design' | 'style' | 'effect' | 'interaction'

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'design', label: '设计', icon: SlidersHorizontal },
  { id: 'style', label: '样式', icon: Paintbrush },
  { id: 'effect', label: '视效', icon: Sparkles },
  { id: 'interaction', label: '交互', icon: Zap },
]

/* ------------------------------ 小组件 ------------------------------ */

function CommitInput({
  value,
  onCommit,
  className,
  ariaLabel,
}: {
  value: string
  onCommit: (v: string) => void
  className?: string
  ariaLabel?: string
}) {
  const [v, setV] = useState(value)
  useEffect(() => setV(value), [value])
  return (
    <input
      className={className}
      aria-label={ariaLabel}
      value={v}
      spellCheck={false}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => {
        if (v.trim() && v !== value) onCommit(v)
        else if (!v.trim()) setV(value)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        if (e.key === 'Escape') {
          setV(value)
          ;(e.target as HTMLInputElement).blur()
        }
      }}
    />
  )
}

function AlignGlyph({ mode }: { mode: string }) {
  // 用极简 SVG 画出「画板边线 + 元素块」的对齐关系
  const vertical = mode === 'top' || mode === 'vcenter' || mode === 'bottom'
  const pos: Record<string, any> = {
    left: { x: 2, y: 3, w: 7, h: 10, line: [2, 1, 2, 14] },
    hcenter: { x: 4.5, y: 3, w: 7, h: 10, line: [8, 1, 8, 14] },
    right: { x: 7, y: 3, w: 7, h: 10, line: [14, 1, 14, 14] },
    top: { x: 3, y: 2, w: 10, h: 7, line: [1, 2, 14, 2] },
    vcenter: { x: 3, y: 4.5, w: 10, h: 7, line: [1, 8, 14, 8] },
    bottom: { x: 3, y: 7, w: 10, h: 7, line: [1, 14, 14, 14] },
  }
  const p = pos[mode]
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <line x1={p.line[0]} y1={p.line[1]} x2={p.line[2]} y2={p.line[3]} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity=".55" />
      <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="1.6" fill="currentColor" opacity={vertical ? 0.9 : 0.82} />
    </svg>
  )
}

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="insp-empty">
      <span className="insp-empty-ico">{icon}</span>
      <strong>{title}</strong>
      <p>{desc}</p>
    </div>
  )
}

/* ============================== 右侧面板 ============================== */

export function Inspector() {
  const [tab, setTab] = useState<Tab>('design')

  return (
    <aside className="inspector" aria-label="属性检查器">
      <div className="insp-tabs" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={`insp-tab${tab === id ? ' is-active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={14} strokeWidth={1.9} />
            {label}
          </button>
        ))}
      </div>
      <div className={`insp-body${tab === 'effect' ? ' is-effect-tab' : ''}`}>
        {tab === 'design' && <DesignTab />}
        {tab === 'style' && <StyleTab />}
        {tab === 'effect' && <EffectTab />}
        {tab === 'interaction' && <InteractionTab />}
      </div>
    </aside>
  )
}

/* -------------------------------- 设计 Tab -------------------------------- */

function DesignTab() {
  const selected = useSelectedElement()
  const selectedEls = useSelectedElements()
  if (!selected) return <PageInspector />
  if (selectedEls.length > 1) return <MultiInspector ids={selectedEls.map((e) => e.id)} />
  return <ElementInspector element={selected} />
}

/** 多选检查器：相对选区对齐、等间距分布、编组与一键自动布局 */
function MultiInspector({ ids }: { ids: string[] }) {
  const st = useDesignStore.getState()
  const els = useSelectedElements()
  const totalChildren = els.reduce((n, e) => n + 1, 0)
  const hasGroup = els.some((e) => e.type === 'group')
  return (
    <div className="insp-content multi-inspector" data-multi-inspector>
      <div className="insp-el-head">
        <span className="insp-el-ico is-multi">◫</span>
        <div className="insp-el-titles">
          <span className="insp-name-input multi-title">已选择 {ids.length} 个图层</span>
          <span className="insp-el-type">多选模式 · 拖动任一成员可整体移动 · Ctrl / Shift 点击可增减</span>
        </div>
      </div>
      <div className="insp-group">
        <div className="insp-group-title"><span>相对选区对齐</span></div>
        <div className="align-row" role="group" aria-label="相对选区对齐">
          {([
            ['left', '左对齐'], ['hcenter', '水平居中对齐'], ['right', '右对齐'],
            ['top', '顶部对齐'], ['vcenter', '垂直居中对齐'], ['bottom', '底部对齐'],
          ] as const).map(([mode, title]) => (
            <button key={mode} title={title} aria-label={title} onClick={() => st.alignSelection(mode)}><AlignGlyph mode={mode} /></button>
          ))}
        </div>
        <div className="multi-action-row">
          <button type="button" onClick={() => st.distributeSelection('horizontal')} title="让选中元素的水平方向间隔相等（至少 3 个）"><b>↔</b> 水平等距</button>
          <button type="button" onClick={() => st.distributeSelection('vertical')} title="让选中元素的垂直方向间隔相等（至少 3 个）"><b>↕</b> 垂直等距</button>
        </div>
      </div>
      <div className="insp-group">
        <div className="insp-group-title"><span>组织与布局</span></div>
        <div className="multi-primary-actions">
          <button type="button" className="is-primary" onClick={() => st.groupSelected()}><b>▣</b><span>编组<small>Ctrl + G</small></span></button>
          <button type="button" onClick={() => st.wrapInAutoLayout('horizontal')}><b>⇥</b><span>横向自动布局<small>从左到右排列</small></span></button>
          <button type="button" onClick={() => st.wrapInAutoLayout('vertical')}><b>⇣</b><span>纵向自动布局<small>从上到下排列</small></span></button>
        </div>
        <p className="ctrl-hint">自动布局会把选区装进一个会随内容伸缩的容器，之后在右侧可继续调间距、内边距与交叉轴对齐。</p>
      </div>
      <div className="insp-group">
        <div className="insp-group-title"><span>批量操作</span></div>
        <div className="layer-ops">
          <button title="复制所选及其子层" onClick={() => st.duplicateSelected()}><Copy size={14} /> 复制</button>
          {hasGroup && <button title="解除最外层编组" onClick={() => st.ungroupSelected()}><Workflow size={14} /> 解除</button>}
          <button title="删除所选及其子层" className="is-danger" onClick={() => st.deleteSelected()}><Trash2 size={14} /> 删除</button>
        </div>
      </div>
      <div className="insp-tip-card">
        <span><Sparkles size={15} /></span>
        <p><b>小提示</b>按住 Ctrl / Shift 点击可以继续加选或取消某一个；按住方向键可让全部所选一起微调 1px，Shift + 方向键每次 10px。</p>
      </div>
    </div>
  )
}

function PageInspector() {
  const page = useCurrentPage()
  const project = useCurrentProject()
  if (!page) return null
  const st = useDesignStore.getState()
  const device = page.device
  const width = Math.round(page.width)
  const height = Math.round(page.height)
  const fxCount = page.elements.filter((e) => e.fx && e.fx !== 'none').length
  const theme = getTheme(page.themeId)

  const setSize = (key: 'width' | 'height', v: number) => {
    const val = Math.max(160, Math.min(4000, Math.round(v)))
    st.updatePage(page.id, { [key]: val, device: 'custom' } as any, `page-${key}:${page.id}`)
  }

  return (
    <div className="insp-content page-inspector">
      <div className="insp-page-head">
        <span className="insp-page-ico">
          {device === 'mobile' ? <Smartphone size={20} /> : device === 'tablet' ? <Tablet size={20} /> : <Monitor size={20} />}
        </span>
        <div className="insp-page-titles">
          <span className="eyebrow-mini">页面属性</span>
          <CommitInput value={page.name} onCommit={(v) => st.renamePage(page.id, v)} className="insp-name-input" ariaLabel="页面名称" />
        </div>
      </div>

      <div className="insp-group">
        <div className="insp-group-title">
          <span>画板预设</span>
        </div>
        <div className="device-presets">
          {(
            [
              ['mobile', '手机', '390 × 844', Smartphone],
              ['tablet', '平板', '768 × 1024', Tablet],
              ['desktop', '桌面', '1280 × 900', Monitor],
            ] as const
          ).map(([kind, label, meta, Icon]) => (
            <button key={kind} className={`device-btn${device === kind ? ' is-active' : ''}`} onClick={() => st.applyDevicePreset(kind)}>
              <Icon size={17} strokeWidth={1.8} />
              <b>{label}</b>
              <i>{meta}</i>
            </button>
          ))}
        </div>
      </div>

      <div className="insp-group">
        <div className="insp-group-title"><span>风格主题</span></div>
        <button className="insp-theme-card" onClick={() => st.setPanel('themes')} title="打开风格主题库">
          <span className="insp-theme-swatches">
            {theme.swatches.map((s) => (
              <i key={s} style={{ background: s }} />
            ))}
          </span>
          <span className="insp-theme-text">
            <b>{theme.name}</b>
            <i>{theme.kicker}</i>
          </span>
          <span className="insp-theme-change">更换 <ArrowRight size={12} /></span>
        </button>
      </div>

      <div className="insp-group">
        <div className="insp-group-title"><span>尺寸与圆角</span></div>
        <div className="geo-grid">
          <label className="geo-cell">
            <span>宽度 W</span>
            <PropertyControl control={{ key: 'width', label: '宽度', kind: 'number', min: 160, max: 4000, step: 1, suffix: 'px' }} value={width} onChange={(v) => setSize('width', v)} />
          </label>
          <label className="geo-cell">
            <span>高度 H</span>
            <PropertyControl control={{ key: 'height', label: '高度', kind: 'number', min: 160, max: 4000, step: 1, suffix: 'px' }} value={height} onChange={(v) => setSize('height', v)} />
          </label>
        </div>
        <div className="ctrl-row">
          <label>画板圆角</label>
          <PropertyControl
            control={{ key: 'radius', label: '画板圆角', kind: 'slider', min: 0, max: 80, step: 1, suffix: 'px' }}
            value={Math.min(80, page.radius)}
            onChange={(v) => st.updatePage(page.id, { radius: v }, `page-radius:${page.id}`)}
          />
        </div>
      </div>

      <div className="insp-group">
        <div className="insp-group-title"><span>背景</span></div>
        <div className="ctrl-row">
          <label>底色 / 渐变</label>
          <PropertyControl
            control={{ key: 'background', label: '背景', kind: 'color' }}
            value={page.background}
            onChange={(v) => st.updatePage(page.id, { background: v }, `page-bg:${page.id}`)}
          />
          <p className="ctrl-hint">支持径向渐变、线性渐变等任意 CSS 背景</p>
        </div>
      </div>

      <div className="page-facts">
        <div><span>图层数量</span><b>{page.elements.length}</b></div>
        <div><span>已叠视效</span><b>{fxCount}</b></div>
        <div><span>项目页面</span><b>{project?.pages.length ?? 1}</b></div>
      </div>

      <div className="insp-tip-card">
        <span><Sparkles size={15} /></span>
        <p>
          <b>开始设计</b>
          选中画布中的任意元素，这里会自动变成它的属性面板；什么都不选时，调整的是整个画板。
        </p>
      </div>
    </div>
  )
}

function ElementInspector({ element: raw }: { element: DesignElement }) {
  const st = useDesignStore.getState()
  // 组件实例：检查器显示合并后的有效属性；修改写回实例的本地覆盖，母版保持不动
  const element = resolveComponentElement(raw)
  const def = getMaterial(element.type)
  const Icon = def.icon
  const el = element
  const project = useCurrentProject()
  const page = useCurrentPage()
  const instanceCount = raw.isMaster ? (project?.pages.flatMap((p) => p.elements).filter((e) => e.componentId === raw.componentId && !e.isMaster).length || 0) : 0
  const componentDef = project?.components?.find((c) => c.id === raw.componentId)
  const directChildren = page ? childrenOf(page.elements, raw.id) : []
  const parentEl = page && raw.parentId ? page.elements.find((e) => e.id === raw.parentId) : null
  const groups: { name: string; controls: ControlDef[] }[] = []
  for (const c of def.controls) {
    if (c.when && !c.when(el.props)) continue
    const g = c.group || '内容'
    let found = groups.find((x) => x.name === g)
    if (!found) {
      found = { name: g, controls: [] }
      groups.push(found)
    }
    found.controls.push(c)
  }

  return (
    <div className="insp-content">
      <div className="insp-el-head">
        <span className="insp-el-ico">
          <Icon size={18} strokeWidth={1.8} />
        </span>
        <div className="insp-el-titles">
          <CommitInput value={el.name} onCommit={(v) => st.renameElement(el.id, v)} className="insp-name-input" ariaLabel="图层名称" />
          <span className="insp-el-type">
            {def.label}
            {el.fx && el.fx !== 'none' ? ` · ${effectDef(el.fx).name}` : ''}
            {el.locked ? ' · 已锁定' : ''}
          </span>
        </div>
      </div>

      {raw.componentId && (
        <div className={`component-banner${raw.isMaster ? ' is-master' : ' is-instance'}`} data-component-banner={raw.isMaster ? 'master' : 'instance'}>
          <div className="component-banner-head">
            <span>{raw.isMaster ? '◆ 组件母版' : '◇ 组件实例'}</span>
            <b>{componentDef?.name || '组件'}</b>
          </div>
          {raw.isMaster ? (
            <p>这里是母版：修改属性、视效或样式后，<b>{instanceCount} 个实例</b>会立即同步。位置移动不会影响实例。</p>
          ) : (
            <>
              <p>已链接到母版。直接修改下方属性只会<b>覆盖当前实例</b>，不影响母版和其他实例。</p>
              {componentDef && componentDef.variants.length > 0 && (
                <label className="component-variant-select">
                  <span>变体</span>
                  <select value={raw.variantId || ''} onChange={(e) => useDesignStore.setState((s) => ({ projects: s.projects.map((p) => p.id === s.currentProjectId ? { ...p, pages: p.pages.map((pg) => pg.id === s.currentPageId ? { ...pg, elements: pg.elements.map((x) => x.id === raw.id ? { ...x, variantId: e.target.value || undefined, props: {}, visual: undefined, fx: undefined, fxStrength: undefined } : x) } : pg) } : p) }))}>
                    <option value="">母版默认</option>
                    {componentDef.variants.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </label>
              )}
              <div className="component-banner-actions">
                <button type="button" onClick={() => st.saveInstanceAsVariant(raw.id)}>＋ 当前外观存为变体</button>
                <button type="button" onClick={() => st.detachSelectedInstance()}>解除实例</button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="insp-group">
        <div className="insp-group-title"><span>位置与尺寸</span></div>
        <div className="align-row" role="group" aria-label="相对画板对齐">
          {(
            [
              ['left', '左对齐画板'],
              ['hcenter', '水平居中'],
              ['right', '右对齐画板'],
              ['top', '顶部对齐'],
              ['vcenter', '垂直居中'],
              ['bottom', '底部对齐'],
            ] as const
          ).map(([mode, title]) => (
            <button key={mode} title={title} aria-label={title} onClick={() => st.alignSelected(mode)}>
              <AlignGlyph mode={mode} />
            </button>
          ))}
        </div>
        <div className="geo-grid">
          <label className="geo-cell">
            <span>X</span>
            <PropertyControl control={{ key: 'x', label: 'X', kind: 'number', step: 1, suffix: 'px' }} value={Math.round(el.x)} onChange={(v) => st.patchGeometry(el.id, { x: Math.round(v) })} />
          </label>
          <label className="geo-cell">
            <span>Y</span>
            <PropertyControl control={{ key: 'y', label: 'Y', kind: 'number', step: 1, suffix: 'px' }} value={Math.round(el.y)} onChange={(v) => st.patchGeometry(el.id, { y: Math.round(v) })} />
          </label>
          <label className="geo-cell">
            <span>宽 W</span>
            <PropertyControl control={{ key: 'w', label: '宽度', kind: 'number', min: 4, step: 1, suffix: 'px' }} value={Math.round(el.w)} onChange={(v) => st.patchGeometry(el.id, { w: Math.max(4, Math.round(v)) })} />
          </label>
          <label className="geo-cell">
            <span>高 H</span>
            <PropertyControl control={{ key: 'h', label: '高度', kind: 'number', min: 4, step: 1, suffix: 'px' }} value={Math.round(el.h)} onChange={(v) => st.patchGeometry(el.id, { h: Math.max(4, Math.round(v)) })} />
          </label>
        </div>
        <div className="ctrl-row">
          <label>旋转</label>
          <PropertyControl control={{ key: 'rotation', label: '旋转', kind: 'slider', min: -180, max: 180, step: 1, suffix: '°' }} value={Math.round(el.rotation)} onChange={(v) => st.patchGeometry(el.id, { rotation: v })} />
        </div>
        <div className="ctrl-row">
          <label>不透明度</label>
          <PropertyControl
            control={{ key: 'opacity', label: '不透明度', kind: 'slider', min: 0, max: 100, step: 1, suffix: '%' }}
            value={Math.round((el.opacity ?? 1) * 100)}
            onChange={(v) => st.patchGeometry(el.id, { opacity: Math.max(0, Math.min(1, v / 100)) })}
          />
        </div>
      </div>

      {groups.map((grp) => (
        <div className="insp-group" key={grp.name}>
          <div className="insp-group-title"><span>{grp.name}</span></div>
          {grp.controls.map((c) => {
            const isInline = c.kind === 'toggle' || c.kind === 'icon'
            return (
              <div className={`ctrl-row${c.kind === 'toggle' ? ' is-inline' : ''}${c.kind === 'icon' ? ' is-icon' : ''}`} key={c.key}>
                <label>{c.label}</label>
                <PropertyControl control={c} value={el.props[c.key]} onChange={(v) => st.updateProp(el.id, c.key, v)} />
                {c.kind === 'icon' && <span className="ctrl-current-icon">当前：{c.key === 'icon' && el.props[c.key] && typeof el.props[c.key] === 'string' ? el.props[c.key] : el.props[c.key]}</span>}
              </div>
            )
          })}
        </div>
      ))}

      {(raw.type === 'group' || raw.layout || directChildren.length > 0) && (
        <div className="insp-group layout-group" data-layout-panel>
          <div className="insp-group-title"><span>自动布局与容器</span></div>
          {raw.type === 'group' && !raw.isMaster && (
            <div className="multi-action-row" style={{ marginBottom: 8 }}>
              <button type="button" data-ungroup onClick={() => { st.ungroupSelected(); st.notify('已解除编组，子项恢复自由定位', 'success') }}><b>⇱</b> 解除编组</button>
              <button type="button" onClick={() => { st.duplicateSelected() }}><b>⧉</b> 复制整组</button>
            </div>
          )}
          {!raw.layout ? (
            <>
              <p className="ctrl-hint">把子项交给布局器：改文字或尺寸后，下面的兄弟会自动让位、间距保持一致。</p>
              <div className="multi-action-row">
                <button type="button" onClick={() => st.setLayout(raw.id, { ...defaultAutoLayout('horizontal') }, null)}>⇥ 横向排列</button>
                <button type="button" onClick={() => st.setLayout(raw.id, { ...defaultAutoLayout('vertical') }, null)}>⇣ 纵向排列</button>
              </div>
            </>
          ) : (() => {
            const L = raw.layout
            const update = (patch: Partial<AutoLayoutDef>, key?: string) => st.setLayout(raw.id, patch, `layout:${raw.id}:${key || Object.keys(patch).join(',')}`)
            const padKeys = ['上', '右', '下', '左'] as const
            return (
              <>
                <div className="layout-field">
                  <label>排列方向</label>
                  <div className="seg-mini">
                    <button type="button" className={L.direction === 'horizontal' ? 'is-active' : ''} onClick={() => update({ direction: 'horizontal' }, 'dir')}>⇥ 横向</button>
                    <button type="button" className={L.direction === 'vertical' ? 'is-active' : ''} onClick={() => update({ direction: 'vertical' }, 'dir')}>⇣ 纵向</button>
                  </div>
                </div>
                <div className="layout-field">
                  <label>子项间距 <b>{L.gap}px</b></label>
                  <input type="range" min={0} max={80} step={1} value={L.gap} onChange={(e) => update({ gap: Number(e.target.value) }, 'gap')} aria-label="自动布局间距" />
                </div>
                <div className="layout-field">
                  <label>内边距 <i>上 · 右 · 下 · 左</i></label>
                  <div className="layout-padding-grid">
                    {padKeys.map((name, i) => (
                      <label key={name}><span>{name}</span><input type="number" min={0} max={200} value={L.padding[i]} onChange={(e) => { const p = [...L.padding] as [number, number, number, number]; p[i] = Math.max(0, Math.min(200, Number(e.target.value) || 0)); update({ padding: p }, `pad${i}`) }} /></label>
                    ))}
                  </div>
                </div>
                <div className="layout-two">
                  <div className="layout-field">
                    <label>主轴对齐</label>
                    <select value={L.justify} onChange={(e) => update({ justify: e.target.value as AutoLayoutDef['justify'] }, 'justify')} aria-label="主轴对齐">
                      <option value="start">起点</option><option value="center">居中</option><option value="end">终点</option><option value="spaceBetween">两端分布</option>
                    </select>
                  </div>
                  <div className="layout-field">
                    <label>交叉轴</label>
                    <select value={L.align} onChange={(e) => update({ align: e.target.value as AutoLayoutDef['align'] }, 'align')} aria-label="交叉轴对齐">
                      <option value="start">起点</option><option value="center">居中</option><option value="end">终点</option><option value="stretch">拉伸填满</option>
                    </select>
                  </div>
                </div>
                <div className="layout-status">
                  <label className="layout-hug"><input type="checkbox" checked={L.hug} onChange={(e) => update({ hug: e.target.checked }, 'hug')} /> 容器随内容自动包裹</label>
                  <button type="button" className="layout-remove" onClick={() => { st.setLayout(raw.id, null, null); st.notify('已移除自动布局，子项保持当前位置', 'success') }}>移除布局</button>
                </div>
                <p className="ctrl-hint">当前容器 {Math.round(raw.w)} × {Math.round(raw.h)}，包含 {directChildren.length} 个直接子项{L.hug ? '，尺寸由内容决定' : '，尺寸已固定'}。{L.hug ? '取消包裹后可拖动手柄调整固定尺寸，再用主轴 / 交叉轴对齐。' : ''}</p>
              </>
            )
          })()}
        </div>
      )}
      {raw.parentId && raw.parentId !== raw.id && (
        <div className="insp-group constraints-group" data-constraints-panel>
          <div className="insp-group-title"><span>约束 · 相对父容器</span></div>
          {parentEl?.layout ? (
            <p className="ctrl-hint">父容器「{parentEl.name}」已启用自动布局：位置由排列方向、间距和交叉轴自动控制，无需手动设置约束。</p>
          ) : (
            <>
              <div className="layout-two">
                <div className="layout-field"><label>水平约束</label>
                  <select aria-label="水平约束" value={raw.constraints?.h || 'left'} onChange={(e) => st.setConstraints(raw.id, { h: e.target.value as ElementConstraints['h'] })}>
                    <option value="left">靠左固定</option><option value="right">靠右固定</option><option value="leftRight">左右拉伸</option><option value="center">水平居中</option><option value="scale">按比例缩放</option>
                  </select>
                </div>
                <div className="layout-field"><label>垂直约束</label>
                  <select aria-label="垂直约束" value={raw.constraints?.v || 'top'} onChange={(e) => st.setConstraints(raw.id, { v: e.target.value as ElementConstraints['v'] })}>
                    <option value="top">靠上固定</option><option value="bottom">靠下固定</option><option value="topBottom">上下拉伸</option><option value="center">垂直居中</option><option value="scale">按比例缩放</option>
                  </select>
                </div>
              </div>
              <p className="ctrl-hint">选中外层编组并拖动边框手柄，子项会按这里的约束跟随拉伸或保持贴边。</p>
            </>
          )}
        </div>
      )}

      <div className="insp-group">
        <div className="insp-group-title"><span>图层操作</span></div>
        <div className="layer-ops">
          <button title="上移一层" onClick={() => st.moveLayer(el.id, 'up')}>
            <ArrowUp size={15} /> 上移
          </button>
          <button title="下移一层" onClick={() => st.moveLayer(el.id, 'down')}>
            <ArrowDown size={15} /> 下移
          </button>
          <button title="复制一个副本" onClick={() => st.duplicateSelected()}>
            <Copy size={14} /> 复制
          </button>
          <button title="删除元素" className="is-danger" onClick={() => st.deleteSelected()}>
            <Trash2 size={14} /> 删除
          </button>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------- 视效 Tab -------------------------------- */

function EffectTab() {
  const rawEl = useSelectedElement()
  const el = rawEl ? resolveComponentElement(rawEl) : null
  if (!el) {
    return (
      <EmptyState
        icon={<Sparkles size={22} strokeWidth={1.6} />}
        title="选中一个元素再挑质感"
        desc="视效只作用于单个图层。你也可以从左侧「视效」面板浏览完整的质感选择库。"
      />
    )
  }
  const active = EFFECT_MAP[el.fx && el.fx !== 'none' ? el.fx : 'none']
  return (
    <div className="insp-content effect-inspector">
      <div className={`fx-hero${active.id !== 'none' ? ' has-fx' : ''}`}>
        <div className="fx-hero-stage">
          <span className={`fx-demo fx-demo-lg${active.id !== 'none' ? ` fx-${active.id}` : ''}`}>
            <span className="lc-content">Aa</span>
          </span>
        </div>
        <div className="fx-hero-info">
          <span className="eyebrow-mini">当前视效 · {active.en}</span>
          <strong>{active.id === 'none' ? '原始质感' : active.name}</strong>
          <p>{active.description}</p>
        </div>
      </div>
      {active.id !== 'none' && (
        <div className="fx-strength-card">
          <div className="fx-strength-head">
            <span>视效强度</span>
            <b>{Math.round((el.fxStrength ?? 1) * 100)}%</b>
          </div>
          <div className="ctrl-slider">
            <input
              type="range"
              min={0.2}
              max={1.5}
              step={0.05}
              value={el.fxStrength ?? 1}
              style={{ ['--pct' as any]: `${Math.max(0, Math.min(100, (((el.fxStrength ?? 1) - 0.2) / 1.3) * 100))}%` }}
              onChange={(e) => useDesignStore.getState().setFxStrength(el.id, Number(e.target.value))}
            />
            <span className="ctrl-slider-val">{Math.round((el.fxStrength ?? 1) * 100)}<i>%</i></span>
          </div>
          <p className="ctrl-hint">建议用途：{active.tip}</p>
          <button className="mini-ghost-btn fx-reset-btn" onClick={() => applyEffectToSelected(EFFECT_MAP.none)}>
            还原原始质感
          </button>
        </div>
      )}
      <div className="fx-insp-head">
        <span>全部视效</span>
        <i>单击即应用 · 共 {EFFECTS.length - 1} 种</i>
      </div>
      <EffectGroups />
      <div className="fx-note">
        <Sparkles size={13} />
        <span>带小圆点的视效含持续动效；系统开启「减少动态效果」时会自动静止。</span>
      </div>
    </div>
  )
}

/* -------------------------------- 交互 Tab -------------------------------- */

const ACTION_OPTIONS: { value: InteractionAction; label: string; hint?: string }[] = [
  { value: 'none', label: '无交互（仅展示）' },
  { value: 'navigate', label: '跳转到另一个页面' },
  { value: 'toast', label: '弹出轻提示 Toast' },
  { value: 'url', label: '打开外部链接' },
  { value: 'toggleVisibility', label: '切换某个图层的显示 / 隐藏' },
  { value: 'openOverlay', label: '打开弹窗 / 抽屉浮层' },
  { value: 'closeOverlay', label: '关闭当前弹窗 / 抽屉' },
  { value: 'setVariable', label: '设置变量值' },
  { value: 'toggleVariable', label: '切换布尔变量（取反）' },
]

const TRIGGERS: { value: NonNullable<Interaction['trigger']>; label: string; icon: string }[] = [
  { value: 'click', label: '单击', icon: '☝' },
  { value: 'doubleClick', label: '双击', icon: '⚡' },
  { value: 'hover', label: '悬停', icon: '✦' },
  { value: 'longPress', label: '长按', icon: '◷' },
]

const TRANSITIONS: { value: NonNullable<Interaction['transition']>; label: string }[] = [
  { value: 'none', label: '无动画 · 立即切换' },
  { value: 'fade', label: '淡入淡出 Fade' },
  { value: 'slideLeft', label: '从右滑入 Slide Left' },
  { value: 'slideRight', label: '从左滑入 Slide Right' },
  { value: 'slideUp', label: '从下升起 Slide Up' },
  { value: 'zoom', label: '缩放进入 Zoom' },
  { value: 'flip', label: '3D 翻转 Flip' },
]

const OVERLAY_MODES: { value: NonNullable<Interaction['overlayMode']>; label: string }[] = [
  { value: 'modal', label: '居中弹窗 Modal' },
  { value: 'drawerRight', label: '右侧抽屉' },
  { value: 'drawerLeft', label: '左侧抽屉' },
  { value: 'drawerBottom', label: '底部上拉抽屉' },
]

const CONDITION_OPS: { value: NonNullable<NonNullable<Interaction['condition']>['op']>; label: string }[] = [
  { value: 'eq', label: '等于' },
  { value: 'neq', label: '不等于' },
  { value: 'gt', label: '大于' },
  { value: 'lt', label: '小于' },
  { value: 'contains', label: '包含文本' },
  { value: 'truthy', label: '为真 / 有内容' },
  { value: 'falsy', label: '为假 / 为空' },
]

function actionLabel(a?: InteractionAction): string {
  switch (a) {
    case 'navigate': return '跳转页面'
    case 'toast': return '轻提示'
    case 'url': return '打开链接'
    case 'toggleVisibility': return '切换显隐'
    case 'openOverlay': return '打开浮层'
    case 'closeOverlay': return '关闭浮层'
    case 'setVariable': return '写入变量'
    case 'toggleVariable': return '变量取反'
    default: return '暂无交互'
  }
}

function triggerLabel(t?: Interaction['trigger']): string {
  return TRIGGERS.find((x) => x.value === (t || 'click'))?.label || '单击'
}

/** 项目变量管理器：可随时增删改、设定类型与初始值 */
function VariableManager() {
  const project = useCurrentProject()
  const st = useDesignStore.getState()
  if (!project) return null
  const vars = project.variables || []
  return (
    <div className="var-manager" data-variable-manager>
      <div className="var-manager-head">
        <div><strong>项目变量</strong><i>{vars.length}</i></div>
        <button type="button" onClick={() => st.addVariable()} data-add-variable>＋ 新建变量</button>
      </div>
      <p className="var-manager-hint">变量在原型演示开始时取初始值；交互里可以写入 / 取反，也可作为条件或文本绑定的数据源。</p>
      {vars.length === 0 && <div className="var-empty">还没有变量。例如新建一个布尔值「已登录」，用它控制按钮文案或条件跳转。</div>}
      {vars.map((v) => (
        <div key={v.id} className="var-row" data-variable-row={v.id}>
          <div className="var-row-top">
            <input className="var-name" aria-label="变量名称" value={v.name} onChange={(e) => st.updateVariable(v.id, { name: e.target.value })} />
            <select aria-label="变量类型" value={v.type} onChange={(e) => { const type = e.target.value as VariableDef['type']; st.updateVariable(v.id, { type, initial: type === 'boolean' ? true : type === 'number' ? 0 : '' }) }}>
              <option value="text">文本</option><option value="number">数字</option><option value="boolean">布尔</option>
            </select>
            <button type="button" className="var-del" title="删除变量" aria-label="删除变量" onClick={() => st.deleteVariable(v.id)}>×</button>
          </div>
          <label className="var-initial">
            <span>初始值</span>
            {v.type === 'boolean' ? (
              <select aria-label="初始值" value={String(v.initial)} onChange={(e) => st.updateVariable(v.id, { initial: e.target.value === 'true' })}><option value="true">true · 真</option><option value="false">false · 假</option></select>
            ) : (
              <input aria-label="初始值" type={v.type === 'number' ? 'number' : 'text'} value={String(v.initial)} onChange={(e) => st.updateVariable(v.id, { initial: v.type === 'number' ? Number(e.target.value) || 0 : e.target.value })} />
            )}
          </label>
          <code>{`{{${v.name}}}`}</code>
        </div>
      ))}
    </div>
  )
}

function InteractionTab() {
  const el = useSelectedElement()
  const page = useCurrentPage()
  const project = useCurrentProject()
  if (!el || !page || !project) {
    return (
      <div className="insp-content inter-inspector">
        <EmptyState icon={<Zap size={22} strokeWidth={1.6} />} title="让设计动起来" desc="选中任意图层，配置单击、双击、悬停或长按后的反馈。没有选中元素时也可以在下方管理项目变量。" />
        <VariableManager />
      </div>
    )
  }
  const st = useDesignStore.getState()
  const it: Interaction = el.interaction || { action: 'none' }
  const action = it.action || 'none'
  const trigger = it.trigger || 'click'
  const variables = project.variables || []
  const otherPages = project.pages.filter((p) => p.id !== page.id)
  const layerTargets = page.elements.filter((e) => e.id !== el.id && !e.hidden)
  const overlayTargets = page.elements.filter((e) => e.id !== el.id && !e.hidden && (e.type === 'group' || e.parentId === undefined))
  const targetPage = project.pages.find((p) => p.id === it.pageId) || otherPages[0] || project.pages[0]
  const targetLayer = page.elements.find((e) => e.id === it.targetId)
  const effective = resolveComponentElement(el)
  const canBindText = typeof effective.props?.text === 'string'

  const update = (patch: Partial<Interaction>, coalesce: boolean) => {
    const next: Interaction = { ...it, ...patch }
    if (next.action === 'none') { st.setInteraction(el.id, undefined, null); return }
    if (!next.trigger) next.trigger = 'click'
    st.setInteraction(el.id, next, coalesce ? `inter:${el.id}` : null)
  }

  const changeTrigger = (t: NonNullable<Interaction['trigger']>) => {
    if (action === 'none') return
    update({ trigger: t }, false)
  }

  const changeAction = (next: InteractionAction) => {
    if (next === 'none') { st.setInteraction(el.id, undefined, null); return }
    if (next === 'navigate') update({ action: next, pageId: otherPages[0]?.id || project.pages[0]?.id, transition: it.transition || 'slideLeft', duration: it.duration || 360 }, false)
    else if (next === 'toast') update({ action: next, message: it.message || '操作成功 ✨' }, false)
    else if (next === 'url') update({ action: next, url: it.url || 'https://' }, false)
    else if (next === 'toggleVisibility') update({ action: next, targetId: layerTargets[0]?.id }, false)
    else if (next === 'openOverlay') update({ action: next, targetId: overlayTargets.find((e) => e.type === 'group')?.id || overlayTargets[0]?.id, overlayMode: it.overlayMode || 'modal', duration: it.duration || 300 }, false)
    else if (next === 'closeOverlay') update({ action: next }, false)
    else if (next === 'setVariable') update({ action: next, variableId: it.variableId || variables[0]?.id, value: it.value ?? String(variables[0]?.initial ?? '') }, false)
    else if (next === 'toggleVariable') update({ action: next, variableId: it.variableId || variables.find((v) => v.type === 'boolean')?.id || variables[0]?.id }, false)
  }

  const summary =
    action === 'navigate'
      ? `${triggerLabel(trigger)}后，以「${TRANSITIONS.find((x) => x.value === (it.transition || 'slideLeft'))?.label}」转场到「${targetPage?.name || '未知页面'}」`
      : action === 'toast' ? `${triggerLabel(trigger)}后弹出提示「${it.message || '…'}」`
      : action === 'url' ? `${triggerLabel(trigger)}后在新标签打开 ${it.url || '（未填写链接）'}`
      : action === 'toggleVisibility' ? `${triggerLabel(trigger)}后切换「${targetLayer?.name || '未选择图层'}」显隐`
      : action === 'openOverlay' ? `${triggerLabel(trigger)}后以「${OVERLAY_MODES.find((x) => x.value === (it.overlayMode || 'modal'))?.label}」打开「${targetLayer?.name || '未选择浮层'}」`
      : action === 'closeOverlay' ? `${triggerLabel(trigger)}后关闭当前打开的弹窗 / 抽屉`
      : action === 'setVariable' ? `${triggerLabel(trigger)}后把变量「${variables.find((v) => v.id === it.variableId)?.name || '未选择'}」设为「${it.value ?? ''}」`
      : action === 'toggleVariable' ? `${triggerLabel(trigger)}后把布尔变量「${variables.find((v) => v.id === it.variableId)?.name || '未选择'}」取反`
      : '这个元素目前只用于展示，没有交互反馈'
  const cond = it.condition

  return (
    <div className="insp-content inter-inspector">
      <div className="inter-head">
        <span className="insp-el-ico"><Zap size={18} strokeWidth={1.8} /></span>
        <div><strong>高级交互</strong><p>为「{el.name}」配置触发方式、条件与反馈，全程零代码。</p></div>
      </div>

      <div className="inter-block">
        <label className="inter-label">触发方式</label>
        <div className="trigger-grid" role="group" aria-label="触发方式">
          {TRIGGERS.map((t) => (
            <button key={t.value} type="button" data-trigger={t.value} title={t.value === 'longPress' ? '按住约 600ms 触发' : t.label} className={`trigger-btn${trigger === t.value && action !== 'none' ? ' is-active' : ''}`} disabled={action === 'none'} onClick={() => changeTrigger(t.value)}>
              <i>{t.icon}</i><span>{t.label}</span>
            </button>
          ))}
        </div>
        {action === 'none' && <p className="ctrl-hint">先在下面选择一个执行动作，再挑由单击、双击、悬停或长按触发。</p>}
      </div>

      <div className="inter-block">
        <label className="inter-label">执行动作</label>
        <div className="inter-actions">
          {ACTION_OPTIONS.map((o) => (
            <button key={o.value} type="button" data-action={o.value} className={`inter-action${action === o.value ? ' is-active' : ''}`} onClick={() => changeAction(o.value)}>
              <span className="inter-radio"><i /></span>{o.label}
            </button>
          ))}
        </div>
      </div>

      {action === 'navigate' && (
        <div className="inter-block inter-detail anim-rise-fast">
          <label className="inter-label">目标页面</label>
          <div className="ctrl-select-wrap"><select className="ctrl-select" value={targetPage?.id || ''} onChange={(e) => update({ pageId: e.target.value }, false)}>{project.pages.map((p) => <option key={p.id} value={p.id}>{p.name}{p.id === page.id ? '（当前页）' : ''}</option>)}</select></div>
          <label className="inter-label inter-sub-label">转场动画</label>
          <div className="ctrl-select-wrap"><select className="ctrl-select" aria-label="转场动画" value={it.transition || 'slideLeft'} onChange={(e) => update({ transition: e.target.value as NonNullable<Interaction['transition']> }, false)}>{TRANSITIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
          <div className="anim-duration-row"><span>动画时长</span><input type="range" min={120} max={1200} step={20} value={it.duration || 360} onChange={(e) => update({ duration: Number(e.target.value) }, true)} aria-label="转场动画时长" /><b>{it.duration || 360}ms</b></div>
          <p className="ctrl-hint">演示时{triggerLabel(trigger)}「{el.name}」会播放所选转场。</p>
        </div>
      )}

      {action === 'toast' && (
        <div className="inter-block inter-detail">
          <label className="inter-label">提示文字</label>
          <textarea className="ctrl-textarea" rows={3} value={it.message || ''} placeholder="输入单击后显示的内容…" onChange={(e) => update({ message: e.target.value }, true)} />
          <p className="ctrl-hint">提示会在演示画面底部出现约 2.6 秒。</p>
        </div>
      )}
      {action === 'url' && (
        <div className="inter-block inter-detail">
          <label className="inter-label">链接地址</label>
          <input className="ctrl-input" type="text" value={it.url || ''} placeholder="https://example.com" spellCheck={false} onChange={(e) => update({ url: e.target.value }, true)} />
          <p className="ctrl-hint">仅支持 http / https 链接，演示时会在新标签页打开。</p>
        </div>
      )}
      {action === 'toggleVisibility' && (
        <div className="inter-block inter-detail">
          <label className="inter-label">目标图层</label>
          {layerTargets.length > 0 ? <div className="ctrl-select-wrap"><select className="ctrl-select" value={targetLayer?.id || ''} onChange={(e) => update({ targetId: e.target.value }, false)}>{layerTargets.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></div> : <p className="ctrl-hint">当前页面没有其他可见图层。</p>}
          <p className="ctrl-hint">每触发一次，目标图层就在显示与隐藏之间切换。</p>
        </div>
      )}
      {action === 'openOverlay' && (
        <div className="inter-block inter-detail">
          <label className="inter-label">浮层目标图层 <i>推荐使用编组或独立的卡片作为浮层</i></label>
          {overlayTargets.length > 0 ? <div className="ctrl-select-wrap"><select className="ctrl-select" aria-label="浮层目标图层" value={it.targetId || ''} onChange={(e) => update({ targetId: e.target.value }, false)}>{overlayTargets.map((l) => <option key={l.id} value={l.id}>{l.name}{l.type === 'group' ? '（含子图层）' : ''}</option>)}</select></div> : <p className="ctrl-hint">当前页没有可用作浮层的其他图层。</p>}
          <label className="inter-label inter-sub-label">出现方式</label>
          <div className="overlay-mode-grid">{OVERLAY_MODES.map((m) => <button key={m.value} type="button" data-overlay-mode={m.value} className={((it.overlayMode || 'modal') === m.value) ? 'is-active' : ''} onClick={() => update({ overlayMode: m.value }, false)}>{m.label}</button>)}</div>
          <div className="anim-duration-row"><span>动画时长</span><input type="range" min={120} max={900} step={20} value={it.duration || 300} onChange={(e) => update({ duration: Number(e.target.value) }, true)} aria-label="浮层动画时长" /><b>{it.duration || 300}ms</b></div>
          <p className="ctrl-hint">目标图层（含其子层）平时不显示，触发后作为带遮罩的弹窗或抽屉出现；遮罩和「关闭当前弹窗 / 抽屉」动作都能关闭它。</p>
        </div>
      )}
      {action === 'closeOverlay' && <div className="inter-block inter-detail"><p className="ctrl-hint">把这个动作绑到浮层里的取消、关闭或确认按钮上即可收起当前弹窗 / 抽屉。</p></div>}
      {(action === 'setVariable' || action === 'toggleVariable') && (
        <div className="inter-block inter-detail">
          <label className="inter-label">目标变量</label>
          {variables.length === 0 ? <p className="ctrl-hint">还没有变量，请先在下方「项目变量」新建一个。</p> : <div className="ctrl-select-wrap"><select className="ctrl-select" aria-label="目标变量" value={it.variableId || ''} onChange={(e) => { const v = variables.find((x) => x.id === e.target.value); update({ variableId: e.target.value, ...(action === 'setVariable' ? { value: action === 'setVariable' ? String(v?.initial ?? '') : it.value } : {}) }, false) }}>{variables.map((v) => <option key={v.id} value={v.id}>{v.name} · {v.type === 'text' ? '文本' : v.type === 'number' ? '数字' : '布尔'} = {String(v.initial)}</option>)}</select></div>}
          {action === 'setVariable' && variables.length > 0 && (() => { const v = variables.find((x) => x.id === it.variableId) || variables[0]; return (<><label className="inter-label inter-sub-label">写入的值</label>{v.type === 'boolean' ? <select className="ctrl-select" value={it.value || 'false'} onChange={(e) => update({ value: e.target.value }, false)}><option value="true">true · 真</option><option value="false">false · 假</option></select> : <input className="ctrl-input" type={v.type === 'number' ? 'number' : 'text'} value={it.value ?? ''} placeholder={v.type === 'number' ? '输入数字…' : '输入文本…'} onChange={(e) => update({ value: e.target.value }, true)} />}</>) })()}
          <p className="ctrl-hint">{action === 'toggleVariable' ? '若变量是布尔值会 true ↔ false 切换；数字 0 ↔ 1；文本在空与非空之间切换。' : '新值会立即写入原型运行状态，并更新所有绑定了该变量的文本。'}</p>
        </div>
      )}

      {action !== 'none' && variables.length > 0 && (
        <div className="inter-block condition-block" data-condition-block>
          <label className="condition-toggle"><input type="checkbox" checked={!!cond} onChange={(e) => update({ condition: e.target.checked ? { variableId: variables[0].id, op: 'eq', value: String(variables[0].initial) } : undefined }, false)} /><span>满足条件才执行</span><i>条件分支</i></label>
          {cond && (() => {
            const v = variables.find((x) => x.id === cond.variableId) || variables[0]
            const needsValue = cond.op !== 'truthy' && cond.op !== 'falsy'
            return (
              <div className="condition-editor">
                <span className="condition-if">当</span>
                <select aria-label="条件变量" value={cond.variableId} onChange={(e) => update({ condition: { ...cond, variableId: e.target.value, value: String(variables.find((x) => x.id === e.target.value)?.initial ?? '') } }, false)}>{variables.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
                <select aria-label="条件运算符" value={cond.op} onChange={(e) => update({ condition: { ...cond, op: e.target.value as NonNullable<typeof cond.op> } }, false)}>{CONDITION_OPS.map((op) => <option key={op.value} value={op.value}>{op.label}</option>)}</select>
                {needsValue && (v.type === 'boolean' ? <select aria-label="条件比较值" value={cond.value ?? 'true'} onChange={(e) => update({ condition: { ...cond, value: e.target.value } }, false)}><option value="true">true</option><option value="false">false</option></select> : <input aria-label="条件比较值" type={v.type === 'number' ? 'number' : 'text'} value={cond.value ?? ''} onChange={(e) => update({ condition: { ...cond, value: e.target.value } }, true)} />)}
                <span className="condition-then">时执行</span>
              </div>
            )
          })()}
        </div>
      )}

      {variables.length > 0 && canBindText && (
        <div className="inter-block binding-block" data-binding-block>
          <label className="inter-label">文本绑定变量 <i>当前显示：{effective.props.text}</i></label>
          <div className="ctrl-select-wrap"><select className="ctrl-select" aria-label="文本绑定变量" value={el.bindings?.text || ''} onChange={(e) => st.setBinding(el.id, 'text', e.target.value || undefined)}><option value="">不绑定（显示固定文案）</option>{variables.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></div>
          <p className="ctrl-hint">绑定后文字随变量实时更新；也可以直接在文案里写 <code>{'{{变量名}}'}</code> 插值。</p>
        </div>
      )}

      <div className="inter-preview">
        <div className="inter-preview-flow">
          <span className="inter-node"><MousePointerClick size={13} /> {el.name}</span>
          <ArrowRight size={13} />
          <span className={`inter-node is-result${action === 'none' ? ' is-muted' : ''}`}>
            {action === 'navigate' ? <FileText size={13} /> : action === 'toast' ? <MessageCircle size={13} /> : action === 'url' ? <Globe size={13} /> : <span className="inter-dot" />}
            {actionLabel(action)}
          </span>
        </div>
        <p>{cond ? `仅当条件满足时：` : ''}{summary}</p>
      </div>

      {action !== 'none' && <button className="mini-ghost-btn inter-clear" onClick={() => st.setInteraction(el.id, undefined, null)}>清除这个交互</button>}
      <button className="inter-go-prototype" onClick={() => st.setMode('prototype')}><Workflow size={15} />进入原型模式体验<ArrowRight size={14} /></button>
      <VariableManager />
    </div>
  )
}
