import { Maximize2, Minus, Monitor, MousePointer2, Plus, Smartphone, Tablet } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { ElementView } from '../lowcode/ElementView'
import { MATERIAL_MAP } from '../lowcode/materials'
import { unionRect } from '../lowcode/layout'
import { fontStack } from '../lowcode/shared'
import { getTheme } from '../lowcode/themes'
import type { DesignElement, DesignPage } from '../lowcode/types'
import { useCurrentPage, useDesignStore } from '../store/useDesignStore'

type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
const HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

interface DragModel {
  kind: 'move' | 'resize'
  id: string
  /** 多选拖动时所有顶层目标及其起始几何 */
  targets?: { id: string; x: number; y: number; w: number; h: number }[]
  handle?: Handle
  startX: number
  startY: number
  origin: { x: number; y: number; w: number; h: number }
  zoom: number
  moved: boolean
}

interface Guides {
  v?: number
  h?: number
}

/** 智能吸附：返回修正后的坐标与命中的对齐线 */
function snapMove(
  nx: number,
  ny: number,
  w: number,
  h: number,
  page: DesignPage,
  id: string,
  zoom: number,
  exclude?: Set<string>,
): { x: number; y: number; v?: number; h?: number } {
  const threshold = 6 / zoom
  const others = page.elements.filter((e) => e.id !== id && !e.hidden && !(exclude && exclude.has(e.id)))
  const vt: number[] = [0, page.width / 2, page.width]
  const ht: number[] = [0, page.height / 2, page.height]
  for (const o of others) {
    vt.push(o.x, o.x + o.w / 2, o.x + o.w)
    ht.push(o.y, o.y + o.h / 2, o.y + o.h)
  }
  let vAdj = 0
  let vLine: number | undefined
  let vBest = threshold + 0.001
  for (const cand of [nx, nx + w / 2, nx + w]) {
    for (const t of vt) {
      const d = Math.abs(t - cand)
      if (d < vBest) {
        vBest = d
        vAdj = t - cand
        vLine = t
      }
    }
  }
  let hAdj = 0
  let hLine: number | undefined
  let hBest = threshold + 0.001
  for (const cand of [ny, ny + h / 2, ny + h]) {
    for (const t of ht) {
      const d = Math.abs(t - cand)
      if (d < hBest) {
        hBest = d
        hAdj = t - cand
        hLine = t
      }
    }
  }
  return { x: Math.round(nx + vAdj), y: Math.round(ny + hAdj), v: vLine, h: hLine }
}

