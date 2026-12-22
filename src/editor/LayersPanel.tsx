import { Eye, EyeOff, GripVertical, Layers, Lock, LockOpen, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { getMaterial } from '../lowcode/materials'
import { useCurrentPage, useDesignStore } from '../store/useDesignStore'

export function LayersPanel() {
  const page = useCurrentPage()
  const selectedId = useDesignStore((s) => s.selectedId)
  const selectedIds = useDesignStore((s) => s.selectedIds)
  const selectionScope = useDesignStore((s) => s.selectionScope)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)

  const elements = page ? [...page.elements].reverse() : []
  type Row = { el: (typeof elements)[number]; depth: number; childCount: number }
  const rows: Row[] = []
  if (page) {
    const walk = (parentId: string | null, depth: number) => {
      page.elements.filter((e) => (e.parentId || null) === parentId).reverse().forEach((el) => {
        rows.push({ el, depth, childCount: page.elements.filter((x) => x.parentId === el.id).length })
        walk(el.id, depth + 1)
      })
    }
    walk(null, 0)
  }

  return (
    <section className="side-panel layers-panel" aria-label="图层面板">
      <div className="panel-head">
        <div className="panel-title-row">
          <h2>图层</h2>
          <span className="panel-count">{rows.length}</span>
        </div>
        <p className="panel-sub">列表顶层在前，所见即所得</p>
      </div>
      <div className="panel-scroll layer-list">
        {elements.length === 0 && (
          <div className="panel-empty">
            <span className="panel-empty-ico">
              <Layers size={22} strokeWidth={1.6} />
            </span>
            <strong>画布还是空的</strong>
            <p>添加第一个组件后，它会出现在这里</p>
          </div>
        )}
        {rows.map(({ el, depth, childCount }) => {
          const def = getMaterial(el.type)
          const Icon = def.icon
          const active = selectedIds.includes(el.id)
          return (
            <div
              key={el.id}
              className={`layer-row${active ? ' is-selected' : ''}${el.id === selectedId && selectedIds.length > 1 ? ' is-primary' : ''}${el.hidden ? ' is-hidden' : ''}${dragId === el.id ? ' is-dragging' : ''}${overId === el.id && dragId && dragId !== el.id ? ' is-over' : ''}${depth ? ' is-nested' : ''}`}
              style={{ paddingLeft: depth * 15 }}
              data-layer-id={el.id}
              data-depth={depth}
              draggable={depth === 0 && editingId !== el.id}
              onClick={(e) => {
                const st = useDesignStore.getState()
                if (e.ctrlKey || e.metaKey || e.shiftKey) st.toggleSelect(el.id)
                else st.selectExact(el.id, el.parentId || null)
              }}
              onDoubleClick={() => setEditingId(el.id)}
              onDragStart={(e) => {
                e.dataTransfer.setData('application/x-wanwei-layer', el.id)
                e.dataTransfer.effectAllowed = 'move'
                setDragId(el.id)
              }}
              onDragEnd={() => {
                setDragId(null)
                setOverId(null)
              }}
              onDragOver={(e) => {
                if (!dragId || dragId === el.id) return
                e.preventDefault()
                if (overId !== el.id) setOverId(el.id)
              }}
              onDrop={(e) => {
                e.preventDefault()
                const id = e.dataTransfer.getData('application/x-wanwei-layer') || dragId
                if (id && id !== el.id) useDesignStore.getState().reorderLayer(id, el.id)
                setDragId(null)
                setOverId(null)
              }}
              title={`${def.label} · 双击重命名`}
            >
              <span className="layer-grip">
                {depth === 0 ? <GripVertical size={13} /> : <span className="layer-branch">└</span>}
              </span>
              <span className={`layer-type-ico${el.locked ? ' is-locked' : ''}`}>
                <Icon size={14} strokeWidth={1.8} />
              </span>
              {editingId === el.id ? (
                <input
                  className="layer-rename"
                  autoFocus
                  defaultValue={el.name}
                  onClick={(e) => e.stopPropagation()}
                  onBlur={(e) => {
                    useDesignStore.getState().renameElement(el.id, e.target.value)
                    setEditingId(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                />
              ) : (
                <span className="layer-name">{depth > 0 && <i className="layer-indent-mark">·</i>}{el.name}</span>
              )}
              {childCount > 0 && <span className="layer-child-count" title={`包含 ${childCount} 个直接子层`}>{childCount}</span>}
              {el.isMaster && <span className="layer-meta-badge is-master" title="组件母版">母版</span>}
              {el.componentId && !el.isMaster && <span className="layer-meta-badge is-instance" title="组件实例">实例</span>}
              {el.layout && <span className="layer-meta-badge is-layout" title="自动布局">{el.layout.direction === 'vertical' ? '↕' : '↔'}</span>}
              {el.parentId && selectionScope === el.parentId && <span className="layer-scope-dot" title="当前已进入此容器内部" />}
              {el.fx && el.fx !== 'none' && (
                <span className="layer-fx" title="已叠加视效">
                  <Sparkles size={11} />
                </span>
              )}
              <span className="layer-actions">
                <button
                  className={`layer-act${el.locked ? ' is-on' : ''}`}
                  title={el.locked ? '解锁图层' : '锁定图层'}
                  aria-label={el.locked ? '解锁图层' : '锁定图层'}
                  onClick={(e) => {
                    e.stopPropagation()
                    useDesignStore.getState().toggleLocked(el.id)
                  }}
                >
                  {el.locked ? <Lock size={13} /> : <LockOpen size={13} />}
                </button>
                <button
                  className={`layer-act${el.hidden ? ' is-on' : ''}`}
                  title={el.hidden ? '显示图层' : '隐藏图层'}
                  aria-label={el.hidden ? '显示图层' : '隐藏图层'}
                  onClick={(e) => {
                    e.stopPropagation()
                    useDesignStore.getState().toggleHidden(el.id)
                  }}
                >
                  {el.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </span>
            </div>
          )
        })}
      </div>
      {elements.length > 0 && <div className="panel-foot-tip"><span className="tip-key">拖拽</span>图层可调整上下层级</div>}
    </section>
  )
}
