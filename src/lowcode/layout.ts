import type { AutoLayoutDef, DesignElement } from './types'

/** 自动布局求解器：纯函数，输入整页元素数组，输出重排后的新数组（容器子项坐标仍为页面绝对坐标） */

export function defaultAutoLayout(direction: 'vertical' | 'horizontal'): AutoLayoutDef {
  return { direction, gap: 12, padding: [12, 12, 12, 12], justify: 'start', align: 'stretch', hug: true }
}

export function isDescendant(elements: DesignElement[], id: string, ancestorId: string): boolean {
  let cur = elements.find((e) => e.id === id)
  const seen = new Set<string>()
  while (cur?.parentId && !seen.has(cur.parentId)) {
    if (cur.parentId === ancestorId) return true
    seen.add(cur.parentId)
    cur = elements.find((e) => e.id === cur!.parentId)
  }
  return false
}

export function childrenOf(elements: DesignElement[], parentId: string): DesignElement[] {
  // 数组顺序即层序（后面的在上），也是布局顺序
  const out: DesignElement[] = []
  const direct = elements.filter((e) => e.parentId === parentId)
  // 若数组里子项顺序被图层拖拽调整过，以数组索引为准
  for (const el of elements) if (direct.includes(el)) out.push(el)
  return out
}

export function descendantIds(elements: DesignElement[], id: string): string[] {
  const out: string[] = []
  for (const e of elements) if (isDescendant(elements, e.id, id)) out.push(e.id)
  return out
}

/** 把元素 x/y 的平移同步给所有后代 */
export function translateSubtree(elements: DesignElement[], id: string, dx: number, dy: number): DesignElement[] {
  if (!dx && !dy) return elements
  const ids = new Set([id, ...descendantIds(elements, id)])
  return elements.map((e) => (ids.has(e.id) ? { ...e, x: e.x + dx, y: e.y + dy } : e))
}

/** 重新计算一个自动布局容器及其直接子项；无 layout 或不存在返回原数组引用 */
export function reflowContainer(elements: DesignElement[], containerId: string): DesignElement[] {
  const c = elements.find((e) => e.id === containerId)
  if (!c?.layout) return elements
  const L = c.layout
  const kids = childrenOf(elements, containerId)
  const [pt, pr, pb, pl] = L.padding
  const n = kids.length
  const gapTotal = Math.max(0, n - 1) * L.gap
  const sumW = kids.reduce((a, k) => a + k.w, 0)
  const sumH = kids.reduce((a, k) => a + k.h, 0)
  const contentW = L.direction === 'horizontal' ? sumW + gapTotal : Math.max(0, ...kids.map((k) => k.w))
  const contentH = L.direction === 'vertical' ? sumH + gapTotal : Math.max(0, ...kids.map((k) => k.h))
  const nextC: DesignElement = L.hug
    ? { ...c, w: Math.round(Math.max(1, contentW + pl + pr)), h: Math.round(Math.max(1, contentH + pt + pb)) }
    : c
  const innerW = Math.max(0, nextC.w - pl - pr)
  const innerH = Math.max(0, nextC.h - pt - pb)
  const updates = new Map<string, DesignElement>()

  if (L.direction === 'horizontal') {
    const contentMain = sumW + gapTotal
    const spare = Math.max(0, innerW - contentMain)
    let offset = 0
    let gap = L.gap
    if (n > 0) {
      if (L.justify === 'center') offset = spare / 2
      else if (L.justify === 'end') offset = spare
      else if (L.justify === 'spaceBetween' && n > 1) gap = L.gap + spare / (n - 1)
    }
    let cursor = pl + offset
    for (const k of kids) {
      let h = k.h
      let localY = pt
      if (L.align === 'stretch') {
        // 仅当容器有确定高度（非 hug 或已有固定 h）时拉伸；hug 下内容最大高度即交叉轴尺寸
        if (!L.hug || nextC.h > contentH + pt + pb + 0.01) h = Math.max(1, innerH)
        localY = pt
      } else if (L.align === 'center') localY = pt + Math.max(0, (innerH - h) / 2)
      else if (L.align === 'end') localY = pt + Math.max(0, innerH - h)
      const nx = Math.round(nextC.x + cursor)
      const ny = Math.round(nextC.y + localY)
      updates.set(k.id, { ...k, x: nx, y: ny, h })
      cursor += k.w + gap
    }
  } else {
    const contentMain = sumH + gapTotal
    const spare = Math.max(0, innerH - contentMain)
    let offset = 0
    let gap = L.gap
    if (n > 0) {
      if (L.justify === 'center') offset = spare / 2
      else if (L.justify === 'end') offset = spare
      else if (L.justify === 'spaceBetween' && n > 1) gap = L.gap + spare / (n - 1)
    }
    let cursor = pt + offset
    for (const k of kids) {
      let w = k.w
      let localX = pl
      if (L.align === 'stretch') {
        if (!L.hug || nextC.w > contentW + pl + pr + 0.01) w = Math.max(1, innerW)
        localX = pl
      } else if (L.align === 'center') localX = pl + Math.max(0, (innerW - w) / 2)
      else if (L.align === 'end') localX = pl + Math.max(0, innerW - w)
      const nx = Math.round(nextC.x + localX)
      const ny = Math.round(nextC.y + cursor)
      updates.set(k.id, { ...k, x: nx, y: ny, w })
      cursor += k.h + gap
    }
  }

  // 直接子项的新位置 + 其后代同步平移
  let next = elements.map((e) => {
    if (e.id === containerId) return nextC
    const u = updates.get(e.id)
    return u || e
  })
  for (const k of kids) {
    const u = updates.get(k.id)
    if (u) {
      const dx = u.x - k.x
      const dy = u.y - k.y
      if (dx || dy) {
        const desc = new Set(descendantIds(elements, k.id))
        next = next.map((e) => (desc.has(e.id) ? { ...e, x: e.x + dx, y: e.y + dy } : e))
      }
    }
  }
  return next
}

