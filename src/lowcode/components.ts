import { cloneData } from './materials'
import { descendantIds } from './layout'
import type { ComponentDef, DesignElement, DesignProject } from './types'

/**
 * 用户组件运行时注册表。
 * 组件定义持久化在每个项目的 project.components 里；这里只是按 id 建索引，
 * 供 ElementView / 导出器同步解析实例。画布每次渲染仍走纯函数 resolveComponentElement。
 */
const registry = new Map<string, ComponentDef>()

export function syncComponentRegistry(projects: DesignProject[]): void {
  registry.clear()
  for (const p of projects) {
    for (const c of p.components || []) registry.set(c.id, c)
  }
}

export function registerProjectComponents(project: DesignProject): void {
  for (const c of project.components || []) registry.set(c.id, c)
}

export function getComponent(id?: string): ComponentDef | undefined {
  return id ? registry.get(id) : undefined
}

export function listComponents(): ComponentDef[] {
  return [...registry.values()]
}

/** 从母版元素生成一份干净的快照（不含实例身份与交互） */
export function captureMaster(el: DesignElement): DesignElement {
  const copy: DesignElement = cloneData(el)
  copy.isMaster = true
  copy.parentId = undefined
  copy.interaction = undefined
  copy.locked = false
  copy.hidden = false
  delete copy.bindings
  return copy
}

/**
 * 把组件实例解析成可渲染的「有效元素」：
 * 母版快照 → 变体快照 → 实例本地 props（文字 / 颜色等覆盖）→ 实例自身视效与 visual。
 * 几何与交互始终取实例自身的；母版更新后所有实例自动读取新快照。
 */
export function resolveComponentElement(el: DesignElement): DesignElement {
  if (!el.componentId || el.isMaster) return el
  const def = getComponent(el.componentId)
  if (!def) return el
  const base = def.master
  const variant = el.variantId ? def.variants.find((v) => v.id === el.variantId) : undefined
  const mergedVisual: Record<string, any> = {}
  for (const src of [base.visual, variant?.visual, el.visual]) {
    if (src) for (const [k, v] of Object.entries(src)) if (v !== undefined) mergedVisual[k] = v
  }
  const fx = el.fx !== undefined ? el.fx : variant?.fx !== undefined ? variant.fx : base.fx
  const fxStrength = el.fxStrength !== undefined ? el.fxStrength : variant?.fxStrength !== undefined ? variant.fxStrength : base.fxStrength
  return {
    ...base,
    id: el.id,
    name: el.name,
    x: el.x,
    y: el.y,
    w: el.w,
    h: el.h,
    rotation: el.rotation,
    opacity: el.opacity,
    locked: el.locked,
    hidden: el.hidden,
    interaction: el.interaction,
    parentId: el.parentId,
    layout: el.layout,
    constraints: el.constraints,
    bindings: el.bindings,
    type: base.type,
    props: { ...base.props, ...(variant?.props || {}), ...(el.props || {}) },
    fx,
    fxStrength,
    visual: Object.keys(mergedVisual).length ? (mergedVisual as DesignElement['visual']) : undefined,
  }
}


/** 读取母版容器内的子层（坐标已归一化到母版左上角） */
export function componentChildren(def?: ComponentDef): DesignElement[] {
  return def?.children || []
}

/** 从整页元素中截取母版子树的相对坐标快照，用于组件定义 */
export function captureMasterChildren(master: DesignElement, elements: DesignElement[]): DesignElement[] {
  if (master.type !== 'group') return []
  const ids = new Set(descendantIds(elements, master.id))
  return elements.filter((e) => ids.has(e.id)).map((e) => {
    const copy: DesignElement = cloneData(e)
    copy.x = e.x - master.x
    copy.y = e.y - master.y
    copy.interaction = undefined
    return copy
  })
}