export function CanvasArea() {
  const page = useCurrentPage()
  const selectedId = useDesignStore((s) => s.selectedId)
  const selectedIds = useDesignStore((s) => s.selectedIds)
  const selectionScope = useDesignStore((s) => s.selectionScope)
  const hoverId = useDesignStore((s) => s.hoverId)
  const zoom = useDesignStore((s) => s.zoom)
  const fitRequest = useDesignStore((s) => s.fitRequest)

  const viewportRef = useRef<HTMLDivElement>(null)
  const artboardRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragModel | null>(null)
  const [vp, setVp] = useState({ w: 0, h: 0 })
  const [guides, setGuides] = useState<Guides>({})
  const [dropReady, setDropReady] = useState(false)

  /* -------------------------- 视口尺寸与适应画布 -------------------------- */
  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const measure = () => setVp({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!page || vp.w === 0 || vp.h === 0) return
    const padX = 104
    const padY = 142
    const fit = Math.min((vp.w - padX) / page.width, (vp.h - padY) / page.height, 1.08)
    const z = Math.max(0.2, Math.round(fit * 100) / 100)
    useDesignStore.getState().setZoom(z)
    // 只在显式请求适应 / 切页 / 视口首次测量时触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitRequest, page?.id, vp.w > 0])

  /* --------------------------- Ctrl + 滚轮缩放 --------------------------- */
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        const st = useDesignStore.getState()
        st.setZoom(st.zoom + (e.deltaY > 0 ? -0.08 : 0.08))
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  /* ------------------------------ 拖拽手势 ------------------------------ */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current
      if (!d) return
      const screenDx = e.clientX - d.startX
      const screenDy = e.clientY - d.startY
      if (!d.moved && Math.hypot(screenDx, screenDy) < 3) return
      d.moved = true
      const st = useDesignStore.getState()
      const proj = st.projects.find((p) => p.id === st.currentProjectId)
      const pg = proj?.pages.find((p) => p.id === st.currentPageId)
      if (!pg) return
      const dx = screenDx / d.zoom
      const dy = screenDy / d.zoom

      if (d.kind === 'move') {
        let nx = d.origin.x + dx
        let ny = d.origin.y + dy
        const multi = (d.targets?.length || 0) > 1
        if (!e.altKey) {
          const exclude = new Set((d.targets || []).map((t) => t.id).concat(d.id))
          const snap = snapMove(nx, ny, d.origin.w, d.origin.h, pg, d.id, d.zoom, multi ? exclude : undefined)
          nx = snap.x
          ny = snap.y
          setGuides({ v: snap.v, h: snap.h })
        } else {
          setGuides({})
        }
        if (d.targets && d.targets.length > 1) {
          const deltaX = nx - d.origin.x
          const deltaY = ny - d.origin.y
          for (const t of d.targets) st.gesturePatch(t.id, { x: Math.round(t.x + deltaX), y: Math.round(t.y + deltaY) })
        } else {
          st.gesturePatch(d.id, { x: Math.round(nx), y: Math.round(ny) })
        }
        return
      }

      const handle = d.handle || 'se'
      const o = d.origin
      let x = o.x
      let y = o.y
      let w = o.w
      let h = o.h
      if (handle.includes('e')) w = o.w + dx
      if (handle.includes('s')) h = o.h + dy
      if (handle.includes('w')) {
        x = o.x + dx
        w = o.w - dx
      }
      if (handle.includes('n')) {
        y = o.y + dy
        h = o.h - dy
      }
      const MIN = 8
      if (w < MIN) {
        if (handle.includes('w')) x = o.x + o.w - MIN
        w = MIN
      }
      if (h < MIN) {
        if (handle.includes('n')) y = o.y + o.h - MIN
        h = MIN
      }
      // 按住 Shift 拖拽角点：等比缩放
      if (e.shiftKey && handle.length === 2 && o.w > 0 && o.h > 0) {
        const ratio = o.w / o.h
        if (Math.abs(w / o.w - 1) > Math.abs(h / o.h - 1)) {
          h = w / ratio
          if (handle.includes('n')) y = o.y + o.h - h
        } else {
          w = h * ratio
          if (handle.includes('w')) x = o.x + o.w - w
        }
      }
      st.gesturePatch(d.id, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) })
    }
    const onUp = () => {
      if (!dragRef.current) return
      dragRef.current = null
      setGuides({})
      useDesignStore.getState().endGesture()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  if (!page) return <div className="canvas-shell" />

  const selected = page.elements.find((e) => e.id === selectedId) || null
  const selectedEls = selectedIds.map((id) => page.elements.find((e) => e.id === id)).filter((e): e is DesignElement => !!e && !e.hidden)
  const hoveredRaw = page.elements.find((e) => e.id === hoverId && e.id !== selectedId) || null
  /** 层内选择：未进入某编组时，点组内子项应选中它最外层的祖先编组 */
  const resolveTarget = (el: DesignElement): DesignElement => {
    let cur: DesignElement | undefined = el
    const seen = new Set<string>()
    while (cur?.parentId && cur.parentId !== selectionScope && !seen.has(cur.parentId)) {
      seen.add(cur.parentId)
      const parent = page.elements.find((x) => x.id === cur!.parentId)
      if (!parent) break
      cur = parent
    }
    return cur || el
  }
  const hoverTarget = hoveredRaw ? resolveTarget(hoveredRaw) : null
  const hovered = hoverTarget && !selectedIds.includes(hoverTarget.id) ? hoverTarget : null

  const onElementPointerDown = (e: ReactPointerEvent<HTMLDivElement>, rawEl: DesignElement) => {
    if (e.button !== 0) return
    e.stopPropagation()
    const st = useDesignStore.getState()
    const target = resolveTarget(rawEl)
    st.setHover(null)
    // Ctrl / Cmd / Shift：切换多选，不立即开始拖动
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      e.preventDefault()
      st.toggleSelect(target.id)
      return
    }
    const alreadyInMulti = st.selectedIds.length > 1 && st.selectedIds.includes(target.id)
    if (!alreadyInMulti) st.selectExact(target.id, selectionScope)
    if (target.locked) return
    e.preventDefault()
    const live = useDesignStore.getState()
    const ids = alreadyInMulti ? live.selectedIds : [target.id]
    const targets = ids
      .map((id) => page.elements.find((x) => x.id === id))
      .filter((x): x is DesignElement => !!x && !x.locked)
      .map((x) => ({ id: x.id, x: x.x, y: x.y, w: x.w, h: x.h }))
    if (!targets.length) return
    dragRef.current = {
      kind: 'move',
      id: target.id,
      targets,
      startX: e.clientX,
      startY: e.clientY,
      origin: { x: target.x, y: target.y, w: target.w, h: target.h },
      zoom: live.zoom,
      moved: false,
    }
    live.beginGesture()
  }

  const onHandlePointerDown = (e: ReactPointerEvent<HTMLDivElement>, handle: Handle, el: DesignElement) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    if (el.locked) return
    const st = useDesignStore.getState()
    dragRef.current = {
      kind: 'resize',
      id: el.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origin: { x: el.x, y: el.y, w: el.w, h: el.h },
      zoom: st.zoom,
      moved: false,
    }
    st.beginGesture()
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDropReady(false)
    const type = e.dataTransfer.getData('application/x-wanwei-material') || e.dataTransfer.getData('text/plain')
    if (!type || !MATERIAL_MAP[type]) return
    const art = artboardRef.current
    if (!art) return
    const rect = art.getBoundingClientRect()
    const def = MATERIAL_MAP[type]
    const z = useDesignStore.getState().zoom
    const cx = (e.clientX - rect.left) / z
    const cy = (e.clientY - rect.top) / z
    let px = Math.round(cx - def.defaultSize.w / 2)
    let py = Math.round(cy - def.defaultSize.h / 2)
    px = Math.max(0, Math.min(Math.max(0, page.width - def.defaultSize.w), px))
    py = Math.max(0, Math.min(Math.max(0, page.height - def.defaultSize.h), py))
    useDesignStore.getState().addElement(type, px, py)
  }

  const scaledW = page.width * zoom
  const scaledH = page.height * zoom
  const stageW = Math.max(vp.w, scaledW + 140)
  const [vw, vh] = [page.width, page.height]
  // 有明确字体个性的主题（宋体 / 等宽 / 圆体）强制作用到所有物料，保证整套风格一致
  const themeFont = getTheme(page.themeId).fontFamily || 'sans'
  const forceFont = themeFont !== 'sans'
  const deviceIcon =
    page.device === 'mobile' ? <Smartphone size={13} /> : page.device === 'tablet' ? <Tablet size={13} /> : <Monitor size={13} />

  return (
    <div className="canvas-shell">
      <div
        className="canvas-viewport"
        ref={viewportRef}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('canvas-stage')) {
            useDesignStore.getState().select(null)
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'copy'
          if (!dropReady) setDropReady(true)
        }}
        onDragLeave={(e) => {
          if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setDropReady(false)
        }}
        onDrop={onDrop}
      >
        <div className="canvas-stage" style={{ width: stageW, minHeight: vp.h ? vp.h : undefined }}>
          <div className="artboard-wrap" style={{ width: scaledW, height: scaledH }}>
            <div className="page-meta" style={{ width: scaledW }}>
              <span className="page-meta-name">
                {deviceIcon}
                {page.name}
              </span>
              <span className="page-meta-size">
                {vw} × {vh}
              </span>
            </div>
            <div
              className={`artboard design-artboard${dropReady ? ' is-drop-target' : ''}`}
              ref={artboardRef}
              data-theme-font={forceFont ? themeFont : undefined}
              style={{
                width: page.width,
                height: page.height,
                background: page.background,
                borderRadius: page.radius,
                transform: `scale(${zoom})`,
                transformOrigin: '0 0',
                ...(forceFont ? { '--lc-theme-font': fontStack(themeFont) } : {}),
              } as CSSProperties}
              onPointerDown={(e) => {
                const t = e.target as HTMLElement
                if (t === e.currentTarget || t.classList.contains('page-clip')) useDesignStore.getState().select(null)
              }}
            >
              <div className="page-clip" style={{ borderRadius: page.radius }}>
                {page.elements.map((el) =>
                  el.hidden ? null : (
                    <ElementView
                      key={el.id}
                      element={el}
                      mode="design"
                      onPointerDown={(e) => onElementPointerDown(e, el)}
                      onDoubleClick={(e) => {
                        e.stopPropagation()
                        const st = useDesignStore.getState()
                        if (el.parentId) st.selectExact(el.id, el.parentId)
                      }}
                      onPointerEnter={() => {
                        if (!dragRef.current) useDesignStore.getState().setHover(el.id)
                      }}
                      onPointerLeave={() => {
                        const st = useDesignStore.getState()
                        if (st.hoverId === el.id) st.setHover(null)
                      }}
                    />
                  ),
                )}
              </div>

              {/* 对齐参考线 */}
              {guides.v !== undefined && <div className="snap-guide snap-guide-v" style={{ left: guides.v }} />}
              {guides.h !== undefined && <div className="snap-guide snap-guide-h" style={{ top: guides.h }} />}

              {/* 悬停提示 */}
              {hovered && !dragRef.current && (
                <div
                  className="hover-box"
                  style={{
                    left: hovered.x,
                    top: hovered.y,
                    width: hovered.w,
                    height: hovered.h,
                    transform: hovered.rotation ? `rotate(${hovered.rotation}deg)` : undefined,
                  }}
                />
              )}

              {/* 选中框：多选显示成员描边 + 选区包围框；单选保留八向手柄 */}
              {selectedEls.length > 1 ? (() => {
                const ub = unionRect(selectedEls)!
                return (
                  <>
                    {selectedEls.map((el) => (
                      <div
                        key={el.id}
                        className="selection-box is-multi-member"
                        style={{ left: el.x, top: el.y, width: el.w, height: el.h, transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined }}
                      />
                    ))}
                    <div className="multi-selection-box" data-multi-selection-box style={{ left: ub.x, top: ub.y, width: ub.w, height: ub.h }}>
                      <span className="multi-selection-tag">
                        <b>{selectedEls.length}</b> 个图层 · 拖动整体移动
                      </span>
                    </div>
                  </>
                )
              })() : selected && !selected.hidden && (
                <>
                  <div
                    className={`selection-box${selected.locked ? ' is-locked' : ''}${selected.type === 'group' ? ' is-container' : ''}${selected.layout ? ' has-auto-layout' : ''}`}
                    data-selection-kind={selected.layout ? 'auto-layout' : selected.type}
                    style={{
                      left: selected.x,
                      top: selected.y,
                      width: selected.w,
                      height: selected.h,
                      transform: selected.rotation ? `rotate(${selected.rotation}deg)` : undefined,
                    }}
                  >
                    {!selected.locked && !(selected.layout && selected.layout.hug) &&
                      HANDLES.map((h) => (
                        <div
                          key={h}
                          className={`lc-handle handle-${h}`}
                          onPointerDown={(e) => onHandlePointerDown(e, h, selected)}
                        />
                      ))}
                    {selected.layout && (
                      <span className="layout-badge" aria-hidden="true">{selected.layout.direction === 'vertical' ? '↕ 纵向自动布局' : '↔ 横向自动布局'} · 间距 {selected.layout.gap}</span>
                    )}
                    {selected.isMaster && <span className="master-badge">◆ 母版</span>}
                  </div>
                  {!dragRef.current && (
                    <div
                      className="selection-tag"
                      style={{
                        left: selected.x,
                        top: selected.y < 28 ? selected.y + selected.h + 8 : selected.y - 24,
                      }}
                    >
                      <span>{selected.isMaster ? '◆ ' : ''}{selected.name}{selectionScope ? ' · 组内' : ''}</span>
                      <i>
                        {Math.round(selected.w)} × {Math.round(selected.h)}
                      </i>
                    </div>
                  )}
                </>
              )}

              {page.elements.length === 0 && (
                <div className="empty-artboard">
                  <span className="empty-artboard-icon">
                    <MousePointer2 size={22} strokeWidth={1.6} />
                  </span>
                  <strong>从一张空白画布开始</strong>
                  <p>把左侧组件拖到这里，或单击组件卡片快速添加</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="zoom-dock">
        <button className="zoom-btn" title="缩小（Ctrl + -）" aria-label="缩小" onClick={() => useDesignStore.getState().setZoom(zoom - 0.1)}>
          <Minus size={15} />
        </button>
        <button className="zoom-value" title="重置为 100%" onClick={() => useDesignStore.getState().setZoom(1)}>
          {Math.round(zoom * 100)}%
        </button>
        <button className="zoom-btn" title="放大（Ctrl + +）" aria-label="放大" onClick={() => useDesignStore.getState().setZoom(zoom + 0.1)}>
          <Plus size={15} />
        </button>
        <span className="zoom-sep" />
        <button className="zoom-fit" title="适应画布（Shift + 1）" onClick={() => useDesignStore.getState().requestFit()}>
          <Maximize2 size={14} />
          <span>适应画布</span>
        </button>
      </div>
    </div>
  )
}