/** 从最深容器向上逐个重排，保证嵌套布局稳定 */
export function reflowAll(elements: DesignElement[]): DesignElement[] {
  const containers = elements.filter((e) => e.layout)
  if (!containers.length) return elements
  let next = elements
  // 子容器先于父容器；重复两轮处理尺寸变化向父级传播
  const depth = (id: string) => {
    let d = 0
    let cur = next.find((e) => e.id === id)
    while (cur?.parentId) {
      d++
      cur = next.find((e) => e.id === cur!.parentId)
    }
    return d
  }
  for (let pass = 0; pass < 3; pass++) {
    for (const c of [...containers].sort((a, b) => depth(b.id) - depth(a.id))) next = reflowContainer(next, c.id)
  }
  return next
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export function unionRect(rects: Rect[]): Rect | null {
  if (!rects.length) return null
  const x1 = Math.min(...rects.map((r) => r.x))
  const y1 = Math.min(...rects.map((r) => r.y))
  const x2 = Math.max(...rects.map((r) => r.x + r.w))
  const y2 = Math.max(...rects.map((r) => r.y + r.h))
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }
}

/** 按约束把父容器尺寸变化传给子项（用于普通编组；自动布局由 reflow 接管） */
export function applyConstraints(baseEl: DesignElement, patch: Partial<Pick<DesignElement, 'x' | 'y' | 'w' | 'h'>>, baseElements: DesignElement[]): DesignElement[] {
  const nx = patch.x ?? baseEl.x
  const ny = patch.y ?? baseEl.y
  const nw = patch.w ?? baseEl.w
  const nh = patch.h ?? baseEl.h
  const dx = nx - baseEl.x
  const dy = ny - baseEl.y
  const dw = nw - baseEl.w
  const dh = nh - baseEl.h
  const kids = childrenOf(baseElements, baseEl.id)
  if (!kids.length) return baseElements
  const updates = new Map<string, Partial<DesignElement>>()
  for (const k of kids) {
    const con = k.constraints || { h: 'left', v: 'top' }
    let x = k.x + dx
    let y = k.y + dy
    let w = k.w
    let h = k.h
    // 水平
    if (con.h === 'right') x = k.x + dx + dw
    else if (con.h === 'leftRight') w = Math.max(4, k.w + dw)
    else if (con.h === 'center') x = k.x + dx + dw / 2
    else if (con.h === 'scale') {
      x = nx + (k.x - baseEl.x) * (nw / baseEl.w)
      w = Math.max(4, k.w * (nw / baseEl.w))
    }
    // 垂直
    if (con.v === 'bottom') y = k.y + dy + dh
    else if (con.v === 'topBottom') h = Math.max(4, k.h + dh)
    else if (con.v === 'center') y = k.y + dy + dh / 2
    else if (con.v === 'scale') {
      y = ny + (k.y - baseEl.y) * (nh / baseEl.h)
      h = Math.max(4, k.h * (nh / baseEl.h))
    }
    updates.set(k.id, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) })
  }
  let next = baseElements.map((e) => {
    if (e.id === baseEl.id) return { ...e, x: nx, y: ny, w: nw, h: nh }
    const u = updates.get(e.id)
    return u ? { ...e, ...u } : e
  })
  // 子项的后代平移 / 缩放按位移差同步（简化：跟随平移；缩放的孙级随组约束略）
  for (const k of kids) {
    const u = updates.get(k.id)
    if (!u) continue
    const ddx = (u.x ?? k.x) - k.x
    const ddy = (u.y ?? k.y) - k.y
    if (ddx || ddy) {
      const desc = new Set(descendantIds(baseElements, k.id))
      next = next.map((e) => (desc.has(e.id) ? { ...e, x: e.x + ddx, y: e.y + ddy } : e))
    }
  }
  return next
}
