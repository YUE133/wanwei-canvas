import { Copy, Monitor, Plus, Smartphone, Tablet, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useCurrentPage, useCurrentProject, useDesignStore } from '../store/useDesignStore'
import { PageThumbnail } from './PageThumbnail'

const PAGE_PRESETS = [
  { kind: 'mobile' as const, label: '手机画板', meta: '390 × 844', Icon: Smartphone },
  { kind: 'tablet' as const, label: '平板画板', meta: '768 × 1024', Icon: Tablet },
  { kind: 'desktop' as const, label: '桌面画板', meta: '1280 × 900', Icon: Monitor },
]

export function PagesPanel() {
  const project = useCurrentProject()
  const currentPage = useCurrentPage()
  const currentPageId = useDesignStore((s) => s.currentPageId)
  const [addOpen, setAddOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const addRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!addOpen) return
    const close = (e: MouseEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) setAddOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [addOpen])

  if (!project) return <section className="side-panel" />

  return (
    <section className="side-panel pages-panel" aria-label="页面管理">
      <div className="panel-head">
        <div className="panel-title-row">
          <h2>页面</h2>
          <span className="panel-count">{project.pages.length}</span>
          <div className="add-wrap" ref={addRef}>
            <button
              className={`panel-add-btn${addOpen ? ' is-open' : ''}`}
              onClick={() => setAddOpen((v) => !v)}
              title="新建页面"
            >
              <Plus size={15} strokeWidth={2.2} />
              新建
            </button>
            {addOpen && (
              <div className="add-menu">
                <div className="add-menu-title">选择画板尺寸</div>
                {PAGE_PRESETS.map(({ kind, label, meta, Icon }) => (
                  <button
                    key={kind}
                    className="add-menu-item"
                    onClick={() => {
                      useDesignStore.getState().addPage(kind)
                      setAddOpen(false)
                    }}
                  >
                    <span className="add-menu-ico">
                      <Icon size={16} strokeWidth={1.8} />
                    </span>
                    <span>
                      <b>{label}</b>
                      <i>{meta}</i>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <p className="panel-sub">每个页面都是独立画板，可在原型中互相跳转</p>
      </div>
      <div className="panel-scroll page-list">
        {project.pages.map((pg, i) => {
          const active = pg.id === currentPageId
          return (
            <div
              key={pg.id}
              className={`page-card${active ? ' is-active' : ''}`}
              onClick={() => useDesignStore.getState().switchPage(pg.id)}
              onDoubleClick={() => setEditingId(pg.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') useDesignStore.getState().switchPage(pg.id)
              }}
            >
              <div className="page-card-thumb">
                <PageThumbnail page={pg} width={54} height={74} />
                <span className="page-card-index">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="page-card-info">
                {editingId === pg.id ? (
                  <input
                    className="page-rename"
                    autoFocus
                    defaultValue={pg.name}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={(e) => {
                      useDesignStore.getState().renamePage(pg.id, e.target.value)
                      setEditingId(null)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                  />
                ) : (
                  <div className="page-card-name">{pg.name}</div>
                )}
                <div className="page-card-meta">
                  {pg.width} × {pg.height}
                  <span>·</span>
                  {pg.elements.length} 个图层
                </div>
                {active && <span className="page-current-pill">正在编辑</span>}
              </div>
              <div className="page-card-actions">
                <button
                  title="复制页面"
                  aria-label="复制页面"
                  onClick={(e) => {
                    e.stopPropagation()
                    useDesignStore.getState().duplicatePageById(pg.id)
                  }}
                >
                  <Copy size={13} />
                </button>
                <button
                  title={project.pages.length <= 1 ? '至少保留一个页面' : '删除页面'}
                  aria-label="删除页面"
                  className="is-danger"
                  onClick={(e) => {
                    e.stopPropagation()
                    useDesignStore.getState().deletePage(pg.id)
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          )
        })}
        {currentPage && (
          <div className="pages-summary">
            <div className="pages-summary-row">
              <span>当前画板</span>
              <b>{currentPage.name}</b>
            </div>
            <div className="pages-summary-row">
              <span>元素总数</span>
              <b>{project.pages.reduce((sum, p) => sum + p.elements.length, 0)}</b>
            </div>
            <div className="pages-summary-row">
              <span>自动保存</span>
              <b className="is-ok">已开启</b>
            </div>
          </div>
        )}
      </div>
      <div className="panel-foot-tip">
        <span className="tip-key">双击</span>
        页面卡片可重命名
      </div>
    </section>
  )
}
