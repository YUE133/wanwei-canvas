import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { cloneData, defaultPropsFor, getMaterial, MATERIAL_MAP } from '../lowcode/materials'
import { EFFECT_MAP } from '../lowcode/effects'
import { sanitizeVisual } from '../lowcode/visual'
import { captureMaster, captureMasterChildren, getComponent, resolveComponentElement, syncComponentRegistry } from '../lowcode/components'
import { applyConstraints, childrenOf, defaultAutoLayout, descendantIds, reflowAll, translateSubtree, unionRect } from '../lowcode/layout'
import { THEME_FX_TYPES, THEME_MAP, getTheme, themeProps, themedEffectFor } from '../lowcode/themes'
import { createProjectFromTemplate, duplicatePage, newId, seedProject } from '../lowcode/templates'
import type {
  AutoLayoutDef,
  ComponentDef,
  ComponentVariant,
  DesignElement,
  DesignPage,
  ElementConstraints,
  ElementVisual,
  VariableDef,
  DesignProject,
  DeviceKind,
  Interaction,
} from '../lowcode/types'

/* -------------------------------------------------------------------------- */
/*                                   类型                                     */
/* -------------------------------------------------------------------------- */

export type LeftPanel = 'components' | 'components-user' | 'effects' | 'themes' | 'layers' | 'pages'
export type AppView = 'workspace' | 'editor'
export type EditorMode = 'design' | 'prototype'
export type SaveState = 'saved' | 'saving' | 'error'

export interface AppToast {
  id: number
  message: string
  kind: 'info' | 'success' | 'error'
}

type GeoPatch = Partial<Pick<DesignElement, 'x' | 'y' | 'w' | 'h' | 'rotation' | 'opacity'>>

interface PersistedShape {
  projects: DesignProject[]
  currentProjectId: string | null
  currentPageId: string | null
}

export interface DesignState extends PersistedShape {
  /* 视图状态 */
  view: AppView
  mode: EditorMode
  panel: LeftPanel
  selectedId: string | null
  /** 多选集合；selectedId 始终是最后点击的主选中项（右侧检查器显示它） */
  selectedIds: string[]
  /** 已进入其内部的编组 id；为空表示在顶层选组。用于「层内选择」 */
  selectionScope: string | null
  hoverId: string | null
  zoom: number
  fitRequest: number
  /* 历史 */
  past: DesignPage[][]
  future: DesignPage[][]
  lastCoalesce: { key: string; time: number } | null
  /* 保存 */
  savedAt: number
  saveState: SaveState
  /* 全局 UI */
  toasts: AppToast[]
  galleryOpen: boolean
  shortcutsOpen: boolean

  /* 导航 */
  setView: (view: AppView) => void
  setMode: (mode: EditorMode) => void
  setPanel: (panel: LeftPanel) => void
  select: (id: string | null) => void
  /** 精确选中某个内部元素（图层面板/双击进入） */
  selectExact: (id: string | null, scope?: string | null) => void
  /** Ctrl / Shift 点击：增删多选 */
  toggleSelect: (id: string) => void
  selectMany: (ids: string[]) => void
  setSelectionScope: (id: string | null) => void
  setHover: (id: string | null) => void
  setZoom: (zoom: number) => void
  requestFit: () => void
  openGallery: () => void
  closeGallery: () => void
  /** 为当前页面或整个项目一键切换风格主题包 */
  applyTheme: (themeId: string, scope: 'project' | 'page') => void
  openShortcuts: () => void
  closeShortcuts: () => void
  notify: (message: string, kind?: AppToast['kind']) => void
  dismissToast: (id: number) => void

  /* 项目 */
  openProject: (id: string) => void
  createProject: (templateId: string, name?: string) => string
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => void
  renameProject: (id: string, name: string) => void
  importProject: (raw: any) => { ok: boolean; error?: string }

  /* 页面 */
  switchPage: (id: string) => void
  addPage: (kind?: DeviceKind) => void
  duplicatePageById: (id: string) => void
  deletePage: (id: string) => void
  renamePage: (id: string, name: string) => void
  updatePage: (id: string, patch: Partial<DesignPage>, coalesceKey?: string) => void
  applyDevicePreset: (kind: DeviceKind) => void

  /* 元素 */
  addElement: (type: string, x?: number, y?: number) => string | null
  duplicateSelected: () => void
  deleteSelected: () => void
  copySelected: () => void
  pasteClipboard: () => void
  updateProp: (id: string, key: string, value: any) => void
  renameElement: (id: string, name: string) => void
  patchGeometry: (id: string, patch: GeoPatch) => void
  alignSelected: (alignTo: 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom') => void
  /** 多选相对选区对齐；单选时等价于相对画板对齐 */
  alignSelection: (alignTo: 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom') => void
  /** 多选等间距分布 */
  distributeSelection: (axis: 'horizontal' | 'vertical') => void
  /** 把多选包进一个编组 */
  groupSelected: () => string | null
  ungroupSelected: () => void
  /** 把多选按纵/横向自动布局包进容器 */
  wrapInAutoLayout: (direction: 'vertical' | 'horizontal') => string | null
  /** 给选中容器设置/修改自动布局；传 null 移除布局 */
  setLayout: (id: string, patch: Partial<AutoLayoutDef> | null, coalesceKey?: string | null) => void
  setConstraints: (id: string, patch: Partial<ElementConstraints>) => void
  nudgeSelected: (dx: number, dy: number) => void
  toggleHidden: (id: string) => void
  toggleLocked: (id: string) => void
  reorderLayer: (draggedId: string, targetId: string) => void
  moveLayer: (id: string, direction: 'up' | 'down') => void
  applyEffect: (id: string, fx: string) => void
  setFxStrength: (id: string, value: number) => void
  /** 样式工坊：给单个元素追加/修改视觉样式，只合并传入的字段 */
  setVisual: (id: string, patch: Partial<ElementVisual>, coalesceKey?: string | null) => void
  /** 清空该元素的全部高级样式覆盖，恢复物料原本外观 */
  resetVisual: (id: string) => void
  /** 复制该元素的「视效 + 样式覆盖」，用于粘贴到另一个元素 */
  copyElementStyle: (id: string) => void
  pasteElementStyle: (id: string) => void
  /* 用户组件 */
  createComponentFromSelection: () => string | null
  insertComponentInstance: (componentId: string) => string | null
  renameComponent: (componentId: string, name: string) => void
  deleteComponent: (componentId: string) => void
  locateComponentMaster: (componentId: string) => void
  detachSelectedInstance: () => void
  saveInstanceAsVariant: (instanceId: string, name?: string) => void
  renameVariant: (componentId: string, variantId: string, name: string) => void
  deleteVariant: (componentId: string, variantId: string) => void
  /* 变量与绑定 */
  addVariable: () => string
  updateVariable: (id: string, patch: Partial<VariableDef>) => void
  deleteVariable: (id: string) => void
  setBinding: (elementId: string, key: string, variableId: string | undefined) => void
  setInteraction: (id: string, interaction: Interaction | undefined, coalesceKey?: string | null) => void

  /* 手势事务（拖拽 / 缩放时合并为一步撤销） */
  beginGesture: () => void
  gesturePatch: (id: string, patch: Partial<DesignElement>) => void
  endGesture: () => void

  /* 历史 */
  undo: () => void
  redo: () => void
}

/* -------------------------------------------------------------------------- */
/*                              持久化与初始化                                 */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY = 'wanwei-canvas:projects:v1'

function loadPersisted(): PersistedShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      if (data && Array.isArray(data.projects)) {
        const projects: DesignProject[] = data.projects
        const current = projects.find((p) => p.id === data.currentProjectId) || projects[0] || null
        const pageOk = current?.pages.find((p) => p.id === data.currentPageId)
        return {
          projects,
          currentProjectId: current?.id ?? null,
          currentPageId: pageOk?.id ?? current?.pages[0]?.id ?? null,
        }
      }
    }
  } catch {
    /* 本地数据损坏时回退到示例项目 */
  }
  const seeded = seedProject()
  const loginDemo = createProjectFromTemplate('login-paper', '极简纸感登录页')
  const landingDemo = createProjectFromTemplate('xinya-festival', '新芽设计节 · 落地页')
  const now = Date.now()
  seeded.updatedAt = now
  loginDemo.updatedAt = now - 70_000
  landingDemo.updatedAt = now - 140_000
  const projects: DesignProject[] = [seeded, loginDemo, landingDemo]
  return { projects, currentProjectId: seeded.id, currentPageId: seeded.pages[0].id }
}

