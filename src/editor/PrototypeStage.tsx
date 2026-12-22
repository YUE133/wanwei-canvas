import { MousePointerClick, PenLine, RotateCcw, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ElementView } from '../lowcode/ElementView'
import { resolveComponentElement } from '../lowcode/components'
import { descendantIds, isDescendant } from '../lowcode/layout'
import { coerceVariable, evalCondition, formatVariable, initialVariables, resolveRuntimeElement, toggleVariableValue } from '../lowcode/runtime'
import type { RuntimeVars } from '../lowcode/runtime'
import { fontStack } from '../lowcode/shared'
import { getTheme } from '../lowcode/themes'
import type { DesignElement, Interaction, TransitionKind } from '../lowcode/types'
import { useCurrentProject, useDesignStore } from '../store/useDesignStore'

interface OverlayState {
  rootId: string
  mode: NonNullable<Interaction['overlayMode']>
  duration: number
  seq: number
}

/** 可点击原型播放器：声明式交互、变量、条件、浮层抽屉与转场动画共用一份运行时 */
export function PrototypeStage() {
  const project = useCurrentProject()
  const startPageId = useDesignStore((s) => s.currentPageId)
  const [pageId, setPageId] = useState(startPageId || '')
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const [overlay, setOverlay] = useState<OverlayState | null>(null)
  const [anim, setAnim] = useState<{ kind: TransitionKind; duration: number; seq: number }>({ kind: 'none', duration: 300, seq: 0 })
  const [variables, setVariables] = useState<RuntimeVars>(() => initialVariables(project?.variables || []))
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [vp, setVp] = useState({ w: 0, h: 0 })
  const toastSeq = useRef(0)
  const overlaySeq = useRef(0)

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => setVp({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
      if (holdTimer.current) clearTimeout(holdTimer.current)
    }
  }, [])

  const showToast = useCallback((message: string) => {
    toastSeq.current += 1
    setToast({ id: toastSeq.current, message: message || '操作成功' })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const page = project?.pages.find((p) => p.id === pageId) || project?.pages[0]
  const varDefs = project?.variables || []

  /** 引用了 openOverlay 的图层及其后代：默认不在主页面显示，只在浮层打开时渲染 */
  const overlayRoots = useMemo(() => {
    if (!page) return new Set<string>()
    const refs = new Set<string>()
    for (const e of page.elements) if (e.interaction?.action === 'openOverlay' && e.interaction.targetId && page.elements.some((x) => x.id === e.interaction!.targetId)) refs.add(e.interaction.targetId!)
    return refs
  }, [page])
  const overlayOwned = useCallback((el: DesignElement) => {
    if (overlayRoots.has(el.id)) return true
    for (const root of overlayRoots) if (isDescendant(page?.elements || [], el.id, root)) return true
    return false
  }, [overlayRoots, page])

  const hotspots = useMemo(() => {
    if (!page) return 0
    return page.elements.filter((e) => !e.hidden && !hiddenIds.has(e.id) && e.interaction && e.interaction.action !== 'none').length
  }, [page, hiddenIds])

  if (!project || !page) {
    return <div className="proto-stage"><div className="proto-empty">当前项目还没有可演示的页面</div></div>
  }

  const scale = vp.w && vp.h ? Math.min((vp.w - 120) / page.width, (vp.h - 150) / page.height, 1.04) : 0.8
  const isStart = page.id === startPageId
  const themeFont = getTheme(page.themeId).fontFamily || 'sans'
  const forceFont = themeFont !== 'sans'

  const clearHold = () => {
    if (holdTimer.current) { clearTimeout(holdTimer.current); holdTimer.current = null }
  }

  /** 执行交互动作：先判断可选条件，再写入变量 / 开关浮层 / 页面转场等 */
  const runAction = (el: DesignElement, it: Interaction | undefined) => {
    if (!it || it.action === 'none') return
    if (!evalCondition(it.condition, variables, varDefs)) return
    if (it.action === 'navigate') {
      const target = project.pages.find((p) => p.id === it.pageId)
      if (!target) { showToast('目标页面不存在，请在交互面板重新选择'); return }
      if (target.id !== page.id) { setHiddenIds(new Set()); setToast(null); setOverlay(null) }
      setAnim({ kind: it.transition || 'none', duration: Math.max(80, it.duration || 360), seq: Date.now() })
      setPageId(target.id)
    } else if (it.action === 'toast') {
      showToast(it.message || '操作成功')
    } else if (it.action === 'url') {
      const url = (it.url || '').trim()
      if (!/^https?:\/\//i.test(url)) { showToast('链接地址无效，请使用 http:// 或 https:// 开头'); return }
      window.open(url, '_blank', 'noopener,noreferrer')
    } else if (it.action === 'toggleVisibility' && it.targetId) {
      setHiddenIds((prev) => {
        const next = new Set(prev)
        if (next.has(it.targetId!)) next.delete(it.targetId!)
        else next.add(it.targetId!)
        return next
      })
    } else if (it.action === 'openOverlay' && it.targetId) {
      if (!page.elements.some((e) => e.id === it.targetId)) { showToast('浮层目标图层不存在'); return }
      overlaySeq.current += 1
      setOverlay({ rootId: it.targetId, mode: it.overlayMode || 'modal', duration: Math.max(80, it.duration || 300), seq: overlaySeq.current })
    } else if (it.action === 'closeOverlay') {
      setOverlay(null)
    } else if (it.action === 'setVariable' && it.variableId) {
      const def = varDefs.find((d) => d.id === it.variableId)
      const val = coerceVariable(def, it.value)
      setVariables((prev) => ({ ...prev, [it.variableId!]: val }))
    } else if (it.action === 'toggleVariable' && it.variableId) {
      const def = varDefs.find((d) => d.id === it.variableId)
      setVariables((prev) => ({ ...prev, [it.variableId!]: toggleVariableValue(def, prev[it.variableId!]) }))
    }
  }

  const triggerOf = (it?: Interaction) => it?.trigger || 'click'
  const fire = (el: DesignElement, wanted: NonNullable<Interaction['trigger']>) => {
    const it = el.interaction
    if (!it || it.action === 'none') return
    if (triggerOf(it) !== wanted) return
    runAction(el, it)
  }

  /** 渲染前解析变量绑定与 {{插值}}；组件实例先合成母版/变体/本地覆盖再解析 */
  const runtimeEl = (el: DesignElement): DesignElement => {
    const effective = resolveComponentElement(el)
    const resolved = resolveRuntimeElement(effective, variables, varDefs)
    if (effective !== el && resolved !== effective) return { ...resolved, id: el.id, componentId: el.componentId, isMaster: false, variantId: el.variantId, interaction: el.interaction }
    return resolved
  }

  const interactiveProps = (el: DesignElement) => ({
    interactive: true,
    onClick: () => fire(el, 'click'),
    onDoubleClick: () => fire(el, 'doubleClick'),
    onPointerEnter: () => fire(el, 'hover'),
    onPointerLeave: () => clearHold(),
    onPointerDown: () => {
      clearHold()
      const it = el.interaction
      if (it && it.action !== 'none' && triggerOf(it) === 'longPress') holdTimer.current = setTimeout(() => { holdTimer.current = null; runAction(el, it) }, 620)
    },
    onPointerUp: () => clearHold(),
  })

  const restart = () => {
    setPageId(startPageId || project.pages[0].id)
    setHiddenIds(new Set()); setToast(null); setOverlay(null); setAnim({ kind: 'none', duration: 300, seq: 0 })
    setVariables(initialVariables(project.variables || []))
  }

  const isProtoHidden = (el: DesignElement) => {
    if (hiddenIds.has(el.id)) return true
    for (const id of hiddenIds) if (isDescendant(page.elements, el.id, id)) return true
    return false
  }

  const overlayEls = overlay ? (() => {
    const root = page.elements.find((e) => e.id === overlay.rootId)
    if (!root) return []
    const ids = new Set([root.id, ...descendantIds(page.elements, root.id)])
    return page.elements.filter((e) => ids.has(e.id) && !e.hidden).map((e) => ({ ...e, x: e.x - root.x, y: e.y - root.y }))
  })() : []
  const overlayRoot = overlay ? page.elements.find((e) => e.id === overlay.rootId) : null

  return (
    <div className="proto-stage" ref={stageRef}>
      <div className="proto-orb proto-orb-a" />
      <div className="proto-orb proto-orb-b" />
      <div className="proto-info">
        <span className="proto-live-dot" />
        <b>原型演示</b>
        <i />
        <span>{project.name}</span>
        <em>{hotspots} 个可交互热点</em>
      </div>
      <div className="proto-tip">
        <MousePointerClick size={14} />
        <span>悬停 / 双击 / 长按也会按配置触发；顶部可查看变量实时值</span>
      </div>
      {varDefs.length > 0 && (
        <div className="proto-vars-live" data-proto-vars>
          <b>运行变量</b>
          {varDefs.map((v) => <span key={v.id} data-proto-var={v.id}><i>{v.name}</i><em>{formatVariable(variables[v.id])}</em></span>)}
        </div>
      )}

      <div className="proto-center">
        <div
          className={`proto-artboard${anim.kind !== 'none' ? ` proto-anim-${anim.kind}` : ''}`}
          key={`${page.id}-${anim.seq}`}
          data-proto-page={page.id}
          data-anim={anim.kind}
          data-theme-font={forceFont ? themeFont : undefined}
          style={{
            width: page.width,
            height: page.height,
            background: page.background,
            borderRadius: page.radius,
            transform: `scale(${scale})`,
            fontFamily: fontStack(themeFont),
            ['--lc-theme-font' as any]: fontStack(themeFont),
            ['--anim-ms' as any]: `${anim.duration}ms`,
            ['--proto-scale' as any]: scale,
          }}
        >
          {page.elements.map((raw) => {
            if (raw.hidden || isProtoHidden(raw) || overlayOwned(raw)) return null
            const el = runtimeEl(raw)
            return <ElementView key={el.id} element={el} mode="prototype" {...interactiveProps(el)} />
          })}

          {overlay && overlayRoot && (
            <div className={`proto-overlay-layer is-${overlay.mode}`} data-proto-overlay={overlay.mode} onClick={() => setOverlay(null)}>
              <div
                className={`proto-overlay-panel proto-overlay-in-${overlay.mode}`}
                data-overlay-root={overlay.rootId}
                style={{
                  width: overlayRoot.w, height: overlayRoot.h,
                  left: overlay.mode === 'drawerRight' ? page.width - overlayRoot.w : overlay.mode === 'drawerLeft' ? 0 : Math.round((page.width - overlayRoot.w) / 2),
                  top: overlay.mode === 'drawerBottom' ? page.height - overlayRoot.h : overlay.mode === 'modal' ? Math.round((page.height - overlayRoot.h) / 2) : 0,
                  animationDuration: `${overlay.duration}ms`,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {overlayEls.map((raw) => {
                  const el = runtimeEl(raw)
                  return <ElementView key={el.id} element={el} mode="prototype" {...interactiveProps(el)} />
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className="proto-toast" key={toast.id} role="status">
          <span><Sparkles size={15} /></span>{toast.message}
        </div>
      )}

      <div className="proto-dock">
        <button onClick={restart} title="回到起始页并重置所有状态"><RotateCcw size={14} />重新开始</button>
        <span className="proto-dock-sep" />
        <div className="proto-pages">
          {project.pages.map((p, i) => (
            <button key={p.id} className={`proto-page-dot${p.id === page.id ? ' is-active' : ''}`} title={`${p.name}${p.id === startPageId ? ' · 起始页' : ''}`} onClick={() => { setPageId(p.id); setHiddenIds(new Set()); setToast(null); setOverlay(null); setAnim({ kind: 'none', duration: 300, seq: 0 }) }}>
              <i>{i + 1}</i><span>{p.name}</span>
            </button>
          ))}
        </div>
        <span className="proto-dock-sep" />
        <button className="is-primary" onClick={() => useDesignStore.getState().setMode('design')} title="返回设计模式"><PenLine size={14} />返回设计</button>
      </div>
      {!isStart && <button className="proto-back-start" onClick={restart}>回到起始页</button>}
    </div>
  )
}