const boot = loadPersisted()
syncComponentRegistry(boot.projects)

/* -------------------------------------------------------------------------- */
/*                                 内部工具                                   */
/* -------------------------------------------------------------------------- */

let saveTimer: ReturnType<typeof setTimeout> | null = null
/** 手势开始前的快照，松手时才压入历史栈 */
let gestureBase: DesignPage[] | null = null
let toastSeq = 0
let clipboard: DesignElement | null = null
/** 样式剪贴板：只存视觉层（fx 外壳 + visual 覆盖），不带内容、尺寸与位置 */
let styleClipboard: { fx?: string; fxStrength?: number; visual?: ElementVisual } | null = null
let pasteTimes = 0
let lastNudge = 0

function persistNow(get: () => DesignState, set: (partial: Partial<DesignState>) => void) {
  try {
    const s = get()
    const payload = JSON.stringify({
      projects: s.projects,
      currentProjectId: s.currentProjectId,
      currentPageId: s.currentPageId,
    })
    localStorage.setItem(STORAGE_KEY, payload)
    set({ saveState: 'saved', savedAt: Date.now() })
  } catch {
    set({ saveState: 'error' })
  }
}

function schedulePersist(get: () => DesignState, set: (partial: Partial<DesignState>) => void) {
  set({ saveState: 'saving' })
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = null
    persistNow(get, set)
  }, 520)
}

function curProject(s: DesignState): DesignProject | null {
  return s.projects.find((p) => p.id === s.currentProjectId) || null
}

function curPage(s: DesignState): DesignPage | null {
  return curProject(s)?.pages.find((p) => p.id === s.currentPageId) || null
}

function curElement(s: DesignState): DesignElement | null {
  return curPage(s)?.elements.find((e) => e.id === s.selectedId) || null
}

/** 复制/导入项目时给组件重新发号，避免两个项目共享同一个 componentId 导致注册表互相覆盖 */
function remapProjectComponents(project: DesignProject): DesignProject {
  if (!project.components?.length) return project
  const map = new Map<string, string>()
  for (const c of project.components) map.set(c.id, newId('comp'))
  return {
    ...project,
    components: project.components.map((c) => ({ ...c, id: map.get(c.id)! })),
    pages: project.pages.map((pg) => ({ ...pg, elements: pg.elements.map((e) => (e.componentId && map.has(e.componentId) ? { ...e, componentId: map.get(e.componentId)! } : e)) })),
  }
}

/** 标准提交：不可变更新 pages，必要时记入历史并触发自动保存 */
function commitPages(
  get: () => DesignState,
  set: (partial: Partial<DesignState>) => void,
  nextPages: DesignPage[],
  coalesceKey?: string | null,
) {
  const s = get()
  if (!s.currentProjectId) return
  const now = Date.now()
  let past = s.past
  const canCoalesce =
    !!coalesceKey && !!s.lastCoalesce && s.lastCoalesce.key === coalesceKey && now - s.lastCoalesce.time < 1100
  if (!canCoalesce) past = [...s.past, curProject(s)!.pages].slice(-80)
  set({
    projects: s.projects.map((p) => (p.id === s.currentProjectId ? { ...p, pages: nextPages, updatedAt: now } : p)),
    past,
    future: [],
    lastCoalesce: coalesceKey ? { key: coalesceKey, time: now } : null,
  })
  schedulePersist(get, set)
}

function mapCurrentPage(pages: DesignPage[], pageId: string, fn: (page: DesignPage) => DesignPage): DesignPage[] {
  return pages.map((p) => (p.id === pageId ? fn(p) : p))
}

function syncMasterSnapshot(get: () => DesignState, set: (partial: Partial<DesignState>) => void, el?: DesignElement | null, elements?: DesignElement[]) {
  if (!el?.isMaster || !el.componentId) return
  const s = get()
  const proj = curProject(s)
  if (!proj?.components) return
  const kids = elements ? captureMasterChildren(el, elements) : undefined
  const components = proj.components.map((c) => (c.id === el.componentId ? { ...c, master: captureMaster(el), children: el.type === 'group' ? (kids || c.children || []) : [] } : c))
  set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, components } : p)) })
  // 运行时渲染器读的是注册表：母版快照变化后必须重建索引，否则实例还会读到旧对象
  syncComponentRegistry(get().projects)
}

function changeElement(
  get: () => DesignState,
  set: (partial: Partial<DesignState>) => void,
  id: string,
  fn: (el: DesignElement) => DesignElement,
  coalesceKey?: string | null,
) {
  const s = get()
  if (!s.currentPageId) return
  let changed: DesignElement | null = null
  const pages = mapCurrentPage(curProject(s)!.pages, s.currentPageId, (page) => {
    const mapped = page.elements.map((el) => {
      if (el.id !== id) return el
      changed = fn(el)
      return changed
    })
    const next = mapped.some((e) => e.layout) ? reflowAll(mapped) : mapped
    return { ...page, elements: next }
  })
  commitPages(get, set, pages, coalesceKey)
  // 如果改的是组件母版，把最新快照同步到项目组件库；所有实例立即重绘
  // 可能改的是母版本身，也可能是母版编组里的子层：遍历本页所有母版同步快照
  const syncedPage = curPage(get())
  if (syncedPage?.elements.some((e) => e.isMaster)) {
    for (const m of syncedPage.elements.filter((e) => e.isMaster)) syncMasterSnapshot(get, set, m, syncedPage.elements)
    schedulePersist(get, set)
  }
}

const DEVICE_PRESETS: Record<DeviceKind, { w: number; h: number; radius: number; label: string }> = {
  mobile: { w: 390, h: 844, radius: 36, label: '手机 390 × 844' },
  tablet: { w: 768, h: 1024, radius: 28, label: '平板 768 × 1024' },
  desktop: { w: 1280, h: 900, radius: 20, label: '桌面 1280 × 900' },
  custom: { w: 390, h: 844, radius: 24, label: '自定义画板' },
}

export { DEVICE_PRESETS }

/* -------------------------------------------------------------------------- */
/*                                   Store                                    */
/* -------------------------------------------------------------------------- */

export const useDesignStore = create<DesignState>((set, get) => {
  const sched = () => schedulePersist(get, set)
  return {
    ...boot,
    view: 'editor',
    mode: 'design',
    panel: 'components',
    selectedId: null,
    selectedIds: [],
    selectionScope: null,
    hoverId: null,
    zoom: 0.86,
    fitRequest: 1,
    past: [],
    future: [],
    lastCoalesce: null,
    savedAt: Date.now(),
    saveState: 'saved',
    toasts: [],
    galleryOpen: false,
    shortcutsOpen: false,

    /* ------------------------------ 基础 UI ------------------------------ */
    setView: (view) => set({ view }),
    setMode: (mode) => {
      gestureBase = null
      set({ mode, hoverId: null })
    },
    setPanel: (panel) => set({ panel }),
    select: (id) => set({ selectedId: id, selectedIds: id ? [id] : [], selectionScope: null }),
    selectExact: (id, scope = null) => set({ selectedId: id, selectedIds: id ? [id] : [], selectionScope: id ? scope : null }),
    toggleSelect: (id) => {
      const cur = get().selectedIds
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
      set({ selectedIds: next, selectedId: next.length ? next[next.length - 1] : null })
    },
    selectMany: (ids) => set({ selectedIds: ids, selectedId: ids.length ? ids[ids.length - 1] : null }),
    setSelectionScope: (id) => set({ selectionScope: id }),
    setHover: (hoverId) => set({ hoverId }),
    setZoom: (zoom) => set({ zoom: Math.max(0.2, Math.min(2.5, Math.round(zoom * 100) / 100)) }),
    requestFit: () => set({ fitRequest: get().fitRequest + 1 }),
    openGallery: () => set({ galleryOpen: true }),
    closeGallery: () => set({ galleryOpen: false }),
    applyTheme: (themeId, scope) => {
      const s = get()
      const proj = curProject(s)
      if (!proj) return
      const def = getTheme(themeId)
      const pageId = s.currentPageId
      const nextPages = proj.pages.map((pg) => {
        if (scope === 'page' && pg.id !== pageId) return pg
        return {
          ...pg,
          themeId: def.id,
          background: def.pageBackground,
          elements: pg.elements.map((el) => {
            const next: DesignElement = { ...el, props: themeProps(el.type, el.props, def.id) }
            if (THEME_FX_TYPES.includes(el.type)) {
              const fx = def.effects?.[el.type]
              if (fx) {
                next.fx = fx.id
                next.fxStrength = fx.strength
              } else {
                next.fx = undefined
                next.fxStrength = undefined
              }
            }
            return next
          }),
        }
      })
      gestureBase = null
      commitPages(get, set, nextPages, null)
    },
    openShortcuts: () => set({ shortcutsOpen: true }),
    closeShortcuts: () => set({ shortcutsOpen: false }),
    notify: (message, kind = 'info') => {
      toastSeq += 1
      const id = toastSeq
      set({ toasts: [...get().toasts.slice(-2), { id, message, kind }] })
      setTimeout(() => get().dismissToast(id), 3200)
    },
    dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),

    /* ------------------------------- 项目 ------------------------------- */
    openProject: (id) => {
      const p = get().projects.find((x) => x.id === id)
      if (!p) return
      gestureBase = null
      set({
        currentProjectId: id,
        currentPageId: p.pages[0]?.id ?? null,
        selectedId: null, selectedIds: [], selectionScope: null,
        hoverId: null,
        past: [],
        future: [],
        lastCoalesce: null,
        mode: 'design',
        view: 'editor',
        fitRequest: get().fitRequest + 1,
        panel: 'components',
      })
    },
    createProject: (templateId, name) => {
      const p = createProjectFromTemplate(templateId, name)
      gestureBase = null
      set({
        projects: [p, ...get().projects],
        currentProjectId: p.id,
        currentPageId: p.pages[0]?.id ?? null,
        selectedId: null, selectedIds: [], selectionScope: null,
        hoverId: null,
        past: [],
        future: [],
        lastCoalesce: null,
        view: 'editor',
        mode: 'design',
        panel: 'components',
        galleryOpen: false,
        fitRequest: get().fitRequest + 1,
      })
      sched()
      return p.id
    },
    deleteProject: (id) => {
      const rest = get().projects.filter((p) => p.id !== id)
      let { currentProjectId, currentPageId } = get()
      if (currentProjectId === id) {
        const next = rest[0] || null
        currentProjectId = next?.id ?? null
        currentPageId = next?.pages[0]?.id ?? null
      }
      gestureBase = null
      set({ projects: rest, currentProjectId, currentPageId, selectedId: null, selectedIds: [], selectionScope: null, past: [], future: [], lastCoalesce: null })
      sched()
    },
    duplicateProject: (id) => {
      const src = get().projects.find((p) => p.id === id)
      if (!src) return
      const now = Date.now()
      const copy: DesignProject = remapProjectComponents({
        ...cloneData(src),
        id: newId('prj'),
        name: `${src.name} 副本`,
        createdAt: now,
        updatedAt: now,
      })
      const idx = get().projects.findIndex((p) => p.id === id)
      const next = [...get().projects]
      next.splice(idx + 1, 0, copy)
      set({ projects: next })
      sched()
    },
    renameProject: (id, name) => {
      const clean = name.trim() || '未命名项目'
      set({
        projects: get().projects.map((p) => (p.id === id ? { ...p, name: clean, updatedAt: Date.now() } : p)),
      })
      sched()
    },
    importProject: (raw) => {
      try {
        const data = raw && typeof raw === 'object' && raw.project ? raw.project : raw
        if (!data || typeof data !== 'object' || !Array.isArray(data.pages) || data.pages.length === 0) {
          return { ok: false, error: '文件内容不是有效的万维画布项目（缺少 pages）' }
        }
        const now = Date.now()
        const seenPages = new Set<string>()
        const pages: DesignPage[] = data.pages.map((pg: any, pi: number) => {
          if (!pg || typeof pg !== 'object' || !Array.isArray(pg.elements)) throw new Error(`第 ${pi + 1} 个页面结构不完整`)
          let pid = typeof pg.id === 'string' && !seenPages.has(pg.id) ? pg.id : newId('page')
          seenPages.add(pid)
          const els: DesignElement[] = pg.elements.map((el: any, ei: number) => {
            if (!el || typeof el !== 'object') throw new Error('元素数据无效')
            const type = typeof el.type === 'string' && MATERIAL_MAP[el.type] ? el.type : 'rectangle'
            return {
              id: typeof el.id === 'string' && el.id ? el.id : newId('el'),
              type,
              name: typeof el.name === 'string' ? el.name : getMaterial(type).label,
              x: Number.isFinite(Number(el.x)) ? Number(el.x) : 24 + ei * 12,
              y: Number.isFinite(Number(el.y)) ? Number(el.y) : 24 + ei * 12,
              w: Math.max(4, Number.isFinite(Number(el.w)) ? Number(el.w) : getMaterial(type).defaultSize.w),
              h: Math.max(4, Number.isFinite(Number(el.h)) ? Number(el.h) : getMaterial(type).defaultSize.h),
              rotation: Number.isFinite(Number(el.rotation)) ? Number(el.rotation) : 0,
              opacity: Number.isFinite(Number(el.opacity)) ? Number(el.opacity) : 1,
              props: { ...defaultPropsFor(type), ...(el.props && typeof el.props === 'object' ? el.props : {}) },
              fx: typeof el.fx === 'string' && EFFECT_MAP[el.fx] && el.fx !== 'none' ? el.fx : undefined,
              fxStrength: Number.isFinite(Number(el.fxStrength)) ? Number(el.fxStrength) : undefined,
              visual: sanitizeVisual(el.visual),
              parentId: typeof el.parentId === 'string' ? el.parentId : undefined,
              layout: el.layout && typeof el.layout === 'object' && (el.layout.direction === 'vertical' || el.layout.direction === 'horizontal') ? {
                direction: el.layout.direction, gap: Number(el.layout.gap) || 0,
                padding: Array.isArray(el.layout.padding) && el.layout.padding.length === 4 ? el.layout.padding.map((n: any) => Number(n) || 0) : [0, 0, 0, 0],
                justify: ['start', 'center', 'end', 'spaceBetween'].includes(el.layout.justify) ? el.layout.justify : 'start',
                align: ['start', 'center', 'end', 'stretch'].includes(el.layout.align) ? el.layout.align : 'start', hug: el.layout.hug !== false,
              } : undefined,
              constraints: el.constraints && typeof el.constraints === 'object' ? { h: el.constraints.h || 'left', v: el.constraints.v || 'top' } : undefined,
              componentId: typeof el.componentId === 'string' ? el.componentId : undefined,
              isMaster: el.isMaster === true,
              variantId: typeof el.variantId === 'string' ? el.variantId : undefined,
              bindings: el.bindings && typeof el.bindings === 'object' ? el.bindings : undefined,
              locked: !!el.locked,
              hidden: !!el.hidden,
              interaction: el.interaction && typeof el.interaction === 'object' ? el.interaction : undefined,
            }
          })
          const width = Math.max(80, Number(pg.width) || 390)
          const height = Math.max(80, Number(pg.height) || 844)
          const device: DeviceKind = ['mobile', 'tablet', 'desktop', 'custom'].includes(pg.device) ? pg.device : 'custom'
          return {
            id: pid,
            name: typeof pg.name === 'string' ? pg.name : `页面 ${pi + 1}`,
            device,
            width,
            height,
            radius: Number.isFinite(Number(pg.radius)) ? Number(pg.radius) : 24,
            background: typeof pg.background === 'string' ? pg.background : '#F8F6EF',
            themeId: typeof pg.themeId === 'string' && THEME_MAP[pg.themeId] ? pg.themeId : 'wanwei',
            elements: els,
          }
        })
        const project: DesignProject = remapProjectComponents({
          id: newId('prj'),
          name: `${String(data.name || '导入项目').slice(0, 60)} · 导入`,
          description: typeof data.description === 'string' ? data.description : '从 JSON 文件导入的项目',
          templateId: typeof data.templateId === 'string' ? data.templateId : undefined,
          createdAt: now,
          updatedAt: now,
          pages,
          components: Array.isArray(data.components) ? cloneData(data.components) : undefined,
          variables: Array.isArray(data.variables) ? cloneData(data.variables) : undefined,
        })
        gestureBase = null
        set({
          projects: [project, ...get().projects],
          currentProjectId: project.id,
          currentPageId: pages[0].id,
          selectedId: null, selectedIds: [], selectionScope: null,
          past: [],
          future: [],
          lastCoalesce: null,
          view: 'editor',
          mode: 'design',
          fitRequest: get().fitRequest + 1,
        })
        syncComponentRegistry(get().projects)
        sched()
        return { ok: true }
      } catch (e: any) {
        return { ok: false, error: e?.message || '项目文件解析失败' }
      }
    },

    /* ------------------------------- 页面 ------------------------------- */
    switchPage: (id) => {
      if (!curProject(get())?.pages.some((p) => p.id === id)) return
      gestureBase = null
      set({ currentPageId: id, selectedId: null, selectedIds: [], selectionScope: null, hoverId: null, fitRequest: get().fitRequest + 1 })
    },
    addPage: (kind = 'mobile') => {
      const s = get()
      const proj = curProject(s)
      if (!proj) return
      const preset = DEVICE_PRESETS[kind]
      const page: DesignPage = {
        id: newId('page'),
        name: kind === 'desktop' ? '新桌面页面' : kind === 'tablet' ? '新平板页面' : '新手机页面',
        device: kind,
        width: preset.w,
        height: preset.h,
        radius: preset.radius,
        background: '#F8F6EF',
        themeId: curPage(s)?.themeId || 'wanwei',
        elements: [],
      }
      const idx = proj.pages.findIndex((p) => p.id === s.currentPageId)
      const pages = [...proj.pages]
      pages.splice(idx + 1, 0, page)
      gestureBase = null
      commitPages(get, set, pages, null)
      set({ currentPageId: page.id, selectedId: null, selectedIds: [], selectionScope: null, hoverId: null, fitRequest: s.fitRequest + 1 })
    },
    duplicatePageById: (id) => {
      const proj = curProject(get())
      if (!proj) return
      const idx = proj.pages.findIndex((p) => p.id === id)
      if (idx < 0) return
      const copy = duplicatePage(proj.pages[idx])
      const pages = [...proj.pages]
      pages.splice(idx + 1, 0, copy)
      gestureBase = null
      commitPages(get, set, pages, null)
      set({ currentPageId: copy.id, selectedId: null, selectedIds: [], selectionScope: null, hoverId: null, fitRequest: get().fitRequest + 1 })
    },
    deletePage: (id) => {
      const s = get()
      const proj = curProject(s)
      if (!proj) return
      if (proj.pages.length <= 1) {
        get().notify('至少需要保留一个页面', 'info')
        return
      }
      const idx = proj.pages.findIndex((p) => p.id === id)
      if (idx < 0) return
      const pages = proj.pages.filter((p) => p.id !== id)
      gestureBase = null
      commitPages(get, set, pages, null)
      if (s.currentPageId === id) {
        const next = pages[Math.min(idx, pages.length - 1)]
        set({ currentPageId: next.id, selectedId: null, selectedIds: [], selectionScope: null, hoverId: null, fitRequest: s.fitRequest + 1 })
      }
    },
    renamePage: (id, name) => {
      const proj = curProject(get())
      if (!proj) return
      get().updatePage(id, { name: name.trim() || '未命名页面' }, `page-name:${id}`)
    },
    updatePage: (id, patch, coalesceKey) => {
      const s = get()
      const proj = curProject(s)
      if (!proj) return
      const pages = proj.pages.map((p) => (p.id === id ? { ...p, ...patch } : p))
      commitPages(get, set, pages, coalesceKey)
    },
    applyDevicePreset: (kind) => {
      const s = get()
      const page = curPage(s)
      if (!page) return
      const preset = DEVICE_PRESETS[kind]
      commitPages(
        get,
        set,
        mapCurrentPage(curProject(s)!.pages, page.id, (p) => ({
          ...p,
          device: kind,
          width: preset.w,
          height: preset.h,
          radius: kind === 'desktop' ? 20 : preset.radius,
        })),
        null,
      )
      set({ fitRequest: s.fitRequest + 1 })
    },

    /* ------------------------------- 元素 ------------------------------- */
    addElement: (type, x, y) => {
      const s = get()
      const proj = curProject(s)
      const page = curPage(s)
      if (!proj || !page) return null
      const def = getMaterial(type)
      const same = page.elements.filter((e) => e.type === type).length
      const name = same > 0 ? `${def.label} ${same + 1}` : def.label
      let px = x
      let py = y
      if (px === undefined || py === undefined) {
        const offset = (page.elements.length % 6) * 14
        px = Math.round((page.width - def.defaultSize.w) / 2 + offset - 20)
        py = Math.round(Math.min(page.height - def.defaultSize.h - 20, Math.max(64, page.height * 0.26 + offset)))
      }
      const el: DesignElement = {
        id: newId('el'),
        type,
        name,
        x: Math.round(px),
        y: Math.round(py),
        w: def.defaultSize.w,
        h: def.defaultSize.h,
        rotation: 0,
        opacity: 1,
        props: defaultPropsFor(type, page.themeId || 'wanwei'),
        fx: themedEffectFor(type, page.themeId || 'wanwei')?.id,
        fxStrength: themedEffectFor(type, page.themeId || 'wanwei')?.strength,
      }
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements: [...p.elements, el] })), null)
      set({ selectedId: el.id, selectedIds: [el.id], selectionScope: null })
      return el.id
    },
    duplicateSelected: () => {
      const s = get()
      const page = curPage(s)
      const proj = curProject(s)
      if (!page || !proj) return
      const picked = s.selectedIds.length ? s.selectedIds : s.selectedId ? [s.selectedId] : []
      if (!picked.length) return
      // 只克隆选区里最外层的节点，避免子项被重复
      const roots = picked.filter((id) => {
        let cur = page.elements.find((e) => e.id === id)
        const seen = new Set<string>()
        while (cur?.parentId && !seen.has(cur.parentId)) {
          if (picked.includes(cur.parentId)) return false
          seen.add(cur.parentId)
          cur = page.elements.find((e) => e.id === cur!.parentId)
        }
        return !!cur
      })
      const idMap = new Map<string, string>()
      for (const id of roots) idMap.set(id, newId('el'))
      const clones: DesignElement[] = []
      const newIds: string[] = []
      for (const rootId of roots) {
        const root = page.elements.find((e) => e.id === rootId)!
        const subtree = [root, ...page.elements.filter((e) => descendantIds(page.elements, rootId).includes(e.id))]
        for (const src of subtree) {
          const nid = idMap.get(src.id) || newId('el')
          idMap.set(src.id, nid)
          const copy: DesignElement = cloneData(src)
          copy.id = nid
          copy.x = src.x + 16
          copy.y = src.y + 16
          if (src.parentId && idMap.has(src.parentId)) copy.parentId = idMap.get(src.parentId)
          if (src.id === rootId) {
            copy.name = `${src.name} 副本`
            if (copy.interaction?.targetId && copy.interaction.targetId === src.id) copy.interaction.targetId = nid
          }
          // 母版的副本不再注册为母版；实例副本仍是指向同一母版的实例
          if (src.isMaster) {
            copy.isMaster = undefined
            copy.componentId = undefined
          }
          clones.push(copy)
        }
        newIds.push(idMap.get(rootId)!)
      }
      const elements = reflowAll([...page.elements, ...clones])
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
      set({ selectedIds: newIds, selectedId: newIds[newIds.length - 1] || null, selectionScope: null })
    },
    deleteSelected: () => {
      const s = get()
      const page = curPage(s)
      const proj = curProject(s)
      if (!page || !proj) return
      const picked = s.selectedIds.length ? s.selectedIds : s.selectedId ? [s.selectedId] : []
      if (!picked.length) return
      const protectedMaster = picked.map((id) => page.elements.find((e) => e.id === id)).find((e) => e?.isMaster)
      if (protectedMaster) {
        get().notify(`「${protectedMaster.name}」是组件母版，不能直接删除；可先解除组件或在组件库删除整个组件`, 'info')
        return
      }
      const remove = new Set<string>()
      for (const id of picked) {
        if (!page.elements.some((e) => e.id === id)) continue
        remove.add(id)
        for (const d of descendantIds(page.elements, id)) remove.add(d)
      }
      const elements = page.elements
        .filter((e) => !remove.has(e.id))
        .map((e) =>
          e.interaction && (e.interaction.action === 'toggleVisibility' || e.interaction.action === 'openOverlay') && e.interaction.targetId && remove.has(e.interaction.targetId)
            ? { ...e, interaction: undefined }
            : e,
        )
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements: reflowAll(elements) })), null)
      set({ selectedId: null, selectedIds: [], selectionScope: null })
    },
    copySelected: () => {
      const el = curElement(get())
      if (!el) return
      clipboard = cloneData(el)
      pasteTimes = 0
      get().notify(`已复制「${el.name}」`, 'info')
    },
    pasteClipboard: () => {
      const s = get()
      const proj = curProject(s)
      const page = curPage(s)
      if (!clipboard || !proj || !page) return
      pasteTimes += 1
      const nid = newId('el')
      const offset = 18 * pasteTimes
      const el: DesignElement = {
        ...cloneData(clipboard),
        id: nid,
        name: `${clipboard.name} 副本`,
        x: clipboard.x + offset,
        y: clipboard.y + offset,
        locked: false,
        hidden: false,
      }
      if (el.interaction?.action === 'toggleVisibility' && el.interaction.targetId === clipboard.id) {
        el.interaction = { ...el.interaction, targetId: nid }
      }
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements: [...p.elements, el] })), null)
      set({ selectedId: nid, selectedIds: [nid], selectionScope: null })
    },
    updateProp: (id, key, value) => {
      changeElement(get, set, id, (el) => ({ ...el, props: { ...el.props, [key]: value } }), `${id}:${key}`)
    },
    renameElement: (id, name) => {
      changeElement(get, set, id, (el) => ({ ...el, name: name.trim() || getMaterial(el.type).label }), `el-name:${id}`)
    },
    patchGeometry: (id, patch) => {
      const key = `geo:${id}:${Object.keys(patch).join(',')}`
      changeElement(get, set, id, (el) => ({ ...el, ...patch }), key)
    },
    alignSelected: (mode) => {
      const s = get()
      const page = curPage(s)
      const el = curElement(s)
      if (!page || !el) return
      const patch: GeoPatch = {}
      if (mode === 'left') patch.x = 0
      if (mode === 'right') patch.x = page.width - el.w
      if (mode === 'hcenter') patch.x = Math.round((page.width - el.w) / 2)
      if (mode === 'top') patch.y = 0
      if (mode === 'bottom') patch.y = page.height - el.h
      if (mode === 'vcenter') patch.y = Math.round((page.height - el.h) / 2)
      changeElement(get, set, el.id, (e) => ({ ...e, ...patch }), null)
    },
    alignSelection: (mode) => {
      const s = get()
      const page = curPage(s)
      if (!page) return
      const picked = (s.selectedIds.length ? s.selectedIds : s.selectedId ? [s.selectedId] : []).filter((id) => page.elements.some((e) => e.id === id))
      if (!picked.length) return
      if (picked.length === 1) return get().alignSelected(mode)
      const rects = picked.map((id) => page.elements.find((e) => e.id === id)!)
      const b = unionRect(rects)!
      let elements = page.elements
      for (const el of rects) {
        let dx = 0
        let dy = 0
        if (mode === 'left') dx = b.x - el.x
        if (mode === 'right') dx = b.x + b.w - (el.x + el.w)
        if (mode === 'hcenter') dx = b.x + b.w / 2 - (el.x + el.w / 2)
        if (mode === 'top') dy = b.y - el.y
        if (mode === 'bottom') dy = b.y + b.h - (el.y + el.h)
        if (mode === 'vcenter') dy = b.y + b.h / 2 - (el.y + el.h / 2)
        if (dx || dy) elements = translateSubtree(elements, el.id, Math.round(dx), Math.round(dy))
      }
      commitPages(get, set, mapCurrentPage(curProject(s)!.pages, page.id, (p) => ({ ...p, elements: reflowAll(elements) })), null)
    },
    distributeSelection: (axis) => {
      const s = get()
      const page = curPage(s)
      if (!page) return
      const picked = (s.selectedIds.length ? s.selectedIds : []).filter((id) => page.elements.some((e) => e.id === id))
      if (picked.length < 3) {
        get().notify('等间距分布至少需要选中 3 个元素', 'info')
        return
      }
      const items = picked.map((id) => page.elements.find((e) => e.id === id)!)
      const key = axis === 'horizontal' ? 'x' : 'y'
      const size = axis === 'horizontal' ? 'w' : 'h'
      items.sort((a, b) => a[key] - b[key])
      const start = items[0][key]
      const end = items[items.length - 1][key] + items[items.length - 1][size]
      const totalSize = items.reduce((sum, e) => sum + e[size], 0)
      const gap = (end - start - totalSize) / (items.length - 1)
      let cursor = start
      let elements = page.elements
      for (const el of items) {
        const delta = Math.round(cursor - el[key])
        if (delta) elements = translateSubtree(elements, el.id, axis === 'horizontal' ? delta : 0, axis === 'vertical' ? delta : 0)
        cursor += el[size] + gap
      }
      commitPages(get, set, mapCurrentPage(curProject(s)!.pages, page.id, (p) => ({ ...p, elements: reflowAll(elements) })), null)
      get().notify(axis === 'horizontal' ? '已让所选图层水平方向等间距分布' : '已让所选图层垂直方向等间距分布', 'success')
    },
    groupSelected: () => {
      const s = get()
      const page = curPage(s)
      const proj = curProject(s)
      if (!page || !proj) return null
      const picked = (s.selectedIds.length ? s.selectedIds : s.selectedId ? [s.selectedId] : []).filter((id) => page.elements.some((e) => e.id === id))
      if (picked.length < 2) {
        get().notify('请先按住 Shift / Ctrl 多选至少 2 个顶层元素，再点击编组', 'info')
        return null
      }
      // 仅取选中项中最外层节点
      const roots = picked.filter((id) => !picked.some((other) => other !== id && descendantIds(page.elements, other).includes(id)))
      const chosen = roots.map((id) => page.elements.find((e) => e.id === id)!)
      const b = unionRect(chosen)!
      const gid = newId('grp')
      const group: DesignElement = {
        id: gid, type: 'group', name: '编组', x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h),
        rotation: 0, opacity: 1, props: {},
      }
      const minIdx = Math.min(...chosen.map((e) => page.elements.findIndex((x) => x.id === e.id)))
      let elements = page.elements.map((e) => (roots.includes(e.id) ? { ...e, parentId: gid, constraints: e.constraints || { h: 'left' as const, v: 'top' as const } } : e))
      elements.splice(minIdx, 0, group)
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements: reflowAll(elements) })), null)
      set({ selectedId: gid, selectedIds: [gid], selectionScope: null })
      get().notify(`已将 ${roots.length} 个图层编为一组，双击可进入组内单独选择`, 'success')
      return gid
    },
    ungroupSelected: () => {
      const s = get()
      const page = curPage(s)
      const proj = curProject(s)
      const el = curElement(s)
      if (!page || !proj || !el) return
      if (el.type !== 'group') {
        get().notify('当前选中的不是编组容器', 'info')
        return
      }
      if (el.isMaster) {
        get().notify('组件母版不能直接解除编组', 'info')
        return
      }
      const kids = childrenOf(page.elements, el.id)
      let elements = page.elements
        .filter((e) => e.id !== el.id)
        .map((e) => (e.parentId === el.id ? { ...e, parentId: el.parentId } : e))
      elements = reflowAll(elements)
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
      const ids = kids.map((k) => k.id)
      set({ selectedIds: ids, selectedId: ids[0] || null, selectionScope: el.parentId || null })
      get().notify(`已解除编组，${kids.length} 个子图层恢复自由`, 'success')
    },
    wrapInAutoLayout: (direction) => {
      const s = get()
      const page = curPage(s)
      const proj = curProject(s)
      if (!page || !proj) return null
      const picked = (s.selectedIds.length ? s.selectedIds : s.selectedId ? [s.selectedId] : []).filter((id) => page.elements.some((e) => e.id === id))
      if (picked.length < 2) {
        get().notify('请先多选至少 2 个元素，再一键套用自动布局', 'info')
        return null
      }
      const roots = picked.filter((id) => !picked.some((other) => other !== id && descendantIds(page.elements, other).includes(id)))
      const chosen = roots.map((id) => page.elements.find((e) => e.id === id)!)
      const ordered = [...chosen].sort((a, b) => (direction === 'vertical' ? a.y - b.y || a.x - b.x : a.x - b.x || a.y - b.y))
      const b = unionRect(chosen)!
      const cid = newId('layout')
      const layout = defaultAutoLayout(direction)
      const [pt, , , pl] = layout.padding
      // 让第一个子项保持原位：容器左上角向左上退一个内边距
      const container: DesignElement = {
        id: cid, type: 'group', name: direction === 'vertical' ? '纵向自动布局' : '横向自动布局',
        x: Math.round(b.x - pl), y: Math.round(b.y - pt), w: 100, h: 100, rotation: 0, opacity: 1, props: {}, layout,
      }
      const minIdx = Math.min(...chosen.map((e) => page.elements.findIndex((x) => x.id === e.id)))
      let elements = page.elements.map((e) => (roots.includes(e.id) ? { ...e, parentId: cid } : e))
      // 让数组顺序与排序后的视觉顺序一致，布局器按数组顺序排布
      const moving = ordered.map((o) => elements.find((e) => e.id === o.id)!)
      elements = elements.filter((e) => !roots.includes(e.id))
      elements.splice(minIdx, 0, container, ...moving)
      elements = reflowAll(elements)
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
      set({ selectedId: cid, selectedIds: [cid], selectionScope: null })
      get().notify(`已创建${direction === 'vertical' ? '纵向' : '横向'}自动布局，可在右侧调整间距、内边距与对齐`, 'success')
      return cid
    },
    setLayout: (id, patch, coalesceKey) => {
      changeElement(
        get, set, id,
        (el) => {
          if (patch === null) {
            const { layout: _drop, ...rest } = el
            return rest as DesignElement
          }
          const base = el.layout || defaultAutoLayout(patch.direction || 'vertical')
          return { ...el, layout: { ...base, ...patch } }
        },
        coalesceKey === undefined ? `layout:${id}` : coalesceKey,
      )
    },
    setConstraints: (id, patch) => {
      changeElement(get, set, id, (el) => ({ ...el, constraints: { h: el.constraints?.h || 'left', v: el.constraints?.v || 'top', ...patch } }), null)
    },
    nudgeSelected: (dx, dy) => {
      const s = get()
      const page = curPage(s)
      const proj = curProject(s)
      if (!page || !proj || s.mode !== 'design') return
      const ids = (s.selectedIds.length ? s.selectedIds : s.selectedId ? [s.selectedId] : []).filter((id) => {
        const e = page.elements.find((x) => x.id === id)
        return e && !e.locked
      })
      if (!ids.length) return
      const now = Date.now()
      const coalesce = now - lastNudge < 700 ? `nudge:${ids.join(',')}` : null
      lastNudge = now
      let elements = page.elements
      for (const id of ids) elements = translateSubtree(elements, id, dx, dy)
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements: reflowAll(elements) })), coalesce)
    },
    toggleHidden: (id) => {
      const s = get(); const page = curPage(s); const proj = curProject(s); const el = page?.elements.find((e) => e.id === id)
      if (!page || !proj || !el) return
      const val = !el.hidden
      const ids = new Set([id, ...descendantIds(page.elements, id)])
      const elements = page.elements.map((e) => (ids.has(e.id) ? { ...e, hidden: val } : e))
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
    },
    toggleLocked: (id) => {
      const s = get(); const page = curPage(s); const proj = curProject(s); const el = page?.elements.find((e) => e.id === id)
      if (!page || !proj || !el) return
      const val = !el.locked
      const ids = new Set([id, ...descendantIds(page.elements, id)])
      const elements = page.elements.map((e) => (ids.has(e.id) ? { ...e, locked: val } : e))
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
    },
    reorderLayer: (draggedId, targetId) => {
      if (draggedId === targetId) return
      const s = get()
      const proj = curProject(s)
      const page = curPage(s)
      if (!proj || !page) return
      const from = page.elements.findIndex((e) => e.id === draggedId)
      const to = page.elements.findIndex((e) => e.id === targetId)
      if (from < 0 || to < 0) return
      const elements = [...page.elements]
      const [moved] = elements.splice(from, 1)
      elements.splice(to, 0, moved)
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
    },
    moveLayer: (id, direction) => {
      const s = get()
      const proj = curProject(s)
      const page = curPage(s)
      const el = curElement(s)
      if (!proj || !page || !el) return
      const idx = page.elements.findIndex((e) => e.id === id)
      if (idx < 0) return
      const next = direction === 'up' ? idx + 1 : idx - 1
      if (next < 0 || next >= page.elements.length) return
      const elements = [...page.elements]
      ;[elements[idx], elements[next]] = [elements[next], elements[idx]]
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
    },
    applyEffect: (id, fx) => {
      const clean = fx === 'none' ? undefined : fx
      changeElement(
        get,
        set,
        id,
        (el) => ({ ...el, fx: clean, fxStrength: clean ? el.fxStrength ?? 1 : undefined }),
        null,
      )
    },
    setFxStrength: (id, value) => {
      changeElement(get, set, id, (el) => ({ ...el, fxStrength: value }), `fx-k:${id}`)
    },
    setVisual: (id, patch, coalesceKey) => {
      const key = coalesceKey === undefined ? `visual:${id}:${Object.keys(patch).join(',')}` : coalesceKey
      changeElement(get, set, id, (el) => ({ ...el, visual: sanitizeVisual({ ...(el.visual || {}), ...patch }) }), key)
    },
    resetVisual: (id) => {
      changeElement(get, set, id, (el) => ({ ...el, visual: undefined }), null)
    },
    copyElementStyle: (id) => {
      const el = curElement(get())
      if (!el) return
      styleClipboard = { fx: el.fx, fxStrength: el.fxStrength, visual: el.visual ? cloneData(el.visual) : undefined }
      const fxName = el.fx && el.fx !== 'none' ? EFFECT_MAP[el.fx]?.name : ''
      get().notify(`已复制「${el.name}」的样式${fxName ? `（含 ${fxName} 视效）` : ''}，选中其他元素即可粘贴`, 'success')
    },
    pasteElementStyle: (id) => {
      if (!styleClipboard) {
        get().notify('样式剪贴板还是空的，先选中一个元素点「复制样式」', 'info')
        return
      }
      const clip = cloneData(styleClipboard)
      changeElement(get, set, id, (el) => ({ ...el, fx: clip.fx, fxStrength: clip.fxStrength, visual: clip.visual }), null)
      get().notify(`已把样式粘贴到「${curElement(get())?.name || '所选元素'}」，内容与位置保持不变`, 'success')
    },
    setInteraction: (id, interaction, coalesceKey) => {
      changeElement(get, set, id, (el) => ({ ...el, interaction }), coalesceKey)
    },

    /* ------------------------------ 用户组件 ------------------------------ */
    createComponentFromSelection: () => {
      const s = get(); const page = curPage(s); const proj = curProject(s); const el = curElement(s)
      if (!page || !proj || !el) { get().notify('请先选中一个元素，再把它设为组件母版', 'info'); return null }
      if (el.componentId) { get().notify(el.isMaster ? '它已经是组件母版' : '它是组件实例，不能再次注册为母版', 'info'); return null }
      if (el.parentId) { get().notify('请先退出编组或解除自动布局，再把顶层元素设为母版', 'info'); return null }
      if (el.type === 'group' && !page.elements.some((e) => e.parentId === el.id)) { get().notify('空编组不能作为母版，请先放入内容', 'info'); return null }
      const cid = newId('comp')
      const masterEl: DesignElement = { ...el, componentId: cid, isMaster: true }
      const elements = page.elements.map((e) => (e.id === el.id ? masterEl : e))
      const def: ComponentDef = {
        id: cid, name: `${el.name} 组件`, description: '由画布元素创建的用户组件', masterPageId: page.id, masterElementId: el.id,
        master: captureMaster(masterEl), children: captureMasterChildren(masterEl, elements), variants: [], createdAt: Date.now(),
      }
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements })), null)
      const cur = get(); const cp = curProject(cur)!
      set({ projects: cur.projects.map((p) => (p.id === cp.id ? { ...p, components: [...(p.components || []), def] } : p)) })
      syncComponentRegistry(get().projects)
      schedulePersist(get, set)
      get().notify(`已将「${el.name}」设为母版并加入组件库。修改母版，所有实例同步更新`, 'success')
      return cid
    },
    insertComponentInstance: (componentId) => {
      const s = get(); const proj = curProject(s); const page = curPage(s)
      const def = proj?.components?.find((c) => c.id === componentId) || getComponent(componentId)
      if (!proj || !page || !def) return null
      const same = page.elements.filter((e) => e.componentId === componentId && !e.isMaster).length
      const id = newId('el')
      const inst: DesignElement = {
        id, type: def.master.type, name: `${def.name}${same ? ' ' + (same + 1) : ''}`,
        x: Math.round((page.width - def.master.w) / 2 + (same % 5) * 14), y: Math.round(Math.min(page.height - def.master.h - 20, Math.max(48, page.height * 0.24 + (same % 5) * 14))),
        w: def.master.w, h: def.master.h, rotation: 0, opacity: 1, props: {}, componentId, isMaster: false,
      }
      commitPages(get, set, mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements: reflowAll([...p.elements, inst]) })), null)
      set({ selectedId: id, selectedIds: [id], selectionScope: null })
      get().notify(`已插入「${def.name}」实例，它链接到母版；直接改属性只覆盖当前实例`, 'success')
      return id
    },
    renameComponent: (componentId, name) => {
      const s = get(); const proj = curProject(s); if (!proj) return
      const clean = name.trim() || '未命名组件'
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, components: (p.components || []).map((c) => (c.id === componentId ? { ...c, name: clean } : c)) } : p)) })
      syncComponentRegistry(get().projects); sched()
    },
    deleteComponent: (componentId) => {
      const s = get(); const proj = curProject(s); if (!proj) return
      const pages = proj.pages.map((pg) => ({
        ...pg,
        elements: pg.elements.map((el) => {
          if (el.componentId !== componentId) return el
          if (el.isMaster) return { ...el, componentId: undefined, isMaster: undefined, variantId: undefined }
          const r = resolveComponentElement(el)
          return { ...r, id: el.id, componentId: undefined, isMaster: undefined, variantId: undefined, props: cloneData(r.props), fx: r.fx, fxStrength: r.fxStrength, visual: r.visual ? cloneData(r.visual) : undefined }
        }),
      }))
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, pages, components: (p.components || []).filter((c) => c.id !== componentId) } : p)) })
      syncComponentRegistry(get().projects); sched()
      get().notify('已删除组件，并把画布中的母版与实例保留为普通图层', 'success')
    },
    locateComponentMaster: (componentId) => {
      const s = get(); const proj = curProject(s); const def = proj?.components?.find((c) => c.id === componentId); if (!def) return
      set({ currentPageId: def.masterPageId, selectedId: def.masterElementId, selectedIds: [def.masterElementId], selectionScope: null, mode: 'design', fitRequest: s.fitRequest + 1 })
      get().notify(`已定位到「${def.name}」母版：在这里改属性会同步全部实例`, 'info')
    },
    detachSelectedInstance: () => {
      const s = get(); const el = curElement(s)
      if (!el?.componentId || el.isMaster) return
      changeElement(get, set, el.id, (x) => {
        const r = resolveComponentElement(x)
        return { ...r, id: x.id, componentId: undefined, isMaster: undefined, variantId: undefined, props: cloneData(r.props), fx: r.fx, fxStrength: r.fxStrength, visual: r.visual ? cloneData(r.visual) : undefined }
      }, null)
      get().notify('已解除实例链接，当前元素成为独立普通图层（不再跟随母版）', 'success')
    },
    saveInstanceAsVariant: (instanceId, name) => {
      const s = get(); const page = curPage(s); const proj = curProject(s)
      const el = page?.elements.find((e) => e.id === instanceId)
      if (!page || !proj || !el?.componentId || el.isMaster) { get().notify('请先选中一个组件实例，再把它当前的外观保存为变体', 'info'); return }
      const def = proj.components?.find((c) => c.id === el.componentId); if (!def) return
      const eff = resolveComponentElement(el)
      const vid = newId('varnt')
      // 变体存「相对母版的差异」：只记录改过的 props / 覆盖过的 visual 字段，
      // 这样以后修改母版的其它属性，变体与实例仍能继承到新值。
      const diffProps: Record<string, any> = {}
      for (const k of Object.keys(eff.props || {})) {
        if (JSON.stringify(eff.props[k]) !== JSON.stringify(def.master.props?.[k])) diffProps[k] = cloneData(eff.props[k])
      }
      const diffVisual: Record<string, any> = {}
      const baseVis: Record<string, any> = (def.master.visual || {}) as any
      for (const [k, v] of Object.entries((eff.visual || {}) as Record<string, any>)) {
        if (JSON.stringify(v) !== JSON.stringify(baseVis[k])) diffVisual[k] = cloneData(v)
      }
      const variant: ComponentVariant = {
        id: vid, name: name?.trim() || `变体 ${def.variants.length + 1}`,
        props: diffProps,
        fx: eff.fx !== def.master.fx ? eff.fx : undefined,
        fxStrength: eff.fx !== def.master.fx ? eff.fxStrength : undefined,
        visual: Object.keys(diffVisual).length ? (diffVisual as ComponentVariant['visual']) : undefined,
      }
      const components = (proj.components || []).map((c) => (c.id === def.id ? { ...c, variants: [...c.variants, variant] } : c))
      const pages = proj.pages.map((pg) => pg.id !== page.id ? pg : ({ ...pg, elements: pg.elements.map((e) => (e.id === instanceId ? { ...e, props: {}, variantId: vid, fx: undefined, fxStrength: undefined, visual: undefined } : e)) }))
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, pages, components } : p)), past: [...s.past, proj.pages].slice(-80), future: [] })
      syncComponentRegistry(get().projects); sched()
      get().notify(`已把当前外观保存为「${def.name} · ${variant.name}」`, 'success')
    },
    renameVariant: (componentId, variantId, name) => {
      const s = get(); const proj = curProject(s); if (!proj) return
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, components: (p.components || []).map((c) => (c.id === componentId ? { ...c, variants: c.variants.map((v) => (v.id === variantId ? { ...v, name: name.trim() || v.name } : v)) } : c)) } : p)) })
      syncComponentRegistry(get().projects); sched()
    },
    deleteVariant: (componentId, variantId) => {
      const s = get(); const proj = curProject(s); if (!proj) return
      const pages = proj.pages.map((pg) => ({ ...pg, elements: pg.elements.map((e) => (e.variantId === variantId ? { ...e, variantId: undefined } : e)) }))
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, pages, components: (p.components || []).map((c) => (c.id === componentId ? { ...c, variants: c.variants.filter((v) => v.id !== variantId) } : c)) } : p)) })
      syncComponentRegistry(get().projects); sched()
    },

    /* ------------------------------ 变量与绑定 ------------------------------ */
    addVariable: () => {
      const s = get(); const proj = curProject(s); if (!proj) return ''
      const list = proj.variables || []
      const id = newId('var')
      const v: VariableDef = { id, name: `变量 ${list.length + 1}`, type: 'text', initial: '' }
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, variables: [...(p.variables || []), v] } : p)) })
      sched(); return id
    },
    updateVariable: (id, patch) => {
      const s = get(); const proj = curProject(s); if (!proj) return
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, variables: (p.variables || []).map((v) => (v.id === id ? { ...v, ...patch } : v)) } : p)) })
      sched()
    },
    deleteVariable: (id) => {
      const s = get(); const proj = curProject(s); if (!proj) return
      const pages = proj.pages.map((pg) => ({
        ...pg,
        elements: pg.elements.map((e) => {
          let next = e
          if (next.bindings) { const { [Object.keys(next.bindings).find((k) => next.bindings![k] === id) || '']: _b, ...rest } = next.bindings; if (Object.keys(rest).length) next = { ...next, bindings: rest }; else if (Object.keys(next.bindings).length === 1) next = { ...next, bindings: undefined } }
          if (next.interaction) {
            const it = next.interaction
            let changed = false
            const copy = { ...it }
            if ((copy.action === 'setVariable' || copy.action === 'toggleVariable') && copy.variableId === id) { changed = true; copy.action = 'none'; copy.variableId = undefined; copy.value = undefined }
            if (copy.condition?.variableId === id) { changed = true; copy.condition = undefined }
            if (changed) next = { ...next, interaction: copy.action === 'none' ? undefined : copy }
          }
          return next
        }),
      }))
      commitPages(get, set, pages, null)
      const cur = get(); set({ projects: cur.projects.map((p) => (p.id === proj.id ? { ...p, variables: (p.variables || []).filter((v) => v.id !== id) } : p)) })
      sched()
    },
    setBinding: (elementId, key, variableId) => {
      changeElement(get, set, elementId, (el) => {
        const next = { ...(el.bindings || {}) }
        if (variableId) next[key] = variableId; else delete next[key]
        return { ...el, bindings: Object.keys(next).length ? next : undefined }
      }, null)
    },

    /* ------------------------------ 手势事务 ------------------------------ */
    beginGesture: () => {
      const s = get()
      const proj = curProject(s)
      if (!proj) return
      gestureBase = proj.pages
    },
    gesturePatch: (id, patch) => {
      const s = get()
      const proj = curProject(s)
      const page = curPage(s)
      if (!proj || !page || !s.currentPageId) return
      const basePage = gestureBase?.find((p) => p.id === s.currentPageId)
      const curEl = page.elements.find((e) => e.id === id)
      const baseEl = basePage?.elements.find((e) => e.id === id)
      let elements = page.elements
      const hasKids = !!baseEl && basePage!.elements.some((e) => e.parentId === id)
      if (curEl && baseEl && hasKids) {
        const isResize = 'w' in patch || 'h' in patch
        if (curEl.layout && !isResize) {
          // 自动布局容器整体移动：子项保持相对位置同步平移
          const dx = (patch.x ?? curEl.x) - curEl.x
          const dy = (patch.y ?? curEl.y) - curEl.y
          elements = translateSubtree(elements, id, dx, dy)
        } else if (!curEl.layout) {
          // 普通编组：按子项 constraints 重新求解；只把本子树的结果合入当前页，兼容多选同时拖动
          const solved = applyConstraints(baseEl, patch, basePage!.elements)
          const sub = new Set([id, ...descendantIds(basePage!.elements, id)])
          const byId = new Map(solved.filter((e) => sub.has(e.id)).map((e) => [e.id, e]))
          elements = elements.map((e) => byId.get(e.id) || e)
        } else {
          elements = elements.map((e) => (e.id === id ? { ...e, ...patch, layout: { ...e.layout!, hug: false } } : e))
        }
      } else {
        elements = elements.map((e) => (e.id === id ? { ...e, ...patch } : e))
      }
      elements = reflowAll(elements)
      const pages = mapCurrentPage(proj.pages, s.currentPageId, (p) => ({ ...p, elements }))
      set({ projects: s.projects.map((p) => (p.id === proj.id ? { ...p, pages, updatedAt: Date.now() } : p)) })
    },
    endGesture: () => {
      if (!gestureBase) return
      const base = gestureBase
      gestureBase = null
      const s = get()
      const proj = curProject(s)
      const page = curPage(s)
      if (!proj || !page) return
      if (proj.pages !== base) {
        const elements = reflowAll(page.elements)
        const nextPages = mapCurrentPage(proj.pages, page.id, (p) => ({ ...p, elements }))
        set({
          projects: s.projects.map((p) => (p.id === proj.id ? { ...p, pages: nextPages, updatedAt: Date.now() } : p)),
          past: [...s.past, base].slice(-80),
          future: [],
          lastCoalesce: null,
        })
        for (const el of elements) if (el.isMaster) syncMasterSnapshot(get, set, el, elements)
        sched()
      }
    },

    /* ------------------------------- 历史 ------------------------------- */
    undo: () => {
      const s = get()
      const proj = curProject(s)
      if (!proj || s.past.length === 0) return
      gestureBase = null
      const previous = s.past[s.past.length - 1]
      const stillExists = s.selectedId ? previous.some((p) => p.elements.some((e) => e.id === s.selectedId)) : false
      set({
        projects: s.projects.map((p) => (p.id === proj.id ? { ...p, pages: previous, updatedAt: Date.now() } : p)),
        past: s.past.slice(0, -1),
        future: [proj.pages, ...s.future].slice(0, 80),
        selectedId: stillExists ? s.selectedId : null,
        selectedIds: stillExists ? s.selectedIds.filter((id) => previous.some((p) => p.elements.some((e) => e.id === id))) : [],
        selectionScope: null,
        lastCoalesce: null,
      })
      sched()
    },
    redo: () => {
      const s = get()
      const proj = curProject(s)
      if (!proj || s.future.length === 0) return
      gestureBase = null
      const next = s.future[0]
      const stillExists = s.selectedId ? next.some((p) => p.elements.some((e) => e.id === s.selectedId)) : false
      set({
        projects: s.projects.map((p) => (p.id === proj.id ? { ...p, pages: next, updatedAt: Date.now() } : p)),
        past: [...s.past, proj.pages].slice(-80),
        future: s.future.slice(1),
        selectedId: stillExists ? s.selectedId : null,
        selectedIds: stillExists ? s.selectedIds.filter((id) => next.some((p) => p.elements.some((e) => e.id === id))) : [],
        selectionScope: null,
        lastCoalesce: null,
      })
      sched()
    },
  }
})

/** 供组件读取的便捷选择器 */
export function useCurrentProject(): DesignProject | null {
  return useDesignStore((s) => s.projects.find((p) => p.id === s.currentProjectId) || null)
}

export function useCurrentPage(): DesignPage | null {
  return useDesignStore((s) => {
    const p = s.projects.find((x) => x.id === s.currentProjectId)
    return p?.pages.find((pg) => pg.id === s.currentPageId) || null
  })
}

export function useSelectedElement(): DesignElement | null {
  return useDesignStore((s) => {
    const p = s.projects.find((x) => x.id === s.currentProjectId)
    const pg = p?.pages.find((x) => x.id === s.currentPageId)
    return pg?.elements.find((e) => e.id === s.selectedId) || null
  })
}

/** 当前多选集合对应的元素（按选中顺序；已过滤不存在的 id） */
export function useSelectedElements(): DesignElement[] {
  return useDesignStore(
    useShallow((s) => {
      const p = s.projects.find((x) => x.id === s.currentProjectId)
      const pg = p?.pages.find((x) => x.id === s.currentPageId)
      if (!pg) return []
      return s.selectedIds.map((id) => pg.elements.find((e) => e.id === id)).filter((e): e is DesignElement => !!e)
    }),
  )
}
